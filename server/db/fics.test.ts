import {
  beforeAll,
  afterEach,
  expect,
  test,
  suite,
  afterAll,
  inject,
  vi,
  beforeEach,
} from "vitest";

import type { Fic, WithId } from "../../src/types";

import { insertUser } from "./users";
import { sql } from "./sql";
import { deleteFic, insertFic, queryFics, updateFic } from "./fics";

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

let userId: number;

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
  test("with matching user ID", async () => {
    await insertFic({
      name: "name",
      fandom: "fandom",
      ship: null,
      userId,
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
      userId,
    });
    const fics = await queryFics({ userId: userId + 1 });
    await expect(fics).toMatchObject([]);
  });
  suite("ordering", () => {
    beforeEach(async () => {
      await insertFic({
        name: "alpha",
        fandom: "fandom 1",
        ship: "ship 1",
        userId,
      });
      await insertFic({
        name: "charlie",
        fandom: "fandom 2",
        ship: "ship 1",
        userId,
      });
      await insertFic({
        name: "bravo",
        fandom: "fandom 2",
        ship: "ship 1",
        userId,
      });
    });
    test("name asc", async () => {
      const fics = await queryFics({
        userId,
        orderBy: "name",
        sortDirection: "ASC",
      });
      expect(fics).toMatchObject([
        { name: "alpha" },
        { name: "bravo" },
        { name: "charlie" },
      ]);
    });
    test("id desc", async () => {
      const fics = await queryFics({
        userId,
        orderBy: "id",
        sortDirection: "DESC",
      });
      expect(fics).toMatchObject([
        { name: "bravo" },
        { name: "charlie" },
        { name: "alpha" },
      ]);
    });
  });
});

suite("deleteFic", () => {
  test("happy path", async () => {
    const entry = await insertFic({
      name: "fic",
      fandom: "fandom",
      ship: "ship",
      userId,
    });

    const allFics = await queryFics({ userId });
    expect(allFics).toEqual([
      {
        id: entry.id,
        name: "fic",
        userId,
        fandom: "fandom",
        ship: "ship",
      },
    ]);

    const itemsDeleted = await deleteFic({
      id: entry.id,
      userId,
    });
    expect(itemsDeleted).toEqual(1);

    const allFicsAgain = await queryFics({ userId });
    expect(allFicsAgain).toEqual([]);
  });
  test("user ID mismatch", async () => {
    const fic = await insertFic({
      fandom: "fandom",
      ship: null,
      name: "name",
      userId,
    });
    const itemsDeleted = await deleteFic({
      id: fic.id,
      userId: -1,
    });
    expect(itemsDeleted).toEqual(0);
    const allEntries = await queryFics({ userId });
    expect(allEntries).toEqual([
      {
        id: fic.id,
        fandom: "fandom",
        name: "name",
        ship: null,
        userId,
      },
    ]);
  });
  test("ID mismatch", async () => {
    const fic = await insertFic({
      name: "fic",
      ship: "ship",
      fandom: "fandom",
      userId,
    });
    const itemsDeleted = await deleteFic({
      id: -1,
      userId,
    });
    expect(itemsDeleted).toEqual(0);
    const allFics = await queryFics({ userId });
    expect(allFics).toEqual([
      {
        id: fic.id,
        fandom: "fandom",
        name: "fic",
        ship: "ship",
        userId,
      },
    ]);
  });
});

suite("insertFic", () => {
  test("happy path", async () => {
    const fic = await insertFic({
      name: "name",
      fandom: "fandom",
      ship: null,
      userId,
    });
    await expect(fic).toMatchObject({
      name: "name",
      fandom: "fandom",
      ship: null,
    });
  });
  test("user not found", async () => {
    await expect(() =>
      insertFic({
        name: "name",
        fandom: "fandom",
        ship: null,
        userId: userId + 1,
      }),
    ).rejects.toThrow(
      'insert or update on table "fic" violates foreign key constraint "fic_userId_fkey"',
    );
  });
});

suite("updateFic", () => {
  let original: WithId<Fic>;
  beforeEach(async () => {
    original = await insertFic({
      fandom: "fandom",
      name: "name",
      ship: null,
      userId,
    });
  });
  test("happy path", async () => {
    expect(original).toEqual({
      id: original.id,
      fandom: "fandom",
      name: "name",
      ship: null,
    });

    const updated = await updateFic({
      id: original.id,
      userId,
      fandom: "fandom2",
      ship: "ship",
      name: "new name",
    });
    expect(updated).toEqual({
      id: original.id,
      fandom: "fandom2",
      ship: "ship",
      name: "new name",
    });
  });
  test("silently refuse to change the userId", async () => {
    const otherUser = await insertUser({
      username: "some_guy",
      email: "some_guy@mail.com",
      hashedPassword: "",
      salt: "",
    });
    await updateFic({
      ...original,
      userId: otherUser.id,
    });
    const ficsByOtherUser = await queryFics({ userId: otherUser.id });
    const ficsByUser = await queryFics({ userId });
    expect(ficsByOtherUser).toEqual([]);
    expect(ficsByUser).toEqual([
      {
        id: original.id,
        fandom: "fandom",
        name: "name",
        ship: null,
        userId,
      },
    ]);
  });
});
