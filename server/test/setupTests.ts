import { vi } from "vitest";
import { inject } from "vitest";
import postgres from "postgres";

vi.mock("../db/sql.ts", () => {
  console.log(`connecting to test db...`);
  /**
   * use testcontainer connection string from vitest context
   * (set in ./globalSetup#setup)
   */
  const sql = postgres(inject("databaseUrl"), { prepare: false });
  console.log("...guess it worked!");
  return { sql };
});
