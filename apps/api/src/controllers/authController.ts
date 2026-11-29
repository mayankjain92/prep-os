import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { setUsernameSchema } from "@prep-os/shared";
import { User, IUser } from "../models/User.js";
import { RoadmapProgress } from "../models/RoadmapProgress.js";
import { Project } from "../models/Project.js";
import { verifyGoogleToken } from "../services/oauthService.js";
import { recordDailyLogin } from "../services/streakService.js";
import { generateToken, formatAuthUser } from "../services/authService.js";

const getCookieOptions = (expires: Date) => {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    expires,
    httpOnly: true,
    secure: isProduction,
    sameSite: (isProduction ? "none" : "lax") as "none" | "lax",
    path: "/",
  };
};

const sendTokenResponse = (
  user: IUser,
  statusCode: number,
  res: Response,
  message: string,
) => {
  const token = generateToken(user);
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  return res
    .status(statusCode)
    .cookie("token", token, getCookieOptions(expires))
    .json({
      message,
      user: formatAuthUser(user),
    });
};

export async function checkUsername(req: Request, res: Response) {
  const parsed = setUsernameSchema.safeParse({
    username: typeof req.query.username === "string" ? req.query.username : "",
  });
  if (!parsed.success) {
    return res.json({
      available: false,
      message: parsed.error.issues[0]?.message || "Invalid username",
    });
  }

  const existing = await User.findOne({ username: parsed.data.username });
  if (existing) {
    return res.json({
      available: false,
      message: "Username is already taken",
    });
  }
  return res.json({ available: true, message: "Username is available!" });
}

export async function register(req: Request, res: Response) {
  const { username, email, password } = req.body;
  const cleanUsername = username.trim().toLowerCase();
  const cleanEmail = email.trim().toLowerCase();

  const [existingUsername, existingEmail] = await Promise.all([
    User.findOne({ username: cleanUsername }),
    User.findOne({ email: cleanEmail }),
  ]);

  if (existingEmail) {
    return res
      .status(400)
      .json({ error: "Email is already registered. Please sign in." });
  }

  if (existingUsername) {
    return res.status(400).json({ error: "Username is already taken" });
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  try {
    const createdUser = await User.create({
      username: cleanUsername,
      email: cleanEmail,
      passwordHash,
      authProvider: "email",
    });

    const updatedUser = await recordDailyLogin(createdUser);
    return sendTokenResponse(updatedUser, 201, res, "Registration successful");
  } catch (error: any) {
    if (error?.code === 11000) {
      return res
        .status(400)
        .json({ error: "Email or username is already registered." });
    }
    throw error;
  }
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const identifier = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    $or: [{ email: identifier }, { username: identifier }],
  });

  if (!existingUser) {
    return res
      .status(401)
      .json({ error: "Invalid username/email or password" });
  }

  if (!existingUser.passwordHash) {
    return res.status(400).json({
      error: `This account was registered via ${existingUser.authProvider || "Google/GitHub"}. Please sign in with ${existingUser.authProvider || "Google"} or register a password.`,
    });
  }

  const isMatch = await bcrypt.compare(password, existingUser.passwordHash);
  if (!isMatch) {
    return res
      .status(401)
      .json({ error: "Invalid username/email or password" });
  }

  const updatedUser = await recordDailyLogin(existingUser);
  return sendTokenResponse(updatedUser, 200, res, "Login successful");
}

export async function oauthLogin(req: Request, res: Response) {
  const { credential } = req.body;

  let oauthData;
  try {
    oauthData = await verifyGoogleToken(credential);
  } catch (error: any) {
    console.error("OAuth verification error:", error);
    const isConfigError = error?.message?.includes("not configured");
    return res
      .status(isConfigError ? 500 : 401)
      .json({
        error: isConfigError
          ? "Google OAuth is not configured on the server"
          : "Invalid or expired Google credential",
      });
  }

  const { email, providerId, avatarUrl } = oauthData;
  let existingUser = await User.findOne({ email });

  if (!existingUser) {
    existingUser = await User.create({
      email,
      authProvider: "google",
      providerId,
      avatarUrl,
    });
  } else {
    let changed = false;
    if (providerId && !existingUser.providerId) {
      existingUser.providerId = providerId;
      changed = true;
    }
    if (avatarUrl && !existingUser.avatarUrl) {
      existingUser.avatarUrl = avatarUrl;
      changed = true;
    }
    if (changed) {
      await existingUser.save();
    }
  }

  const updatedUser = await recordDailyLogin(existingUser);
  return sendTokenResponse(updatedUser, 200, res, "Google login successful");
}

export async function setUsername(req: Request, res: Response) {
  const userId = req.userId;
  const cleanUsername = req.body.username;

  const [existing, user] = await Promise.all([
    User.findOne({ username: cleanUsername }),
    User.findById(userId),
  ]);

  if (existing && existing._id.toString() !== userId) {
    return res.status(400).json({ error: "Username is already taken" });
  }

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  user.username = cleanUsername;
  try {
    await user.save();
  } catch (error: any) {
    if (error?.code === 11000) {
      return res.status(400).json({ error: "Username is already taken" });
    }
    throw error;
  }

  return res.json({
    message: "Username set successfully",
    user: formatAuthUser(user),
  });
}

export async function getProfile(req: Request, res: Response) {
  const userId = req.userId;
  const existingUser = await User.findById(userId);
  if (!existingUser) {
    return res.status(404).json({ error: "User not found" });
  }

  const [updatedUser, roadmapProgress, projectsCount, completedProjectsCount] =
    await Promise.all([
      recordDailyLogin(existingUser),
      RoadmapProgress.find({ userId }),
      Project.countDocuments({ userId }),
      Project.countDocuments({ userId, status: "completed" }),
    ]);

  let totalDoneNodes = 0;
  let theoryCompletedCount = 0;

  roadmapProgress.forEach((rp) => {
    if (rp.nodeStatuses) {
      for (const status of rp.nodeStatuses.values()) {
        if (status === "done") {
          if (rp.roadmapKey === "prep_os_theory_roadmap") {
            theoryCompletedCount++;
          } else if (rp.roadmapKey === "prep_os_dsa_roadmap_v2") {
            totalDoneNodes++;
          }
        }
      }
    }
  });

  res.json({
    user: {
      ...formatAuthUser(updatedUser),
      stats: {
        dsaSolved: totalDoneNodes,
        theoryCompleted: theoryCompletedCount,
        projectsTotal: projectsCount,
        projectsCompleted: completedProjectsCount,
      },
    },
  });
}

export async function logout(req: Request, res: Response) {
  res.cookie("token", "", getCookieOptions(new Date(0)));
  return res.status(200).json({
    message: "Logged out successfully",
  });
}
