import { describe, expect, it } from "vitest";
import { scoreFor } from "./scoring";

describe("scoreFor", () => {
  it("rewards fewer guesses", () => {
    expect(scoreFor(true, 1)).toBe(1000);
    expect(scoreFor(true, 2)).toBe(900);
    expect(scoreFor(true, 8)).toBe(300);
  });
  it("never drops below the solved floor", () => {
    expect(scoreFor(true, 20)).toBe(200);
  });
  it("is zero when unsolved", () => {
    expect(scoreFor(false, 3)).toBe(0);
  });
});
