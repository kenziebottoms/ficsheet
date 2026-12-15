import {
  beforeAll,
  afterEach,
  expect,
  test,
  suite,
  afterAll,
  inject,
  vi,
} from "vitest";

import { insertEntry, queryEntries } from "./entries";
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
  test("overwrites supplied ID instead of overwriting entry", async () => {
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
  });
});
suite("queryEntries", () => {
  test("empty criteria", async () => {
    await insertEntry({
      count: 150,
      date: "2026-01-01",
      ficId,
      userId,
    });
    const allEntries = await queryEntries();
    expect(allEntries).toMatchObject([
      {
        count: 150,
        date: "2026-01-01",
        ficId,
      },
    ]);
  });
  test("with non-matching user ID", async () => {
    const entries = await queryEntries({ userId });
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
});
