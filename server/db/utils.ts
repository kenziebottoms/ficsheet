import type { SortDirection } from "../../src/types";

import { sql } from "./sql";

export const getOrderByFragment = (
  orderBy: string | undefined | null,
  sortDirection: SortDirection = "ASC",
) => {
  if (!orderBy) {
    return sql``;
  }
  return sql`ORDER BY ${sql(orderBy)} ${sortDirection === "DESC" ? sql`DESC` : sql`ASC`}`;
};
