export const ElementStyles = [
  "primary",
  "secondary",
  "subtle",
  "outline",
  "active_outline",
  "cautionary_outline",
] as const;
export type ElementStyle = (typeof ElementStyles)[number];
