import type { RoadmapNodeItem, RoadmapSection } from "./types";
import type { NodeStatus } from "./api";

export type FilterType = "all" | "done" | "in-progress" | "pending";

export interface RoadmapMetrics {
  total: number;
  done: number;
  inProgress: number;
  pending: number;
  percentage: number;
}

function findNodeAndAncestors(
  sections: RoadmapSection[],
  targetId: string,
): { node: RoadmapNodeItem; ancestors: RoadmapNodeItem[] } | null {
  const search = (
    nodes: RoadmapNodeItem[] | undefined,
    ancestors: RoadmapNodeItem[],
  ): { node: RoadmapNodeItem; ancestors: RoadmapNodeItem[] } | null => {
    if (!nodes) return null;
    for (const node of nodes) {
      if (node.id === targetId) return { node, ancestors };
      const found = search(node.subNodes, [node, ...ancestors]);
      if (found) return found;
    }
    return null;
  };

  for (const sec of sections) {
    const found = search(sec.leftNodes, []) ?? search(sec.rightNodes, []);
    if (found) return found;
  }
  return null;
}

export function findParentNodeById(
  sections: RoadmapSection[],
  id: string,
): RoadmapNodeItem | null {
  return findNodeAndAncestors(sections, id)?.ancestors[0] ?? null;
}

export function flattenAllNodes(sections: RoadmapSection[]): RoadmapNodeItem[] {
  const list: RoadmapNodeItem[] = [];
  const gather = (nodes?: RoadmapNodeItem[]) => {
    if (!nodes) return;
    for (const n of nodes) {
      list.push(n);
      gather(n.subNodes);
    }
  };
  for (const sec of sections) {
    gather(sec.leftNodes);
    gather(sec.rightNodes);
  }
  return list;
}

export function matchesActiveFilter(
  status: NodeStatus,
  filter: FilterType,
): boolean {
  return filter === "all" || status === filter;
}

export function hasMatchingDescendant(
  node: RoadmapNodeItem,
  nodeStatus: Record<string, NodeStatus>,
  filter: FilterType,
): boolean {
  if (!node.subNodes?.length) return false;
  return node.subNodes.some((child) => {
    const childStatus = nodeStatus[child.id] || "pending";
    return (
      matchesActiveFilter(childStatus, filter) ||
      hasMatchingDescendant(child, nodeStatus, filter)
    );
  });
}

export function getNextCycledStatus(current: NodeStatus = "pending"): NodeStatus {
  if (current === "pending") return "in-progress";
  if (current === "in-progress") return "done";
  return "pending";
}

export function computeBidirectionalStatusUpdates(
  targetId: string,
  newStatus: NodeStatus,
  sections: RoadmapSection[],
  currentStatusMap: Record<string, NodeStatus>,
): Record<string, NodeStatus> {
  const updates: Record<string, NodeStatus> = { [targetId]: newStatus };
  const found = findNodeAndAncestors(sections, targetId);
  if (!found) return updates;

  if ((newStatus === "done" || newStatus === "pending") && found.node.subNodes?.length) {
    const cascade = (nodes: RoadmapNodeItem[]) => {
      for (const child of nodes) {
        updates[child.id] = newStatus;
        if (child.subNodes) cascade(child.subNodes);
      }
    };
    cascade(found.node.subNodes);
  }

  for (const ancestor of found.ancestors) {
    if (!ancestor.subNodes?.length) continue;
    const childStatuses = ancestor.subNodes.map(
      (c) => updates[c.id] ?? currentStatusMap[c.id] ?? "pending",
    );
    updates[ancestor.id] = childStatuses.every((s) => s === "done")
      ? "done"
      : childStatuses.every((s) => s === "pending")
        ? "pending"
        : "in-progress";
  }

  return updates;
}

export function calculateTreeMetrics(
  allNodes: RoadmapNodeItem[],
  nodeStatus: Record<string, NodeStatus>,
): RoadmapMetrics {
  let done = 0;
  let inProgress = 0;
  for (const n of allNodes) {
    if (nodeStatus[n.id] === "done") done++;
    else if (nodeStatus[n.id] === "in-progress") inProgress++;
  }
  const total = allNodes.length;
  return {
    total,
    done,
    inProgress,
    pending: total - done - inProgress,
    percentage: total > 0 ? Math.round((done / total) * 100) : 0,
  };
}

export function countDoneChildren(
  subNodes: RoadmapNodeItem[] | undefined,
  nodeStatus: Record<string, NodeStatus>,
): number {
  if (!subNodes) return 0;
  return subNodes.filter((c) => (nodeStatus[c.id] || "pending") === "done").length;
}

export function getRoadmapMetrics(
  sections: RoadmapSection[],
  nodeStatus: Record<string, NodeStatus>,
): RoadmapMetrics {
  return calculateTreeMetrics(flattenAllNodes(sections), nodeStatus);
}
