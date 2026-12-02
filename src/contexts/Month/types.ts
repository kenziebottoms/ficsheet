import type { DailyTotal, WithId, WordCountEntry } from "@/types";

export type MonthContextValue = {
  month: number | null;
  filteredEntries: WithId<WordCountEntry>[];
  filteredDailyTotals: DailyTotal[];
};
