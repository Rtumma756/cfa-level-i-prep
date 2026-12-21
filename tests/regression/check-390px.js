// 390px overflow check — the automated half of the Dec 5 UI/UX
// benchmark (DocketCA "Matter financial intelligence" dashboard):
// every label legible at 390px, no truncated labels, no clipped pills,
// no horizontal overflow on any view, for all five exams.
//
// Run:  node tests/regression/check-390px.js [base-url]
//       BASE env also works. Default base is the live site.
// Needs playwright-core + a Chromium (the repo does not bundle a
// browser): if either is missing the script prints SKIP and exits 0,
// so `npm test` never breaks on a machine without the browser. When
// the browser IS present this is a hard gate — any overflow fails.
//
// Live runs from this sandbox need the egress-proxy forwarder:
// Chromium cannot authenticate to the sandbox egress proxy itself
// (embedded creds in --proxy-server are dropped; the 407 retry
// fails), so run `node tests/regression/egress-proxy-forwarder.js`
// in another shell and set HTTPS_PROXY=http://127.0.0.1:18080 for
// this script. Localhost runs need neither.
//
// What it does: seeds realistic progress (including a 0% Databricks
// timed mock, the Dec 4 "Best 0%" case), visits every view for every
// exam at 390×844, and fails on document overflow or any element
// sticking past the right edge / clipped text. The Genie FAB is
// fixed-position by design and is excluded from the check.
const fs = require("fs");
const path = require("path");

const BASE = process.argv[2] || process.env.BASE || "https://cfa-level-i-prep.vercel.app";
// The app itself lives at /app (Dec 6, 2026); the root is the hero
// landing page. App-view checks run against APP_URL; the hero gets
// its own 390px overflow check at BASE.
const APP_URL = BASE.replace(/\/$/, "") + "/app";

function seedState() {
  const mk = (practiceCount, attempts, mocks, streakCount, streakLast) => {
    const practice = {};
    for (let i = 1; i <= practiceCount; i++) practice[String(i)] = i % 7 !== 0;
    return {
      practice, practiceAnswered: practiceCount, attemptsAnswered: attempts,
      mockResults: mocks, streakCount, streakLast,
      missCounts: { 3: 2, 7: 1, 14: 3 }, topicsDone: { ethics: "2026-12-03" },
      drill: { ethics: { best: 80, passed: true } },
    };
  };
  return {
    exam: "cfa",
    cfa: mk(41, 61, [
      { date: "2026-12-04", score: 0, total: 20, pct: 0, kind: "timed" },
      { date: "2026-12-03", score: 31, total: 50, pct: 62, kind: "timed" },
      { date: "2026-12-02", score: 12, total: 20, pct: 60, kind: "mixed" },
    ], 3, "2026-12-05"),
    cpa: mk(42, 42, [], 2, "2026-12-04"),
    cism: mk(34, 34, [], 1, "2026-12-04"),
    cissp: mk(10, 10, [], 1, "2026-12-04"),
    databricks: mk(45, 65, [{ date: "2026-12-04", score: 0, total: 20, pct: 0, kind: "timed" }], 2, "2026-12-05"),
  };
}

const EXAMS = [["cfa", "CFA Level I"], ["cpa", "US CPA"], ["cism", "CISM"], ["cissp", "CISSP"], ["databricks", "Databricks"]];
const VIEWS = [
  "dashboard", "plan", "guides", "bites", "paths", "practice", "mistakes",
  "flashcards", "readiness", "training", "method", "guide", "formulas",
];

async function main() {
  let chromium;
  try {
    chromium = require("playwright-core").chromium;
  } catch {
    console.log("SKIP  390px overflow check (playwright-core not installed)");
    return;
  }
  let browser;
  // Prefer an explicitly provided executable; otherwise try the
  // default cache, then any chromium revision already downloaded
  // under ~/.cache/ms-playwright (the repo does not bundle a browser,
  // and the pinned playwright-core revision may differ from the
  // cached one).
  const home = process.env.HOME || "";
  const candidates = [];
  if (process.env.PLAYWRIGHT_CHROMIUM_PATH) candidates.push(process.env.PLAYWRIGHT_CHROMIUM_PATH);
  try {
    for (const d of fs.readdirSync(path.join(home, ".cache", "ms-playwright"))) {
      for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome"]) {
        const p = path.join(home, ".cache", "ms-playwright", d, sub);
        if (fs.existsSync(p)) candidates.push(p);
      }
    }
  } catch { /* no cache dir */ }
  // This sandbox reaches the internet through an egress proxy (see
  // HTTPS_PROXY); headless Chromium does not read env proxy vars, so
  // pass it explicitly when present. Localhost stays direct via
  // NO_PROXY. Credentials go in the launch `proxy` option, NOT
  // embedded in a --proxy-server URL: a password with special
  // characters breaks Chromium's proxy-URL parsing and surfaces as
  // ERR_NO_SUPPORTED_PROXIES. The value is read at runtime, never
  // printed or stored.
  const launchArgs = ["--no-sandbox", "--disable-dev-shm-usage"]; // /dev/shm is 794M in this sandbox; without this Chromium dies mid-run
  const launchOpts = { args: launchArgs };
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy;
  if (proxy && !BASE.includes("localhost") && !BASE.includes("127.0.0.1")) {
    try {
      const u = new URL(proxy);
      launchOpts.proxy = {
        server: `${u.protocol}//${u.hostname}:${u.port || (u.protocol === "https:" ? 443 : 80)}`,
        ...(u.username ? { username: decodeURIComponent(u.username) } : {}),
        ...(u.password ? { password: decodeURIComponent(u.password) } : {}),
      };
    } catch {
      // Unparseable value: fall back to the raw form.
      launchArgs.push(`--proxy-server=${proxy}`);
    }
  }
  try {
    browser = await chromium.launch(launchOpts);
  } catch {
    let launched = null;
    let lastErr = null;
    for (const exe of candidates) {
      try { launched = await chromium.launch({ ...launchOpts, executablePath: exe }); break; }
      catch (e) { lastErr = e; }
    }
    if (!launched) {
      console.log(`SKIP  390px overflow check (no Chromium available: ${String(lastErr && lastErr.message ? lastErr.message : "none").slice(0, 80)})`);
      return;
    }
    browser = launched;
  }
  // ignoreHTTPSErrors: the sandbox egress proxy terminates TLS with
  // its own CA, which the system store (curl/Node) trusts but
  // Chromium's store does not — without this, every live navigation
  // fails ERR_CERT_AUTHORITY_INVALID. This is a layout check only;
  // site identity is verified by run.js's live fetch, which performs
  // full certificate validation.
  const WIDTH = Number(process.env.WIDTH || 390);
  const HEIGHT = WIDTH <= 430 ? 844 : WIDTH <= 900 ? 1024 : 900;
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.addInitScript((s) => { localStorage.setItem("exam-prep-v3", JSON.stringify(s)); }, seedState());
  // Hero (root) at 390px first: same overflow / clipped-text rules as
  // the app views. The Genie FAB does not exist on the hero; fixed
  // elements are still excluded, as in the app-view check.
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2500);
  const heroFailures = [];
  {
    const rep = await page.evaluate(() => {
      const vw = window.innerWidth;
      const bad = [];
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        if (cs.position === "fixed") continue;
        if (r.right > vw + 1) {
          bad.push(`overflow <${el.tagName.toLowerCase()}> right=${Math.round(r.right)} "${(el.textContent || "").trim().slice(0, 50)}"`);
        }
        if (el.scrollWidth > el.clientWidth + 2 && el.children.length === 0 && (el.textContent || "").trim()
            && cs.overflowX !== "auto" && cs.overflowX !== "scroll") {
          bad.push(`clipped <${el.tagName.toLowerCase()}> "${(el.textContent || "").trim().slice(0, 50)}"`);
        }
      }
      return { docOverflow: document.documentElement.scrollWidth - vw, bad: bad.slice(0, 5) };
    });
    const ok = rep.docOverflow === 0 && rep.bad.length === 0;
    console.log(`${ok ? "PASS" : "FAIL"}  ${WIDTH}px hero${ok ? "" : ` — docOverflow=${rep.docOverflow} ${rep.bad.join(" | ")}`}`);
    if (!ok) heroFailures.push("hero");
    // The hero's Launch app CTA must reach the app.
    const cta = page.getByRole("link", { name: "Launch app", exact: true }).first();
    const ctaOk = (await cta.count()) > 0 && (await cta.getAttribute("href")) === "/app";
    console.log(`${ctaOk ? "PASS" : "FAIL"}  ${WIDTH}px hero CTA links to /app`);
    if (!ctaOk) heroFailures.push("hero-cta");
  }
  await page.goto(APP_URL, { waitUntil: "domcontentloaded" });
  // networkidle is unreliable through proxies (a single slow
  // third-party request stalls it forever); the app hydrates from
  // localStorage after load, so a fixed settle wait is the robust
  // choice here and against localhost alike.
  await page.waitForTimeout(2500);
  const cont = page.getByText("Continue with this progress");
  if (await cont.count()) await cont.first().click().catch(() => {});
  await page.waitForTimeout(400);
  const failures = [...heroFailures];
  for (const [examId, examName] of EXAMS) {
    await page.getByRole("button", { name: examName, exact: true }).first()
      .evaluate((el) => el.click()).catch(() => {});
    await page.waitForTimeout(500);
    for (let vi = 0; vi < VIEWS.length; vi++) {
      const nav = page.locator("button.nav-link-cfa").nth(vi);
      await nav.evaluate((el) => el.click());
      await page.waitForTimeout(600);
      const rep = await page.evaluate(() => {
        const vw = window.innerWidth;
        const bad = [];
        for (const el of document.querySelectorAll("body *")) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const cs = getComputedStyle(el);
          if (cs.visibility === "hidden" || cs.display === "none") continue;
          if (cs.position === "fixed") continue; // Genie FAB / toasts: by design
          if (r.right > vw + 1) {
            bad.push(`overflow <${el.tagName.toLowerCase()}> right=${Math.round(r.right)} "${(el.textContent || "").trim().slice(0, 50)}"`);
          }
          if (el.scrollWidth > el.clientWidth + 2 && el.children.length === 0 && (el.textContent || "").trim()
              && cs.overflowX !== "auto" && cs.overflowX !== "scroll") {
            bad.push(`clipped <${el.tagName.toLowerCase()}> "${(el.textContent || "").trim().slice(0, 50)}"`);
          }
        }
        return { docOverflow: document.documentElement.scrollWidth - vw, bad: bad.slice(0, 5) };
      });
      const ok = rep.docOverflow === 0 && rep.bad.length === 0;
      console.log(`${ok ? "PASS" : "FAIL"}  ${WIDTH}px ${examId}/${VIEWS[vi]}${ok ? "" : ` — docOverflow=${rep.docOverflow} ${rep.bad.join(" | ")}`}`);
      if (!ok) failures.push(`${examId}/${VIEWS[vi]}`);
      // Training paths (Dec 5) has two more screens behind taps —
      // step 2 (module list) and the lesson screen — which the nav
      // click alone never reaches. Drive them and check overflow too.
      // openTrack lands on the next lesson when one exists (the seed
      // has none done, so the first lesson); the "2 · Learn" stepper
      // returns to the module list, then the first lesson opens.
      if (VIEWS[vi] === "paths") {
        const trackName = examId === "databricks" ? "Databricks Data Engineer Professional" : examName;
        const openTrack = page.getByRole("button", { name: `Open ${trackName} training path`, exact: true });
        const overflowNow = async () => page.evaluate(() => {
          const vw = window.innerWidth;
          const bad = [];
          for (const el of document.querySelectorAll("body *")) {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            const cs = getComputedStyle(el);
            if (cs.visibility === "hidden" || cs.display === "none") continue;
            if (cs.position === "fixed") continue;
            if (r.right > vw + 1) bad.push(`overflow <${el.tagName.toLowerCase()}> right=${Math.round(r.right)} "${(el.textContent || "").trim().slice(0, 50)}"`);
          }
          return { docOverflow: document.documentElement.scrollWidth - vw, bad: bad.slice(0, 5) };
        });
        if (await openTrack.count()) {
          await openTrack.first().evaluate((el) => el.click());
          await page.waitForTimeout(600);
          const learnStep = page.getByRole("button", { name: "2 · Learn", exact: true });
          if (await learnStep.count()) {
            await learnStep.first().evaluate((el) => el.click());
            await page.waitForTimeout(600);
            const rep2 = await overflowNow();
            const ok2 = rep2.docOverflow === 0 && rep2.bad.length === 0;
            console.log(`${ok2 ? "PASS" : "FAIL"}  ${WIDTH}px ${examId}/paths-step2${ok2 ? "" : ` — docOverflow=${rep2.docOverflow} ${rep2.bad.join(" | ")}`}`);
            if (!ok2) failures.push(`${examId}/paths-step2`);
            const openLesson = page.getByRole("button", { name: /^Open lesson: / }).first();
            if (await openLesson.count()) {
              await openLesson.evaluate((el) => el.click());
              await page.waitForTimeout(600);
              const rep3 = await overflowNow();
              const ok3 = rep3.docOverflow === 0 && rep3.bad.length === 0;
              console.log(`${ok3 ? "PASS" : "FAIL"}  ${WIDTH}px ${examId}/paths-lesson${ok3 ? "" : ` — docOverflow=${rep3.docOverflow} ${rep3.bad.join(" | ")}`}`);
              if (!ok3) failures.push(`${examId}/paths-lesson`);
            } else {
              console.log(`FAIL  ${WIDTH}px ${examId}/paths-lesson — no lesson button found after opening the track`);
              failures.push(`${examId}/paths-lesson`);
            }
          } else {
            console.log(`FAIL  ${WIDTH}px ${examId}/paths-step2 — no "2 · Learn" stepper found`);
            failures.push(`${examId}/paths-step2`);
          }
        } else {
          console.log(`FAIL  ${WIDTH}px ${examId}/paths-step2 — no track button found for ${trackName}`);
          failures.push(`${examId}/paths-step2`);
        }
      }
    }
  }
  await browser.close();
  if (failures.length) {
    console.log(`\n${WIDTH}px check FAILED on: ${failures.join(", ")}`);
    process.exit(1);
  }
  console.log(`\n${WIDTH}px check GREEN — every view, all five exams, no overflow at ${WIDTH}px.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
