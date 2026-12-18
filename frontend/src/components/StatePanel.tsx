import { AlertTriangle, Loader2, type LucideIcon, Inbox } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  kind: "loading" | "error" | "empty";
  title: string;
  message?: string;
  action?: ReactNode;
};

const icons: Record<Props["kind"], LucideIcon> = { loading: Loader2, error: AlertTriangle, empty: Inbox };

export function StatePanel({ kind, title, message, action }: Props) {
  const Icon = icons[kind];
  return (
    <div role={kind === "error" ? "alert" : "status"} className="card mx-auto flex max-w-md flex-col items-center gap-3 p-8 text-center">
      <Icon
        className={`h-7 w-7 ${kind === "error" ? "text-rose-400" : "text-violet-soft"} ${kind === "loading" ? "animate-spin motion-reduce:animate-none" : ""}`}
        aria-hidden="true"
      />
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      {message && <p className="text-sm leading-relaxed text-mist">{message}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}