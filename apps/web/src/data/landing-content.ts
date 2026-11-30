import type { LucideIcon } from "lucide-react";
import { BookOpen, Code2, FolderKanban, Share2 } from "lucide-react";

export interface StudentMetric {
  value: string;
  label: string;
  detail: string;
  color: string;
}

export interface MinimalFeature {
  icon: LucideIcon;
  title: string;
  description: string;
  tag: string;
}

export interface DsaPreviewTopic {
  title: string;
  status: string;
  cardClass: string;
  textClass: string;
  trackClass: string;
  fillClass: string;
}

export interface LeetCodeDifficultyStat {
  label: string;
  count: number;
  tier: string;
  labelClass: string;
  tierClass: string;
}

export interface RoadmapTrackPreview {
  badge: string;
  meta: string;
  title: string;
  description: string;
  cardHoverClass: string;
  badgeClass: string;
  barClass: string;
}

export const studentMetrics: StudentMetric[] = [
  {
    value: "150",
    label: "DSA Interview Problems",
    detail: "Curated NeetCode master pathway",
    color: "text-sky-500 dark:text-sky-400",
  },
  {
    value: "5",
    label: "Core CS Subjects",
    detail: "OS, DBMS, CN, OOP & Aptitude",
    color: "text-indigo-500 dark:text-indigo-400",
  },
  {
    value: "1-Click",
    label: "Automated LeetCode Sync",
    detail: "Direct live profile tracking",
    color: "text-amber-500 dark:text-amber-400",
  },
  {
    value: "24/7",
    label: "AI Placement Mentor",
    detail: "Instant prep diagnostics & guidance",
    color: "text-emerald-500 dark:text-emerald-400",
  },
];

export const minimalFeatures: MinimalFeature[] = [
  {
    icon: Code2,
    title: "Targeted DSA Roadmap",
    description:
      "Master the 150 most frequently asked interview problems grouped by pattern, from Arrays and Two Pointers to Dynamic Programming.",
    tag: "DSA 150",
  },
  {
    icon: BookOpen,
    title: "Core CS Fundamentals",
    description:
      "Ace technical interview rounds with structured checklists covering Operating Systems, DBMS, Computer Networks, and System Design.",
    tag: "CS Theory",
  },
  {
    icon: FolderKanban,
    title: "Project Portfolio Hub",
    description:
      "Showcase your full-stack projects, architecture decisions, live demos, and GitHub repositories in an interview-ready format.",
    tag: "Portfolio",
  },
  {
    icon: Share2,
    title: "Shareable Proof of Work",
    description:
      "Export high-resolution placement milestone cards to celebrate your preparation consistency and solved count on LinkedIn and X.",
    tag: "Milestone Cards",
  },
];

export const dsaPreviewTopics: DsaPreviewTopic[] = [
  {
    title: "Arrays & Hashing",
    status: "✓ Mastered",
    cardClass: "border-slate-200/80 dark:border-white/[0.08]",
    textClass: "text-emerald-600 dark:text-emerald-400",
    trackClass: "bg-emerald-500/20",
    fillClass: "bg-emerald-500 w-full",
  },
  {
    title: "Two Pointers",
    status: "✓ Mastered",
    cardClass: "border-slate-200/80 dark:border-white/[0.08]",
    textClass: "text-emerald-600 dark:text-emerald-400",
    trackClass: "bg-emerald-500/20",
    fillClass: "bg-emerald-500 w-full",
  },
  {
    title: "Sliding Window",
    status: "Current Focus",
    cardClass: "border-sky-500/30 shadow-xs",
    textClass: "text-sky-600 dark:text-sky-400",
    trackClass: "bg-sky-500/20",
    fillClass: "bg-sky-500 w-2/3",
  },
  {
    title: "Binary Trees",
    status: "Up Next",
    cardClass: "border-slate-200/80 dark:border-white/[0.08] opacity-70",
    textClass: "text-slate-500 dark:text-neutral-400",
    trackClass: "bg-slate-200 dark:bg-white/[0.06]",
    fillClass: "bg-indigo-500 w-0",
  },
];

export const dsaPreviewTags: string[] = [
  "• Grouped by Interview Topics",
  "• Star Markings for Revision",
  "• Solution Notes & Video Guides",
];

export const leetcodePreviewStats: LeetCodeDifficultyStat[] = [
  {
    label: "Easy Problems",
    count: 68,
    tier: "Foundation",
    labelClass: "text-emerald-600 dark:text-emerald-400",
    tierClass: "text-emerald-500",
  },
  {
    label: "Medium Problems",
    count: 94,
    tier: "Core Focus",
    labelClass: "text-amber-600 dark:text-amber-400",
    tierClass: "text-amber-500",
  },
  {
    label: "Hard Problems",
    count: 18,
    tier: "Advanced",
    labelClass: "text-rose-600 dark:text-rose-400",
    tierClass: "text-rose-500",
  },
];

export const roadmapTracks: RoadmapTrackPreview[] = [
  {
    badge: "DSA Track",
    meta: "150 Milestones",
    title: "DSA Masterclass",
    description:
      "Arrays, Two Pointers, Sliding Window, Trees, Graphs, and Dynamic Programming.",
    cardHoverClass: "hover:border-sky-500/40",
    badgeClass:
      "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    barClass: "w-2/3 bg-sky-500",
  },
  {
    badge: "Theory Track",
    meta: "5 Core Subjects",
    title: "CS Theory Revision",
    description:
      "Operating Systems, DBMS & SQL, Computer Networks, OOP, and Aptitude.",
    cardHoverClass: "hover:border-emerald-500/40",
    badgeClass:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    barClass: "w-4/5 bg-emerald-500",
  },
  {
    badge: "Portfolio Track",
    meta: "Resume Ready",
    title: "Engineering Projects",
    description:
      "Highlight full-stack projects, architecture decisions, and live GitHub repositories.",
    cardHoverClass: "hover:border-indigo-500/40",
    badgeClass:
      "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    barClass: "w-1/2 bg-indigo-500",
  },
];
