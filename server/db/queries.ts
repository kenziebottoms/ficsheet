import { DatabaseSync } from "node:sqlite";

import type {
  WithId,
  Fandom,
  Fic,
  Goal,
  Ship,
  WordCountEntry,
  User,
} from "../../src/types.ts";

import { validateId } from "../routes/entries.ts";
import type { ApiError, ShipIndexStats, UserWithPassword } from "../types.ts";
import { sql } from "./sql.ts";

export const db = new DatabaseSync("ficsheet.sqlite");

export const selectEntries = (
  whereClause = "",
  orderClause = "",
  userId: number,
): WithId<WordCountEntry>[] => {
  const userWhereClause = `word_count.userId = ${userId}`;
  const entries = select<WithId<WordCountEntry>>(
    `word_count.id, word_count.userId, date, fic_id as ficId, \
    IIF(fic_id, fic_table.name, word_count.fic) as fic, \
    IIF(fic_id, fic_table.ship, null) as ship, \
    IIF(fic_id, fic_table.fandom, word_count.fandom) as fandom, count \
    FROM word_count \
    LEFT JOIN fic as fic_table ON \
    fic_table.id = fic_id \
    ${
      whereClause
        ? `${whereClause} AND ${userWhereClause}`
        : `WHERE ${userWhereClause}`
    } \
    ${orderClause}`,
  );
  return entries;
};
export const selectGoals = (
  whereClause = "",
  orderClause = "ORDER BY goal.start_date ASC",
  userId: number,
): WithId<Goal>[] => {
  const goals = select<WithId<Goal>>(
    `goal.id, goal.userId, goal.name, goal.color, \
    goal.fic_id AS ficId, goal.fandom, goal.ship, \
    goal.start_date as startDate, goal.end_date as endDate, \
    goal.target_word_count as targetWordCount, \
    goal_fic.name as fic, goal_fic.userId as ficUserId,
    COALESCE(SUM(word_counts.[count]), 0) AS totalWordsWritten \
    FROM goal \
    LEFT JOIN fic goal_fic ON goal_fic.id = goal.fic_id \
    LEFT JOIN ( \
      SELECT [count], word_count.userId as userId, date, fic_id, fic.fandom, fic.ship \
      FROM word_count \
      JOIN fic ON fic.id = word_count.fic_id \
    ) word_counts ON ( \
      (word_counts.userId = ${userId}) \
      AND (word_counts.date >= goal.start_date) \
      AND (goal.end_date IS NULL OR word_counts.date <= goal.end_date) \
      AND (goal.fic_id IS NULL OR goal.fic_id = word_counts.fic_id) \
      AND (goal.fandom IS NULL OR goal.fandom = word_counts.fandom) \
      AND (goal.ship IS NULL OR goal.ship = word_counts.ship) \
    ) \
    ${whereClause} \
    GROUP BY goal.id \
    HAVING (goal.userId = ${userId}) \
    AND (goal.end_date IS NOT NULL OR totalWordsWritten < targetWordCount) \
    ${orderClause};`,
  );
  return goals;
};
export const selectUsers = async () =>
  sql<WithId<User>[]>`SELECT id, username, email FROM ficsheet_user`;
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

export const getEntry = (
  id: string | number,
  userId: number,
): WithId<WordCountEntry> | null => {
  const entry = selectEntries(`where word_count.id = ${id}`, undefined, userId);
  if (entry.length > 0) {
    return entry[0];
  }
  return null;
};

export const updateEntry = (
  entry: WithId<WordCountEntry>,
  userId: number,
): WithId<WordCountEntry> => {
  const { id, date, count, fic = "", fandom = "", ficId = null } = entry;
  const insert = db.prepare(
    `UPDATE word_count \
    SET date = ?, count = ?, fic = ?, fandom = ?, fic_id = ? \
    WHERE id = ? AND userId = ?;`,
  );
  insert.run(date, count, fic, fandom, ficId, id, userId);
  return entry;
};

export const insertEntry = (
  entry: WordCountEntry,
  userId: number,
): WithId<WordCountEntry> => {
  const { date, count, fic = "", fandom = "", ficId = null } = entry;
  const insert = db.prepare(
    `INSERT INTO word_count (date, count, fic, fandom, fic_id, userId) VALUES (?, ?, ?, ?, ?, ?)`,
  );
  const result = insert.run(date, count, fic, fandom, ficId, userId);
  return {
    ...entry,
    id: result.lastInsertRowid as number,
  };
};

export const insertGoal = (goal: Goal, userId: number): WithId<Goal> => {
  const {
    name,
    fandom = null,
    ficId = null,
    ship = null,
    startDate,
    endDate = null,
    targetWordCount,
    color,
  } = goal;
  const insert = db.prepare(
    `INSERT INTO goal (name, start_date, end_date, fandom, fic_id, ship, target_word_count, color, userId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const result = insert.run(
    name,
    startDate,
    endDate,
    fandom,
    ficId,
    ship,
    targetWordCount,
    color,
    userId,
  );
  return {
    ...goal,
    id: result.lastInsertRowid as number,
  };
};

export const insertUser = async (
  user: UserWithPassword,
): Promise<WithId<User>> => {
  const { username, email, hashedPassword, salt } = user;
  const newUser: WithId<User>[] = await sql`
    INSERT INTO ficsheet_user
      (username, email, "hashedPassword", salt)
    VALUES
      (${username}, ${email}, ${hashedPassword}, ${salt})
    RETURNING id, username, email
  `;
  if (!newUser.length) {
    throw new Error("There was a problem inserting the user.");
  }
  return newUser[0];
};

export const updateGoal = (
  goal: WithId<Goal>,
  userId: number,
): WithId<Goal> => {
  const {
    id,
    name,
    fandom = null,
    ficId = null,
    ship = null,
    startDate,
    endDate = null,
    targetWordCount,
    color,
  } = goal;
  const update = db.prepare(
    `UPDATE goal SET name = ?, start_date = ?, end_date = ?, fandom = ?, fic_id = ?, ship = ?, target_word_count = ?, color = ? WHERE id = ? and userId = ?;`,
  );
  update.run(
    name,
    startDate,
    endDate,
    fandom,
    ficId,
    ship,
    targetWordCount,
    color,
    id,
    userId,
  );
  return goal;
};

export const getEntriesByYear = (
  year: number | string | null,
  orderClause = "ORDER BY date ASC",
  userId: number,
) => selectEntries(getYearlyWhereClause(year), orderClause, userId);
export const getFandomsByYear = (
  year: number | string | null,
  userId: number,
) => {
  const userClause = `word_count.userId = ${userId} AND fic.userId = ${userId}`;
  const whereClause = getYearlyWhereClause(year);
  return select<Fandom>(`fic.fandom as name, min(date) as firstWritten, max(date) as lastWritten,
    ((JulianDay(max(date))) - JulianDay(min(date)))/365.25 as yearsWritten, \
    count(DISTINCT fic.id) as ficCount, \
    SUM(count) as totalWordsWritten \
    FROM word_count JOIN fic ON word_count.fic_id = fic.id \
    ${whereClause ? `${whereClause} AND ${userClause}` : `WHERE ${userClause}`} \
    GROUP BY fic.fandom ORDER BY fic.fandom ASC`);
};
export const getFicsByYear = (year: number | string | null, userId: number) => {
  const initialWhereClause = getYearlyWhereClause(year);
  const userWhereClause = `word_count.userId = ${userId} AND fic.userId = ${userId}`;
  const whereClause = initialWhereClause
    ? `${initialWhereClause} AND ${userWhereClause}`
    : `WHERE ${userWhereClause}`;
  return select<WithId<Fic>>(
    `fic.*, min(date) as firstWritten, max(date) as lastWritten,
    SUM(count) as totalWordsWritten \
    FROM word_count JOIN fic ON word_count.fic_id = fic.id \
    ${whereClause} \
    GROUP BY fic.id ORDER BY name ASC`,
  );
};
export const getGoalsByYear = (
  year: number | string | null,
  orderClause = "ORDER BY goal.start_date ASC",
  userId: number,
) => {
  const validatedYear = validateYear(year);
  return selectGoals(
    validatedYear
      ? `${getYearlyWhereClause(year, "goal.start_date")} OR (goal.start_date < '${validatedYear}-01-01' AND goal.end_date IS NULL)`
      : "",
    orderClause,
    userId,
  );
};
export const getAllFics = (
  orderClause = `ORDER BY fic.id ASC`,
  userId: number,
) => select<WithId<Fic>>(`* FROM fic WHERE userId = ${userId} ${orderClause};`);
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
export const insertFic = (
  fic: Pick<Fic, "name" | "fandom" | "ship">,
  userId: number,
): number | null => {
  console.log("inserting fic", fic);
  const { name, fandom, ship = null } = fic;
  const insert = db.prepare(
    `INSERT INTO fic (name, fandom, ship, userId) VALUES (?, ?, ?, ?)`,
  );
  const ficId = insert.run(name, fandom, ship, userId)
    .lastInsertRowid as number;
  return ficId;
};

export const updateFic = (fic: WithId<Fic>, userId: number): WithId<Fic> => {
  console.log("updating fic", fic);
  const { id, name, fandom, ship = null } = fic;
  const insert = db.prepare(
    `UPDATE fic \
    SET name = ?, fandom = ?, ship = ?
    WHERE id = ? and userId = ?;`,
  );
  insert.run(name, fandom, ship, id, userId);
  return fic;
};

export const deleteEntry = (id: string, userId: number) => {
  const deleteQuery = db.prepare(
    `DELETE FROM word_count WHERE id = ? and userId = ?`,
  );
  deleteQuery.run(id, userId);
};
export const deleteFic = (id: string, userId: number) => {
  const deleteQuery = db.prepare(`DELETE FROM fic WHERE id = ? and userId = ?`);
  deleteQuery.run(id, userId);
};
export const deleteGoal = (id: string, userId: number) => {
  const deleteQuery = db.prepare(
    `DELETE FROM goal WHERE id = ? and userId = ?`,
  );
  deleteQuery.run(id, userId);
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

/** Return a parsed valid positive integer or false given a string? number. */
export const validateYear = (year?: string | number | null): number | false => {
  if (!year) return false;
  const parsedYear = parseInt(`${year}`, 10);
  // falsy check covers null, undefined, NaN, 0, negative values
  if (!parsedYear || parsedYear > 2100 || parsedYear < 1900) {
    console.log(`invalid year ${year}`);
    return false;
  }
  return parsedYear;
};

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

export const getFicByTitle = (
  ficTitle: string,
  userId: number,
): WithId<Fic> | null => {
  if (!ficTitle) return null;
  const ficLookup = select<WithId<Fic>>(
    `* FROM fic WHERE UPPER(name) = '${ficTitle.replace(/\'/g, "''").toUpperCase()}' \
    AND fic.userId = ${userId} LIMIT 1;`,
  );
  if (!ficLookup || ficLookup.length === 0) {
    return null;
  }
  return ficLookup[0] ?? null;
};

export const findOrCreateFicForEntry = (
  entry: WordCountEntry,
  userId: number,
): number | null => {
  const ficLookup = getFicByTitle(entry.fic || "", userId);
  if (ficLookup != null) {
    return ficLookup.id;
  }

  if (entry.fic != null && entry.fandom != null) {
    return insertFic(
      {
        name: entry.fic,
        fandom: entry.fandom,
        ship: null,
      },
      userId,
    );
  }

  return null;
};

export const getFicById = (
  ficId: string | number,
  userId: number,
): WithId<Fic> | null => {
  const id = validateId(`${ficId}`);
  if (!id) {
    return null;
  }

  const ficLookup = select<WithId<Fic>>(
    `fic.*, min(date) as firstWritten, max(date) as lastWritten,
    SUM(count) as totalWordsWritten \
    FROM word_count JOIN fic ON word_count.fic_id = fic.id \
    WHERE fic.id = ${id} AND fic.userId = ${userId} AND word_count.userId = ${userId}`,
  );

  if (ficLookup && ficLookup.length > 0) return ficLookup[0];

  return null;
};

export const importFicForEntry = (
  entry: WithId<WordCountEntry>,
  userId: number,
): WithId<WordCountEntry> | ApiError => {
  const { id } = entry;

  if (entry.ficId != null) {
    return {
      status: 304,
      message: "This entry already has a ficId.",
    };
  }

  if (!entry.fic) {
    return {
      status: 400,
      message: `Entry #${id} has no fic.`,
    };
  }

  const ficId = findOrCreateFicForEntry(entry, userId);

  if (ficId != null) {
    const newEntry = {
      ...entry,
      ficId,
    };
    updateEntry(newEntry, userId);
    return newEntry;
  } else {
    return {
      status: 500,
      message: "Failed to create fic.",
    };
  }
};
