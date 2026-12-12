import { afterAll, beforeAll, expect, test } from "vitest";

import { insertUser, selectUsers } from "./queries";
import { sql } from "./sql";
import { afterEach } from "node:test";

const cleanUp = () => {
  return sql`
    DELETE FROM ficsheet_user
  `;
};

beforeAll(async () => {
  await cleanUp();
});
afterEach(async () => {
  await cleanUp();
});

test("gets empty user list", async () => {
  const user = await selectUsers();
  await expect(user).toMatchObject([]);
});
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
