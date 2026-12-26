import { runner, type RunnerOption } from "node-pg-migrate";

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
