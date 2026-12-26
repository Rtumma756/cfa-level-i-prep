// Stale-labels guard (Dec 25, 2026): README/labels must match reality.
import { readFileSync } from "node:fs";
import assert from "node:assert";
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
assert.match(readme, /Exam Prep \(Beta\)/);
assert.match(readme, /five tracks/);
assert.match(readme, /582 original practice questions/);
assert.doesNotMatch(readme, /30 original practice questions|20-question mock|No environment variables needed/);
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
assert.match(layout, /Exam Prep \(Beta\)/);
console.log("labels OK");
