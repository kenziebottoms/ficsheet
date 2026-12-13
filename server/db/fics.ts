import { sql } from "./sql.ts";

import type { Fic, WithId } from "../../src/types";
import type { WithUserId } from "../types.ts";
import type { FicQueryOptions } from "./types.ts";

export const queryFics = ({ userId }: FicQueryOptions = {}) => {
  return sql<WithId<Fic>[]>`
    SELECT ${sql(["id", "userId", "fandom", "name", "ship"])}
    FROM fic
    ${userId ? sql`where "userId" = ${userId}` : sql``}
  `;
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
