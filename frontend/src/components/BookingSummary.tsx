import { ArrowRight, Loader2, X } from "lucide-react";
import { formatPrice } from "../lib/format";
import type { Seat } from "../types";

type Props = {
  seats: Seat[];
  selectedIds: Set<string>;
  maxSeats: number;
  busy: boolean;
  onRemove: (seat: Seat) => void;
  onContinue: () => void;
  error: string | null;
};

function seatNumber(seat: Seat): string {
  return seat.seat_number.split("-").pop()?.replace(/^[A-Z]/, "") ?? "";
}

export function BookingSummary({ seats, selectedIds, maxSeats, busy, onRemove, onContinue, error }: Props) {
  const selected = seats
    .filter((s) => selectedIds.has(s.id))
    .sort((a, b) => a.row_label.localeCompare(b.row_label) || a.seat_number.localeCompare(b.seat_number));
  const total = selected.reduce((sum, s) => sum + s.price_cents, 0);

  return (
    <section aria-labelledby="summary-heading" className="card flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-baseline justify-between">
        <h2 id="summary-heading" className="font-display text-lg font-semibold">
          Your selection
        </h2>
        <span className="text-sm text-mist">
          {selected.length} of {maxSeats}
        </span>
      </div>

      {selected.length === 0 ? (
        <p className="rounded-xl border border-dashed border-edge px-4 py-6 text-center text-sm text-mist">
          Select up to {maxSeats} seats on the map to begin.
        </p>
      ) : (
        <ul className="flex max-h-56 flex-col gap-2 overflow-y-auto pr-1" aria-label="Selected seats">
          {selected.map((seat) => (
            <li key={seat.id} className="flex items-center justify-between rounded-xl border border-edge bg-raised px-3 py-2.5">
              <div>
                <p className="text-sm font-semibold">
                  Row {seat.row_label} · Seat {seatNumber(seat)}
                </p>
                <p className="text-xs text-mist">{formatPrice(seat.price_cents)}</p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(seat)}
                disabled={busy}
                aria-label={`Remove row ${seat.row_label} seat ${seatNumber(seat)}`}
                className="grid h-8 w-8 place-items-center rounded-lg text-mist transition hover:bg-panel hover:text-white disabled:opacity-40"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between border-t border-edge pt-4">
        <span className="text-sm text-mist">Total</span>
        <span className="font-display text-2xl font-semibold tabular-nums" aria-live="polite">
          {formatPrice(total)}
        </span>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </p>
      )}

      <button type="button" className="btn-primary w-full" disabled={selected.length === 0 || busy} onClick={onContinue}>
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            Holding seats…
          </>
        ) : (
          <>
            Continue to payment
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
      <p className="text-center text-xs text-mist">Seats are held for 5 minutes once you continue.</p>
    </section>
  );
}