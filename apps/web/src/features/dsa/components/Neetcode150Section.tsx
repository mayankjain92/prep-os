"use client";

import React, { useState, useMemo } from "react";
import { BookOpen, Sparkles } from "lucide-react";
import {
  NEETCODE_150_PROBLEMS,
  NEETCODE_CATEGORIES,
  NeetcodeProblem,
} from "@/data/neetcode150";
import { useAuth } from "@/features/auth/AuthContext";
import { useSaveNeetcodeProgress } from "@/features/dsa/useProblems";
import { AnimatedNumber } from "@/components/shared/AnimatedNumber";
import { AnimatedProgressBar } from "@/components/shared/PageTransition";
import { NeetCodeFilters } from "./NeetCodeFilters";
import { NeetCodeCategoryGroup } from "./NeetCodeCategoryGroup";
import posthog from "posthog-js";

const CATEGORIES = NEETCODE_CATEGORIES;

type NeetcodeFlag = "solved" | "starred";

function readGuestMap(key: string): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function buildFlagMap(
  isGuest: boolean,
  guestMap: Record<string, boolean>,
  serverIds?: string[],
): Record<string, boolean> {
  if (isGuest) return guestMap;
  const map: Record<string, boolean> = {};
  if (Array.isArray(serverIds)) {
    serverIds.forEach((id) => {
      map[id] = true;
    });
  }
  return map;
}

export function Neetcode150Section() {
  const { user } = useAuth();
  const saveNeetcode = useSaveNeetcodeProgress();
  const isGuest = !user?.id;
  const userId = user?.id || "guest";
  const guestStorageKey = (field: NeetcodeFlag) => `prep_os_neetcode_150_${field}_${userId}`;

  const [guestFlags, setGuestFlags] = useState<Record<NeetcodeFlag, Record<string, boolean>>>(() => ({
    solved: isGuest ? readGuestMap(`prep_os_neetcode_150_solved_${userId}`) : {},
    starred: isGuest ? readGuestMap(`prep_os_neetcode_150_starred_${userId}`) : {},
  }));
  const [pendingFlags, setPendingFlags] = useState<Record<NeetcodeFlag, Record<string, boolean>>>({
    solved: {},
    starred: {},
  });
  const [saveError, setSaveError] = useState<string | null>(null);
  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({});

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "unsolved" | "solved" | "starred">("all");

  const serverSolved = user?.neetcodeProgress?.solved;
  const serverStarred = user?.neetcodeProgress?.starred;

  const solvedMap = useMemo(
    () => ({ ...buildFlagMap(isGuest, guestFlags.solved, serverSolved), ...pendingFlags.solved }),
    [isGuest, guestFlags.solved, serverSolved, pendingFlags.solved],
  );
  const starredMap = useMemo(
    () => ({ ...buildFlagMap(isGuest, guestFlags.starred, serverStarred), ...pendingFlags.starred }),
    [isGuest, guestFlags.starred, serverStarred, pendingFlags.starred],
  );

  const getActiveArray = (map: Record<string, boolean>) =>
    Object.keys(map).filter((k) => Boolean(map[k]));

  const toggleFlag = async (field: NeetcodeFlag, id: string) => {
    const prob = NEETCODE_150_PROBLEMS.find((p) => p.id === id);
    if (!prob) return;

    const currentMap = field === "solved" ? solvedMap : starredMap;
    const nextValue = !currentMap[id];
    const nextMap = { ...currentMap, [id]: nextValue };
    setSaveError(null);

    if (nextValue) {
      if (field === "solved") {
        posthog.capture("neetcode_problem_solved", {
          category: prob.category,
          difficulty: prob.difficulty,
          total_solved: getActiveArray(nextMap).length,
        });
      } else {
        posthog.capture("neetcode_problem_starred", {
          category: prob.category,
          difficulty: prob.difficulty,
        });
      }
    }

    if (isGuest) {
      setGuestFlags((prev) => ({ ...prev, [field]: nextMap }));
      localStorage.setItem(guestStorageKey(field), JSON.stringify(nextMap));
      return;
    }

    setPendingFlags((prev) => ({
      ...prev,
      [field]: { ...prev[field], [id]: nextValue },
    }));
    try {
      await saveNeetcode.mutateAsync({
        solved: getActiveArray(field === "solved" ? nextMap : solvedMap),
        starred: getActiveArray(field === "starred" ? nextMap : starredMap),
      });
    } catch {
      setSaveError(
        field === "solved"
          ? "Failed to save progress. Please try again."
          : "Failed to save starred state. Please try again.",
      );
    } finally {
      setPendingFlags((prev) => {
        const copy = { ...prev[field] };
        delete copy[id];
        return { ...prev, [field]: copy };
      });
    }
  };

  // Toggle open/close individual topic group
  const toggleTopicOpen = (cat: string) => {
    setOpenTopics((prev) => ({
      ...prev,
      [cat]: prev[cat] === undefined ? false : !prev[cat],
    }));
  };

  const expandAllTopics = () => {
    const allOpen: Record<string, boolean> = {};
    CATEGORIES.forEach((c) => (allOpen[c] = true));
    setOpenTopics(allOpen);
  };

  const collapseAllTopics = () => {
    const allClosed: Record<string, boolean> = {};
    CATEGORIES.forEach((c) => (allClosed[c] = false));
    setOpenTopics(allClosed);
  };

  const stats = useMemo(() => {
    const total = NEETCODE_150_PROBLEMS.length;
    let solvedCount = 0;
    let starredCount = 0;
    let easyTotal = 0, easySolved = 0;
    let mediumTotal = 0, mediumSolved = 0;
    let hardTotal = 0, hardSolved = 0;

    NEETCODE_150_PROBLEMS.forEach((p) => {
      const isSolved = Boolean(solvedMap[p.id]);
      const isStarred = Boolean(starredMap[p.id]);

      if (isSolved) solvedCount++;
      if (isStarred) starredCount++;

      if (p.difficulty === "Easy") {
        easyTotal++;
        if (isSolved) easySolved++;
      } else if (p.difficulty === "Medium") {
        mediumTotal++;
        if (isSolved) mediumSolved++;
      } else if (p.difficulty === "Hard") {
        hardTotal++;
        if (isSolved) hardSolved++;
      }
    });

    const percent = total > 0 ? Math.round((solvedCount / total) * 100) : 0;

    return {
      total,
      solvedCount,
      starredCount,
      percent,
      easyTotal,
      easySolved,
      mediumTotal,
      mediumSolved,
      hardTotal,
      hardSolved,
    };
  }, [solvedMap, starredMap]);

  const groupedTopics = useMemo(() => {
    const groups: {
      category: string;
      total: number;
      solved: number;
      percent: number;
      problems: NeetcodeProblem[];
    }[] = [];

    CATEGORIES.forEach((cat) => {
      if (selectedCategory !== "all" && cat !== selectedCategory) return;

      const categoryProblems = NEETCODE_150_PROBLEMS.filter((p) => p.category === cat);

      const matchingProblems = categoryProblems.filter((p) => {
        const isSolved = Boolean(solvedMap[p.id]);
        const isStarred = Boolean(starredMap[p.id]);

        if (statusFilter === "solved" && !isSolved) return false;
        if (statusFilter === "unsolved" && isSolved) return false;
        if (statusFilter === "starred" && !isStarred) return false;

        if (selectedDifficulty !== "all" && p.difficulty !== selectedDifficulty) return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return p.title.toLowerCase().includes(q);
        }

        return true;
      });

      if (matchingProblems.length > 0) {
        const total = categoryProblems.length;
        const solved = categoryProblems.filter((p) => Boolean(solvedMap[p.id])).length;
        const percent = total > 0 ? Math.round((solved / total) * 100) : 0;

        groups.push({
          category: cat,
          total,
          solved,
          percent,
          problems: matchingProblems,
        });
      }
    });

    return groups;
  }, [selectedCategory, selectedDifficulty, statusFilter, searchQuery, solvedMap, starredMap]);

  return (
    <div className="space-y-6">
      {saveError && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
          {saveError}
        </div>
      )}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-sky-500" />
              NeetCode 150 Checklist
            </h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
              Curated master list of the 150 essential patterns for technical coding interviews.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-6 bg-slate-50 dark:bg-[#0e0e0e] border border-slate-200 dark:border-white/[0.06] rounded-xl px-5 py-3 items-center shrink-0">
            <div className="text-center">
              <div className="text-[10px] uppercase font-semibold text-slate-500 dark:text-neutral-500 tracking-wider">
                Completed
              </div>
              <div className="text-lg sm:text-xl font-bold text-sky-600 dark:text-sky-400 font-mono">
                <AnimatedNumber value={stats.solvedCount} />
                <span className="text-xs text-slate-400 dark:text-neutral-500 font-normal"> / {stats.total}</span>
              </div>
            </div>
            <div className="text-center border-l border-slate-200 dark:border-white/[0.06] pl-3 sm:pl-6">
              <div className="text-[10px] uppercase font-semibold text-slate-500 dark:text-neutral-500 tracking-wider">
                Revision
              </div>
              <div className="text-lg sm:text-xl font-bold text-amber-500 font-mono">
                <AnimatedNumber value={stats.starredCount} />
              </div>
            </div>
            <div className="text-center border-l border-slate-200 dark:border-white/[0.06] pl-3 sm:pl-6">
              <div className="text-[10px] uppercase font-semibold text-slate-500 dark:text-neutral-500 tracking-wider">
                Progress
              </div>
              <div className="text-lg sm:text-xl font-bold text-emerald-500 font-mono">
                <AnimatedNumber value={stats.percent} />%
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3 bg-slate-50 dark:bg-[#0e0e0e] p-4 rounded-xl border border-slate-200 dark:border-white/[0.06]">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-800 dark:text-neutral-200 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-sky-500" />
              Overall NeetCode Completion
            </span>
            <span className="font-mono text-sky-600 dark:text-sky-400">
              <AnimatedNumber value={stats.solvedCount} /> of {stats.total} Solved ({stats.percent}%)
            </span>
          </div>

          <AnimatedProgressBar
            pct={stats.percent}
            className="h-2 w-full bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden"
            color="bg-sky-500"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <div className="py-2 px-3 rounded-lg bg-slate-100/60 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] flex items-center justify-between text-xs">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Easy</span>
              <span className="text-slate-900 dark:text-white font-mono font-bold">
                <AnimatedNumber value={stats.easySolved} /> / {stats.easyTotal}
                <span className="text-[10px] font-normal text-slate-500 dark:text-neutral-400 ml-1.5">
                  ({stats.easyTotal > 0 ? Math.round((stats.easySolved / stats.easyTotal) * 100) : 0}%)
                </span>
              </span>
            </div>

            <div className="py-2 px-3 rounded-lg bg-slate-100/60 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] flex items-center justify-between text-xs">
              <span className="text-amber-600 dark:text-amber-400 font-semibold">Medium</span>
              <span className="text-slate-900 dark:text-white font-mono font-bold">
                <AnimatedNumber value={stats.mediumSolved} /> / {stats.mediumTotal}
                <span className="text-[10px] font-normal text-slate-500 dark:text-neutral-400 ml-1.5">
                  ({stats.mediumTotal > 0 ? Math.round((stats.mediumSolved / stats.mediumTotal) * 100) : 0}%)
                </span>
              </span>
            </div>

            <div className="py-2 px-3 rounded-lg bg-slate-100/60 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] flex items-center justify-between text-xs">
              <span className="text-rose-600 dark:text-rose-400 font-semibold">Hard</span>
              <span className="text-slate-900 dark:text-white font-mono font-bold">
                <AnimatedNumber value={stats.hardSolved} /> / {stats.hardTotal}
                <span className="text-[10px] font-normal text-slate-500 dark:text-neutral-400 ml-1.5">
                  ({stats.hardTotal > 0 ? Math.round((stats.hardSolved / stats.hardTotal) * 100) : 0}%)
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <NeetCodeFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedDifficulty={selectedDifficulty}
        onDifficultyChange={setSelectedDifficulty}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        categories={CATEGORIES}
        stats={stats}
        onExpandAll={expandAllTopics}
        onCollapseAll={collapseAllTopics}
      />

      {groupedTopics.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121212] space-y-2">
          <BookOpen className="h-8 w-8 text-slate-400 dark:text-neutral-500 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No questions matched your filters</h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Try adjusting your search terms or clearing the active filters.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {groupedTopics.map((group) => (
            <NeetCodeCategoryGroup
              key={group.category}
              category={group.category}
              problems={group.problems}
              total={group.total}
              solved={group.solved}
              percent={group.percent}
              isOpen={openTopics[group.category] !== false}
              onToggleOpen={() => toggleTopicOpen(group.category)}
              solvedMap={solvedMap}
              starredMap={starredMap}
              onToggleSolved={(id) => toggleFlag("solved", id)}
              onToggleStarred={(id, e) => {
                e.stopPropagation();
                toggleFlag("starred", id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
