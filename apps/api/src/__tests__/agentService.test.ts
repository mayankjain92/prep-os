import { describe, it, expect, vi, beforeEach } from "vitest";

const { sendMessageMock, createChatMock } = vi.hoisted(() => ({
  sendMessageMock: vi.fn(),
  createChatMock: vi.fn(),
}));

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    chats = { create: createChatMock };
  },
}));

import { env } from "../config/env.js";
import { askAgent } from "../services/agent/agentService.js";
import { toolsRegistry } from "../services/agent/tools.js";

describe("agentService & toolsRegistry", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.GEMINI_API_KEY = "test-gemini-key";
    createChatMock.mockReturnValue({ sendMessage: sendMessageMock });
  });

  it("exposes only non-overlapping tools in toolsRegistry", () => {
    expect(Object.keys(toolsRegistry).sort()).toEqual([
      "createDoubt",
      "getUserProgress",
      "syncLeetCode",
    ]);
  });

  it("executes multiple tool calls in parallel and rejects prototype keys", async () => {
    const progressSpy = vi
      .spyOn(toolsRegistry.getUserProgress, "execute")
      .mockResolvedValue({ streak: { current: 1, longest: 1 } } as any);

    sendMessageMock
      .mockResolvedValueOnce({
        functionCalls: [
          { name: "getUserProgress", args: {} },
          { name: "toString", args: {} },
        ],
      })
      .mockResolvedValueOnce({ text: "Here is your plan." });

    const reply = await askAgent("user-1", "How am I doing?");

    expect(reply).toBe("Here is your plan.");
    expect(progressSpy).toHaveBeenCalledWith("user-1", {});
    expect(sendMessageMock).toHaveBeenNthCalledWith(2, {
      message: [
        {
          functionResponse: {
            name: "getUserProgress",
            response: { output: { streak: { current: 1, longest: 1 } } },
          },
        },
        {
          functionResponse: {
            name: "toString",
            response: { output: { error: "Tool toString does not exist." } },
          },
        },
      ],
    });
  });

  it("returns clear step-limit message when MAX_TURNS is exhausted", async () => {
    vi.spyOn(toolsRegistry.getUserProgress, "execute").mockResolvedValue({} as any);
    sendMessageMock.mockResolvedValue({
      functionCalls: [{ name: "getUserProgress", args: {} }],
      text: "",
    });

    const reply = await askAgent("user-1", "Loop forever");

    expect(sendMessageMock).toHaveBeenCalledTimes(6);
    expect(reply).toContain("maximum number of tool steps");
  });
});
