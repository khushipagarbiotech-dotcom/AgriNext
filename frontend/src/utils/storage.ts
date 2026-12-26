import { useCallback, useEffect, useState } from "react";
import type { Paper } from "./bio";

export type Theme = "light" | "dark" | "system";

export function applyTheme(t: Theme) {
  const dark = t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => (localStorage.getItem("agrinext-theme") as Theme) || "system");
  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    if (t === "system") localStorage.removeItem("agrinext-theme"); else localStorage.setItem("agrinext-theme", t);
    applyTheme(t);
  }, []);
  return { theme, setTheme };
}

function read<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}

export function useBookmarks() {
  const [items, setItems] = useState<Paper[]>(() => read<Paper[]>("agrinext-bookmarks", []));
  useEffect(() => {
    const sync = () => setItems(read<Paper[]>("agrinext-bookmarks", []));
    window.addEventListener("agrinext-bookmarks", sync);
    return () => window.removeEventListener("agrinext-bookmarks", sync);
  }, []);
  const toggle = useCallback((p: Paper) => {
    const cur = read<Paper[]>("agrinext-bookmarks", []);
    const next = cur.some((x) => x.pmid === p.pmid) ? cur.filter((x) => x.pmid !== p.pmid) : [p, ...cur];
    localStorage.setItem("agrinext-bookmarks", JSON.stringify(next));
    window.dispatchEvent(new Event("agrinext-bookmarks"));
  }, []);
  return { items, toggle, has: (pmid: string) => items.some((x) => x.pmid === pmid) };
}

export function usePref<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => read<T>(key, initial));
  useEffect(() => { localStorage.setItem(key, JSON.stringify(v)); }, [key, v]);
  return [v, setV] as const;
}
