import { runner, type RunnerOption } from "node-pg-migrate";

import { db, insertEntry } from "./queries.ts";
import seedEntries from "./seedData.ts";

export const createTables = () => {
  console.log("creating tables");
  db.exec(`
    CREATE TABLE IF NOT EXISTS word_count (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      date TEXT NOT NULL,
      count INTEGER NOT NULL,
      fic TEXT NOT NULL,
      fandom TEXT NOT NULL,
      fic_id INTEGER,
      userId INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS fic (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      name TEXT NOT NULL,
      fandom TEXT NOT NULL,
      ship TEXT,
      userId INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS goal (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT,
      fic_id INTEGER,
      fandom TEXT,
      ship TEXT,
      target_word_count INTEGER NOT NULL,
      color TEXT NOT NULL,
      userId INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS user (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      salt TEXT UNIQUE NOT NULL,
      hashed_password TEXT NOT NULL
    ) STRICT;
  `);
  console.log("tables created");
};

export const dropTables = () => {
  console.log("dropping tables");
  db.exec(`
    DROP TABLE IF EXISTS word_count;
    DROP TABLE IF EXISTS fic;
    DROP TABLE IF EXISTS goal;
    DROP TABLE IF EXISTS user;
  `);
};

export const seedTables = () => {
  seedEntries.forEach(insertEntry);
};

export const runMigrations = async (
  options: Partial<RunnerOption> & { databaseUrl: string },
) => {
  console.log(`running migrations... (${options.direction})`);
  await runner({
    migrationsTable: "pgmigrations",
    dir: "db/migrations",
    direction: "up",
    ...options,
  });
  console.log("migrations finished");
};

export const rebuildDb = async (
  options: Partial<RunnerOption> & { databaseUrl: string },
) => {
  console.log("resetting db");
  await runMigrations({ ...options, direction: "down" });
  await runMigrations({ ...options, direction: "up" });
};
