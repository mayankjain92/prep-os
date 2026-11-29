import { describe, it, expect, vi, afterEach } from "vitest";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";
import problemRoutes from "../routes/problemRoutes.js";
import authRoutes from "../routes/authRoutes.js";
import doubtRoutes from "../routes/doubtRoutes.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { errorHandler } from "../middleware/error.middleware.js";
import { User } from "../models/User.js";
import * as oauthService from "../services/oauthService.js";
import * as leetcodeService from "../services/leetcodeService.js";

const app = express();
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/problems", authMiddleware, problemRoutes);
app.use("/api/doubts", authMiddleware, doubtRoutes);
app.use(errorHandler);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("API Health & Auth Middleware Integration Tests", () => {
  it("GET /health should return 200 status ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("GET /api/problems/leetcode-profile without auth should return 401", async () => {
    const res = await request(app).get("/api/problems/leetcode-profile");
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error");
  });

  it("GET /api/problems/leetcode-profile with valid Bearer JWT token should be accepted", async () => {
    vi.spyOn(User, "findById").mockResolvedValue({
      leetcodeProfile: { username: "testuser", totalSolved: 42 },
    } as any);

    const jwt = (await import("jsonwebtoken")).default;
    const token = jwt.sign(
      { userId: "000000000000000000000001", email: "test@example.com" },
      process.env.JWT_SECRET || "prep-os-super-secret-key-12345"
    );

    const res = await request(app)
      .get("/api/problems/leetcode-profile")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ profile: { username: "testuser", totalSolved: 42 } });
  });

  it("GET /api/problems/leetcode-profile with valid HttpOnly cookie should be accepted", async () => {
    vi.spyOn(User, "findById").mockResolvedValue({
      leetcodeProfile: { username: "testuser", totalSolved: 42 },
    } as any);

    const jwt = (await import("jsonwebtoken")).default;
    const token = jwt.sign(
      { userId: "000000000000000000000001", email: "test@example.com" },
      process.env.JWT_SECRET || "prep-os-super-secret-key-12345"
    );

    const res = await request(app)
      .get("/api/problems/leetcode-profile")
      .set("Cookie", [`token=${token}`]);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ profile: { username: "testuser", totalSolved: 42 } });
  });

  it("GET /api/problems/leetcode-profile should return profile null when no username linked", async () => {
    vi.spyOn(User, "findById").mockResolvedValue({
      leetcodeProfile: { totalSolved: 0 },
    } as any);

    const jwt = (await import("jsonwebtoken")).default;
    const token = jwt.sign(
      { userId: "000000000000000000000001", email: "test@example.com" },
      process.env.JWT_SECRET || "prep-os-super-secret-key-12345"
    );

    const res = await request(app)
      .get("/api/problems/leetcode-profile")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ profile: null });
  });

  it("DELETE /api/problems/leetcode-profile should disconnect account and return profile null", async () => {
    const updateSpy = vi.spyOn(User, "findByIdAndUpdate").mockResolvedValue({
      _id: "000000000000000000000001",
      leetcodeProfile: { username: "testuser", totalSolved: 42 },
    } as any);

    const jwt = (await import("jsonwebtoken")).default;
    const token = jwt.sign(
      { userId: "000000000000000000000001", email: "test@example.com" },
      process.env.JWT_SECRET || "prep-os-super-secret-key-12345"
    );

    const res = await request(app)
      .delete("/api/problems/leetcode-profile")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      message: "LeetCode profile disconnected successfully",
      profile: null,
    });
    expect(updateSpy).toHaveBeenCalledWith("000000000000000000000001", {
      $unset: { leetcodeProfile: 1 },
    });
  });

  it("POST /api/auth/logout should clear cookie and return 200", async () => {
    const res = await request(app).post("/api/auth/logout");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "Logged out successfully" });
    const cookies = res.headers["set-cookie"];
    expect(cookies).toBeDefined();
    expect(cookies[0]).toContain("token=");
  });

  it("POST /api/auth/register should reject existing OAuth account email with 400", async () => {
    vi.spyOn(User, "findOne")
      .mockResolvedValueOnce(null as any)
      .mockResolvedValueOnce({
        _id: "000000000000000000000002",
        email: "oauth@example.com",
        authProvider: "google",
        passwordHash: undefined,
      } as any);

    const res = await request(app).post("/api/auth/register").send({
      username: "attacker",
      email: "oauth@example.com",
      password: "password123",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("already registered");
  });

  it("PATCH /api/doubts/:id should return 404 on invalid ObjectId", async () => {
    const jwt = (await import("jsonwebtoken")).default;
    const token = jwt.sign(
      { userId: "000000000000000000000001", email: "test@example.com" },
      process.env.JWT_SECRET || "prep-os-super-secret-key-12345"
    );

    const res = await request(app)
      .patch("/api/doubts/not-an-object-id")
      .set("Authorization", `Bearer ${token}`)
      .send({ resolved: true });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Doubt not found");
  });

  it("GET /api/auth/check-username should validate format and availability", async () => {
    const invalidRes = await request(app).get("/api/auth/check-username?username=a!");
    expect(invalidRes.status).toBe(200);
    expect(invalidRes.body.available).toBe(false);

    vi.spyOn(User, "findOne").mockResolvedValue(null as any);
    const validRes = await request(app).get("/api/auth/check-username?username=Valid_User1");
    expect(validRes.status).toBe(200);
    expect(validRes.body).toEqual({
      available: true,
      message: "Username is available!",
    });
  });

  it("POST /api/auth/oauth should return 401 for invalid token and 500 for DB error", async () => {
    vi.spyOn(oauthService, "verifyGoogleToken").mockRejectedValueOnce(
      new Error("Invalid Google token payload")
    );
    const badTokenRes = await request(app)
      .post("/api/auth/oauth")
      .send({ credential: "bad-token", provider: "google" });
    expect(badTokenRes.status).toBe(401);

    vi.spyOn(oauthService, "verifyGoogleToken").mockResolvedValueOnce({
      email: "user@example.com",
      providerId: "google-123",
      avatarUrl: "https://example.com/a.png",
    });
    vi.spyOn(User, "findOne").mockRejectedValueOnce(new Error("DB connection lost"));

    const dbErrRes = await request(app)
      .post("/api/auth/oauth")
      .send({ credential: "valid-token", provider: "google" });
    expect(dbErrRes.status).toBe(500);
  });

  it("POST /api/problems/sync should map invalid username to 404 and upstream error to 502", async () => {
    const jwt = (await import("jsonwebtoken")).default;
    const token = jwt.sign(
      { userId: "000000000000000000000001", email: "test@example.com" },
      process.env.JWT_SECRET || "prep-os-super-secret-key-12345"
    );

    vi.spyOn(leetcodeService, "syncUserLeetCodeProfile").mockResolvedValueOnce({
      synced: false,
      error: "Could not fetch LeetCode profile. Please check the username.",
      profile: { username: "missing", totalSolved: 0, easySolved: 0, mediumSolved: 0, hardSolved: 0, ranking: 0 },
    });
    const notFoundRes = await request(app)
      .post("/api/problems/sync")
      .set("Authorization", `Bearer ${token}`)
      .send({ username: "missing" });
    expect(notFoundRes.status).toBe(404);

    vi.spyOn(leetcodeService, "syncUserLeetCodeProfile").mockResolvedValueOnce({
      synced: false,
      error: "Upstream timeout",
      profile: { username: "mayank", totalSolved: 0, easySolved: 0, mediumSolved: 0, hardSolved: 0, ranking: 0 },
    });
    const upstreamRes = await request(app)
      .post("/api/problems/sync")
      .set("Authorization", `Bearer ${token}`)
      .send({ username: "mayank" });
    expect(upstreamRes.status).toBe(502);
  });
});
