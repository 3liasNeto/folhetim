import { nanoid } from "nanoid";

const DIACRITICS_REGEX = /[̀-ͯ]/g;

export function slugify(title: string): string {
  return title
    .normalize("NFD")
    .replace(DIACRITICS_REGEX, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function buildPageSlug(title: string): string {
  const base = slugify(title) || "evento";
  const suffix = nanoid(6).toLowerCase();
  return `${base}-${suffix}`;
}
