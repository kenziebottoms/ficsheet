import { sql } from "./sql.ts";

import type { UserWithPassword } from "../types.ts";
import type { User, WithId } from "../../src/types";

const _selectUsers = ({ withPassword = false }) => {
  const columns = ["id", "username", "email"];
  if (withPassword) {
    columns.push('"hashedPassword"', "salt");
  }
  return sql<WithId<User>[]>`
    SELECT ${sql(columns)}
    FROM ficsheet_user
  `;
};
export const selectUsers = () => _selectUsers({ withPassword: false });
export const selectUsersWithPassword = () =>
  _selectUsers({ withPassword: true });

export const insertUser = async (
  user: UserWithPassword,
): Promise<WithId<User>> =>
  new Promise(async (resolve, reject) => {
    const { username, email, hashedPassword, salt } = user;
    try {
      const newUser: WithId<User>[] = await sql`
        INSERT INTO ficsheet_user
          (username, email, "hashedPassword", salt)
        VALUES
          (${username}, ${email}, ${hashedPassword}, ${salt})
        RETURNING id, username, email
      `;
      if (!newUser.length) {
        reject(new Error("There was a problem inserting the user."));
      }
      return resolve(newUser[0]);
    } catch (err: any) {
      return reject(err);
    }
  });
