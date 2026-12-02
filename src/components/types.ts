export const ElementStyles = [
  "primary",
  "secondary",
  "subtle",
  "transparent",
  "active_transparent",
  "cautionary",
] as const;
export type ElementStyle = (typeof ElementStyles)[number];
