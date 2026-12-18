import { useEffect, useState } from "react";

/** Current time, ticking once per second. Used for hold countdowns. */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Calls `fn` every `intervalMs`, but only while the tab is visible. */
export function usePolling(fn: () => void | Promise<void>, intervalMs: number, enabled = true): void {
  useEffect(() => {
    if (!enabled) return;
    let timer: number | undefined;
    const tick = () => {
      if (document.visibilityState === "visible") void fn();
    };
    timer = window.setInterval(tick, intervalMs);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [fn, intervalMs, enabled]);
}