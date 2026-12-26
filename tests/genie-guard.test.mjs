// Genie guard (2026-12-26): chunked oversize / cross-site / non-JSON
// bodies are refused before quota is spent; valid same-origin JSON passes.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { readGuardedJsonBody } from "../lib/api-guard.ts";

const req = (body, headers = {}) =>
  new Request("http://localhost/api/genie-tts", {
    method: "POST",
    headers: { "content-type": "application/json", host: "localhost", ...headers },
    body,
    duplex: "half",
  });

// Valid body passes intact.
let r = await readGuardedJsonBody(req('{"text":"hi","lang":"en"}'), 32 * 1024);
assert.equal(r.ok, true);
assert.match(r.text, /"hi"/);

// Chunked-style streamed body over the cap -> 413 (no declared length
// is trusted; the cap is enforced while streaming).
const stream = new ReadableStream({
  start(c) {
    c.enqueue(new TextEncoder().encode('{"text":"' + "x".repeat(5000) + '"}'));
    c.close();
  },
});
r = await readGuardedJsonBody(req(stream), 1024);
assert.equal(r.ok, false);
assert.equal(r.rejection.status, 413);

// Cross-site origin -> 403; non-JSON -> 415.
r = await readGuardedJsonBody(req("{}", { origin: "https://evil.example" }), 1024);
assert.equal(r.rejection.status, 403);
r = await readGuardedJsonBody(req("{}", { "content-type": "text/plain" }), 1024);
assert.equal(r.rejection.status, 415);

// All three quota routes use the guard; clients send JSON to token routes.
for (const f of ["genie-live-token", "live-token", "genie-tts"]) {
  const src = readFileSync(new URL(`../app/api/${f}/route.ts`, import.meta.url), "utf8");
  assert.match(src, /readGuardedJsonBody/, f);
  assert.doesNotMatch(src, /await req\.json\(\)/, f);
}
for (const f of ["../components/Genie.tsx", "../components/LiveVoiceAnswer.tsx"]) {
  assert.match(readFileSync(new URL(f, import.meta.url), "utf8"), /body: "\{\}"/, f);
}
console.log("genie-guard OK");
