import type {
  DailyTotal,
  Fandom,
  Fic,
  Goal,
  RunningTotal,
  WithId,
  WordCountEntry,
} from "@/types";

export type DataCacheValue = {
  year: number;
  dailyEntries: WithId<WordCountEntry>[];
  dailyTotals: DailyTotal[];
  fandoms: Fandom[];
  fics: WithId<Fic>[];
  allFics: WithId<Fic>[];
  goals: WithId<Goal>[];
  runningTotal: RunningTotal[];
  refreshData: (year?: number) => void;
};
