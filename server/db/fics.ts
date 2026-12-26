import { sql } from "./sql.ts";

import { getOrderByFragment } from "./utils.ts";

import type { Fic, WithId } from "../../src/types";
import type { WithUserId } from "../types.ts";
import type { FicQueryOptions } from "./types.ts";

export const queryFics = ({
  orderBy,
  sortDirection,
  userId,
}: FicQueryOptions) => {
  return sql<WithId<Fic>[]>`
    SELECT ${sql(["id", "userId", "fandom", "name", "ship"])}
    FROM fic
    where "userId" = ${userId}
    ${getOrderByFragment(orderBy, sortDirection)}
  `;
};

/**
 * @param options.id number
 * @param options.userId number
 * @returns The number of items deleted
 */
export const deleteFic = async ({ id, userId }: WithId<WithUserId<{}>>) => {
  const { count } = await sql`
    DELETE FROM fic
    WHERE id = ${id} AND "userId" = ${userId}
  `;
  return count;
};

export const insertFic = async (fic: WithUserId<Fic>): Promise<WithId<Fic>> =>
  new Promise(async (resolve, reject) => {
    try {
      const newFic: WithId<Fic>[] = await sql`
        INSERT INTO fic ${sql(fic)}
        RETURNING id, fandom, name, ship
      `;
      if (!newFic.length) {
        reject(new Error("There was a problem inserting the fic."));
      }
      return resolve(newFic[0]);
    } catch (err: any) {
      return reject(err);
    }
  });

export const updateFic = (
  _fic: WithId<WithUserId<Fic>>,
): Promise<WithId<Fic>> =>
  new Promise(async (resolve, reject) => {
    const fic: WithId<WithUserId<Fic>> = {
      id: _fic.id,
      userId: _fic.userId,
      name: _fic.name,
      fandom: _fic.fandom,
      ship: _fic.ship,
    };
    try {
      const updatedFic: WithId<Fic>[] = await sql`
          UPDATE fic SET ${sql(fic, "fandom", "name", "ship")}
          WHERE fic.id = ${fic.id} 
          RETURNING id, fandom, name, ship
        `;
      if (!updatedFic.length) {
        reject(new Error("There was a problem updating your fic."));
      }
      return resolve(updatedFic[0]);
    } catch (err: any) {
      return reject(err);
    }
  });
