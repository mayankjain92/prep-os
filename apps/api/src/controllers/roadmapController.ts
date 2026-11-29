import { Request, Response } from "express";
import { RoadmapProgress } from "../models/RoadmapProgress.js";

export async function getRoadmapProgress(req: Request, res: Response) {
  const { key } = req.params;
  const progress = await RoadmapProgress.findOne({
    userId: req.userId,
    roadmapKey: key,
  });

  if (!progress) {
    return res.json({});
  }

  res.json(Object.fromEntries(progress.nodeStatuses));
}

export async function updateRoadmapProgress(req: Request, res: Response) {
  const { key } = req.params;
  const incomingStatuses = req.body.nodeStatuses as Record<
    string,
    "pending" | "in-progress" | "done"
  >;

  const setFields: Record<string, string> = {};
  for (const [nodeId, status] of Object.entries(incomingStatuses)) {
    setFields[`nodeStatuses.${nodeId}`] = status;
  }

  const progress = await RoadmapProgress.findOneAndUpdate(
    { userId: req.userId, roadmapKey: key },
    { $set: setFields },
    { upsert: true, new: true },
  );

  res.json(
    progress?.nodeStatuses ? Object.fromEntries(progress.nodeStatuses) : {},
  );
}
