import { useEffect } from "react";
import { Clock } from "lucide-react";
import { formatCountdown, secondsUntil } from "../lib/format";
import { useNow } from "../lib/hooks";

type Props = { expiresAt: string; onExpire?: () => void };

export function CountdownTimer({ expiresAt, onExpire }: Props) {
  const now = useNow(500);
  const remaining = secondsUntil(expiresAt, now);
  const expired = remaining <= 0;
  const urgent = !expired && remaining < 60;

  useEffect(() => {
    if (expired) onExpire?.();
  }, [expired, onExpire]);

  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 ${
        expired
          ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
          : urgent
          ? "border-amber-400/50 bg-amber-400/10 text-amber-100"
          : "border-violet/40 bg-violet/10 text-white"
      }`}
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        <Clock className="h-4 w-4" aria-hidden="true" />
        {expired ? "Hold expired" : "Seats held for"}
      </span>
      <span className="font-display text-2xl font-semibold tabular-nums" aria-live="off">
        {expired ? "00:00" : formatCountdown(remaining)}
      </span>
    </div>
  );
}