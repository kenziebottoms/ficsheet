import { post } from "@/api";

import type { UserIdentity } from "@/types";
import type { LogInFormValues, SignUpFormValues } from "./types";

export const submitSignUpForm = (
  formData: Omit<SignUpFormValues, "confirmPassword">,
) =>
  post<Omit<SignUpFormValues, "confirmPassword">, UserIdentity>(
    "auth/signup",
    formData,
  );

export const submitLogInForm = (formData: LogInFormValues) =>
  post<LogInFormValues, UserIdentity>("auth/login", formData);
