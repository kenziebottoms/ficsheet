export type EntryQueryOptions = {
  id?: number;
  userId: number;
};

export type FicQueryOptions = {
  userId: number;
};

export type UserQueryOptions = {
  withPassword?: boolean;
  id?: number;
};
