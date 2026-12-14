import postgres from "postgres";

import { postgresRoot, databaseName } from "./config";

console.log(`connecting to db...`);
export const sql = postgres(`${postgresRoot}/${databaseName}`, {
  prepare: false,
});
console.log("...guess it worked!");
