import { beforeAll, afterEach, expect, test, suite, afterAll } from "vitest";

import { insertUser } from "./users";
import { sql } from "./sql";
import { insertFic, queryFics } from "./fics";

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
  await sql`DELETE from ficsheet_user WHERE username = 'fic_test_user'`;
});

suite("queryFics", () => {
  test("empty criteria, empty database", async () => {
    const user = await queryFics();
    await expect(user).toMatchObject([]);
  });
  test("empty criteria, non-empty database", async () => {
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
    console.log("insertingfic", {
      name: "name",
      fandom: "fandom",
      ship: null,
      userId: userId as number,
    });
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
});
