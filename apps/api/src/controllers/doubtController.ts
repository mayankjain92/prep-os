import { Request, Response } from "express";
import { Types } from "mongoose";
import { Doubt, IDoubt } from "../models/Doubt.js";

function getParamId(req: Request): string {
  const { id } = req.params;
  return Array.isArray(id) ? id[0] : id;
}

function formatDoubt(doubt: IDoubt) {
  return {
    id: doubt._id.toString(),
    title: doubt.title,
    type: doubt.type,
    topic: doubt.topic,
    url: doubt.url,
    priority: doubt.priority,
    notes: doubt.notes,
    resolved: doubt.resolved,
    createdAt: doubt.createdAt,
  };
}

export async function getDoubts(req: Request, res: Response) {
  const doubts = await Doubt.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(doubts.map(formatDoubt));
}

export async function createDoubt(req: Request, res: Response) {
  const doubt = await Doubt.create({
    ...req.body,
    userId: req.userId,
  });
  res.status(201).json(formatDoubt(doubt));
}

export async function updateDoubt(req: Request, res: Response) {
  const id = getParamId(req);
  if (!id || !Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "Doubt not found" });
  }

  const doubt = await Doubt.findOneAndUpdate(
    { _id: id, userId: req.userId },
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!doubt) {
    return res.status(404).json({ error: "Doubt not found" });
  }

  res.json(formatDoubt(doubt));
}

export async function deleteDoubt(req: Request, res: Response) {
  const id = getParamId(req);
  if (!id || !Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "Doubt not found" });
  }

  const doubt = await Doubt.findOneAndDelete({ _id: id, userId: req.userId });
  if (!doubt) {
    return res.status(404).json({ error: "Doubt not found" });
  }
  res.status(204).send();
}
