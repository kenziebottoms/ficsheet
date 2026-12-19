import { suite } from "node:test";
import {
  afterAll,
  afterEach,
  beforeAll,
  expect,
  inject,
  test,
  vi,
} from "vitest";
import { queryFandoms } from "./fandoms";
import { insertFic } from "./fics";
import { insertUser } from "./users";
import { sql } from "./sql";
import { insertEntry } from "./entries";

vi.mock("./config", () => {
  const [postgresRoot] = inject("templateUrl").split("/ficsheet_template");
  return {
    postgresRoot,
    databaseName: "fandoms_test",
  };
});

let userId: number;

beforeAll(async () => {
  const user = await insertUser({
    username: "fandom_test_user",
    email: "fandom_test_user@email.com",
    salt: "salt",
    hashedPassword: "hashedPassword",
  });
  userId = user.id;
});
afterEach(async () => {
  await sql`DELETE FROM entry`;
  await sql`DELETE FROM fic`;
});
afterAll(async () => {
  await sql`DELETE FROM ficsheet_user`;
});

suite("query fandoms", () => {
  test("with matching userId", async () => {
    const fic = await insertFic({
      name: "fic",
      fandom: "fandom",
      ship: null,
      userId,
    });
    await insertEntry({
      date: "2025-03-01",
      count: 100,
      ficId: fic.id,
      userId,
    });
    await insertEntry({
      date: "2026-07-01",
      count: 100,
      ficId: fic.id,
      userId,
    });
    const result = await queryFandoms({ userId });
    expect(result).toEqual([
      {
        name: "fandom",
        firstWritten: "2025-03-01",
        lastWritten: "2026-07-01",
        yearsWritten: "1.33",
      },
    ]);
  });
  test("with non-matching userId", async () => {
    const fic = await insertFic({
      name: "fic",
      fandom: "fandom",
      ship: null,
      userId,
    });
    await insertEntry({
      date: "2026-01-01",
      count: 100,
      ficId: fic.id,
      userId,
    });
    const result = await queryFandoms({ userId: -1 });
    expect(result).toEqual([]);
  });
  test("with start date", async () => {
    const fic = await insertFic({
      name: "fic",
      fandom: "fandom",
      ship: null,
      userId,
    });
    await insertEntry({
      date: "2026-03-01",
      count: 100,
      ficId: fic.id,
      userId,
    });
    await insertEntry({
      date: "2026-03-02",
      count: 120,
      ficId: fic.id,
      userId,
    });
    await insertEntry({
      date: "2026-03-03",
      count: 130,
      ficId: fic.id,
      userId,
    });
    const result = await queryFandoms({ startDate: "2026-03-02", userId });
    expect(result).toEqual([
      {
        name: "fandom",
        firstWritten: "2026-03-02",
        lastWritten: "2026-03-03",
        yearsWritten: "0.00",
      },
    ]);
  });
  test("with end date", async () => {
    const fic = await insertFic({
      name: "fic",
      fandom: "fandom",
      ship: null,
      userId,
    });
    await insertEntry({
      date: "2026-03-01",
      count: 100,
      ficId: fic.id,
      userId,
    });
    await insertEntry({
      date: "2026-03-02",
      count: 120,
      ficId: fic.id,
      userId,
    });
    await insertEntry({
      date: "2026-03-03",
      count: 130,
      ficId: fic.id,
      userId,
    });
    const result = await queryFandoms({ endDate: "2026-03-02", userId });
    expect(result).toEqual([
      {
        name: "fandom",
        firstWritten: "2026-03-01",
        lastWritten: "2026-03-02",
        yearsWritten: "0.00",
      },
    ]);
  });
});
