import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";

describe("2024 PHB Fighter core progression", () => {
  it("grants Indomitable's second use at level 15, not level 13", () => {
    const feature = SRD_CONTENT.classes.find((entry) => entry.id === "fighter")?.features.find((entry) => entry.id === "indomitable");
    expect(feature?.uses?.scaling).toEqual({
      classId: "fighter",
      values: [
        { level: 15, value: "2" },
        { level: 17, value: "3" },
      ],
    });
    expect(feature?.description).toContain("15. szinten kétszer");
    expect(feature?.description).not.toContain("13. szinten kétszer");
  });
});
