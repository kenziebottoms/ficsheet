import express, { type Request } from "express";

import type { WithId, Goal, User, SortDirection } from "../../src/types.ts";

import { deleteGoal, insertGoal, queryGoals, updateGoal } from "../db/goals.ts";
import type { RequestWithId } from "../types.ts";
import { validateId } from "../utils.ts";

/** Root URL: /api/goals */
const goalsRouter = express.Router();

/**
 * GET /api/goals
 */
goalsRouter.get("/", async (req, res) => {
  const user = req.user as WithId<User>;
  console.log("fetching goals");
  const { orderBy = "start_date", dir = "DESC" } = req.query as Record<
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
      "goal.id",
      "target_word_count",
      "fandom",
      "ship",
      "goal.name",
      "start_date",
      "end_date",
    ].includes(orderBy)
  ) {
    return res
      .status(400)
      .send(
        "Please supply a valid order property (goal.id|target_word_count|fandom|ship|goal.name|start_date|end_date).",
      );
  }
  const data = await queryGoals({
    userId: user.id,
    orderBy,
    sortDirection: (dir as SortDirection) || "ASC",
  });
  return res.json(data).status(200);
});

/**
 * POST /api/goals
 * BODY: Goal
 */
goalsRouter.post("/", async (req, res) => {
  const user = req.user as WithId<User>;
  console.log("posting goal: ", req.body);
  const goal = req.body as Goal;
  const result = await insertGoal({
    ...goal,
    userId: user.id,
  });
  return res.json(result).status(200);
});

/**
 * Validate `id` param
 */
goalsRouter.use("/:id", (req: Request<{ id?: string }>, res, next) => {
  const { id } = req.params;
  if (!validateId(id)) {
    return res.status(400).send("please supply a valid id");
  }
  next();
});

/**
 * DELETE /api/goals/:id
 * BODY: Goal
 */
goalsRouter.delete("/:id", async (req: RequestWithId, res) => {
  const user = req.user as WithId<User>;
  console.log("deleting goal: ", req.params.id);
  const itemsDeleted = await deleteGoal({
    id: validateId(req.params.id) as number,
    userId: user.id,
  });
  return res.json(req.params.id).status(itemsDeleted === 1 ? 204 : 404);
});

/**
 * PUT /api/goals/:id
 */
goalsRouter.put("/:id", async (req: RequestWithId, res) => {
  const goal = req.body as WithId<Goal>;
  const user = req.user as WithId<User>;
  console.log("putting goal: ", goal);

  if (goal == null || goal.id == null) {
    return res
      .status(400)
      .send("This goal has no ID. To create a new goal, POST /api/goal");
  }

  if (goal.id !== validateId(req.params.id)) {
    return res
      .status(400)
      .send(
        `The ID in the body (${goal.id}) does not match the route-provided ID (${req.params.id}).`,
      );
  }

  const result = await updateGoal({
    ...goal,
    userId: user.id,
  });
  return res.json(result).status(204);
});

export default goalsRouter;
