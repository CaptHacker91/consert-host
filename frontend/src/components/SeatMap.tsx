import { Check, Lock, Armchair } from "lucide-react";
import { formatPrice } from "../lib/format";
import type { Seat } from "../types";

type Props = {
  seats: Seat[];
  selected: Set<string>;
  onToggle: (seat: Seat) => void;
  disabled?: boolean;
};

export function isSelectable(seat: Seat): boolean {
  return seat.status === "available";
}

function seatNumber(seat: Seat): string {
  return seat.seat_number.split("-").pop()?.replace(/^[A-Z]/, "") ?? "";
}

function seatLabel(seat: Seat): string {
  const state = seat.status === "sold" ? "sold" : seat.status === "held" ? (seat.mine ? "held by you" : "held") : "available";
  return `Row ${seat.row_label}, seat ${seatNumber(seat)}, ${formatPrice(seat.price_cents)}, ${state}`;
}

export function SeatMap({ seats, selected, onToggle, disabled }: Props) {
  const rows = new Map<string, Seat[]>();
  for (const seat of seats) {
    const list = rows.get(seat.row_label) ?? [];
    list.push(seat);
    rows.set(seat.row_label, list);
  }

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Stage: the visual anchor of the venue */}
      <div className="relative w-full max-w-xl">
        <div className="mx-auto h-2 w-3/4 rounded-full bg-gradient-to-r from-transparent via-violet-soft to-transparent opacity-80" />
        <p className="mt-3 text-center text-xs font-semibold uppercase tracking-[0.3em] text-mist">Stage</p>
      </div>

      <div className="w-full overflow-x-auto overscroll-x-contain pb-2">
        <div className="mx-auto flex w-max flex-col gap-2 px-2">
          {[...rows.entries()].map(([row, rowSeats]) => (
            <div key={row} className="flex items-center gap-2">
              <span className="w-6 text-right text-xs font-semibold text-mist" aria-hidden="true">
                {row}
              </span>
              <div role="group" aria-label={`Row ${row}`} className="flex gap-0.5">
                {rowSeats.map((seat) => {
                  const isSelected = selected.has(seat.id);
                  const canPick = isSelectable(seat) && !disabled;
                  return (
                    <SeatButton
                      key={seat.id}
                      seat={seat}
                      selected={isSelected}
                      canPick={canPick}
                      label={seatLabel(seat)}
                      onClick={() => onToggle(seat)}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Legend />
    </div>
  );
}

function SeatButton({
  seat,
  selected,
  canPick,
  label,
  onClick,
}: {
  seat: Seat;
  selected: boolean;
  canPick: boolean;
  label: string;
  onClick: () => void;
}) {
  const base =
    "relative grid h-[30px] w-[30px] place-items-center rounded-md border text-[10px] font-semibold tabular-nums transition-colors";
  let tone: string;
  if (selected) tone = "border-violet-soft bg-violet text-white shadow-glow";
  else if (seat.status === "sold") tone = "border-transparent bg-raised text-mist/50 line-through";
  else if (seat.status === "held")
    tone = seat.mine ? "border-fuchsia/70 bg-fuchsia/15 text-fuchsia" : "border-amber-400/40 bg-amber-400/10 text-amber-200";
  else tone = "border-edge bg-panel text-white hover:border-violet/70 hover:bg-raised";

  let content: React.ReactNode;
  if (selected) content = <Check className="h-3.5 w-3.5" aria-hidden="true" />;
  else if (seat.status === "held" && !seat.mine) content = <Lock className="h-3 w-3" aria-hidden="true" />;
  else content = seatNumber(seat);

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={canPick ? selected : undefined}
      disabled={!canPick && !selected}
      onClick={onClick}
      className={`${base} ${tone} ${canPick || selected ? "cursor-pointer" : "cursor-not-allowed"} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-soft focus-visible:ring-offset-2 focus-visible:ring-offset-night`}
    >
      {content}
    </button>
  );
}

export function Legend() {
  const items = [
    { label: "Available", className: "border-edge bg-panel", icon: null },
    { label: "Selected", className: "border-violet-soft bg-violet", icon: <Check className="h-3 w-3" /> },
    { label: "Held", className: "border-amber-400/40 bg-amber-400/10", icon: <Lock className="h-3 w-3 text-amber-200" /> },
    { label: "Sold", className: "border-transparent bg-raised", icon: null },
  ];
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-mist" aria-label="Seat legend">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span className={`grid h-5 w-5 place-items-center rounded-md border ${item.className}`} aria-hidden="true">
            {item.icon}
          </span>
          {item.label}
        </li>
      ))}
      <li className="hidden items-center gap-2 sm:flex" aria-hidden="true">
        <Armchair className="h-4 w-4" /> Tap a seat to select
      </li>
    </ul>
  );
}