import { useState } from "react";

export function useRun<T, A extends unknown[]>(fn: (...a: A) => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const run = async (...a: A) => {
    setLoading(true); setErr(null);
    try { setData(await fn(...a)); } catch (e) { setErr((e as Error).message); setData(null); } finally { setLoading(false); }
  };
  return { data, err, loading, run };
}
