import type { SortDirection } from "../../src/types";

type StartAndEndDates = {
  /** Inclusive end date formatted 'YYYY-MM-DD' */
  endDate?: string;
  /** Inclusive start date formatted 'YYYY-MM-DD' */
  startDate?: string;
};

type SortOptions = {
  orderBy?: string;
  sortDirection?: SortDirection;
};

export type EntryQueryOptions = {
  id?: number;
  userId: number;
} & SortOptions &
  StartAndEndDates;

export type FandomQueryOptions = {
  userId: number;
} & StartAndEndDates;

export type FicQueryOptions = {
  userId: number;
} & SortOptions;

export type GoalQueryOptions = {
  userId: number;
} & SortOptions &
  StartAndEndDates;

export type UserQueryOptions = {
  withPassword?: boolean;
  id?: number;
};
