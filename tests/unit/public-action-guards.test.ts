import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireFeature: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
  getDb: vi.fn(),
}));

vi.mock("@/lib/features", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/features")>();
  return { ...actual, requireFeature: mocks.requireFeature };
});
vi.mock("@/lib/db", () => ({ getDb: mocks.getDb }));
vi.mock("next/cache", () => ({ updateTag: vi.fn() }));
vi.mock("next/headers", () => ({ headers: vi.fn() }));

import {
  checkAvailabilityAction,
  createInquiry,
} from "@/app/(public)/pesan-paket/actions";
import { createRfq } from "@/app/(public)/instansi/actions";

describe("public server action guards", () => {
  beforeEach(() => {
    mocks.requireFeature.mockClear();
    mocks.getDb.mockClear();
  });

  it("blocks createInquiry without touching the database when events is off", async () => {
    await expect(createInquiry({}, new FormData())).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
    expect(mocks.requireFeature).toHaveBeenCalledWith("events");
    expect(mocks.getDb).not.toHaveBeenCalled();
  });

  it("blocks checkAvailabilityAction without touching the database when events is off", async () => {
    await expect(checkAvailabilityAction({})).rejects.toThrow("NEXT_NOT_FOUND");
    expect(mocks.requireFeature).toHaveBeenCalledWith("events");
    expect(mocks.getDb).not.toHaveBeenCalled();
  });

  it("blocks createRfq without touching the database when b2b is off", async () => {
    await expect(createRfq({}, new FormData())).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
    expect(mocks.requireFeature).toHaveBeenCalledWith("b2b");
    expect(mocks.getDb).not.toHaveBeenCalled();
  });
});
