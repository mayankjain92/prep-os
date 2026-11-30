export type CardTheme = "gold" | "vibrant" | "sunrise" | "aurora" | "electric" | "obsidian";

export interface CardThemeStyle {
  goldFrame: string;
  cardBg: string;
  headerBg: string;
  tileBg: string;
  tileBorder: string;
  textPrimary: string;
  textSecondary: string;
  accentGradient: string;
  canvasBgStart: string;
  canvasBgEnd: string;
}

export const THEME_STYLES: Record<CardTheme, CardThemeStyle> = {
  gold: {
    goldFrame: "p-[2.5px] rounded-[26px] bg-gradient-to-b from-amber-300 via-yellow-400 to-amber-600 shadow-[0_15px_35px_rgba(245,158,11,0.35)] ring-2 ring-amber-300/50",
    cardBg: "bg-gradient-to-b from-amber-500/10 via-amber-100/60 to-amber-50/90 text-slate-900",
    headerBg: "bg-white/95 border-amber-300/80 shadow-xs",
    tileBg: "bg-white/95 shadow-xs",
    tileBorder: "border-amber-200/80",
    textPrimary: "text-slate-900",
    textSecondary: "text-amber-900/80",
    accentGradient: "from-amber-400 via-yellow-400 to-amber-500",
    canvasBgStart: "#fffbeb",
    canvasBgEnd: "#fef3c7",
  },
  vibrant: {
    goldFrame: "p-[2.5px] rounded-[26px] bg-gradient-to-b from-indigo-500 via-purple-400 to-pink-500 shadow-[0_15px_35px_rgba(99,102,241,0.3)] ring-2 ring-indigo-200",
    cardBg: "bg-gradient-to-b from-indigo-500/10 via-purple-50/60 to-slate-50/90 text-slate-900",
    headerBg: "bg-white/95 border-slate-200 shadow-xs",
    tileBg: "bg-white/95 shadow-xs",
    tileBorder: "border-slate-200/90",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-600",
    accentGradient: "from-indigo-500 via-purple-500 to-pink-500",
    canvasBgStart: "#ffffff",
    canvasBgEnd: "#f8fafc",
  },
  sunrise: {
    goldFrame: "p-[2.5px] rounded-[26px] bg-gradient-to-b from-amber-400 via-orange-400 to-rose-400 shadow-[0_15px_35px_rgba(251,146,60,0.35)] ring-2 ring-orange-200",
    cardBg: "bg-gradient-to-b from-orange-400/10 via-amber-50/60 to-rose-50/90 text-slate-900",
    headerBg: "bg-white/95 border-orange-200/80 shadow-xs",
    tileBg: "bg-white/95 shadow-xs",
    tileBorder: "border-orange-200/70",
    textPrimary: "text-slate-900",
    textSecondary: "text-amber-800",
    accentGradient: "from-amber-400 via-orange-500 to-rose-500",
    canvasBgStart: "#fffbeb",
    canvasBgEnd: "#fff1f2",
  },
  aurora: {
    goldFrame: "p-[2.5px] rounded-[26px] bg-gradient-to-b from-emerald-400 via-teal-400 to-cyan-400 shadow-[0_15px_35px_rgba(20,184,166,0.35)] ring-2 ring-teal-200",
    cardBg: "bg-gradient-to-b from-emerald-400/10 via-teal-50/60 to-cyan-50/90 text-slate-900",
    headerBg: "bg-white/95 border-teal-200/80 shadow-xs",
    tileBg: "bg-white/95 shadow-xs",
    tileBorder: "border-teal-200/70",
    textPrimary: "text-slate-900",
    textSecondary: "text-teal-800",
    accentGradient: "from-emerald-400 via-teal-500 to-cyan-500",
    canvasBgStart: "#ecfdf5",
    canvasBgEnd: "#ecfeff",
  },
  electric: {
    goldFrame: "p-[2.5px] rounded-[26px] bg-gradient-to-b from-blue-500 via-sky-400 to-indigo-500 shadow-[0_15px_35px_rgba(59,130,246,0.35)] ring-2 ring-sky-200",
    cardBg: "bg-gradient-to-b from-blue-500/10 via-sky-50/60 to-indigo-50/90 text-slate-900",
    headerBg: "bg-white/95 border-sky-200/80 shadow-xs",
    tileBg: "bg-white/95 shadow-xs",
    tileBorder: "border-sky-200/70",
    textPrimary: "text-slate-900",
    textSecondary: "text-sky-800",
    accentGradient: "from-blue-600 via-sky-500 to-indigo-600",
    canvasBgStart: "#eff6ff",
    canvasBgEnd: "#e0e7ff",
  },
  obsidian: {
    goldFrame: "p-[2.5px] rounded-[26px] bg-gradient-to-b from-neutral-600 via-neutral-700 to-neutral-900 shadow-[0_15px_35px_rgba(0,0,0,0.6)] ring-2 ring-neutral-700/50",
    cardBg: "bg-gradient-to-b from-neutral-900 via-neutral-950 to-black text-neutral-100",
    headerBg: "bg-[#161618]/95 border-neutral-700/80 shadow-xs",
    tileBg: "bg-[#161618]/95 shadow-xs",
    tileBorder: "border-neutral-700/70",
    textPrimary: "text-neutral-100",
    textSecondary: "text-neutral-400",
    accentGradient: "from-neutral-500 via-neutral-300 to-neutral-600",
    canvasBgStart: "#0a0a0c",
    canvasBgEnd: "#141418",
  },
};

export interface ThemeOption {
  id: CardTheme;
  label: string;
  activeBg: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  { id: "gold", label: "Gold ✨", activeBg: "bg-amber-400 text-stone-900 shadow-sm font-semibold" },
  { id: "vibrant", label: "Vibrant", activeBg: "bg-indigo-500 text-white shadow-sm font-semibold" },
  { id: "sunrise", label: "Sunrise", activeBg: "bg-orange-500 text-white shadow-sm font-semibold" },
  { id: "aurora", label: "Aurora", activeBg: "bg-teal-500 text-white shadow-sm font-semibold" },
  { id: "electric", label: "Electric", activeBg: "bg-sky-500 text-white shadow-sm font-semibold" },
  { id: "obsidian", label: "Minimal Obsidian", activeBg: "bg-neutral-800 text-neutral-100 border border-neutral-700 shadow-sm font-semibold" },
];
