import { Request, Response } from "express";
import { User } from "../models/User.js";
import {
  syncUserLeetCodeProfile,
  invalidateLeetCodeCache,
} from "../services/leetcodeService.js";

export async function getLeetCodeProfile(req: Request, res: Response) {
  const userId = req.userId;
  const user = await User.findById(userId);
  if (!user || !user.leetcodeProfile?.username) {
    return res.json({ profile: null });
  }
  res.json({ profile: user.leetcodeProfile });
}

export async function disconnectLeetCodeProfile(req: Request, res: Response) {
  const userId = req.userId;
  const previousUser = await User.findByIdAndUpdate(userId, {
    $unset: { leetcodeProfile: 1 },
  });

  if (previousUser?.leetcodeProfile?.username) {
    await invalidateLeetCodeCache(userId, previousUser.leetcodeProfile.username);
  }

  res.json({
    message: "LeetCode profile disconnected successfully",
    profile: null,
  });
}

export async function updateNeetcodeProgress(req: Request, res: Response) {
  const userId = req.userId;
  const { solved, starred } = req.body;

  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        "neetcodeProgress.solved": solved,
        "neetcodeProgress.starred": starred,
      },
    },
    { new: true },
  );

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  return res.json({
    message: "NeetCode progress saved",
    neetcodeProgress: user.neetcodeProgress,
  });
}

export async function syncLeetCodeProblems(req: Request, res: Response) {
  const userId = req.userId;
  const username = req.body.username as string;
  const force = Boolean(req.body.force);

  const result = await syncUserLeetCodeProfile(userId, username, force);

  if (!result.synced) {
    const status = result.error?.includes("No LeetCode username")
      ? 400
      : result.error?.includes("check the username")
        ? 404
        : 502;
    return res.status(status).json({
      error: result.error || `Failed to sync LeetCode profile for @${username}`,
    });
  }

  res.json({
    message: `Successfully synced LeetCode profile for @${username}`,
    synced: result.profile.totalSolved,
    profile: result.profile,
  });
}
