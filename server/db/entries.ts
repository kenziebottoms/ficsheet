import { sql } from "./sql.ts";

import type { WithId, WordCountEntry } from "../../src/types";
import type { WithUserId } from "../types.ts";
import type { EntryQueryOptions } from "./types.ts";

/**
 * Delete the entry with the matching ID and user ID.
 * @param options.id number
 * @param options.userId number
 * @returns The number of items deleted
 */
export const deleteEntry = async ({
  id,
  userId,
}: {
  id: number;
  userId: number;
}): Promise<number> => {
  const response = await sql<WithId<WordCountEntry>[]>`
    DELETE FROM entry
    WHERE entry.id = ${id} AND entry."userId" = ${userId}
  `;
  return response.count;
};

export const queryEntries = ({
  endDate,
  id,
  startDate,
  orderBy,
  sortDirection,
  userId,
}: EntryQueryOptions): Promise<WithId<WordCountEntry>[]> => {
  return sql<WithId<WordCountEntry>[]>`
    SELECT
      entry.id, ${sql("date")}::text, "ficId", "wordCount" as count, entry."userId",
      fic_table.name as fic, fic_table.ship, fic_table.fandom
    FROM entry
    LEFT JOIN fic as fic_table ON fic_table.id = "ficId" 
    WHERE
      ${id ? sql`entry.id = ${id} AND` : sql``}
      ${startDate ? sql`entry.date::date >= ${startDate} AND` : sql``}
      ${endDate ? sql`entry.date::date <= ${endDate} AND` : sql``}
      entry."userId" = ${userId} AND fic_table."userId" = ${userId}
    ${orderBy ? sql`ORDER BY ${sql(orderBy)} ${sortDirection === "DESC" ? sql`DESC` : sql`ASC`}` : sql``}
  `;
};
export const getAvailableYears = async (userId: number) => {
  const data = await sql<{ year: string }[]>`
    SELECT DISTINCT DATE_PART('year', date) as year
    FROM entry WHERE entry."userId" = ${userId} ORDER BY year DESC
  `;
  return data.map(({ year }) => parseInt(year, 10));
};

export const insertEntry = async (
  _entry: WithUserId<WordCountEntry>,
): Promise<WithId<WordCountEntry>> =>
  new Promise(async (resolve, reject) => {
    const entry = {
      userId: _entry.userId,
      wordCount: _entry.count,
      ficId: _entry.ficId,
      date: _entry.date,
    };
    try {
      const newEntry: WithId<WordCountEntry>[] = await sql`
        INSERT INTO entry ${sql(entry)}
        RETURNING id, date::text as date, "ficId", "wordCount" as count
      `;
      if (!newEntry.length) {
        reject(new Error("There was a problem recording your word count."));
      }
      return resolve(newEntry[0]);
    } catch (err: any) {
      return reject(err);
    }
  });

export const updateEntry = (
  _entry: WithId<WithUserId<WordCountEntry>>,
): Promise<WithId<WordCountEntry>> =>
  new Promise(async (resolve, reject) => {
    const entry = {
      id: _entry.id,
      userId: _entry.userId,
      wordCount: _entry.count,
      ficId: _entry.ficId,
      date: _entry.date,
    };
    try {
      const updatedEntry: WithId<WordCountEntry>[] = await sql`
        UPDATE entry SET ${sql(entry, "date", "ficId", "wordCount")}
        WHERE entry.id = ${entry.id} 
        RETURNING id, date::text, "ficId", "wordCount" as count
      `;
      if (!updatedEntry.length) {
        reject(new Error("There was a problem recording your word count."));
      }
      return resolve(updatedEntry[0]);
    } catch (err: any) {
      return reject(err);
    }
  });
