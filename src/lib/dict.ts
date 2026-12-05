/**
 * Every text shown in the app, in English (default) and Spanish.
 * Add a key to `dict-en.ts` first; TypeScript then requires it in `dict-es.ts`.
 */
import { en } from "./dict-en";
import { es } from "./dict-es";

export type { Dict } from "./dict-en";

export const dicts = { en, es } as const;
export type Lang = keyof typeof dicts;
