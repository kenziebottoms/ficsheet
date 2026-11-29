import { createContext } from "react";

import { type AuthContextValue } from "./types";

export const AuthContext = createContext({
  availableYears: [],
  setAvailableYears: () => { },
  showAuthForm: () => { },
  user: null,
  setUser: () => { },
} as AuthContextValue);
