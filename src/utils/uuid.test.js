import { describe, it, expect, afterEach, vi } from "vitest";
import { create_uuid } from "./uuid"; // adjust to your file path

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("create_uuid", () => {
  describe("native crypto.randomUUID", () => {
    it("returns the value from crypto.randomUUID when available", () => {
      const spy = vi
        .spyOn(crypto, "randomUUID")
        .mockReturnValue("11111111-2222-4333-8444-555555555555");

      expect(create_uuid()).toBe("11111111-2222-4333-8444-555555555555");
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it("does not use the fallback when randomUUID returns a value", () => {
      vi.spyOn(crypto, "randomUUID").mockReturnValue(
        "11111111-2222-4333-8444-555555555555",
      );
      const fallbackSpy = vi.spyOn(crypto, "getRandomValues");

      create_uuid();

      expect(fallbackSpy).not.toHaveBeenCalled();
    });

    it("returns a valid v4 UUID (real crypto)", () => {
      expect(create_uuid()).toMatch(UUID_V4_REGEX);
    });

    it("returns a different value on each call", () => {
      const ids = new Set(Array.from({ length: 100 }, () => create_uuid()));
      expect(ids.size).toBe(100);
    });
  });

  describe("fallback (randomUUID returns a falsy value)", () => {
    function mockRandomBytes(fill) {
      vi.spyOn(crypto, "randomUUID").mockReturnValue(undefined);
      return vi.spyOn(crypto, "getRandomValues").mockImplementation((arr) => {
        arr.fill(fill);
        return arr;
      });
    }

    it("requests 16 random bytes", () => {
      const spy = mockRandomBytes(0x00);

      create_uuid();

      expect(spy).toHaveBeenCalledTimes(1);
      const arg = spy.mock.calls[0][0];
      expect(arg).toBeInstanceOf(Uint8Array);
      expect(arg).toHaveLength(16);
    });

    it("sets version 4 and the RFC 4122 variant on all-zero bytes", () => {
      mockRandomBytes(0x00);

      expect(create_uuid()).toBe("00000000-0000-4000-8000-000000000000");
    });

    it("keeps random bits and forces version/variant on all-0xff bytes", () => {
      mockRandomBytes(0xff);

      expect(create_uuid()).toBe("ffffffff-ffff-4fff-bfff-ffffffffffff");
    });

    it("formats as 8-4-4-4-12 lowercase hex and matches the v4 pattern", () => {
      vi.spyOn(crypto, "randomUUID").mockReturnValue("");
      // Real random bytes, only randomUUID is disabled
      for (let i = 0; i < 50; i++) {
        expect(create_uuid()).toMatch(UUID_V4_REGEX);
      }
    });

    it("zero-pads bytes below 0x10", () => {
      vi.spyOn(crypto, "randomUUID").mockReturnValue(undefined);
      vi.spyOn(crypto, "getRandomValues").mockImplementation((arr) => {
        arr.set([
          0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b,
          0x0c, 0x0d, 0x0e, 0x0f, 0x10,
        ]);
        return arr;
      });

      // byte 6: 0x07 -> 0x47, byte 8: 0x09 -> 0x89
      expect(create_uuid()).toBe("01020304-0506-4708-890a-0b0c0d0e0f10");
    });
  });

  describe("environments without crypto.randomUUID", () => {
    // `crypto?.randomUUID()` only guards `crypto` itself. When crypto exists but
    // randomUUID is missing (e.g. non-secure HTTP context), it throws a TypeError
    // instead of falling back. `it.fails` passes while this bug exists and starts
    // failing once fixed with `crypto?.randomUUID?.()`: then change it to `it`.
    it.fails("falls back when randomUUID is not a function", () => {
      vi.stubGlobal("crypto", {
        getRandomValues: (arr) => {
          arr.fill(0x00);
          return arr;
        },
      });

      expect(create_uuid()).toBe("00000000-0000-4000-8000-000000000000");
    });
  });
});
