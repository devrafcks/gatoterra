"use client";

import { useEffect, useState } from "react";
import { errorMessage } from "./http.ts";

export type Load<T> = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; value: T };

/**
 * Loads once per key. The settled result is stored with its key, so a new key
 * reads as "loading" without a synchronous setState inside the effect.
 */
export function useLoad<T>(key: string | null, fn: (signal: AbortSignal) => Promise<T>): Load<T> {
  const [settled, setSettled] = useState<{ key: string; state: Load<T> } | null>(null);
  useEffect(() => {
    if (!key) return;
    const ctrl = new AbortController();
    fn(ctrl.signal).then(
      (value) => setSettled({ key, state: { status: "ready", value } }),
      (err) => {
        if ((err as Error).name !== "AbortError") setSettled({ key, state: { status: "error", message: errorMessage(err) } });
      },
    );
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return settled && settled.key === key ? settled.state : { status: "loading" };
}
