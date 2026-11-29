/**
 * Non-referential types, alphabetical
 */

import type { AuthFormVariant } from "@/forms/types";

export type Bin = {
  bin: string;
  count: number;
};

export type ContainerProps = {
  className?: string;
};

export type DailyTotal = {
  date: string;
  daily_total: number;
};

export const DaysOfWeek = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
export type DayOfWeek = (typeof DaysOfWeek)[number];

export type DropdownOption<T> = {
  value: T;
  label: string;
};

export type EntryFormValues = {
  id: number | null;
  date: string;
  fic: string | null;
  ficId: number | null;
  fandom: string | null;
  ship: string | null;
  count: number;
};

export type Fandom = {
  name: string;
  firstWritten: string;
  lastWritten: string;
  totalWordsWritten: number;
};

export type Fic = {
  id: number | undefined;
  name: string;
  fandom: string;
  ship: string | null;
  firstWritten?: string;
  lastWritten?: string;
};

export type GoalColor =
  | "pink"
  | "orange"
  | "lime"
  | "emerald"
  | "cyan"
  | "indigo"
  | "rainbow"
  | "gray";
export type Goal = {
  name: string;
  targetWordCount: number;
  startDate: string;
  endDate?: string | null;
  fic?: string | null;
  ficId?: number | null;
  fandom?: string | null;
  ship?: string | null;
  color: GoalColor;
  totalWordsWritten: number;
};
export type GoalType = "overall" | "fandom" | "fic" | "ship";

export type MonthContextValue = {
  month: number | null;
  setMonth: (newMonth: number | null) => void;
  filteredEntries: WithId<WordCountEntry>[];
  filteredDailyTotals: DailyTotal[];
};

export const MonthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export type RunningTotal = {
  date: string;
  running_total: number;
};

export type Ship = {
  name: string;
  fandom: string;
  firstWritten: string;
  lastWritten: string;
  totalWordsWritten: number;
};

export type TimelineData = {
  label: string;
  range: [number, number][];
};

export type User = {
  username: string;
  email: string;
};

export type WithId<T> = T & {
  id: number;
};

export type WordCountEntry = {
  id?: number;
  date: string;
  fic?: string;
  fandom?: string;
  ship?: string | null;
  ficId?: number | null;
  count: number;
};

/**
 * Referential types
 */

export type AuthContextValue = {
  user: WithId<User> | null;
  setUser: (newUser: WithId<User> | null) => void;
  setShowWelcomeModal: (newShow: boolean) => void;
  availableYears: number[];
  setAvailableYears: (newYears: number[]) => void;
  showAuthForm: (activeFormType: AuthFormVariant | null) => void;
};

export type DataCache = {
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

export type UserIdentity = {
  user: WithId<User>;
  availableYears: number[];
};
