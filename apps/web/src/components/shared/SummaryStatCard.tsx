import type { ReactNode } from "react";
import { TrendingUp } from "lucide-react";
import { AnimatedNumber } from "@/components/shared/AnimatedNumber";
import { AnimatedProgressBar } from "@/components/shared/PageTransition";

interface SummaryStatCardProps {
  title: string;
  value: number;
  suffix?: string;
  footer: ReactNode;
  footerClassName?: string;
}

export function SummaryStatCard({
  title,
  value,
  suffix,
  footer,
  footerClassName = "text-xs text-slate-500 dark:text-neutral-400",
}: SummaryStatCardProps) {
  return (
    <div className="p-5 bg-white dark:bg-[#121212] rounded-xl border border-slate-200 dark:border-white/[0.08] flex flex-col justify-between hover:border-slate-300 dark:hover:border-white/[0.14] transition-colors shadow-xs dark:shadow-none">
      <div className="text-sm font-bold text-slate-800 dark:text-neutral-200">
        {title}
      </div>
      <div className="my-3">
        <span className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          <AnimatedNumber value={value} />
          {suffix}
        </span>
      </div>
      <div className={footerClassName}>{footer}</div>
    </div>
  );
}

export interface RoadmapProgressStats {
  total: number;
  done: number;
  learning: number;
  pending: number;
  pct: number;
}

interface RoadmapProgressHeaderProps {
  title: string;
  subtitle?: string;
  progressLabel?: string;
  totalNodesLabel: string;
  stats: RoadmapProgressStats;
}

export function RoadmapProgressHeader({
  title,
  subtitle,
  progressLabel,
  totalNodesLabel,
  stats,
}: RoadmapProgressHeaderProps) {
  const badges = (
    <div className="flex items-center gap-2 text-xs font-medium flex-wrap">
      <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
        Done: <AnimatedNumber value={stats.done} />
      </span>
      <span className="px-2.5 py-1 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
        Learning: <AnimatedNumber value={stats.learning} />
      </span>
      <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-neutral-900 text-slate-600 dark:text-neutral-400 border border-slate-200 dark:border-white/[0.06]">
        Pending: <AnimatedNumber value={stats.pending} />
      </span>
      <div className="flex items-baseline gap-1 ml-2">
        <span
          className={`font-mono font-bold text-base ${
            subtitle
              ? "text-sky-600 dark:text-sky-400"
              : "text-slate-900 dark:text-white"
          }`}
        >
          <AnimatedNumber value={stats.pct} />%
        </span>
        <span
          className={`text-[10px] text-slate-500 dark:text-neutral-500 uppercase ${
            subtitle ? "tracking-wider font-semibold" : ""
          }`}
        >
          {subtitle ? "TOTAL" : "Total"}
        </span>
      </div>
    </div>
  );

  if (subtitle) {
    return (
      <section
        className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121212] p-5 space-y-4 shadow-xs dark:shadow-none"
        data-purpose="overall-progress"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
              {subtitle}
            </p>
          </div>
          {badges}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
            <div className="flex items-center space-x-1.5 text-sky-600 dark:text-sky-400">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="font-medium text-xs text-slate-700 dark:text-neutral-300">
                {progressLabel ?? title}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 dark:text-neutral-500">
              {totalNodesLabel}
            </span>
          </div>
          <AnimatedProgressBar
            pct={stats.pct}
            color="bg-sky-500 dark:bg-sky-400"
            className="w-full bg-slate-100 dark:bg-white/[0.06] h-1.5 rounded-full overflow-hidden"
          />
        </div>
      </section>
    );
  }

  return (
    <section
      className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121212] p-5 space-y-3 shadow-xs dark:shadow-none"
      data-purpose="overall-progress"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-sky-500 dark:text-sky-400" />
          <span className="text-xs font-semibold text-slate-900 dark:text-white">
            {title}
          </span>
          <span className="text-xs text-slate-400 dark:text-neutral-500">
            ({totalNodesLabel})
          </span>
        </div>
        {badges}
      </div>

      <div className="pt-1">
        <AnimatedProgressBar
          pct={stats.pct}
          color="bg-sky-500 dark:bg-sky-400"
          className="w-full bg-slate-100 dark:bg-[#0e0e0e] h-2 rounded-full overflow-hidden border border-slate-200 dark:border-white/[0.06]"
        />
      </div>
    </section>
  );
}
