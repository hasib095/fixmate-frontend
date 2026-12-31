"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api-client";
export function useLoad(path) {
  const [state, set] = useState({ loading: true });
  const load = useCallback(() => {
    if (!path) return Promise.resolve();
    return api(path).then((r) => set(r)).catch((e) => set({ error: e.message }));
  }, [path]);
  useEffect(() => {
    if (path) load();
    else set({ loading: false });
  }, [load, path]);
  return [state, load];
}
export const values = (e) => Object.fromEntries(new FormData(e.currentTarget));
