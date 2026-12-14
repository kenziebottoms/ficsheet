import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from "@testcontainers/postgresql";
import type { TestProject } from "vitest/node";

import { rebuildDb, runMigrations } from "../db/setup";

let container: StartedPostgreSqlContainer | undefined;

declare module "vitest" {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}

/**
 * Runs once per `vitest` invocation: start Postgres, migrate a template database.
 * @source https://encore.dev/articles/nodejs-integration-tests-postgres
 */
export default async function setup(project: TestProject) {
  console.log("starting temp PostgreSqlContainer");
  container = await new PostgreSqlContainer("postgres:19-alpine").start();
  const databaseUrl = container.getConnectionUri();
  project.provide("databaseUrl", databaseUrl);

  await runMigrations({ databaseUrl, direction: "up" });

  project.onTestsRerun(async () => {
    rebuildDb({ databaseUrl });
  });

  return async () => {
    await runMigrations({ databaseUrl, direction: "down" });

    console.log("stopping temp PostgreSqlContainer");
    await container?.stop();
  };
}
