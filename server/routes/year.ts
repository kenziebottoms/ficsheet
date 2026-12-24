import express, { type Request } from "express";
import _ from "lodash";

import type { WithId, RunningTotal, User } from "../../src/types.ts";

import {
  deleteEntriesByYear,
  getYearlyWhereClause,
  select,
} from "../db/queries.ts";

import { type YearRequest } from "../types.ts";
import { validateYear } from "../utils.ts";
import { queryEntries } from "../db/entries.ts";
import { queryGoals } from "../db/goals.ts";
import { validateId } from "./entries.ts";
import { queryFics } from "../db/fics.ts";
import { queryFandoms } from "../db/fandoms.ts";

const yearRouter = express.Router({
  // pass nested route params to children
  mergeParams: true,
});

/** Root URL: /api/year/:year */

/**
 * Validate `year` param
 */
yearRouter.use("/", (req: Request<{ year?: string }>, res, next) => {
  const { year } = req.params;
  if (!validateYear(year)) {
    return res.status(400).send("please supply a valid year");
  }
  next();
});

/**
 * GET /api/year/:year/dailyTotals
 */
yearRouter.get("/dailyTotals", (req: YearRequest, res) => {
  const user = req.user as WithId<User>;
  console.log(`fetching daily totals (${req.params.year})`);
  const whereClause = validateYear(req.params.year)
    ? getYearlyWhereClause(req.params.year)
    : "";
  const userWhereClause = `word_count.userId = ${user.id}`;
  const data = select(
    `date, SUM(count) as daily_total FROM word_count \
    ${whereClause ? `${whereClause} AND ${userWhereClause}` : userWhereClause} \
    GROUP BY date`,
  );
  return res.json(data).status(200);
});

/**
 * GET /api/year/:year/entries
 */
yearRouter.get("/entries", async (req: YearRequest, res) => {
  const user = req.user as WithId<User>;
  console.log(`fetching word counts (${req.params.year})`);
  const data = await queryEntries({
    startDate: `${validateId(req.params.year) as number}-01-01`,
    endDate: `${validateId(req.params.year) as number}-12-31`,
    userId: user.id,
  });
  return res.json(data).status(200);
});

/**
 * GET /api/year/:year/goals
 */
yearRouter.get("/goals", async (req: YearRequest, res) => {
  const user = req.user as WithId<User>;
  console.log(`fetching goals (${req.params.year})`);
  const data = await queryGoals({
    startDate: `${validateId(req.params.year) as number}-01-01`,
    endDate: `${validateId(req.params.year) as number}-12-31`,
    userId: user.id,
  });
  return res.json(data).status(200);
});

/**
 * DELETE /api/year/:year/entries
 */
yearRouter.delete("/entries", (req: YearRequest, res) => {
  const user = req.user as WithId<User>;
  console.log(`forgetting ${req.params.year})`);
  deleteEntriesByYear(req.params.year, user.id);
  res.json(req.params.year).status(204);
});

/**
 * GET /api/year/:year/export
 */
yearRouter.get("/export", async (req: YearRequest, res) => {
  const user = req.user as WithId<User>;
  console.log(`fetching fics (${req.params.year})`);
  const queryOptions = {
    startDate: `${validateId(req.params.year) as number}-01-01`,
    endDate: `${validateId(req.params.year) as number}-12-31`,
    userId: user.id,
  };
  const entries = await queryEntries(queryOptions);
  const fics = await queryFics(queryOptions);
  const goals = await queryGoals(queryOptions);
  return res.json({ entries, fics, goals }).status(200);
});

/**
 * GET /api/year/:year/fandoms
 */
yearRouter.get("/fandoms", async (req: YearRequest, res) => {
  const user = req.user as WithId<User>;
  console.log(`fetching fandoms (${req.params.year}`);
  const data = await queryFandoms({
    startDate: `${validateId(req.params.year) as number}-01-01`,
    endDate: `${validateId(req.params.year) as number}-12-31`,
    userId: user.id,
  });
  return res.json(data).status(200);
});

/**
 * GET /api/year/:year/fics
 */
yearRouter.get("/fics", async (req: YearRequest, res) => {
  const user = req.user as WithId<User>;
  console.log(`fetching fics (${req.params.year})`);
  const data = await queryFics({
    startDate: `${validateId(req.params.year) as number}-01-01`,
    endDate: `${validateId(req.params.year) as number}-12-31`,
    userId: user.id,
  });
  return res.json(data).status(200);
});

/**
 * GET /api/year/:year/runningTotal
 */
yearRouter.get("/runningTotal", (req: YearRequest, res) => {
  const user = req.user as WithId<User>;
  console.log(`fetching running totals (${req.params.year})`);
  const whereClause = validateYear(req.params.year)
    ? getYearlyWhereClause(req.params.year)
    : "";
  const userWhereClause = `word_count.userId = ${user.id}`;
  const data = select<RunningTotal>(
    `date, SUM(count) OVER (ORDER BY date) AS running_total FROM word_count \
    ${whereClause ? `${whereClause} AND ${userWhereClause}` : userWhereClause}`,
  );
  return res.json(data).status(200);
});

export default yearRouter;
