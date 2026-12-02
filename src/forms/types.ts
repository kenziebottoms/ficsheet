import type { User, WithId } from "@/types";

export type AuthFormVariant = "login" | "signup";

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

export type LogInFormValues = {
  username: string;
  password: string;
};

export type SignUpFormValues = LogInFormValues & {
  email: string;
  confirmPassword: string;
};

export type UserIdentity = {
  user: WithId<User>;
  availableYears: number[];
};
