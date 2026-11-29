import express, { type Request } from "express";

import type { EntryFormValues } from "../../src/forms/types.ts";
import type { User, WithId, WordCountEntry } from "../../src/types.ts";

import { readJson } from "../csvHandler.ts";
import {
  deleteEntry,
  getEntriesByYear,
  getEntry,
  insertEntry,
  insertFic,
  importFicForEntry,
  updateEntry,
} from "../db/queries.ts";
import { seedTables } from "../db/setup.ts";
import { type ApiError, type RequestWithId } from "../types.ts";

/** Root URL: /api/entries/:id */
const entriesRouter = express.Router();

/**
 * POST /api/entries
 * BODY: WordCountEntry[]
 */
entriesRouter.post("/", (req, res) => {
  const user = req.user as WithId<User>;
  const entries = req.body as WordCountEntry[];
  console.log("posting word counts entry: ", entries);
  entries.map((entry) => insertEntry(entry, user.id));
  return res.json(entries).status(200);
});

/**
 * POST /api/entries/form
 * BODY: EntryFormValues
 */
entriesRouter.post("/form", (req, res) => {
  const user = req.user as WithId<User>;
  const formData = req.body as EntryFormValues;
  console.log("submitting EntryForm", formData);

  if (formData.id != null) {
    if (formData.ficId == null) {
      return res.status(400).send("Please supply a valid ficId.");
    }
    const entry: WithId<WordCountEntry> = {
      id: formData.id,
      count: formData.count,
      ficId: formData.ficId,
      date: formData.date,
    };
    updateEntry(entry, user.id);
    return res.json(entry).status(200);
  }

  let ficId = formData.ficId;
  if (ficId == null) {
    if (!formData.fic) {
      return res.status(400).send("Please supply a valid fic.");
    }
    if (!formData.fandom) {
      return res.status(400).send("Please supply a valid fandom.");
    }
    ficId = insertFic(
      {
        name: formData.fic,
        fandom: formData.fandom,
        ship: formData.ship,
      },
      user.id,
    );
  }

  if (ficId == null) {
    return res.status(500).send("Failed to create fic.");
  }

  const entry = insertEntry(
    {
      date: formData.date,
      count: formData.count,
      ficId,
    },
    user.id,
  );
  return res.json(entry).status(201);
});

/**
 * GET /api/entries
 */
entriesRouter.get("/", (req, res) => {
  const user = req.user as WithId<User>;
  console.log("fetching word count entries");
  const { orderBy = "date", dir = "DESC" } = req.query as Record<
    string,
    string
  >;
  if (!["ASC", "DESC"].includes(dir)) {
    return res
      .status(400)
      .send("Please supply a valid sort direction (ASC|DESC).");
  }
  if (
    ![
      "word_count.id",
      "date",
      "fic",
      "fandom",
      "ship",
      "ficId",
      "count",
    ].includes(orderBy)
  ) {
    return res
      .status(400)
      .send(
        "Please supply a valid order property (word_count.id|date|fic|fandom|ship|ficId|count).",
      );
  }
  const data = getEntriesByYear(null, `ORDER BY ${orderBy} ${dir}`, user.id);
  return res.json(data).status(200);
});

/**
 * POST /api/entries/import?filename=file.json&updateDb=true
 * For importing a JSON file containing: WordCountEntry[]
 */
entriesRouter.post("/import", (req, res) => {
  const { filename, updateDb } = req.query as Record<string, string>;
  console.log(
    `importing ${filename} (${updateDb === "true" ? "updating the database" : "dry run"})`,
  );
  if (!filename) {
    return res.status(400).send("please supply a filename");
  }
  return readJson(filename, updateDb === "true")
    .then((rows) => res.json(rows).status(updateDb === "true" ? 201 : 200))
    .catch((error) => res.send(error).status(500));
});

/**
 * POST /api/entries/seed
 */
entriesRouter.post("/seed", (_req, res) => {
  console.log("seeding entries");
  seedTables();
  return res.status(201);
});

/** Return a valid positive integer or false given a string? id. */
export const validateId = (id?: string) => {
  console.log(`validating entry ID ${id}`);
  if (!id) {
    return false;
  }
  const parsedId = parseInt(id, 10);
  return parsedId ? parsedId : false;
};

/**
 * Validate `id` param
 */
entriesRouter.use("/:id", (req: Request<{ id?: string }>, res, next) => {
  const { id } = req.params;
  if (!validateId(id)) {
    return res.status(400).send("please supply a valid id");
  }
  next();
});

/**
 * GET /api/entries/:id
 */
entriesRouter.get("/:id", (req: RequestWithId, res) => {
  const user = req.user as WithId<User>;
  console.log("getting entry #", req.params.id);
  const entry = getEntry(req.params.id, user.id);
  if (entry) {
    return res.json(entry).status(200);
  }
  return res.sendStatus(404);
});

/**
 * DELETE /api/entries/:id
 */
entriesRouter.delete("/:id", (req: RequestWithId, res) => {
  const user = req.user as WithId<User>;
  console.log("deleting word counts entry: ", req.params.id);
  deleteEntry(req.params.id, user.id);
  return res.json(req.params.id).status(204);
});
/**
 * PUT /api/entries/:id
 */
entriesRouter.put("/:id", (req: RequestWithId, res) => {
  const entry = req.body as WordCountEntry;
  console.log("putting word counts entry: ", entry);
  const user = req.user as WithId<User>;

  if (entry == null || entry.id == null) {
    return res
      .status(400)
      .send(
        "This entry has no ID. To create a new entry, POST /api/entries/:id",
      );
  }

  if (entry.id !== validateId(req.params.id)) {
    return res
      .status(400)
      .send(
        `The ID in the body (${entry.id}) does not match the route-provided ID (${req.params.id}).`,
      );
  }

  updateEntry(entry as WithId<WordCountEntry>, user.id);
  return res.json(entry).status(204);
});

/**
 * POST /api/entries/:id/importFic
 */
entriesRouter.post("/:id/importFic", (req: RequestWithId, res) => {
  const id = validateId(req.params.id);
  const user = req.user as WithId<User>;
  if (!id) return res.status(400);

  const entry = getEntry(id, user.id);
  console.log("importing fic for fic #", id);

  if (entry == null) return res.status(404);

  const response = importFicForEntry(entry, user.id);

  if ("status" in response) {
    const error: ApiError = response as ApiError;
    return error.message
      ? res.status(error.status).send(error.message)
      : res.sendStatus(error.status);
  } else {
    return res.json(response as WithId<WordCountEntry>).status(204);
  }
});

export default entriesRouter;
