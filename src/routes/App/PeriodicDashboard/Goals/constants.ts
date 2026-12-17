import type { Goal } from "@/types";
import type { DropdownOption } from "@/forms/types";

export type GoalSort = `${"-" | ""}${keyof Goal}`;
export const GoalSortOptions: DropdownOption<GoalSort>[] = [
  { value: "name", label: "Name" },
  { value: "fic", label: "Fic" },
  { value: "fandom", label: "Fandom" },
  { value: "-targetWordCount", label: "Target Word Count" },
  { value: "-totalWordsWritten", label: "Words Written" },
];
