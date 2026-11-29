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
import type { ApiError, UserWithPassword } from "../types.ts";

export const db = new DatabaseSync("ficsheet.sqlite");

export const selectEntries = (
  whereClause = "",
  userId: number,
): WithId<WordCountEntry>[] => {
  const entries = select<WithId<WordCountEntry>>(
    `word_count.id, word_count.userId, date, fic_id as ficId, IIF(fic_id, fic_table.name, word_count.fic) as fic, IIF(fic_id, fic_table.ship, null) as ship, IIF(fic_id, fic_table.fandom, word_count.fandom) as fandom, count from word_count LEFT JOIN fic as fic_table ON fic_table.id = fic_id ${whereClause ? `${whereClause} AND word_count.user_id = ${userId}` : `WHERE word_count.user_id = ${userId}`}`,
  );
  return entries;
};
export const selectGoals = (
  whereClause = "",
  orderClause = "ORDER BY goal.start_date ASC",
): WithId<Goal>[] => {
  const goals = select<WithId<Goal>>(
    `goal.id, goal.userId, goal.name, goal.color, goal.fic_id AS ficId, \
    goal.fandom, goal.ship, goal_fic.name as fic, \
    goal.start_date as startDate, goal.end_date as endDate, \
    goal.target_word_count as targetWordCount, \
    COALESCE(SUM(word_counts.[count]), 0) AS totalWordsWritten \
    FROM goal \
    LEFT JOIN fic goal_fic ON goal_fic.id = goal.fic_id \
    LEFT JOIN ( \
      SELECT [count], date, fic_id, fic.fandom, fic.ship \
      FROM word_count \
      JOIN fic ON fic.id = word_count.fic_id \
    ) word_counts ON ( \
      (word_counts.date >= goal.start_date) \
      AND (goal.end_date IS NULL OR word_counts.date <= goal.end_date) \
      AND (goal.fic_id IS NULL OR goal.fic_id = word_counts.fic_id) \
      AND (goal.fandom IS NULL OR goal.fandom = word_counts.fandom) \
      AND (goal.ship IS NULL OR goal.ship = word_counts.ship) \
    ) \
    ${whereClause} \
    GROUP BY goal.id \
    HAVING (goal.end_date IS NOT NULL OR totalWordsWritten < targetWordCount )\
    ${orderClause};`,
  );
  return goals;
};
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

export const selectAvailableYears = (): number[] => {
  const data = select<{ year: string }>(
    `DISTINCT strftime('%Y', date) as year FROM word_count ORDER BY year DESC`,
  );
  return data.map(({ year }) => parseInt(year, 10));
};

export const getEntry = (
  id: string | number,
  userId: number,
): WithId<WordCountEntry> | null => {
  const entry = selectEntries(`where word_count.id = ${id}`, userId);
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

export const insertGoal = (goal: Goal): WithId<Goal> => {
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
    `INSERT INTO goal (name, start_date, end_date, fandom, fic_id, ship, target_word_count, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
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
  );
  return {
    ...goal,
    id: result.lastInsertRowid as number,
  };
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

export const updateGoal = (goal: WithId<Goal>): WithId<Goal> => {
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
    `UPDATE goal SET name = ?, start_date = ?, end_date = ?, fandom = ?, fic_id = ?, ship = ?, target_word_count = ?, color = ? WHERE id = ?;`,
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
  );
  return goal;
};

export const getEntriesByYear = (
  year: number | string | null,
  orderClause = "ORDER BY date ASC",
  userId: number,
) => selectEntries(`${getYearlyWhereClause(year)} ${orderClause};`, userId);
export const getFandomsByYear = (year?: number | string) =>
  select<Fandom>(`fic.fandom as name, min(date) as firstWritten, max(date) as lastWritten,
    SUM(count) as totalWordsWritten \
    FROM word_count JOIN fic ON word_count.fic_id = fic.id \
    ${getYearlyWhereClause(year)} GROUP BY fic.fandom ORDER BY fic.fandom ASC`);
export const getFicsByYear = (year?: number | string) =>
  select<WithId<Fic>>(
    `fic.*, min(date) as firstWritten, max(date) as lastWritten,
    SUM(count) as totalWordsWritten \
    FROM word_count JOIN fic ON word_count.fic_id = fic.id \
    ${getYearlyWhereClause(year)} GROUP BY fic.id ORDER BY name ASC`,
  );
export const getGoalsByYear = (
  year: number | string | null,
  orderClause = "ORDER BY goal.start_date ASC",
) => {
  const validatedYear = validateYear(year);
  return selectGoals(
    `${getYearlyWhereClause(year, "goal.start_date")} OR (goal.start_date < '${validatedYear}-01-01' AND goal.end_date IS NULL)`,
    orderClause,
  );
};
export const getAllFics = (orderClause = `ORDER BY fic.id ASC`) =>
  select<WithId<Fic>>(`* FROM fic ${orderClause};`);
export const getAllShips = () =>
  select<Ship>(
    `ship as name, fic.fandom, SUM(count) as totalWordsWritten, min(date) as firstWritten, max(date) as lastWritten \
    from fic JOIN word_count on word_count.fic_id = fic.id WHERE ship NOT null GROUP BY ship ORDER BY totalWordsWritten DESC`,
  );
export const insertFic = (
  fic: Pick<Fic, "name" | "fandom" | "ship">,
): number | null => {
  console.log("inserting fic", fic);
  const { name, fandom, ship = null } = fic;
  const insert = db.prepare(
    `INSERT INTO fic (name, fandom, ship) VALUES (?, ?, ?)`,
  );
  const ficId = insert.run(name, fandom, ship).lastInsertRowid as number;
  return ficId;
};

export const updateFic = (fic: WithId<Fic>): WithId<Fic> => {
  console.log("updating fic", fic);
  const { id, name, fandom, ship = null } = fic;
  const insert = db.prepare(
    `UPDATE fic \
    SET name = ?, fandom = ?, ship = ?
    WHERE id = ?;`,
  );
  insert.run(name, fandom, ship, id);
  return fic;
};

export const deleteEntry = (id: string) => {
  const deleteQuery = db.prepare(`DELETE FROM word_count WHERE id = ?`);
  deleteQuery.run(id);
};
export const deleteFic = (id: string) => {
  const deleteQuery = db.prepare(`DELETE FROM fic WHERE id = ?`);
  deleteQuery.run(id);
};
export const deleteGoal = (id: string) => {
  const deleteQuery = db.prepare(`DELETE FROM goal WHERE id = ?`);
  deleteQuery.run(id);
};

export const deleteEntriesByYear = (year: string) => {
  const deleteQuery = db.prepare(
    `DELETE FROM word_count ${getYearlyWhereClause(year)}`,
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

export const getFicByTitle = (ficTitle?: string): WithId<Fic> | null => {
  if (!ficTitle) return null;
  const ficLookup = select<WithId<Fic>>(
    `* FROM fic WHERE UPPER(name) = '${ficTitle.replace(/\'/g, "''").toUpperCase()}' LIMIT 1;`,
  );
  if (!ficLookup || ficLookup.length === 0) {
    return null;
  }
  return ficLookup[0] ?? null;
};

export const findOrCreateFicForEntry = (
  entry: WordCountEntry,
): number | null => {
  const ficLookup = getFicByTitle(entry.fic);
  if (ficLookup != null) {
    return ficLookup.id;
  }

  if (entry.fic != null && entry.fandom != null) {
    return insertFic({
      name: entry.fic,
      fandom: entry.fandom,
      ship: null,
    });
  }

  return null;
};

export const getFicById = (ficId: string | number): WithId<Fic> | null => {
  const id = validateId(`${ficId}`);
  if (!id) {
    return null;
  }

  const ficLookup = select<WithId<Fic>>(
    `fic.*, min(date) as firstWritten, max(date) as lastWritten,
    SUM(count) as totalWordsWritten \
    FROM word_count JOIN fic ON word_count.fic_id = fic.id WHERE fic.id = ${id}`,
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

  const ficId = findOrCreateFicForEntry(entry);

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
