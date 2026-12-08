import { describe, expect, it } from "vitest";
import { ukLocalToIso } from "@/lib/format";

describe("ukLocalToIso", () => {
  it("reads winter times as GMT", () => {
    expect(ukLocalToIso("2027-01-20T18:00")).toBe("2027-01-20T18:00:00.000Z");
  });
  it("reads summer times as BST", () => {
    expect(ukLocalToIso("2027-06-10T18:30")).toBe("2027-06-10T17:30:00.000Z");
  });
  it("rejects anything else", () => {
    expect(ukLocalToIso("tomorrow")).toBeNull();
  });
});
