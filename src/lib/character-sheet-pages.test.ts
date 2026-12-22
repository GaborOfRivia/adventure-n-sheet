// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const styles = readFileSync("src/styles.css", "utf8");

// Exercise the page selectors independently of Tailwind's build-time directives.
const rules = Array.from(styles.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g))
  .filter(([, selector, body]) => selector.includes("[data-character-page") && /display\s*:/.test(body))
  .map(([rule]) => rule).join("\n");

const visible = {
  overview: ["ability-grid", "overview-panel", "rest-panel", "skills-panel"],
  combat: ["attacks-panel", "combat-grid", "feature-controls", "features-panel", "notes", "rest-panel"],
  log: ["roll-log"],
  spells: ["spells-panel"],
  equipment: ["equipment-panel"],
  "wild-shape": ["wild-shape-panel"],
  other: ["features-panel", "notes"],
};

describe("Character sheet panel visibility", () => {
  afterEach(() => document.body.replaceChildren());

  for (const [page, expected] of Object.entries(visible)) {
    it(`shows only the ${page} panels regardless of article order`, () => {
      const style = document.createElement("style");
      expect(rules).toContain(`[data-character-page="${page}"]`);
      style.textContent = rules;
      const app = document.createElement("main");
      app.className = "ddb-app";
      app.dataset.characterPage = page;
      const container = document.createElement("section");
      container.className = "ddb-main";
      app.append(container);
      document.body.append(style, app);
      const panels = [...new Set(Object.values(visible).flat())].reverse().map(name => {
        const node = document.createElement("article");
        node.className = "ddb-" + name;
        container.append(node);
        return { name, node };
      });
      expect(panels.filter(({ node }) => getComputedStyle(node).display !== "none")
        .map(({ name }) => name).sort()).toEqual(expected);
    });
  }
});
