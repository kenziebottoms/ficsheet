import type { Goal, WithId } from "../../src/types";
import type { WithUserId } from "../types";
import type { GoalQueryOptions } from "./types.ts";

import { sql } from "./sql.ts";
import { getOrderByFragment } from "./utils.ts";

/**
 * @param options.id number
 * @param options.userId number
 * @returns The number of items deleted
 */
export const deleteGoal = async ({ id, userId }: WithId<WithUserId<{}>>) => {
  const { count } = await sql`
    DELETE FROM goal
    WHERE id = ${id} AND "userId" = ${userId}
  `;
  return count;
};

export const insertGoal = async (
  _goal: Omit<WithUserId<Goal>, "totalWordsWritten">,
): Promise<Omit<WithId<Goal>, "totalWordsWritten">> =>
  new Promise(async (resolve, reject) => {
    const goal: Omit<WithUserId<Goal>, "totalWordsWritten"> = {
      name: _goal.name,
      fandom: _goal.fandom || null,
      ficId: _goal.ficId || null,
      ship: _goal.ship || null,
      startDate: _goal.startDate,
      endDate: _goal.endDate || null,
      targetWordCount: _goal.targetWordCount,
      color: _goal.color,
      userId: _goal.userId,
    };
    try {
      const newGoal = await sql<WithId<Goal>[]>`
        INSERT INTO goal ${sql(goal, "name", "fandom", "ficId", "ship", "startDate", "endDate", "targetWordCount", "color", "userId")}
        RETURNING id, name, fandom, "ficId", ship, "startDate"::text, "endDate"::text, "targetWordCount", color
      `;
      if (!newGoal.length) {
        throw new Error("There was a problem inserting your goal.");
      }
      return resolve(newGoal[0]);
    } catch (err: any) {
      return reject(err);
    }
  });

export const queryGoals = ({
  endDate,
  orderBy,
  sortDirection,
  startDate,
  userId,
}: GoalQueryOptions) => {
  return sql<WithId<Goal>[]>`
    SELECT
      goal.id, goal."userId", goal.name, goal.color, "endDate"::text, "startDate"::text,
      goal."ficId", goal.fandom, goal.ship, "targetWordCount"
    FROM goal
    WHERE
      ${startDate ? sql`(goal."startDate"::date >= ${startDate} OR goal."endDate"::date >= ${startDate}) AND` : sql``}
      ${endDate ? sql`(goal."startDate"::date <= ${endDate} OR goal."endDate"::date <= ${endDate}) AND` : sql``}
      goal."userId" = ${userId}
    ${getOrderByFragment(orderBy, sortDirection)}
  `;
};

export const updateGoal = (
  goal: WithId<WithUserId<Omit<Goal, "totalWordsWritten">>>,
): Promise<WithId<Goal>> =>
  new Promise(async (resolve, reject) => {
    try {
      const updatedGoal = await sql<WithId<Goal>[]>`
          UPDATE goal SET ${sql(goal, "color", "endDate", "fandom", "ficId", "name", "ship", "startDate", "targetWordCount")}
          WHERE goal.id = ${goal.id} 
          RETURNING id, color, "endDate"::text, fandom, "ficId", name, ship, "startDate"::text, "targetWordCount"
        `;
      if (!updatedGoal.length) {
        reject(new Error("There was a problem updating your goal."));
      }
      return resolve(updatedGoal[0]);
    } catch (err: any) {
      return reject(err);
    }
  });
