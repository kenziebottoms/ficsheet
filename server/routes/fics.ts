import express, { type Request } from "express";

import type { WithId, Fic, User, SortDirection } from "../../src/types.ts";

import { deleteFic, insertFic, queryFics, updateFic } from "../db/fics.ts";
import { type RequestWithId } from "../types.ts";
import { validateId } from "../utils.ts";

/** Root URL: /api/fics */
const ficsRouter = express.Router();

ficsRouter.get("/", async (req, res) => {
  const user = req.user as WithId<User>;
  console.log("Getting fics (all time)");
  const { orderBy = "fic.id", dir = "ASC" } = req.query as Record<
    string,
    string
  >;
  if (!["ASC", "DESC"].includes(dir)) {
    return res
      .status(400)
      .send("Please supply a valid sort direction (ASC|DESC).");
  }
  if (!["fic.id", "fandom", "ship", "name"].includes(orderBy)) {
    return res
      .status(400)
      .send("Please supply a valid order property (fic.id|fandom|ship|name).");
  }
  const data = await queryFics({
    userId: user.id,
    orderBy,
    sortDirection: (dir as SortDirection) || "ASC",
  });
  return res.json(data).status(200);
});

/**
 * POST /api/fics
 * BODY: Fic[]
 */
ficsRouter.post("/", async (req, res) => {
  const user = req.user as WithId<User>;
  const fics = req.body as Fic[];
  console.log("posting fics: ", fics);
  const results = await Promise.all(
    fics.map((fic) =>
      insertFic({
        ...fic,
        userId: user.id,
      }),
    ),
  );
  return res.json(results).status(201);
});

/**
 * Validate `id` param
 */
ficsRouter.use("/:id", (req: Request<{ id?: string }>, res, next) => {
  const { id } = req.params;
  if (!validateId(id)) {
    return res.status(400).send("please supply a valid id");
  }
  next();
});

/**
 * DELETE /api/fics/:id
 */
ficsRouter.delete("/:id", async (req: RequestWithId, res) => {
  const user = req.user as WithId<User>;
  console.log("deleting fic: ", req.params.id);
  const itemsDeleted = await deleteFic({
    id: validateId(req.params.id) as number,
    userId: user.id,
  });
  return res.json(itemsDeleted).status(itemsDeleted === 1 ? 204 : 404);
});

/**
 * PUT /api/fics/:id
 */
ficsRouter.put("/:id", async (req: RequestWithId, res) => {
  const user = req.user as WithId<User>;
  const fic = req.body as WithId<Fic>;
  console.log("putting fic: ", fic);

  if (fic == null || fic.id == null) {
    return res
      .status(400)
      .send("This fic has no ID. To create a new fic, POST /api/fics/:id");
  }

  if (fic.id !== validateId(req.params.id)) {
    return res
      .status(400)
      .send(
        `The ID in the body (${fic.id}) does not match the route-provided ID (${req.params.id}).`,
      );
  }
  const result = await updateFic({
    ...fic,
    userId: user.id,
  });
  return res.json(result).status(204);
});

export default ficsRouter;
