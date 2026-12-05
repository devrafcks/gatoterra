"use client";

import { useCallback, useEffect, useState } from "react";
import { loadFocos, type FocosResult } from "@/lib/inpe";
import { errorMessage } from "@/lib/http";

export type FocosState = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; data: FocosResult };

type Settled = { key: string } & ({ status: "error"; message: string } | { status: "ready"; data: FocosResult });

/** Loads INPE detections for a window; aborts the previous request on change. */
export function useFocos(hours: number) {
  const [nonce, setNonce] = useState(0);
  const key = `${hours}:${nonce}`;
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    loadFocos(hours, ctrl.signal).then(
      (data) => setSettled({ key, status: "ready", data }),
      (err) => {
        if ((err as Error).name !== "AbortError") setSettled({ key, status: "error", message: errorMessage(err) });
      },
    );
    return () => ctrl.abort();
  }, [hours, key]);

  const state: FocosState = settled && settled.key === key ? settled : { status: "loading" };
  const retry = useCallback(() => setNonce((n) => n + 1), []);
  return { state, retry };
}
