export type Bin = {
  bin: string;
  count: number;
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

export type Fandom = {
  name: string;
  firstWritten: string;
  lastWritten: string;
  totalWordsWritten: number;
  yearsWritten: number;
  ficCount: number;
};

export type FandomSummary = {
  totalCount: number;
  longestRunning: WithId<Fandom>;
  mostFics: WithId<Fandom>;
};

export type Fic = {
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
  ficCount: number;
  yearsWritten: number;
};
export type ShipSummary = {
  totalCount: number;
  longestRunning: Ship;
  mostFics: Ship;
  shippiness: number;
};

export type SortDirection = "ASC" | "DESC";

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
