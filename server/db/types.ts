import type { SortDirection } from "../../src/types";

type StartAndEndDates = {
  /** Inclusive end date formatted 'YYYY-MM-DD' */
  endDate?: string;
  /** Inclusive start date formatted 'YYYY-MM-DD' */
  startDate?: string;
};

export type EntryQueryOptions = {
  id?: number;
  orderBy?: string;
  sortDirection?: SortDirection;
  userId: number;
} & StartAndEndDates;

export type FandomQueryOptions = {
  userId: number;
} & StartAndEndDates;

export type FicQueryOptions = {
  orderBy?: string;
  sortDirection?: SortDirection;
  userId: number;
};

export type GoalQueryOptions = {
  userId: number;
} & StartAndEndDates;

export type UserQueryOptions = {
  withPassword?: boolean;
  id?: number;
};
