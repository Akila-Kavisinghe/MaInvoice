/**
 * Badge colours for grouping tags. A tag the user picked a colour for uses
 * that; otherwise its name is hashed into a fixed default palette so
 * "Summer Tour 2026" is the same colour on every row, the filter, and the tax
 * summary. Class strings are static so Tailwind keeps them.
 */

/** Colours offered in the picker. Keys are what tag-colors.json stores. */
export const TAG_COLORS = [
  { key: "red", label: "Red", classes: "bg-red-500/15 text-red-400", swatch: "bg-red-500" },
  { key: "orange", label: "Orange", classes: "bg-orange-500/15 text-orange-400", swatch: "bg-orange-500" },
  { key: "amber", label: "Amber", classes: "bg-amber-500/15 text-amber-400", swatch: "bg-amber-500" },
  { key: "yellow", label: "Yellow", classes: "bg-yellow-400/15 text-yellow-400", swatch: "bg-yellow-400" },
  { key: "lime", label: "Lime", classes: "bg-lime-500/15 text-lime-400", swatch: "bg-lime-500" },
  { key: "green", label: "Green", classes: "bg-green-500/15 text-green-400", swatch: "bg-green-500" },
  { key: "emerald", label: "Emerald", classes: "bg-emerald-500/15 text-emerald-400", swatch: "bg-emerald-500" },
  { key: "cyan", label: "Cyan", classes: "bg-cyan-500/15 text-cyan-400", swatch: "bg-cyan-500" },
  { key: "sky", label: "Sky", classes: "bg-sky-500/15 text-sky-400", swatch: "bg-sky-500" },
  { key: "blue", label: "Blue", classes: "bg-blue-500/15 text-blue-400", swatch: "bg-blue-500" },
  { key: "violet", label: "Violet", classes: "bg-violet-500/15 text-violet-400", swatch: "bg-violet-500" },
  { key: "fuchsia", label: "Fuchsia", classes: "bg-fuchsia-500/15 text-fuchsia-400", swatch: "bg-fuchsia-500" },
  { key: "pink", label: "Pink", classes: "bg-pink-500/15 text-pink-400", swatch: "bg-pink-500" },
  { key: "rose", label: "Rose", classes: "bg-rose-500/15 text-rose-400", swatch: "bg-rose-500" },
  { key: "slate", label: "Grey", classes: "bg-slate-500/15 text-slate-500", swatch: "bg-slate-500" },
] as const;

export const TAG_COLOR_KEYS: string[] = TAG_COLORS.map((c) => c.key);

/** Hash fallback — unchanged so existing tags keep their colour. */
const DEFAULT_PALETTE = ["sky", "violet", "amber", "emerald", "rose", "cyan", "lime", "fuchsia"];

/** The colour key a tag renders with: the user's pick, else the hashed default. */
export function tagColorKey(name: string, chosen?: Record<string, string>): string {
  const picked = chosen?.[name];
  if (picked && TAG_COLOR_KEYS.includes(picked)) return picked;
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return DEFAULT_PALETTE[h % DEFAULT_PALETTE.length];
}

export function tagColorClasses(name: string, chosen?: Record<string, string>): string {
  const key = tagColorKey(name, chosen);
  return TAG_COLORS.find((c) => c.key === key)!.classes;
}
