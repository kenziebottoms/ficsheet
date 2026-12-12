import { sql } from "./sql.ts";

import type { UserWithPassword } from "../types.ts";
import type { User, WithId } from "../../src/types";

export const selectUsers = () =>
  sql<WithId<User>[]>`SELECT id, username, email FROM ficsheet_user`;

export const insertUser = async (
  user: UserWithPassword,
): Promise<WithId<User>> => {
  const { username, email, hashedPassword, salt } = user;
  const newUser: WithId<User>[] = await sql`
    INSERT INTO ficsheet_user
      (username, email, "hashedPassword", salt)
    VALUES
      (${username}, ${email}, ${hashedPassword}, ${salt})
    RETURNING id, username, email
  `;
  if (!newUser.length) {
    throw new Error("There was a problem inserting the user.");
  }
  return newUser[0];
};
