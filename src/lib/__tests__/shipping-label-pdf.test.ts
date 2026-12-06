import { describe, expect, it } from "vitest";
import {
  extractLabelCategories,
  formatIdrjReference,
  formatPieceRatio,
} from "../shipping-label-pdf";

describe("formatIdrjReference", () => {
  it("converts SHP- and S-prefixed references to IDRJ", () => {
    expect(formatIdrjReference("SHP-2612-001")).toBe("IDRJ-2612-001");
    expect(formatIdrjReference("S2026304ID")).toBe("IDRJ2026304ID");
    expect(formatIdrjReference("IDRJ-999")).toBe("IDRJ-999");
    expect(formatIdrjReference("")).toBe("IDRJ-000");
  });
});

describe("formatPieceRatio", () => {
  it("formats piece index as 1/3, 2/3, 3/3 and clamps bounds", () => {
    expect(formatPieceRatio(1, 3)).toBe("1/3");
    expect(formatPieceRatio(2, 3)).toBe("2/3");
    expect(formatPieceRatio(5, 3)).toBe("3/3");
    expect(formatPieceRatio(0, 0)).toBe("1/1");
  });
});

describe("extractLabelCategories", () => {
  it("deduplicates categories and falls back cleanly", () => {
    expect(extractLabelCategories(["Fashion", "fashion", "Footwear", " "])).toBe(
      "Fashion, Footwear"
    );
    expect(extractLabelCategories([])).toBe("General Cargo");
  });
});
