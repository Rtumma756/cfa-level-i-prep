// Dashboard "Continue training →" check — the Dec 5 UAT defect:
// after marking CFA lesson 1 complete, the dashboard Training card
// showed the right next lesson ("Gifts and independence") but the
// "Continue training →" button did nothing (4 clicks, even after a
// reload). Root cause: openPathLesson only switched to the "paths"
// view when changing exams, so opening the current track's next
// lesson from the dashboard never left the dashboard.
//
// Run:  node tests/regression/check-training-continue.js [base-url]
//       BASE env also works. Default base is the live site.
// Needs playwright-core + a Chromium (the repo does not bundle a
// browser): if either is missing the script prints SKIP and exits 0,
// so `npm test` never breaks on a machine without the browser. When
// the browser IS present this is a hard gate.
//
// Live runs from this sandbox need the egress-proxy forwarder:
// run `node tests/regression/egress-proxy-forwarder.js` in another
// shell and set HTTPS_PROXY=http://127.0.0.1:18080 for this script.
// Localhost runs need neither.
const fs = require("fs");
const path = require("path");

const BASE = process.argv[2] || process.env.BASE || "https://cfa-level-i-prep.vercel.app";
// The app itself lives at /app (Dec 6, 2026); the root is the hero.
const APP_URL = BASE.replace(/\/$/, "") + "/app";

// CFA lesson 1 done, lesson 2 ("Gifts and independence") next —
// the exact state the Dec 5 UAT had when the button did nothing.
function seedState() {
  const mk = (bitesDone) => ({
    practice: {}, practiceAnswered: 0, attemptsAnswered: 0,
    mockResults: [], streakCount: 0, streakLast: null,
    missCounts: {}, topicsDone: {}, drill: {},
    bitesDone: bitesDone || {},
  });
  return {
    exam: "cfa",
    cfa: mk({ "cfa-ethics-1": { date: "2026-12-05", reviews: 0, nextDue: Date.now() + 86400000 } }),
    cpa: mk(), cism: mk(), cissp: mk(), databricks: mk(),
  };
}

async function main() {
  let chromium;
  try {
    chromium = require("playwright-core").chromium;
  } catch {
    console.log("SKIP  training-continue check (playwright-core not installed)");
    return;
  }
  let browser;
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
  // Same proxy handling as check-390px.js: headless Chromium does
  // not read env proxy vars, so pass them explicitly when present.
  // Credentials go in the launch `proxy` option, NOT embedded in a
  // --proxy-server URL. Values are read at runtime, never printed
  // or stored.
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
      console.log(`SKIP  training-continue check (no Chromium available: ${String(lastErr && lastErr.message ? lastErr.message : "none").slice(0, 80)})`);
      return;
    }
    browser = launched;
  }
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.addInitScript((s) => { localStorage.setItem("exam-prep-v3", JSON.stringify(s)); }, seedState());
  await page.goto(APP_URL, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2500);
  const cont = page.getByText("Continue with this progress");
  if (await cont.count()) await cont.first().click().catch(() => {});
  await page.waitForTimeout(400);

  const failures = [];
  const ok = (name, cond, detail) => {
    console.log(`${cond ? "PASS" : "FAIL"}  training-continue ${name}${cond ? "" : ` — ${detail || ""}`}`);
    if (!cond) failures.push(name);
  };

  // 1. The dashboard card reflects the seeded progress.
  ok("dashboard card shows 1 of 30 done, next lesson named",
    (await page.getByText("1 of 30 lessons done").count()) > 0 &&
    (await page.getByText(/Next: Gifts and independence/).count()) > 0,
    "expected '1 of 30 lessons done' and 'Next: Gifts and independence' on the dashboard");

  // 2. Clicking "Continue training →" lands on the next lesson.
  const btn = page.getByRole("button", { name: "Continue training →", exact: true });
  if ((await btn.count()) === 0) {
    ok("continue button opens the next incomplete lesson", false, "no 'Continue training →' button on the dashboard");
  } else {
    await btn.first().evaluate((el) => el.click());
    await page.waitForTimeout(800);
    const onLesson =
      (await page.getByRole("heading", { name: "Gifts and independence", exact: true }).count()) > 0;
    const onPaths =
      (await page.getByText("Training paths — learn the syllabus, then drill it").count()) > 0;
    const stillDashboard =
      (await page.getByText("1 of 30 lessons done").count()) > 0 && !onLesson;
    ok("continue button opens the next incomplete lesson", onLesson && onPaths,
      stillDashboard
        ? "still on the dashboard after the click — the button did not navigate"
        : "lesson screen for 'Gifts and independence' did not appear");
  }

  await browser.close();
  if (failures.length) {
    console.log(`\ntraining-continue check FAILED on: ${failures.join(", ")}`);
    process.exit(1);
  }
  console.log("\ntraining-continue check GREEN — dashboard Continue opens the next incomplete lesson.");
}

main().catch((e) => { console.error(e); process.exit(1); });
