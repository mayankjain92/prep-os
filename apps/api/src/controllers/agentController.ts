import { Request, Response } from "express";
import { askAgent } from "../services/agent/agentService.js";

export async function chatWithAgent(req: Request, res: Response) {
  const { message, history } = req.body;
  const reply = await askAgent(req.userId, message, history);
  return res.json({ reply });
}
