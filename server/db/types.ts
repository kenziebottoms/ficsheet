export type EntryQueryOptions = {
  /** Inclusive end date formatted 'YYYY-MM-DD' */
  endDate?: string;
  id?: number;
  /** Inclusive start date formatted 'YYYY-MM-DD' */
  startDate?: string;
  userId: number;
};

export type FandomQueryOptions = {
  /** Inclusive end date formatted 'YYYY-MM-DD' */
  endDate?: string;
  /** Inclusive start date formatted 'YYYY-MM-DD' */
  startDate?: string;
  userId: number;
};

export type FicQueryOptions = {
  userId: number;
};

export type UserQueryOptions = {
  withPassword?: boolean;
  id?: number;
};
