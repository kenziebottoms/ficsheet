import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from "@testcontainers/postgresql";
import type { TestProject } from "vitest/node";
import postgres from "postgres";

import { runMigrations } from "../db/setup";

let container: StartedPostgreSqlContainer | undefined;

declare module "vitest" {
  export interface ProvidedContext {
    templateUrl: string;
  }
}

/**
 * Runs once per `vitest` invocation: start Postgres, migrate a template database.
 * @source https://encore.dev/articles/nodejs-integration-tests-postgres
 */
export default async function setup(project: TestProject) {
  console.log("starting temp PostgreSqlContainer");
  container = await new PostgreSqlContainer("postgres:19-alpine")
    .withDatabase("ficsheet_template")
    .start();
  const templateUrl = container.getConnectionUri();

  project.provide("templateUrl", templateUrl);

  await runMigrations({ databaseUrl: templateUrl, direction: "up" });

  console.log("setting up test tables");
  const sql = postgres(templateUrl);
  const testTables = [
    "entries_test",
    "fandoms_test",
    "fics_test",
    "goals_test",
    "users_test",
  ];
  for (let i = 0; i < testTables.length; i++) {
    console.log(`creating database ${testTables[i]}`);
    await sql`CREATE DATABASE ${sql(testTables[i])} TEMPLATE ficsheet_template`;
  }

  return async () => {
    await runMigrations({ databaseUrl: templateUrl, direction: "down" });

    for (let i = 0; i < testTables.length; i++) {
      console.log(`dropping database ${testTables[i]}`);
      await sql`DROP DATABASE ${sql(testTables[i])}`;
    }

    console.log("stopping temp PostgreSqlContainer");
    await container?.stop();
  };
}
