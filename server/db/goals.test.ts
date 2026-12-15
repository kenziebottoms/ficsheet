import {
  afterAll,
  afterEach,
  beforeAll,
  expect,
  inject,
  suite,
  test,
  vi,
} from "vitest";
import { insertGoal } from "./goals";
import { insertUser } from "./users";
import { sql } from "./sql";

vi.mock("./config", () => {
  const [postgresRoot] = inject("templateUrl").split("/ficsheet_template");
  return {
    postgresRoot,
    databaseName: "goals_test",
  };
});

let userId: number;

beforeAll(async () => {
  const user = await insertUser({
    username: "entry_test_user",
    email: "entry_test_user@email.com",
    salt: "salt",
    hashedPassword: "hashedPassword",
  });
  userId = user.id;
});
afterEach(async () => {
  await sql`DELETE FROM goal`;
});
afterAll(async () => {
  await sql`DELETE FROM ficsheet_user`;
});

suite("insertGoal", () => {
  test("happy path", async () => {
    const result = await insertGoal({
      targetWordCount: 150,
      startDate: "2026-01-01",
      endDate: "2026-01-31",
      ficId: null,
      userId,
      name: "name",
      color: "pink",
    });
    expect(result).toEqual({
      id: result.id,
      targetWordCount: 150,
      startDate: "2026-01-01",
      endDate: "2026-01-31",
      ficId: null,
      fandom: null,
      ship: null,
      name: "name",
      color: "pink",
    });
  });
});
