export const ButtonStyles = [
  "primary",
  "secondary",
  "subtle",
  "transparent",
  "active_transparent",
  "cautionary",
] as const;
export type ButtonStyle = (typeof ButtonStyles)[number];
