import { post, put, restDelete } from "@/api";

import type { Fic, UserIdentity } from "@/types";
import type { LogInFormValues, SignUpFormValues } from "./types";

/** AuthForm */
export const submitLogInForm = (formData: LogInFormValues) =>
  post<LogInFormValues, UserIdentity>("auth/login", formData);
export const submitSignUpForm = (
  formData: Omit<SignUpFormValues, "confirmPassword">,
) =>
  post<Omit<SignUpFormValues, "confirmPassword">, UserIdentity>(
    "auth/signup",
    formData,
  );

/** FicForm */
export const insertFics = (fics: Fic[]) => post<Fic[], Fic[]>(`fics`, fics);
export const putFic = (fic: Fic) => put<Fic, Fic>(`fics/${fic.id}`, fic);
export const deleteFic = (id: number) => restDelete(`fics/${id}`);
