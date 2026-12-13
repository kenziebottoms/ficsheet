import { beforeAll, afterEach, expect, suite, test } from "vitest";

import { insertUser, selectUsers } from "./users";
import { sql } from "./sql";

const cleanUp = async () => {
  await sql`
    DELETE FROM ficsheet_user
  `;
};

beforeAll(async () => {
  await cleanUp();
});
afterEach(async () => {
  await cleanUp();
});

suite("read", () => {
  test("gets empty user list", async () => {
    const user = await selectUsers();
    await expect(user).toMatchObject([]);
  });
});

suite("create", () => {
  test("inserts user then gets all users", async () => {
    const userPayload = {
      username: "test_username",
      email: "test@user.com",
      hashedPassword: "hashedPassword",
      salt: "salt",
    };
    const newUser = await insertUser(userPayload);
    await expect(newUser).toMatchObject({
      username: userPayload.username,
      email: userPayload.email,
    });
    const allUsers = await selectUsers();
    await expect(allUsers).toMatchObject([
      {
        username: userPayload.username,
        email: userPayload.email,
      },
    ]);
  });
  test("inserts users with same email", async () => {
    const email = "same@email.com";
    await insertUser({
      username: "username1",
      email,
      hashedPassword: "hashedPassword",
      salt: "salt",
    });
    await expect(() =>
      insertUser({
        username: "username2",
        email,
        hashedPassword: "hashedPassword",
        salt: "salt",
      }),
    ).rejects.toThrow(
      'duplicate key value violates unique constraint "ficsheet_user_email_key"',
    );
  });
  test("inserts users with same username", async () => {
    const username = "username";
    await insertUser({
      username,
      email: "email1@user.com",
      hashedPassword: "hashedPassword",
      salt: "salt",
    });
    await expect(() =>
      insertUser({
        username,
        email: "email2@user.com",
        hashedPassword: "hashedPassword",
        salt: "salt",
      }),
    ).rejects.toThrow(
      'duplicate key value violates unique constraint "ficsheet_user_username_key"',
    );
  });
});
