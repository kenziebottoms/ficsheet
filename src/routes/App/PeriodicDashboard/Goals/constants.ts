import type { Goal } from "@/types";
import type { DropdownOption } from "@/forms/types";

export type GoalSort = `${"-" | ""}${keyof Goal}`;
export const GoalSortOptions: DropdownOption<GoalSort>[] = [
  { value: "endDate", label: "End date" },
  { value: "fandom", label: "Fandom" },
  { value: "fic", label: "Fic" },
  { value: "name", label: "Name" },
  { value: "startDate", label: "Start date" },
  { value: "-targetWordCount", label: "Target Word Count" },
  { value: "-totalWordsWritten", label: "Words Written" },
];
