"use client";

/** Up to ten saved municipalities, on this device only. */

import { useSyncExternalStore } from "react";
import type { Municipio } from "./ibge";

const KEY = "gatoterra.territorios";
export const MAX_FAVORITES = 10;
const listeners = new Set<() => void>();
let cached: Municipio[] | null = null;

function read(): Municipio[] {
  if (cached) return cached;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cached = Array.isArray(v) ? v.filter((m) => m && typeof m.id === "number").slice(0, MAX_FAVORITES) : [];
  } catch {
    cached = [];
  }
  return cached;
}

function write(list: Municipio[]) {
  cached = list.slice(0, MAX_FAVORITES);
  try {
    localStorage.setItem(KEY, JSON.stringify(cached));
  } catch {
    /* private mode: keep in memory */
  }
  listeners.forEach((l) => l());
}

const EMPTY: Municipio[] = [];

export function useFavorites() {
  const list = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => EMPTY,
  );
  return {
    list,
    has: (id: number) => list.some((m) => m.id === id),
    toggle: (m: Municipio) => {
      if (list.some((x) => x.id === m.id)) write(list.filter((x) => x.id !== m.id));
      else if (list.length < MAX_FAVORITES) write([m, ...list]);
      else return false;
      return true;
    },
    clear: () => write([]),
  };
}
