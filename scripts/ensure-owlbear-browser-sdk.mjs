// SDK v3.1's compiled MessageBus references a Node builtin, although it
// already depends on the browser-compatible events package. Explicitly use
// that package's entry so the browser bundler cannot externalize the builtin.
// Idempotent: works both on dependency installation and before each build.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const messageBus = join(dirname(require.resolve("@owlbear-rodeo/sdk")), "messages", "MessageBus.js");
const original = readFileSync(messageBus, "utf8");
const patched = original.replace(/(["'])(?:node:)?events\1/g, "$1events/events.js$1");
if (patched !== original) {
  writeFileSync(messageBus, patched);
  console.log("Owlbear SDK: browser-compatible EventEmitter import applied.");
} else if (!original.includes("events/events.js")) {
  throw new Error("Owlbear SDK MessageBus import changed; verify browser EventEmitter compatibility.");
}
