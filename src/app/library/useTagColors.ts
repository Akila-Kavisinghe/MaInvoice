"use client";

import { useSyncExternalStore } from "react";

/**
 * Shared client cache of user-chosen tag colours (tag name → palette key).
 * Every chip on the page reads the same snapshot, so picking a colour on one
 * row recolours that tag everywhere at once. Re-fetched whenever a page
 * mounts its first subscriber (the folder — and its tag-colors.json — may
 * have changed since).
 */

type Colors = Record<string, string>;

const EMPTY: Colors = {};
let colors: Colors = EMPTY;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function refresh() {
  fetch("/api/local/tag-colors")
    .then((r) => (r.ok ? r.json() : { colors: {} }))
    .then((d) => {
      colors = d.colors ?? {};
      emit();
    })
    .catch(() => {});
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) refresh();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTagColors(): Colors {
  return useSyncExternalStore(
    subscribe,
    () => colors,
    () => EMPTY,
  );
}

/** Pick a colour for a tag (null = back to the default). Optimistic. */
export async function chooseTagColor(name: string, color: string | null): Promise<void> {
  const prev = colors;
  const next = { ...colors };
  if (color) next[name] = color;
  else delete next[name];
  colors = next;
  emit();
  try {
    const res = await fetch("/api/local/tag-colors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color }),
    });
    if (!res.ok) throw new Error();
    colors = (await res.json()).colors ?? next;
  } catch {
    colors = prev;
  }
  emit();
}
