export const ElementStyles = [
  "primary",
  "secondary",
  "subtle",
  "outline",
  "active_outline",
  "cautionary",
] as const;
export type ElementStyle = (typeof ElementStyles)[number];
