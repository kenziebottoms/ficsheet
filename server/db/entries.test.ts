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

let ficId: number | undefined;
let userId: number | undefined;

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
    userId: userId as number,
  });
  ficId = fic.id;
});
afterEach(async () => {
  await sql`DELETE FROM entry`;
});
afterAll(async () => {
  await sql`DELETE FROM ficsheet_user`;
});

suite("queryEntries", () => {
  test("empty criteria", async () => {
    const result = await insertEntry({
      count: 150,
      date: "2026-01-01",
      ficId,
      userId: userId as number,
    });
    expect(result).toMatchObject({
      count: 150,
      date: "2026-01-01",
      ficId,
    });
  });
  test("with user ID", async () => {
    const otherUser = await insertUser({
      username: "other_username",
      email: "other_username@mail.com",
      hashedPassword: "",
      salt: "",
    });
    const otherFic = await insertFic({
      userId: otherUser.id,
      fandom: "other fandom",
      ship: "ship",
      name: "other fic name",
    });
    await insertEntry({
      count: 100,
      date: "2026-01-01",
      ficId: otherFic.id,
      userId: otherUser.id,
    });
    await insertEntry({
      count: 150,
      date: "2026-01-01",
      ficId,
      userId: userId as number,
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
        userId: userId as number,
      },
    ]);
  });
});
