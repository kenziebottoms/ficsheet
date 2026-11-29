import { post, put, restDelete } from "@/api";

import type {
  EntryFormValues,
  Fic,
  Goal,
  UserIdentity,
  WithId,
  WordCountEntry,
} from "@/types";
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

/** EntryForm */
export const deleteEntry = (id: number) => restDelete(`entries/${id}`);
export const submitEntryForm = (formData: EntryFormValues) =>
  post<EntryFormValues, WithId<WordCountEntry>>(`entries/form`, formData);

/** FicForm */
export const insertFics = (fics: Fic[]) => post<Fic[], Fic[]>(`fics`, fics);
export const putFic = (fic: Fic) => put<Fic, Fic>(`fics/${fic.id}`, fic);
export const deleteFic = (id: number) => restDelete(`fics/${id}`);

/** GoalForm */
export const insertGoal = (goal: Omit<Goal, "totalWordsWritten">) =>
  post<Omit<Goal, "totalWordsWritten">, WithId<Goal>>(`goals`, goal);
export const putGoal = (goal: WithId<Goal>) =>
  put<WithId<Goal>, WithId<Goal>>(`goals/${goal.id}`, goal);
export const deleteGoal = (id: number) => restDelete(`goals/${id}`);
