import { afterEach, expect, test, suite, vi, inject } from "vitest";

import { insertUser, queryUsers } from "./users";
import { sql } from "./sql";

vi.mock("./config", () => {
  const [postgresRoot] = inject("templateUrl").split("/ficsheet_template");
  return {
    postgresRoot,
    databaseName: "users_test",
  };
});

const cleanUp = async () => {
  await sql`DELETE FROM ficsheet_user`;
};

afterEach(async () => {
  await cleanUp();
});

suite("queryUsers", () => {
  test("empty criteria", async () => {
    await insertUser({
      username: "username1",
      email: "username1@mail.com",
      hashedPassword: "hashedPassword",
      salt: "salt",
    });
    await insertUser({
      username: "username2",
      email: "username2@mail.com",
      hashedPassword: "hashedPassword",
      salt: "salt",
    });
    const users = await queryUsers();
    await expect(
      users.find((user) => user.username === "username1"),
    ).toMatchObject({
      username: "username1",
      email: "username1@mail.com",
    });
    await expect(
      users.find((user) => user.username === "username2"),
    ).toMatchObject({
      username: "username2",
      email: "username2@mail.com",
    });
  });
  test("with userId", async () => {
    const firstUser = await insertUser({
      username: "username1",
      email: "e1@mail.com",
      hashedPassword: "hashedPassword",
      salt: "salt",
    });
    await insertUser({
      username: "username2",
      email: "e2@mail.com",
      hashedPassword: "hashedPassword",
      salt: "salt",
    });
    const user = await queryUsers({ userId: firstUser.id });
    await expect(user).toMatchObject([
      {
        username: firstUser.username,
        email: firstUser.email,
      },
    ]);
  });
  test("with password", async () => {
    const payload = {
      username: "username1",
      email: "e1@mail.com",
      hashedPassword: "hashedPassword",
      salt: "salt",
    };
    const { id } = await insertUser(payload);
    const users = await queryUsers({ withPassword: true, userId: id });
    await expect(users).toMatchObject([payload]);
  });
});

suite("insertUser", () => {
  test("happy path", async () => {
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
  });

  suite("sad path", () => {
    test("foreign key violation: ficsheet_user_email_key", async () => {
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
    test("foreign key violation: ficsheet_user_username_key", async () => {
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
});
