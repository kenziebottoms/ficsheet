import postgres from "postgres";
require("dotenv").config();

const { DATABASE_URL } = process.env;

if (!DATABASE_URL) {
  throw new Error("No env var found 'DATABASE_URL'");
}

console.log(`connecting to db...`);
const sql = postgres(DATABASE_URL, { prepare: false });
console.log("...guess it worked!");

export default sql;
