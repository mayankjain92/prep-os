import { redis } from "../config/redisClient.js";
import { User, IUser } from "../models/User.js";

const CACHE_TTL_SECONDS = 3600; // 1 hour

export interface LeetCodeProfileStats {
  username: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  ranking: number;
  userAvatar?: string;
}

function emptyProfile(username = ""): LeetCodeProfileStats {
  return {
    username,
    totalSolved: 0,
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    ranking: 0,
  };
}

async function fetchFromExternalLeetCode(
  username: string,
): Promise<LeetCodeProfileStats | null> {
  try {
    const query = `
      query userFullProfile($username: String!) {
        matchedUser(username: $username) {
          username
          submitStats {
            acSubmissionNum {
              difficulty
              count
            }
          }
          profile {
            realName
            userAvatar
            ranking
          }
        }
      }
    `;
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Referer: "https://leetcode.com",
        Origin: "https://leetcode.com",
      },
      body: JSON.stringify({
        query,
        variables: { username },
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (res.ok) {
      const data = await res.json();
      const user = data?.data?.matchedUser;
      if (user) {
        const stats = emptyProfile(username);
        stats.ranking = user.profile?.ranking || 0;
        stats.userAvatar = user.profile?.userAvatar || "";
        for (const stat of user.submitStats?.acSubmissionNum || []) {
          if (stat.difficulty === "All") stats.totalSolved = stat.count;
          if (stat.difficulty === "Easy") stats.easySolved = stat.count;
          if (stat.difficulty === "Medium") stats.mediumSolved = stat.count;
          if (stat.difficulty === "Hard") stats.hardSolved = stat.count;
        }
        return stats;
      }
    }
  } catch (err: any) {
    console.warn(
      "[leetcodeService] Direct LeetCode GraphQL fetch failed:",
      err.message,
    );
  }

  // Fallback to Alfa LeetCode API if primary GraphQL did not return a user
  try {
    const res = await fetch(
      `https://alfa-leetcode-api.onrender.com/userProfile/${encodeURIComponent(username)}`,
      { signal: AbortSignal.timeout(6000) },
    );
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.totalSolved === "number") {
        return {
          username,
          totalSolved: data.totalSolved,
          easySolved: data.easySolved || 0,
          mediumSolved: data.mediumSolved || 0,
          hardSolved: data.hardSolved || 0,
          ranking: data.ranking || 0,
        };
      }
    }
  } catch (err: any) {
    console.warn(
      "[leetcodeService] Alfa solved stats fallback failed:",
      err.message,
    );
  }

  return null;
}

async function getLeetCodeUserData(
  userId: string,
  username: string,
): Promise<LeetCodeProfileStats | null> {
  if (!username) return null;

  const cacheKey = `leetcode:${userId}:${username}`;
  try {
    const cached = await redis.get(cacheKey);
    if (cached) {
      console.log(`[cache hit] ${cacheKey}`);
      return JSON.parse(cached) as LeetCodeProfileStats;
    }
  } catch (err: any) {
    console.warn(
      `[cache warn] Redis read failed for ${cacheKey}:`,
      err.message,
    );
  }

  console.log(
    `[cache miss] Fetching LeetCode profile stats for user ${username}...`,
  );
  const freshProfile = await fetchFromExternalLeetCode(username);

  if (freshProfile) {
    try {
      await redis.set(
        cacheKey,
        JSON.stringify(freshProfile),
        "EX",
        CACHE_TTL_SECONDS,
      );
    } catch (err: any) {
      console.warn(
        `[cache warn] Redis write failed for ${cacheKey}:`,
        err.message,
      );
    }
  }

  return freshProfile;
}

export async function invalidateLeetCodeCache(
  userId: string,
  username: string,
): Promise<void> {
  if (!username) return;
  const cacheKey = `leetcode:${userId}:${username}`;
  try {
    await redis.del(cacheKey);
    console.log(`[cache invalidate] Deleted ${cacheKey}`);
  } catch (err: any) {
    console.warn(
      `[cache warn] Invalidation failed for ${cacheKey}:`,
      err.message,
    );
  }
}

export async function syncUserLeetCodeProfile(
  userId: string,
  username?: string,
  force: boolean = false,
): Promise<{ profile: LeetCodeProfileStats; synced: boolean; error?: string }> {
  let user: IUser | null = null;
  try {
    user = await User.findById(userId);
    const targetUsername = username?.trim() || user?.leetcodeProfile?.username;
    if (!targetUsername) {
      return {
        profile: user?.leetcodeProfile || emptyProfile(),
        synced: false,
        error: "No LeetCode username provided or linked to profile.",
      };
    }

    if (force) {
      await invalidateLeetCodeCache(userId, targetUsername);
    }

    const profile = await getLeetCodeUserData(userId, targetUsername);

    if (profile) {
      await User.findByIdAndUpdate(userId, {
        leetcodeProfile: {
          ...profile,
          syncedAt: new Date(),
        },
      });
      return { profile, synced: true };
    }

    return {
      profile: user?.leetcodeProfile || emptyProfile(targetUsername),
      synced: false,
      error: "Could not fetch LeetCode profile. Please check the username.",
    };
  } catch (err: any) {
    console.warn(`[syncUserLeetCodeProfile] Sync failed:`, err.message);
    return {
      profile: user?.leetcodeProfile || emptyProfile(),
      synced: false,
      error: err.message,
    };
  }
}

