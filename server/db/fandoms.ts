import type { Fandom, WithId } from "../../src/types";
import type { FandomQueryOptions } from "./types";

import { sql } from "./sql";

export const queryFandoms = ({
  endDate,
  startDate,
  userId,
}: FandomQueryOptions) => {
  return sql<WithId<Fandom>[]>`
    SELECT
      fic.fandom as name,
      min(date)::text as "firstWritten",
      max(date)::text as "lastWritten",
      ROUND((max(date) - min(date)) / 365.25, 2) AS "yearsWritten"
    FROM entry
    JOIN fic ON entry."ficId" = fic.id
    WHERE
      ${startDate ? sql`entry.date::date >= ${startDate} AND` : sql``}
      ${endDate ? sql`entry.date::date <= ${endDate} AND` : sql``}
      entry."userId" = ${userId} AND fic."userId" = ${userId}
    GROUP BY fic.fandom
    ORDER BY fic.fandom ASC
  `;
};
