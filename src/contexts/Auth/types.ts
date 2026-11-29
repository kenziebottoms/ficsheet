import type { User, WithId } from "@/types";
import type { AuthFormVariant } from "@/forms/types";

export type AuthContextValue = {
  user: WithId<User> | null;
  setUser: (newUser: WithId<User> | null) => void;
  availableYears: number[];
  setAvailableYears: (newYears: number[]) => void;
  showAuthForm: (activeFormType: AuthFormVariant | null) => void;
};
