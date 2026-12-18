import { Ticket } from "lucide-react";
import { Link } from "react-router-dom";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-edge/70 bg-night/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet shadow-glow">
            <Ticket className="h-4 w-4 text-white" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">Encore</span>
        </Link>
        <span className="rounded-full border border-edge px-3 py-1 text-xs font-medium text-mist">
          Demo checkout
        </span>
      </div>
    </header>
  );
}