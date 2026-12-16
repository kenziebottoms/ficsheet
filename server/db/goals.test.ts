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
import { insertFic } from "./fics";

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
  suite("happy path", () => {
    test("overall goal", async () => {
      const result = await insertGoal({
        targetWordCount: 150,
        startDate: "2026-01-01",
        endDate: "2026-01-31",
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
    test("fic-specific goal", async () => {
      const fic = await insertFic({
        name: "fic name",
        fandom: "fandom",
        ship: null,
        userId,
      });
      const result = await insertGoal({
        targetWordCount: 150,
        startDate: "2026-01-01",
        endDate: "2026-01-31",
        userId,
        ficId: fic.id,
        name: "name",
        color: "emerald",
      });
      expect(result).toEqual({
        id: result.id,
        targetWordCount: 150,
        startDate: "2026-01-01",
        endDate: "2026-01-31",
        ficId: fic.id,
        fandom: null,
        ship: null,
        name: "name",
        color: "emerald",
      });
    });
    test("ship-specific goal", async () => {
      const result = await insertGoal({
        targetWordCount: 150,
        startDate: "2026-01-01",
        endDate: "2026-01-31",
        userId,
        ship: "ship",
        name: "name",
        color: "emerald",
      });
      expect(result).toEqual({
        id: result.id,
        targetWordCount: 150,
        startDate: "2026-01-01",
        endDate: "2026-01-31",
        ficId: null,
        fandom: null,
        ship: "ship",
        name: "name",
        color: "emerald",
      });
    });
    test("fandom-specific goal", async () => {
      const result = await insertGoal({
        targetWordCount: 150,
        startDate: "2026-01-01",
        endDate: "2026-01-31",
        userId,
        fandom: "fandom",
        name: "name",
        color: "lime",
      });
      expect(result).toEqual({
        id: result.id,
        targetWordCount: 150,
        startDate: "2026-01-01",
        endDate: "2026-01-31",
        ficId: null,
        fandom: "fandom",
        ship: null,
        name: "name",
        color: "lime",
      });
    });
  });
  suite("sad path", () => {
    test("user not found", async () => {
      await expect(
        async () =>
          await insertGoal({
            name: "name",
            targetWordCount: 100,
            startDate: "2020-02-03",
            color: "orange",
            userId: -1,
          }),
      ).rejects.toThrow(
        'insert or update on table "goal" violates foreign key constraint "goal_userId_fkey"',
      );
    });
    test("fic not found", async () => {
      await expect(
        async () =>
          await insertGoal({
            name: "name",
            targetWordCount: 100,
            startDate: "2020-02-03",
            color: "orange",
            ficId: -1,
            userId,
          }),
      ).rejects.toThrow(
        'insert or update on table "goal" violates foreign key constraint "goal_ficId_fkey"',
      );
    });
  });
});
