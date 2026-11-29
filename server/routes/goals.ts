import express, { type Request } from "express";

import type { WithId, Goal, User } from "../../src/types.ts";

import {
  deleteGoal,
  getGoalsByYear,
  insertGoal,
  updateGoal,
} from "../db/queries.ts";
import type { RequestWithId } from "../types.ts";

import { validateId } from "./entries.ts";

/** Root URL: /api/goals */
const goalsRouter = express.Router();

/**
 * GET /api/goals
 */
goalsRouter.get("/", (req, res) => {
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
  const data = getGoalsByYear(null, `ORDER BY ${orderBy} ${dir}`, user.id);
  return res.json(data).status(200);
});

/**
 * POST /api/goals
 * BODY: Goal
 */
goalsRouter.post("/", (req, res) => {
  const user = req.user as WithId<User>;
  console.log("posting goal: ", req.body);
  const result = insertGoal(req.body satisfies Goal, user.id);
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
goalsRouter.delete("/:id", (req: RequestWithId, res) => {
  const user = req.user as WithId<User>;
  console.log("deleting goal: ", req.params.id);
  deleteGoal(req.params.id, user.id);
  return res.json(req.params.id).status(204);
});

/**
 * PUT /api/goals/:id
 */
goalsRouter.put("/:id", (req: RequestWithId, res) => {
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

  updateGoal(goal, user.id);
  return res.json(goal).status(204);
});

export default goalsRouter;
