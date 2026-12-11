import { PgType, type MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable(
    "fic",
    {
      // primary key, autoincrement
      id: "id",
      // foreign key
      userId: {
        type: PgType.INTEGER,
        notNull: true,
        references: '"ficsheet_user"',
        // delete corresponding data in this table if a user is deleted
        onDelete: "CASCADE",
      },

      // other, alphabetical
      fandom: {
        type: PgType.TEXT,
        notNull: true,
      },
      name: {
        type: PgType.TEXT,
        notNull: true,
      },
      ship: { type: PgType.TEXT },
    },
    {
      comment: "Fanfics or writing projects.",
      ifNotExists: true,
    },
  );
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("fic", { ifExists: true });
}
