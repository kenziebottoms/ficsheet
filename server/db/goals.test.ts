import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  inject,
  suite,
  test,
  vi,
} from "vitest";
import _ from "lodash";

import type { Goal, WithId } from "../../src/types";

import { deleteGoal, insertGoal, queryGoals, updateGoal } from "./goals";
import { insertUser } from "./users";
import { insertFic } from "./fics";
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

suite("deleteFic", () => {
  test("happy path", async () => {
    const entry = await insertGoal({
      name: "goal",
      fandom: "fandom",
      targetWordCount: 100,
      color: "emerald",
      userId,
      startDate: "2026-02-06",
    });
    expect(entry).toEqual({
      id: entry.id,
      ficId: null,
      color: "emerald",
      endDate: null,
      fandom: "fandom",
      name: "goal",
      ship: null,
      startDate: "2026-02-06",
      targetWordCount: 100,
    });

    const itemsDeleted = await deleteGoal({
      id: entry.id,
      userId,
    });
    expect(itemsDeleted).toEqual(1);

    const allGoals = await queryGoals({ userId });
    expect(allGoals).toEqual([]);
  });
  test("mitmatched user ID", async () => {
    const entry = await insertGoal({
      name: "goal",
      fandom: "fandom",
      targetWordCount: 100,
      color: "emerald",
      userId,
      startDate: "2026-02-06",
    });
    expect(entry).toEqual({
      id: entry.id,
      ficId: null,
      color: "emerald",
      endDate: null,
      fandom: "fandom",
      name: "goal",
      ship: null,
      startDate: "2026-02-06",
      targetWordCount: 100,
    });

    const itemsDeleted = await deleteGoal({
      id: entry.id,
      userId: -1,
    });
    expect(itemsDeleted).toEqual(0);

    const allGoals = await queryGoals({ userId });
    expect(allGoals).toEqual([
      {
        id: entry.id,
        userId,
        ficId: null,
        color: "emerald",
        endDate: null,
        fandom: "fandom",
        name: "goal",
        ship: null,
        startDate: "2026-02-06",
        targetWordCount: 100,
      },
    ]);
  });
  test("mitmatched ID", async () => {
    const entry = await insertGoal({
      name: "goal",
      fandom: "fandom",
      targetWordCount: 100,
      color: "emerald",
      userId,
      startDate: "2026-02-06",
    });
    expect(entry).toEqual({
      id: entry.id,
      ficId: null,
      color: "emerald",
      endDate: null,
      fandom: "fandom",
      name: "goal",
      ship: null,
      startDate: "2026-02-06",
      targetWordCount: 100,
    });

    const itemsDeleted = await deleteGoal({
      id: -1,
      userId,
    });
    expect(itemsDeleted).toEqual(0);

    const allGoals = await queryGoals({ userId });
    expect(allGoals).toEqual([
      {
        id: entry.id,
        userId,
        ficId: null,
        color: "emerald",
        endDate: null,
        fandom: "fandom",
        name: "goal",
        ship: null,
        startDate: "2026-02-06",
        targetWordCount: 100,
      },
    ]);
  });
});

suite("queryGoals", () => {
  test("with matching user ID", async () => {
    await insertGoal({
      targetWordCount: 150,
      startDate: "2026-01-01",
      endDate: "2026-01-31",
      userId,
      name: "name",
      color: "pink",
      ficId: null,
      ship: null,
      fandom: null,
    });
    const goals = await queryGoals({ userId });
    expect(goals).toMatchObject([
      {
        targetWordCount: 150,
        startDate: "2026-01-01",
        endDate: "2026-01-31",
        userId,
        name: "name",
        color: "pink",
        ficId: null,
        ship: null,
        fandom: null,
      },
    ]);
  });
  test("with non-matching user ID", async () => {
    await insertGoal({
      targetWordCount: 150,
      startDate: "2026-01-01",
      endDate: "2026-01-31",
      userId,
      name: "name",
      color: "pink",
      ficId: null,
      ship: null,
      fandom: null,
    });
    const goals = await queryGoals({ userId: -1 });
    expect(goals).toMatchObject([]);
  });
  suite("with dates", () => {
    beforeEach(async () => {
      await insertGoal({
        name: "start 25 to end 25",
        targetWordCount: 693,
        startDate: "2025-01-01",
        endDate: "2025-12-31",
        color: "pink",
        userId,
      });
      await insertGoal({
        name: "mid 25 to mid 26",
        targetWordCount: 620,
        startDate: "2025-06-01",
        endDate: "2026-06-01",
        color: "emerald",
        userId,
      });
      await insertGoal({
        name: "start 26 to end 26",
        targetWordCount: 620,
        startDate: "2026-01-01",
        endDate: "2026-12-31",
        color: "emerald",
        userId,
      });
      await insertGoal({
        name: "mid 26 to mid 27",
        targetWordCount: 620,
        startDate: "2026-06-01",
        endDate: "2027-08-01",
        color: "emerald",
        userId,
      });
      await insertGoal({
        name: "start 27 to end 27",
        targetWordCount: 620,
        startDate: "2027-01-01",
        endDate: "2027-12-31",
        color: "lime",
        userId,
      });
    });
    test("with start date", async () => {
      const goals = await queryGoals({
        startDate: "2026-01-01",
        userId,
      });
      expect(goals).toMatchObject([
        { name: "mid 25 to mid 26" },
        { name: "start 26 to end 26" },
        { name: "mid 26 to mid 27" },
        { name: "start 27 to end 27" },
      ]);
    });
    test("with end date", async () => {
      const goals = await queryGoals({
        endDate: "2026-12-31",
        userId,
      });
      expect(goals).toMatchObject([
        { name: "start 25 to end 25" },
        { name: "mid 25 to mid 26" },
        { name: "start 26 to end 26" },
        { name: "mid 26 to mid 27" },
      ]);
    });
    test("start and end dates", async () => {
      const goals = await queryGoals({
        startDate: "2026-01-01",
        endDate: "2026-12-31",
        userId,
      });
      expect(goals).toMatchObject([
        { name: "mid 25 to mid 26" },
        { name: "start 26 to end 26" },
        { name: "mid 26 to mid 27" },
      ]);
    });
  });
  suite("ordering", () => {
    beforeEach(async () => {
      await insertGoal({
        name: "alpha",
        targetWordCount: 693,
        startDate: "2026-01-01",
        endDate: "2026-03-31",
        color: "pink",
        userId,
      });
      await insertGoal({
        name: "beta",
        targetWordCount: 10000,
        startDate: "2026-06-01",
        endDate: "2026-07-31",
        color: "orange",
        userId,
      });
      await insertGoal({
        name: "charlie",
        targetWordCount: 800,
        startDate: "2025-01-01",
        endDate: "2025-12-31",
        color: "lime",
        userId,
      });
    });
    test("name asc", async () => {
      const goals = await queryGoals({
        userId,
        orderBy: "name",
        sortDirection: "DESC",
      });
      expect(goals).toMatchObject([
        { name: "charlie" },
        { name: "beta" },
        { name: "alpha" },
      ]);
    });
    test("start date desc", async () => {
      const goals = await queryGoals({
        userId,
        orderBy: "startDate",
        sortDirection: "DESC",
      });
      expect(goals).toMatchObject([
        { name: "beta" },
        { name: "alpha" },
        { name: "charlie" },
      ]);
    });
    test("target word count desc", async () => {
      const goals = await queryGoals({
        userId,
        orderBy: "targetWordCount",
        sortDirection: "DESC",
      });
      expect(goals).toMatchObject([
        { name: "beta" },
        { name: "charlie" },
        { name: "alpha" },
      ]);
    });
  });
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
      await expect(() =>
        insertGoal({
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
      await expect(() =>
        insertGoal({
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

suite("updateGoal", () => {
  let original: Omit<WithId<Goal>, "totalWordsWritten">;
  beforeEach(async () => {
    original = await insertGoal({
      targetWordCount: 100,
      userId,
      name: "name",
      color: "pink",
      startDate: "2026-01-01",
    });
  });
  suite("happy path", async () => {
    test("update fic ID", async () => {
      expect(_.omit(original, "id")).toEqual({
        targetWordCount: 100,
        name: "name",
        endDate: null,
        fandom: null,
        ficId: null,
        ship: null,
        color: "pink",
        startDate: "2026-01-01",
      });

      const newFic = await insertFic({
        userId,
        name: "new fic",
        fandom: "new fandom",
        ship: "new ship",
      });

      const updated = await updateGoal({
        ...original,
        userId,
        ficId: newFic.id,
      });
      expect(updated).toEqual({
        ..._.omit(original, "userId"),
        ficId: newFic.id,
      });
    });
    test("update non-referential fields", async () => {
      expect(_.omit(original, "id")).toEqual({
        color: "pink",
        endDate: null,
        fandom: null,
        ficId: null,
        name: "name",
        ship: null,
        startDate: "2026-01-01",
        targetWordCount: 100,
      });
      const updated = await updateGoal({
        ...original,
        color: "gray",
        endDate: "2026-02-01",
        fandom: "fandom",
        name: "updated name",
        ship: "ship",
        startDate: "2026-01-15",
        targetWordCount: 150,
        userId,
      });
      expect(updated).toEqual({
        ..._.omit(original, "userId"),
        color: "gray",
        endDate: "2026-02-01",
        fandom: "fandom",
        name: "updated name",
        ship: "ship",
        startDate: "2026-01-15",
        targetWordCount: 150,
      });
    });
  });
});
