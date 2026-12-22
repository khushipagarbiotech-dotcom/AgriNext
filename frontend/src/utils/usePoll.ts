import { useEffect, useRef } from "react";

/** Calls `tick` every `ms` while `active`. `tick` returns true to stop. */
export function usePoll(active: boolean, ms: number, tick: () => Promise<boolean>) {
  const ref = useRef(tick);
  ref.current = tick;
  useEffect(() => {
    if (!active) return;
    let stop = false;
    const loop = async () => {
      while (!stop) {
        await new Promise((r) => setTimeout(r, ms));
        if (stop) return;
        try { if (await ref.current()) return; } catch { /* error surfaced by tick */ return; }
      }
    };
    loop();
    return () => { stop = true; };
  }, [active, ms]);
}
