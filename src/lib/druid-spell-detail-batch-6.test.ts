import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – druida részletes varázslatai, 6. csomag", () => {
  const spell = (id: string) => druidPack.spells.find((entry) => entry.id === id);

  it("documents Reincarnate's eligibility, species table, and retained traits", () => {
    const reincarnate = spell("reincarnate");
    expect(reincarnate?.description).toContain("legfeljebb 10 napja halt meg");
    expect(reincarnate?.description).toContain("1 – Aasimar");
    expect(reincarnate?.description).toContain("10 – Tiefling");
    expect(reincarnate?.description).toContain("elveszíti előző fajának tulajdonságait");
    expect(reincarnate?.duration).toBe("Azonnali");
    expect(reincarnate?.concentration).toBe(false);
  });

  it("details Tree Stride's movement cost, destination, and turn limits", () => {
    const treeStride = spell("tree-stride");
    expect(treeStride?.description).toContain("500 lábon");
    expect(treeStride?.description).toContain("5 láb mozgásodat");
    expect(treeStride?.description).toContain("további 5 láb mozgást");
    expect(treeStride?.description).toContain("minden körödet egy fán kívül");
    expect(treeStride?.concentration).toBe(true);
    expect(treeStride?.duration).toContain("1 perc");
  });
});
