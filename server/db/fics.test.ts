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

import { insertUser } from "./users";
import { sql } from "./sql";
import { insertFic, queryFics } from "./fics";

vi.mock("./config", () => {
  const [postgresRoot] = inject("templateUrl").split("/ficsheet_template");
  return {
    postgresRoot,
    databaseName: "fics_test",
  };
});

const cleanUp = async () => {
  await sql`
    DELETE FROM fic
  `;
};

let userId: number | undefined;

beforeAll(async () => {
  await cleanUp();
  const user = await insertUser({
    username: "fic_test_user",
    email: "fic_test_user@email.com",
    salt: "salt",
    hashedPassword: "hashedPassword",
  });
  userId = user.id;
});
afterEach(async () => {
  await cleanUp();
});
afterAll(async () => {
  await sql`DELETE from ficsheet_user`;
});

suite("queryFics", () => {
  test("empty criteria", async () => {
    await insertFic({
      name: "name",
      fandom: "fandom",
      ship: null,
      userId: userId as number,
    });
    const fics = await queryFics();
    await expect(fics).toMatchObject([
      {
        name: "name",
        fandom: "fandom",
        ship: null,
        userId,
      },
    ]);
  });
  test("with matching user ID", async () => {
    await insertFic({
      name: "name",
      fandom: "fandom",
      ship: null,
      userId: userId as number,
    });
    const fics = await queryFics({ userId });
    await expect(fics).toMatchObject([
      {
        name: "name",
        fandom: "fandom",
        ship: null,
        userId,
      },
    ]);
  });
  test("with unmatching user ID", async () => {
    await insertFic({
      name: "name",
      fandom: "fandom",
      ship: null,
      userId: userId as number,
    });
    const fics = await queryFics({ userId: (userId as number) + 1 });
    await expect(fics).toMatchObject([]);
  });
});

suite("insertFic", () => {
  test("happy path", async () => {
    const fic = await insertFic({
      name: "name",
      fandom: "fandom",
      ship: null,
      userId: userId as number,
    });
    await expect(fic).toMatchObject({
      name: "name",
      fandom: "fandom",
      ship: null,
    });
  });
  test("user not found", async () => {
    await expect(
      async () =>
        await insertFic({
          name: "name",
          fandom: "fandom",
          ship: null,
          userId: (userId as number) + 1,
        }),
    ).rejects.toThrow(
      'insert or update on table "fic" violates foreign key constraint "fic_userId_fkey"',
    );
  });
});
