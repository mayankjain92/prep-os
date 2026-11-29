"use client";

import { useState, useMemo, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/AuthContext";
import {
  useRoadmapProgress,
  useUpdateRoadmapProgress,
} from "./useRoadmap";
import type { RoadmapNodeItem, RoadmapSection } from "./types";
import type { NodeStatus } from "./api";
import {
  flattenAllNodes,
  calculateTreeMetrics,
  computeBidirectionalStatusUpdates,
  getNextCycledStatus,
  findParentNodeById,
  FilterType,
} from "./tree-algorithms";

export function useRoadmapTree(storageKey: string, sections: RoadmapSection[]) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: nodeStatus = {}, isLoading, error } = useRoadmapProgress(storageKey);
  const updateMutation = useUpdateRoadmapProgress();

  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedNode, setSelectedNode] = useState<RoadmapNodeItem | null>(null);
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});
  const [allCollapsed, setAllCollapsed] = useState(false);

  // Flattened list of all nodes across sections
  const allNodesList = useMemo(() => flattenAllNodes(sections), [sections]);

  // Level-2 nodes are the only nodes with collapsible sub-nodes in RoadmapNode
  const collapsibleIds = useMemo(() => {
    const ids: string[] = [];
    sections.forEach((sec) => {
      [...(sec.leftNodes || []), ...(sec.rightNodes || [])].forEach((level1) => {
        level1.subNodes?.forEach((level2) => {
          if (level2.subNodes && level2.subNodes.length > 0) {
            ids.push(level2.id);
          }
        });
      });
    });
    return ids;
  }, [sections]);

  // Aggregate completion metrics (total, done, learning, pending, %)
  const metrics = useMemo(
    () => calculateTreeMetrics(allNodesList, nodeStatus),
    [allNodesList, nodeStatus],
  );

  const toggleNodeCollapse = useCallback(
    (id: string, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      setCollapsedNodes((prev) => {
        const next = { ...prev, [id]: !prev[id] };
        setAllCollapsed(
          collapsibleIds.length > 0 && collapsibleIds.every((cid) => Boolean(next[cid])),
        );
        return next;
      });
    },
    [collapsibleIds],
  );

  const toggleAll = useCallback(() => {
    const next = !allCollapsed;
    setAllCollapsed(next);
    const newCollapsed: Record<string, boolean> = {};
    if (next) {
      collapsibleIds.forEach((id) => {
        newCollapsed[id] = true;
      });
    }
    setCollapsedNodes(newCollapsed);
  }, [allCollapsed, collapsibleIds]);

  const setStatus = useCallback(
    (id: string, status: NodeStatus) => {
      const currentMap =
        queryClient.getQueryData<Record<string, NodeStatus>>([
          "roadmap",
          user?.id,
          storageKey,
        ]) ?? nodeStatus;
      const updates = computeBidirectionalStatusUpdates(
        id,
        status,
        sections,
        currentMap,
      );

      updateMutation.mutate({
        key: storageKey,
        data: { nodeStatuses: updates },
      });
    },
    [queryClient, user?.id, storageKey, nodeStatus, sections, updateMutation],
  );

  const cycleStatus = useCallback(
    (id: string, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      const currentMap =
        queryClient.getQueryData<Record<string, NodeStatus>>([
          "roadmap",
          user?.id,
          storageKey,
        ]) ?? nodeStatus;
      const next = getNextCycledStatus(currentMap[id] || "pending");
      setStatus(id, next);
    },
    [queryClient, user?.id, storageKey, nodeStatus, setStatus],
  );

  // Parent breadcrumb for the selected modal node
  const parentOfSelected = useMemo(
    () => (selectedNode ? findParentNodeById(sections, selectedNode.id) : null),
    [selectedNode, sections],
  );

  return {
    nodeStatus,
    isLoading,
    error,
    filter,
    setFilter,
    selectedNode,
    setSelectedNode,
    collapsedNodes,
    allCollapsed,
    toggleNodeCollapse,
    toggleAll,
    allNodesList,
    metrics,
    setStatus,
    cycleStatus,
    parentOfSelected,
  };
}
