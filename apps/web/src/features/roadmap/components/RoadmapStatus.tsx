import { CheckCircle2, CircleDashed } from "lucide-react";
import type { NodeStatus } from "../api";

export const STATUS_CARD_STYLES: Record<
  NodeStatus,
  { l1: string; l2: string; l3: string; branch: string }
> = {
  done: {
    l1: "border-emerald-500/40 bg-emerald-50/30 dark:bg-[#131313] hover:border-emerald-500/60 shadow-sm shadow-emerald-950/10 dark:shadow-emerald-950/30",
    l2: "border-emerald-500/30 bg-emerald-50/20 dark:bg-[#0e0e0e] hover:border-emerald-500/50",
    l3: "border-emerald-500/30 bg-emerald-50/15 dark:bg-[#0c0c0c] hover:border-emerald-500/50",
    branch: "bg-emerald-500/50",
  },
  "in-progress": {
    l1: "border-sky-500/40 bg-sky-50/30 dark:bg-[#131313] hover:border-sky-500/60 shadow-sm shadow-sky-950/10 dark:shadow-sky-950/30",
    l2: "border-sky-500/30 bg-sky-50/20 dark:bg-[#0e0e0e] hover:border-sky-500/50",
    l3: "border-sky-500/30 bg-sky-50/15 dark:bg-[#0c0c0c] hover:border-sky-500/50",
    branch: "bg-sky-500/50",
  },
  pending: {
    l1: "border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#131313] hover:border-slate-300 dark:hover:border-neutral-700",
    l2: "border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#0e0e0e] hover:border-slate-300 dark:hover:border-neutral-700",
    l3: "border-slate-200/80 dark:border-white/[0.06] bg-slate-50/60 dark:bg-[#0c0c0c] hover:border-slate-300 dark:hover:border-white/15",
    branch: "bg-slate-300 dark:bg-neutral-700/80",
  },
};

export function StatusIcon({
  status,
  className = "w-4 h-4",
  showPendingDot = false,
}: {
  status: NodeStatus;
  className?: string;
  showPendingDot?: boolean;
}) {
  if (status === "done") {
    return (
      <CheckCircle2
        className={`${className} text-emerald-500 dark:text-emerald-400 shrink-0`}
      />
    );
  }
  if (status === "in-progress") {
    return (
      <CircleDashed
        className={`${className} text-sky-500 dark:text-sky-400 shrink-0 animate-spin`}
      />
    );
  }
  if (showPendingDot) {
    return (
      <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-neutral-600 shrink-0" />
    );
  }
  return null;
}

export function StatusPill({
  status,
  size = "sm",
}: {
  status: NodeStatus;
  size?: "md" | "sm" | "xs";
}) {
  const sizeClass =
    size === "md"
      ? "gap-1.5 px-3 py-1 text-xs"
      : size === "sm"
        ? "gap-1 px-2.5 py-0.5 text-[11px]"
        : "gap-1 px-2 py-0.5 text-[10px]";

  if (status === "done") {
    return (
      <span
        className={`inline-flex items-center rounded-full font-medium border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors ${sizeClass}`}
      >
        <CheckCircle2 className={size === "md" ? "w-3 h-3" : "w-2.5 h-2.5"} />
        Done
      </span>
    );
  }

  if (status === "in-progress") {
    return (
      <span
        className={`inline-flex items-center rounded-full font-medium border border-sky-500/40 text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100 dark:hover:bg-sky-500/20 transition-colors ${sizeClass}`}
      >
        <span
          className={`${size === "md" ? "w-2 h-2" : size === "sm" ? "w-1.5 h-1.5" : "w-1 h-1"} rounded-full bg-sky-500 dark:bg-sky-400 animate-pulse`}
        />
        Learning
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium border border-slate-300 dark:border-neutral-700/80 text-slate-600 dark:text-neutral-400 bg-slate-50 dark:bg-transparent hover:border-slate-400 dark:hover:border-neutral-600 transition-colors ${sizeClass}`}
    >
      <span
        className={`${size === "md" ? "w-2 h-2" : size === "sm" ? "w-1.5 h-1.5" : "w-1 h-1"} rounded-full border border-slate-400 dark:border-neutral-400 inline-block`}
      />
      Pending
    </span>
  );
}
