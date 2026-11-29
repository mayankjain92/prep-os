"use client";

import React from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { RoadmapNodeItem } from "../types";
import type { NodeStatus } from "../api";
import {
  matchesActiveFilter,
  hasMatchingDescendant,
  countDoneChildren,
  FilterType,
} from "../tree-algorithms";
import { STATUS_CARD_STYLES, StatusIcon, StatusPill } from "./RoadmapStatus";

interface RoadmapNodeProps {
  node: RoadmapNodeItem;
  branch?: "left" | "right";
  nodeStatus: Record<string, NodeStatus>;
  filter: FilterType;
  collapsedNodes: Record<string, boolean>;
  onSelectNode: (node: RoadmapNodeItem) => void;
  onCycleStatus: (id: string, e?: React.MouseEvent) => void;
  onToggleCollapse: (id: string, e?: React.MouseEvent) => void;
}

export function RoadmapNode({
  node,
  branch,
  nodeStatus,
  filter,
  collapsedNodes,
  onSelectNode,
  onCycleStatus,
  onToggleCollapse,
}: RoadmapNodeProps) {
  const st = nodeStatus[node.id] || "pending";
  const shouldShowNode =
    matchesActiveFilter(st, filter) ||
    hasMatchingDescendant(node, nodeStatus, filter);

  if (!shouldShowNode) return null;

  const styles = STATUS_CARD_STYLES[st];

  return (
    <div className="relative flex flex-col items-stretch">
      <div className="relative">
        {branch === "left" && (
          <div
            className={`hidden md:block absolute -right-12 top-1/2 w-12 h-0.5 transition-colors duration-300 ${styles.branch}`}
          />
        )}
        {branch === "right" && (
          <div
            className={`hidden md:block absolute -left-12 top-1/2 w-12 h-0.5 transition-colors duration-300 ${styles.branch}`}
          />
        )}

        <div
          onClick={() => onSelectNode(node)}
          className={`w-full rounded-2xl border p-5 transition-all flex items-center justify-between gap-4 cursor-pointer select-none group shadow-xs ${styles.l1}`}
        >
          <div className="space-y-1 flex-1 min-w-0 pr-2">
            <div className="flex items-center gap-2">
              <StatusIcon status={st} />
              <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors">
                {node.title}
              </h4>
            </div>
            {node.description && (
              <p
                className={`text-xs text-slate-500 dark:text-neutral-400 leading-relaxed ${
                  st !== "pending" ? "pl-6" : ""
                }`}
              >
                {node.description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => onCycleStatus(node.id, e)}
            title="Click to cycle status: Pending → Learning → Done"
            className="shrink-0 transition-transform active:scale-95 cursor-pointer"
          >
            <StatusPill status={st} size="md" />
          </button>
        </div>
      </div>

      {node.subNodes && node.subNodes.length > 0 && (
        <div className="relative ml-6 sm:ml-8 pl-5 sm:pl-6 border-l-2 border-slate-200 dark:border-neutral-800 space-y-3 mt-3">
          {node.subNodes.map((sn) => {
            const snStatus = nodeStatus[sn.id] || "pending";
            const shouldShowSn =
              matchesActiveFilter(snStatus, filter) ||
              hasMatchingDescendant(sn, nodeStatus, filter);
            if (!shouldShowSn) return null;

            const snStyles = STATUS_CARD_STYLES[snStatus];
            const hasSubNodes = Boolean(sn.subNodes && sn.subNodes.length > 0);
            const isCollapsed = filter === "all" && Boolean(collapsedNodes[sn.id]);
            const leafDoneCount = countDoneChildren(sn.subNodes, nodeStatus);
            const totalLeafCount = sn.subNodes?.length ?? 0;

            return (
              <div key={sn.id} className="relative flex flex-col items-stretch">
                <div className="absolute -left-5 sm:-left-6 top-5 w-5 sm:w-6 h-0.5 bg-slate-200 dark:bg-neutral-800" />

                <div
                  onClick={() => onSelectNode(sn)}
                  className={`w-full rounded-xl border p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-all select-none group/sn shadow-2xs ${snStyles.l2}`}
                >
                  <div className="space-y-0.5 flex-1 min-w-0 pr-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatusIcon status={snStatus} className="w-3.5 h-3.5" />
                      <span className="text-xs font-semibold text-slate-900 dark:text-white truncate group-hover/sn:text-sky-600 dark:group-hover/sn:text-sky-300 transition-colors">
                        {sn.title}
                      </span>
                      {hasSubNodes && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 dark:bg-white/[0.04] text-slate-500 dark:text-neutral-400 border border-slate-200 dark:border-white/[0.06] shrink-0">
                          {leafDoneCount}/{totalLeafCount} done
                        </span>
                      )}
                    </div>
                    {sn.description && (
                      <p
                        className={`text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed ${
                          snStatus !== "pending" ? "pl-5.5" : ""
                        }`}
                      >
                        {sn.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {hasSubNodes && (
                      <button
                        type="button"
                        onClick={(e) => onToggleCollapse(sn.id, e)}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                        title={isCollapsed ? "Expand sub-topics" : "Collapse sub-topics"}
                        aria-label={isCollapsed ? "Expand sub-topics" : "Collapse sub-topics"}
                      >
                        {isCollapsed ? (
                          <ChevronRight className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => onCycleStatus(sn.id, e)}
                      title="Click to cycle status: Pending → Learning → Done"
                      className="shrink-0 transition-transform active:scale-95 cursor-pointer"
                    >
                      <StatusPill status={snStatus} size="sm" />
                    </button>
                  </div>
                </div>

                {hasSubNodes && !isCollapsed && (
                  <div className="relative ml-5 sm:ml-6 pl-4 sm:pl-5 border-l-2 border-dashed border-slate-200 dark:border-neutral-800 space-y-2 mt-2 mb-1">
                    {sn.subNodes!.map((leaf) => {
                      const leafStatus = nodeStatus[leaf.id] || "pending";
                      if (!matchesActiveFilter(leafStatus, filter)) return null;

                      return (
                        <div key={leaf.id} className="relative flex items-center">
                          <div className="absolute -left-4 sm:-left-5 top-1/2 w-4 sm:w-5 h-0.5 border-t border-dashed border-slate-300 dark:border-neutral-700" />

                          <div
                            onClick={() => onSelectNode(leaf)}
                            className={`w-full rounded-lg border p-2.5 flex items-center justify-between gap-2.5 cursor-pointer transition-all select-none group/leaf shadow-2xs ${STATUS_CARD_STYLES[leafStatus].l3}`}
                          >
                            <div className="space-y-0.5 flex-1 min-w-0 pr-1.5">
                              <div className="flex items-center gap-1.5">
                                <StatusIcon
                                  status={leafStatus}
                                  className="w-3 h-3"
                                  showPendingDot={true}
                                />
                                <span className="text-[11px] sm:text-xs font-medium text-slate-800 dark:text-neutral-200 truncate group-hover/leaf:text-sky-600 dark:group-hover/leaf:text-sky-300 transition-colors">
                                  {leaf.title}
                                </span>
                              </div>
                              {leaf.description && (
                                <p className="text-[10px] text-slate-500 dark:text-neutral-400 pl-4.5 truncate">
                                  {leaf.description}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={(e) => onCycleStatus(leaf.id, e)}
                              title="Click to cycle status"
                              className="shrink-0 transition-transform active:scale-95 cursor-pointer"
                            >
                              <StatusPill status={leafStatus} size="xs" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
