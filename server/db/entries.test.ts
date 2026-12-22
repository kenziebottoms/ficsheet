import {
  beforeAll,
  afterEach,
  expect,
  test,
  suite,
  afterAll,
  inject,
  vi,
  beforeEach,
} from "vitest";

import type { WithId, WordCountEntry } from "../../src/types";

import {
  deleteEntry,
  getAvailableYears,
  insertEntry,
  queryEntries,
  updateEntry,
} from "./entries";
import { insertFic } from "./fics";
import { insertUser } from "./users";
import { sql } from "./sql";

vi.mock("./config", () => {
  const [postgresRoot] = inject("templateUrl").split("/ficsheet_template");
  return {
    postgresRoot,
    databaseName: "entries_test",
  };
});

let ficId: number;
let userId: number;

beforeAll(async () => {
  const user = await insertUser({
    username: "entry_test_user",
    email: "entry_test_user@email.com",
    salt: "salt",
    hashedPassword: "hashedPassword",
  });
  userId = user.id;
  const fic = await insertFic({
    name: "fic_name",
    fandom: "fandom_name",
    ship: null,
    userId,
  });
  ficId = fic.id;
});
afterEach(async () => {
  await sql`DELETE FROM entry`;
});
afterAll(async () => {
  await sql`DELETE FROM ficsheet_user`;
});

suite("deleteEntry", () => {
  test("happy path", async () => {
    const entry = await insertEntry({
      date: "2025-03-03",
      count: 622,
      ficId,
      userId,
    });

    const allEntries = await queryEntries({ userId });
    expect(allEntries).toEqual([
      {
        id: entry.id,
        date: "2025-03-03",
        count: 622,
        ficId,
        fandom: "fandom_name",
        fic: "fic_name",
        ship: null,
        userId,
      },
    ]);

    const itemsDeleted = await deleteEntry({
      id: entry.id,
      userId,
    });
    expect(itemsDeleted).toEqual(1);

    const allEntriesAgain = await queryEntries({ userId });
    expect(allEntriesAgain).toEqual([]);
  });
  test("user ID mismatch", async () => {
    const entry = await insertEntry({
      date: "2025-03-09",
      count: 602,
      ficId,
      userId,
    });
    const itemsDeleted = await deleteEntry({
      id: entry.id,
      userId: -1,
    });
    expect(itemsDeleted).toEqual(0);
    const allEntries = await queryEntries({ userId });
    expect(allEntries).toEqual([
      {
        id: entry.id,
        date: "2025-03-09",
        count: 602,
        ficId,
        fandom: "fandom_name",
        fic: "fic_name",
        ship: null,
        userId,
      },
    ]);
  });
  test("ID mismatch", async () => {
    const entry = await insertEntry({
      date: "2025-01-15",
      count: 72,
      ficId,
      userId,
    });
    const itemsDeleted = await deleteEntry({
      id: -1,
      userId,
    });
    expect(itemsDeleted).toEqual(0);
    const allEntries = await queryEntries({ userId });
    expect(allEntries).toEqual([
      {
        id: entry.id,
        date: "2025-01-15",
        count: 72,
        ficId,
        fandom: "fandom_name",
        fic: "fic_name",
        ship: null,
        userId,
      },
    ]);
  });
});

suite("queryEntries", () => {
  test("with non-matching ID", async () => {
    const entry = await queryEntries({ id: -1, userId });
    expect(entry).toMatchObject([]);
  });
  test("with matching ID", async () => {
    const result = await insertEntry({
      count: 235,
      ficId,
      userId,
      date: "2026-02-05",
    });
    await insertEntry({
      count: 162,
      ficId,
      userId,
      date: "2026-02-15",
    });
    const entry = await queryEntries({ id: result.id, userId });
    expect(entry).toMatchObject([
      {
        count: 235,
        fandom: "fandom_name",
        fic: "fic_name",
        ficId,
        ship: null,
        userId,
        date: "2026-02-05",
      },
    ]);
  });
  test("with non-matching user ID", async () => {
    await insertEntry({
      count: 62,
      ficId,
      userId,
      date: "2026-02-15",
    });
    const entries = await queryEntries({ userId: userId + 1 });
    expect(entries).toMatchObject([]);
  });
  test("with matching user ID", async () => {
    await insertEntry({
      count: 150,
      date: "2026-01-01",
      ficId,
      userId,
    });
    const entries = await queryEntries({ userId });
    expect(entries).toMatchObject([
      {
        count: 150,
        date: "2026-01-01",
        ficId,
        fic: "fic_name",
        ship: null,
        fandom: "fandom_name",
        userId,
      },
    ]);
  });
  test("with start date", async () => {
    await insertEntry({
      count: 126,
      date: "2026-10-01",
      ficId,
      userId,
    });
    await insertEntry({
      count: 150,
      date: "2026-10-02",
      ficId,
      userId,
    });
    await insertEntry({
      count: 162,
      date: "2026-10-03",
      ficId,
      userId,
    });
    const entries = await queryEntries({ userId, startDate: "2026-10-02" });
    expect(entries).toMatchObject([
      {
        count: 150,
        date: "2026-10-02",
        fandom: "fandom_name",
        fic: "fic_name",
        ficId,
        ship: null,
        userId,
      },
      {
        count: 162,
        date: "2026-10-03",
        fandom: "fandom_name",
        fic: "fic_name",
        ficId,
        ship: null,
        userId,
      },
    ]);
  });
  test("with end date", async () => {
    await insertEntry({
      count: 126,
      date: "2026-10-01",
      ficId,
      userId,
    });
    await insertEntry({
      count: 150,
      date: "2026-10-02",
      ficId,
      userId,
    });
    await insertEntry({
      count: 162,
      date: "2026-10-03",
      ficId,
      userId,
    });
    const entries = await queryEntries({ userId, endDate: "2026-10-02" });
    expect(entries).toMatchObject([
      {
        count: 126,
        date: "2026-10-01",
        fandom: "fandom_name",
        fic: "fic_name",
        ficId,
        ship: null,
        userId,
      },
      {
        count: 150,
        date: "2026-10-02",
        fandom: "fandom_name",
        fic: "fic_name",
        ficId,
        ship: null,
        userId,
      },
    ]);
  });
  suite("ordering", () => {
    beforeEach(async () => {
      await insertEntry({
        date: "2026-01-01",
        userId,
        ficId,
        count: 100,
      });
      await insertEntry({
        date: "2026-03-01",
        userId,
        ficId,
        count: 11,
      });
      await insertEntry({
        date: "2026-02-06",
        userId,
        ficId,
        count: 631,
      });
    });
    test("date ascending", async () => {
      const entries = await queryEntries({
        userId,
        orderBy: "entry.date",
        sortDirection: "ASC",
      });
      const expected = [
        {
          count: 100,
          date: "2026-01-01",
          fandom: "fandom_name",
          fic: "fic_name",
          ship: null,
          userId,
          ficId,
        },
        {
          count: 631,
          date: "2026-02-06",
          fandom: "fandom_name",
          fic: "fic_name",
          ship: null,
          userId,
          ficId,
        },
        {
          count: 11,
          date: "2026-03-01",
          fandom: "fandom_name",
          fic: "fic_name",
          ship: null,
          userId,
          ficId,
        },
      ];
      expect(entries).toMatchObject(expected);
    });
    test("id descending", async () => {
      const entries = await queryEntries({
        userId,
        orderBy: "entry.id",
        sortDirection: "DESC",
      });
      const expected = [
        {
          count: 631,
          date: "2026-02-06",
          fandom: "fandom_name",
          fic: "fic_name",
          ship: null,
          userId,
          ficId,
        },
        {
          count: 11,
          date: "2026-03-01",
          fandom: "fandom_name",
          fic: "fic_name",
          ship: null,
          userId,
          ficId,
        },
        {
          count: 100,
          date: "2026-01-01",
          fandom: "fandom_name",
          fic: "fic_name",
          ship: null,
          userId,
          ficId,
        },
      ];
      expect(entries).toMatchObject(expected);
    });
  });
});

suite("getAvailableYears", () => {
  test("with no matching entries", async () => {
    await insertEntry({
      date: "2025-03-31",
      count: 101,
      ficId,
      userId,
    });
    expect(await getAvailableYears(userId + 1)).toEqual([]);
  });
  test("with matching entries", async () => {
    await insertEntry({
      date: "2025-03-31",
      count: 101,
      ficId,
      userId,
    });
    await insertEntry({
      date: "2026-10-31",
      count: 31,
      ficId,
      userId,
    });
    expect(await getAvailableYears(userId)).toEqual([2026, 2025]);
  });
});

suite("insertEntry", () => {
  test("happy path", async () => {
    const result = await insertEntry({
      count: 150,
      date: "2026-01-01",
      ficId,
      userId,
    });
    expect(result).toMatchObject({
      count: 150,
      date: "2026-01-01",
      ficId,
    });
  });
  test("when provided an entry with an ID, ignore ID and create new entry", async () => {
    const result = await insertEntry({
      id: 1,
      count: 150,
      date: "2026-01-01",
      ficId,
      userId,
    });
    expect(result).toMatchObject({
      count: 150,
      date: "2026-01-01",
      ficId,
      id: result.id,
    });
  });
  suite("sad path", async () => {
    test("invalid user ID", async () => {
      await expect(() =>
        insertEntry({
          count: 150,
          date: "2026-01-01",
          ficId,
          userId: userId + 1,
        }),
      ).rejects.toThrow(
        'insert or update on table "entry" violates foreign key constraint "entry_userId_fkey"',
      );
    });
    test("invalid fic ID", async () => {
      await expect(() =>
        insertEntry({
          count: 150,
          date: "2026-01-01",
          ficId: ficId + 1,
          userId,
        }),
      ).rejects.toThrow(
        'insert or update on table "entry" violates foreign key constraint "entry_ficId_fkey"',
      );
    });
    // TODO: how to restrict this in the insert?
    test.fails("with someone else's fic", async () => {
      const otherUser = await insertUser({
        username: "otherUser",
        email: "otherUser@mail.com",
        hashedPassword: "",
        salt: "",
      });
      const otherFic = await insertFic({
        userId: otherUser.id,
        name: "other fic",
        fandom: "other fandom",
        ship: "other ship",
      });
      await expect(() =>
        insertEntry({
          date: "2026-01-07",
          count: 80,
          ficId: otherFic.id,
          userId,
        }),
      ).rejects.toThrow();
    });
  });
});

suite("updateEntry", () => {
  let original: WithId<WordCountEntry>;
  beforeEach(async () => {
    original = await insertEntry({
      count: 100,
      ficId,
      userId,
      date: "2026-01-06",
    });
  });
  test("happy path", async () => {
    expect(original).toEqual({
      id: original.id,
      count: 100,
      ficId,
      date: "2026-01-06",
    });

    const newFic = await insertFic({
      userId,
      name: "new fic",
      fandom: "new fandom",
      ship: "new ship",
    });

    const updated = await updateEntry({
      id: original.id,
      date: "2026-01-07",
      count: 80,
      ficId: newFic.id,
      userId,
    });
    expect(updated).toEqual({
      id: original.id,
      date: "2026-01-07",
      count: 80,
      ficId: newFic.id,
    });
  });
  test("silently refuse to change the userId", async () => {
    const otherUser = await insertUser({
      username: "some_guy",
      email: "some_guy@mail.com",
      hashedPassword: "",
      salt: "",
    });
    await updateEntry({
      ...original,
      userId: otherUser.id,
    });
    const entriesByOtherUser = await queryEntries({ userId: otherUser.id });
    const entriesByUser = await queryEntries({ userId });
    expect(entriesByOtherUser).toEqual([]);
    expect(entriesByUser).toEqual([
      {
        id: original.id,
        date: "2026-01-06",
        count: 100,
        ficId,
        fic: "fic_name",
        fandom: "fandom_name",
        ship: null,
        userId,
      },
    ]);
  });
  suite("sad path", async () => {
    test("invalid fic ID", async () => {
      await expect(() =>
        updateEntry({
          id: original.id,
          date: "2026-01-07",
          count: 80,
          ficId: -1,
          userId,
        }),
      ).rejects.toThrow(
        'insert or update on table "entry" violates foreign key constraint "entry_ficId_fkey"',
      );
    });
  });
});
