import express from "express";
import _ from "lodash";

import type {
  User,
  WithId,
  RunningTotal,
  FandomSummary,
  ShipSummary,
} from "../../src/types.ts";

import { getAllShips, getShippiness, select } from "../db/queries.ts";
import { queryEntries } from "../db/entries.ts";
import { queryFandoms } from "../db/fandoms.ts";
import { queryFics } from "../db/fics.ts";
import { queryUsers } from "../db/users.ts";

import authRouter from "./auth/index.ts";
import entriesRouter from "./entries.ts";
import ficsRouter from "./fics.ts";
import goalsRouter from "./goals.ts";
import yearRouter from "./year.ts";
import passport from "./auth/passportStrategy.ts";

const apiRouter = express.Router({
  // pass nested route params to children
  mergeParams: true,
});

/** Root URL: /api */

apiRouter.use("/auth", authRouter);

/** Require JWT authentication from here on out */
apiRouter.use(
  "/",
  passport.authenticate("jwt-cookiecombo", { session: false }),
);

apiRouter.use("/entries", entriesRouter);

/**
 * GET /api/export
 */
apiRouter.get("/export", async (req, res) => {
  const user = req.user as WithId<User>;
  console.log(`fetching fics (all time)`);
  const entries = await queryEntries({ userId: user.id });
  const fics = await queryFics({ userId: user.id });
  return res.json({ entries, fics }).status(200);
});

apiRouter.use("/fics", ficsRouter);

/**
 * GET /api/fandoms
 */
apiRouter.get("/fandoms", async (req, res) => {
  const user = req.user as WithId<User>;
  console.log("fetching fandoms (all time)");
  const data = await queryFandoms({ userId: user.id });
  return res.json(data).status(200);
});

/**
 * GET /api/fandomSummary
 */
apiRouter.get("/fandomSummary", async (req, res) => {
  const user = req.user as WithId<User>;
  console.log("fetching fandoms (all time)");
  const fandoms = (await queryFandoms({ userId: user.id })).filter(
    ({ name }) => name !== "Non-fiction",
  );
  const longestRunning = _.maxBy(fandoms, "yearsWritten");
  const mostFics = _.maxBy(fandoms, "ficCount");
  return res
    .json({
      totalCount: fandoms.length,
      longestRunning,
      mostFics,
    } as FandomSummary)
    .status(200);
});

apiRouter.use("/goals", goalsRouter);

/**
 * GET /api/runningTotal
 */
apiRouter.get("/runningTotal", (req, res) => {
  const user = req.user as WithId<User>;
  console.log(`fetching running total (all time)`);
  const data = select<RunningTotal>(
    `date, strftime('%m-%d', date) as monthDay, SUM(count) OVER (ORDER BY date) AS running_total FROM word_count WHERE word_count.userId = ${user.id}`,
  );
  return res.json(data).status(200);
});

/**
 * GET /api/ships
 */
apiRouter.get("/ships", (req, res) => {
  const user = req.user as WithId<User>;
  console.log("Getting ships (all time)");
  const data = getAllShips(user.id);
  return res.json(data).status(200);
});

/**
 * GET /api/shipSummary
 */
apiRouter.get("/shipSummary", (req, res) => {
  const user = req.user as WithId<User>;
  console.log("fetching fandoms (all time)");
  const ships = getAllShips(user.id);
  const longestRunning = _.maxBy(ships, "yearsWritten");
  const mostFics = _.maxBy(ships, "ficCount");
  const shippiness = getShippiness(user.id);
  return res
    .json({
      totalCount: ships.length,
      longestRunning,
      mostFics,
      shippiness,
    } as ShipSummary)
    .status(200);
});

/**
 * GET /api/users
 */
apiRouter.get("/users", async (_req, res) => {
  console.log("fetching users");
  const data = await queryUsers();
  return res.json(data).status(200);
});

apiRouter.use("/year/:year", yearRouter);

export default apiRouter;
