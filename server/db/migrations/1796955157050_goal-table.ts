import { PgType, type MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable(
    "goal",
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
      color: {
        type: PgType.TEXT,
        notNull: true,
      },
      endDate: {
        // in ISO 8601 format: 'YYYY-MM-DD'
        type: PgType.DATE,
      },
      fandom: PgType.TEXT,
      ficId: {
        type: PgType.INTEGER,
        notNull: true,
        references: '"fic"',
        // prevent deleting the fic if they have data in this table
        onDelete: "RESTRICT",
      },
      name: {
        type: PgType.TEXT,
        notNull: true,
      },
      ship: PgType.TEXT,
      startDate: {
        // in ISO 8601 format: 'YYYY-MM-DD'
        type: PgType.DATE,
        notNull: true,
      },
      targetWordCount: {
        type: PgType.INTEGER,
        notNull: true,
      },
    },
    {
      comment:
        "Word count goals with a start date, optional end date, and optional fic, ship, and fandom requirements.",
      ifNotExists: true,
    },
  );
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("goal", { ifExists: true });
}
