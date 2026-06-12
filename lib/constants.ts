export const STYLE_OPTIONS = [
  "Cartoon",
  "Cinematic",
  "Anime",
  "3D Avatar",
  "Professional Portrait",
] as const;

export type StyleOption = (typeof STYLE_OPTIONS)[number];

export const FREE_ACCOUNT_LIMIT = 3;
