require("dotenv").config();

const { DATABASE_URL } = process.env;

if (!DATABASE_URL) {
  throw new Error("No env var found 'DATABASE_URL'");
}

const [postgresRoot, databaseName] = DATABASE_URL.split("/");

export { postgresRoot, databaseName };
