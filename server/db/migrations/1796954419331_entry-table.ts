import { PgType, type MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable(
    "entry",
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

      // others, alphabetical
      wordCount: {
        type: PgType.INTEGER,
        notNull: true,
      },
      date: {
        // in ISO 8601 format: 'YYYY-MM-DD'
        type: PgType.DATE,
        notNull: true,
      },
      fandom: {
        type: PgType.TEXT,
        notNull: true,
      },
      ficId: {
        type: PgType.INTEGER,
        notNull: true,
        references: '"fic"',
        // prevent deleting the fic if they have data in this table
        onDelete: "RESTRICT",
      },
    },
    {
      comment: "Daily word count entries.",
      ifNotExists: true,
    },
  );
  pgm.createIndex("entry", "userId");
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("entry", { ifExists: true });
}
