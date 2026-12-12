import { PgType, type MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable(
    // Why not "user"? That's a reserved postgres table name.
    "ficsheet_user",
    {
      // primary key, autoincrement
      id: "id",

      // others, alphabetical
      email: {
        unique: true,
        type: `${PgType.VARCHAR}(100)`,
      },
      hashedPassword: { type: PgType.TEXT },
      salt: { type: PgType.TEXT },
      username: {
        unique: true,
        type: `${PgType.VARCHAR}(100)`,
      },
    },
    {
      comment: "Ficsheet users registered with their email.",
      ifNotExists: true,
    },
  );
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("ficsheet_user", { ifExists: true });
}
