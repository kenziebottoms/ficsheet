import express, { type Request } from "express";

import type { EntryFormValues } from "../../src/forms/types.ts";
import type {
  SortDirection,
  User,
  WithId,
  WordCountEntry,
} from "../../src/types.ts";
import type { ApiError, RequestWithId } from "../types.ts";

import {
  deleteEntry,
  insertEntry,
  queryEntries,
  updateEntry,
} from "../db/entries.ts";
import { insertFic } from "../db/fics.ts";
import { validateId } from "../utils.ts";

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
  entries.map((entry) =>
    insertEntry({
      ...entry,
      userId: user.id,
    }),
  );
  return res.json(entries).status(200);
});

/**
 * POST /api/entries/form
 * BODY: EntryFormValues
 */
entriesRouter.post("/form", async (req, res) => {
  const user = req.user as WithId<User>;
  const formData = req.body as EntryFormValues;
  console.log("submitting EntryForm", formData);

  if (formData.id != null) {
    if (formData.ficId == null) {
      return res.status(400).send("Please supply a valid ficId.");
    }
    const entry = await updateEntry({
      id: formData.id,
      count: formData.count,
      ficId: formData.ficId,
      date: formData.date,
      userId: user.id,
    });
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
    const fic = await insertFic({
      name: formData.fic,
      fandom: formData.fandom,
      ship: formData.ship,
      userId: user.id,
    });
    ficId = fic.id;
  }

  if (ficId == null) {
    return res.status(500).send("Failed to create fic.");
  }

  const entry = insertEntry({
    date: formData.date,
    count: formData.count,
    ficId,
    userId: user.id,
  });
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

  const data = queryEntries({
    orderBy,
    sortDirection: (dir as SortDirection) || "ASC",
    userId: user.id,
  });
  return res.json(data).status(200);
});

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
  const entry = queryEntries({
    id: parseInt(req.params.id, 10),
    userId: user.id,
  });
  if (entry) {
    return res.json(entry).status(200);
  }
  return res.sendStatus(404);
});

/**
 * DELETE /api/entries/:id
 */
entriesRouter.delete("/:id", async (req: RequestWithId, res) => {
  const user = req.user as WithId<User>;
  console.log("deleting word counts entry: ", req.params.id);
  const itemsDeleted = await deleteEntry({
    id: validateId(req.params.id) as number,
    userId: user.id,
  });
  return res
    .json(validateId(req.params.id))
    .status(itemsDeleted === 1 ? 204 : 404);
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

  updateEntry({
    ...entry,
    id: entry.id,
    userId: user.id,
  });
  return res.json(entry).status(204);
});

export default entriesRouter;
