import { DatabaseSync } from "node:sqlite";

import type { WithId, Ship, User } from "../../src/types.ts";

import type { ShipIndexStats, UserWithPassword } from "../types.ts";

import { validateYear } from "../utils.ts";

export const db = new DatabaseSync("ficsheet.sqlite");

export const selectUsers = (whereClause = ""): WithId<User>[] => {
  const users = select<WithId<User>>(
    `id, username, email from user ${whereClause};`,
  );
  return users;
};
export const selectUsersWithPassword = (
  whereClause = "",
): WithId<UserWithPassword>[] => {
  const users = select<WithId<UserWithPassword>>(
    `id, username, email, hashed_password as hashedPassword, salt from user ${whereClause};`,
  );
  return users;
};
export const selectUserByUsername = (
  username: string,
): WithId<UserWithPassword> | null => {
  const userLookup = selectUsersWithPassword(`WHERE username = '${username}'`);
  if (userLookup && userLookup.length > 0) return userLookup[0];
  return null;
};

export const selectAvailableYears = (userId: number): number[] => {
  const data = select<{ year: string }>(
    `DISTINCT strftime('%Y', date) as year FROM word_count WHERE word_count.userId = ${userId} ORDER BY year DESC`,
  );
  return data.map(({ year }) => parseInt(year, 10));
};

export const insertUser = (user: UserWithPassword): WithId<User> => {
  const { username, email, hashedPassword, salt } = user;
  const insert = db.prepare(
    `INSERT INTO user (username, email, hashed_password, salt) VALUES (?, ?, ?, ?)`,
  );
  const result = insert.run(username, email, hashedPassword, salt);
  return {
    username: user.username,
    email: user.email,
    id: result.lastInsertRowid as number,
  };
};

export const getAllShips = (userId: number) =>
  select<Ship>(
    `ship as name, fic.fandom, SUM(count) as totalWordsWritten, \
    min(date) as firstWritten, max(date) as lastWritten, \
    ((JulianDay(max(date))) - JulianDay(min(date)))/365.25 as yearsWritten, \
    count(DISTINCT fic.id) as ficCount \
    from fic JOIN word_count on word_count.fic_id = fic.id \
    WHERE ship NOT null \
    AND word_count.userId = ${userId} AND fic.userId = ${userId} \
    GROUP BY ship ORDER BY totalWordsWritten DESC`,
  );
/**
 * Get the percentage of words written by a user for a non-null ship
 * @param userId the authenticated user's ID
 * @returns number between 0 and 1
 */
export const getShippiness = (userId: number): number => {
  const shipStats = select<ShipIndexStats>(
    `(ship IS NULL) as shipIsNull, SUM(count) as totalWordsWritten \
    from fic JOIN word_count on word_count.fic_id = fic.id \
    AND word_count.userId = ${userId} AND fic.userId = ${userId} \
    GROUP BY shipIsNull ORDER BY totalWordsWritten DESC`,
  );
  const nonShippy = shipStats.find(({ shipIsNull }) => shipIsNull);
  const shippy = shipStats.find(({ shipIsNull }) => !shipIsNull);
  if (shippy == null) {
    return 0;
  } else if (nonShippy == null) {
    return 1;
  }
  return (
    shippy.totalWordsWritten /
    (shippy.totalWordsWritten + nonShippy.totalWordsWritten)
  );
};

export const deleteEntriesByYear = (year: string, userId: number) => {
  const deleteQuery = db.prepare(
    `DELETE FROM word_count ${getYearlyWhereClause(year)} AND word_count.userId = ${userId}`,
  );
  deleteQuery.run();
};

export function select<TRow>(query: string): TRow[] {
  console.log(`selecting "${query}"`);
  const q = db.prepare(`SELECT ${query}`);
  return q.all() as TRow[];
}

export const getYearlyWhereClause = (
  year: string | number | null | undefined,
  dateProperty = "date",
): string => {
  // null for no filtering
  if (year == null) return "";
  const validatedYear = validateYear(year);
  if (!validatedYear) {
    console.warn(`!! omitting where clause for invalid year ${year} !!`);
    return "";
  } else {
    return ` WHERE ${dateProperty} BETWEEN '${validatedYear}-01-01' AND '${validatedYear}-12-31' `;
  }
};
