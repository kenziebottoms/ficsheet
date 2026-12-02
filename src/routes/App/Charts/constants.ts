export const MonthlyChartTabNames = [
  "charts",
  "journal",
  "fics",
  "goals",
] as const;
export type MonthlyChartTabName = (typeof MonthlyChartTabNames)[number];
