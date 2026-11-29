import type { User, WithId } from "@/types";
import type { AuthFormVariant } from "@/forms/types";

export type AuthContextValue = {
  availableYears: number[];
  setAvailableYears: (newYears: number[]) => void;
  showAuthForm: (activeFormType: AuthFormVariant | null) => void;
  user: WithId<User> | null;
  setUser: (newUser: WithId<User> | null) => void;
};
