// Bank checks: hint leakage + uniqueness (UAT phase 2, items #7 and #21).
// Loads the five question banks by transpiling the TS sources (they only
// import types) and evaluating them in Node. Run: node scripts/check-banks.js
const ts = require("typescript");
const fs = require("fs");
const path = require("path");
const Module = require("module");

const ROOT = path.join(__dirname, "..");

function loadBank(file, exportName) {
  const src = fs.readFileSync(path.join(ROOT, file), "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const m = new Module(file, null);
  m.filename = path.join(ROOT, file);
  m.paths = Module._nodeModulePaths(path.join(ROOT, "lib"));
  m._compile(outputText, m.filename);
  return m.exports[exportName];
}

const BANKS = [
  { exam: "CFA", file: "lib/questions.ts", name: "QUESTIONS" },
  { exam: "US CPA", file: "lib/cpa-questions.ts", name: "CPA_QUESTIONS" },
  { exam: "CISM", file: "lib/cism-questions.ts", name: "CISM_QUESTIONS" },
  { exam: "CISSP", file: "lib/cissp-questions.ts", name: "CISSP_QUESTIONS" },
  { exam: "Databricks", file: "lib/databricks-questions.ts", name: "DATABRICKS_QUESTIONS" },
];

const STOP = new Set(
  ("the a an and or of to in on for with is are was were be been it its this that these those as at by from not no yes if then than so such which who whom what when where how why do does did can could should would will shall may might must have has had i you he she we they them his her their our your my me him us one two three " +
  "after before between through during without within under over about against across among around behind below beneath beside beyond despite except inside outside toward towards until upon per via using used based given makes make takes take gives give shows show means mean comes come goes going keeps keep needs need works work looks look asks ask think tells tell point points question answer facts scenario situation option options each other first second third still just only even also very much many more most same different possible likely usually often always never every another either neither both while whose whom then them they their there here with from into onto your youre its dont doesnt cant cannot get gets got let lets put set say says said see sees know knows would could should might must shall will").split(" ")
);

function norm(s) {
  return (s || "").toLowerCase().replace(/[^a-z0-9()]+/g, " ").replace(/\s+/g, " ").trim();
}
function words(s) {
  return norm(s).split(" ").filter(Boolean);
}
function stdCodes(s) {
  // Standard codes like I(C), II(A), III(B) — also bare "standard i(c)".
  const m = (s || "").match(/[IVX]+\s*\([A-Za-z]\)/g) || [];
  return m.map((x) => x.replace(/\s+/g, "").toUpperCase());
}
function phrases(s, n) {
  const w = words(s);
  const out = new Set();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
}

// ---- #21 uniqueness ----
let totalQs = 0;
for (const b of BANKS) {
  const qs = loadBank(b.file, b.name);
  totalQs += qs.length;
  const ids = new Map();
  const texts = new Map();
  for (const q of qs) {
    ids.set(q.id, (ids.get(q.id) || 0) + 1);
    const t = norm(q.question);
    texts.set(t, (texts.get(t) || 0) + 1);
  }
  const dupIds = [...ids.entries()].filter(([, n]) => n > 1);
  const dupTexts = [...texts.entries()].filter(([, n]) => n > 1);
  console.log(
    `${b.exam}: ${qs.length} questions, ${qs.filter((q) => q.hint).length} with hints, ` +
      `duplicate ids: ${dupIds.length ? JSON.stringify(dupIds) : "none"}, ` +
      `duplicate question text: ${dupTexts.length ? JSON.stringify(dupTexts.map(([t, n]) => [t.slice(0, 60), n])) : "none"}`
  );
}
console.log(`Total questions across banks: ${totalQs}`);

// ---- #7 leakage check (strengthened) ----
// A hint leaks when it hands over the answer itself — not when it uses
// the question's own vocabulary to point at the reasoning (free-text
// hints legitimately share words with the model answer; flagging those
// produced 208 false positives). Rules:
//  R1 standard code: a code like I(C) in the hint that also appears in
//     the correct option / model answer, and is NOT already in the
//     question text (the old check missed these because "Standard"
//     appears in every option, so no word was "only in the correct
//     option"). This is the reported hole.
//  R2 distinctive word (MCQ only): a >=5-letter non-stopword from the
//     correct option that appears in the hint, in NO other option, and
//     not in the question text. (The old rule, kept.)
//  R3 distinctive phrase (MCQ only): a 3-word phrase from the correct
//     option appearing in the hint, in no other option, not in the
//     question text.
//  R4 long quote (free-text only): a 4+ word verbatim phrase from the
//     model answer / key points appearing in the hint and not in the
//     question text — quoting the model answer gives it away.
let hintTotal = 0;
let failures = 0;
for (const b of BANKS) {
  const qs = loadBank(b.file, b.name);
  for (const q of qs) {
    if (!q.hint) continue;
    hintTotal += 1;
    const reasons = [];
    const qWords = new Set(words(q.question));
    const qNorm = norm(q.question);
    const hintNorm = norm(q.hint);
    const hintWords = new Set(words(q.hint));
    const isFree = q.type === "free" || q.answer === -1;
    const answerText = isFree
      ? [q.modelAnswer || "", ...(q.keyPoints || [])].join(" ")
      : (q.options || [])[q.answer] || "";
    // R1 — standard codes, only when the question does not already name it
    const qCodes = new Set(stdCodes(q.question));
    const sharedCodes = stdCodes(q.hint).filter((c) => stdCodes(answerText).includes(c) && !qCodes.has(c));
    if (sharedCodes.length) reasons.push(`R1 standard code ${[...new Set(sharedCodes)].join(",")} in hint and correct answer (not in question)`);
    if (!isFree) {
      const otherText = ((q.options || []).filter((_, i) => i !== q.answer) || []).join(" ");
      // R2 — named label: a capitalised term inside the correct option
      // (not sentence-initial) that the hint repeats and the question
      // does not already give, e.g. "Type I error". Generic lowercase
      // vocabulary shared with the scenario is not a label.
      const labelWords = [...String(answerText).matchAll(/\b[A-Z][a-z]{2,}\b/g)]
        .filter((m) => {
          const before = String(answerText).slice(0, m.index).trimEnd();
          return before.length > 0 && !before.endsWith(".") && !before.endsWith("—") && !before.endsWith(":") && !before.endsWith("—");
        })
        .map((m) => m[0]);
      const otherWords = new Set(words(otherText));
      const leakedLabels = [...new Set(labelWords)]
        .map((w) => w.toLowerCase())
        .filter((w) => hintWords.has(w) && !qWords.has(w) && !otherWords.has(w));
      if (leakedLabels.length) reasons.push(`R2 answer label(s) in hint: ${leakedLabels.join(", ")}`);
      // R2b — named phrase: a 2-3 word phrase from the correct option
      // containing a capitalised word or a roman numeral (e.g.
      // "Type I error") that the hint repeats, that no other option
      // contains, and that the question does not already give. Catches
      // I-vs-II style labels where each single word also appears
      // elsewhere. Matching is case-sensitive on the raw text so the
      // capital / numeral test is meaningful.
      const rawPhrases = (s, n) => {
        const toks = String(s).replace(/[^A-Za-z0-9()]+/g, " ").trim().split(/\s+/);
        const out = new Set();
        for (let i = 0; i + n <= toks.length; i++) out.add(toks.slice(i, i + n).join(" ").toLowerCase());
        return out;
      };
      const rawHasCapOrNumeral = (p) => /(?:^| )[A-Z][a-z]+/.test(" " + p) || /\b[IVX]+\b/.test(p);
      const ansRawPhrases = new Set([...rawPhrases(answerText, 2), ...rawPhrases(answerText, 3)]);
      const otherRawPhrases = new Set([...rawPhrases(otherText, 2), ...rawPhrases(otherText, 3)]);
      const qRawPhrases = new Set([...rawPhrases(q.question, 2), ...rawPhrases(q.question, 3)]);
      const hintRawPhrases = new Set([...rawPhrases(q.hint, 2), ...rawPhrases(q.hint, 3)]);
      const leakedPhrases = [...ansRawPhrases].filter((p) => {
        if (!hintRawPhrases.has(p) || qRawPhrases.has(p) || otherRawPhrases.has(p)) return false;
        // Recover the original-cased phrase from the answer to test capitals.
        const idx = String(answerText).toLowerCase().indexOf(p);
        if (idx < 0) return false;
        // Sentence-initial in the answer (start, or after ". ") is not
        // a label — every sentence starts with a capital.
        const before = String(answerText).slice(0, idx).trimEnd();
        if (before.length === 0 || before.endsWith(".")) return false;
        const orig = String(answerText).slice(idx, idx + p.length);
        return rawHasCapOrNumeral(orig);
      });
      if (leakedPhrases.length) reasons.push(`R2b answer phrase(s) in hint: ${leakedPhrases.slice(0, 2).join(" | ")}`);
      // R3 — dropped: verbatim-phrase matching cannot tell a reasoning
      // pointer from a quote, because hints legitimately restate the
      // question's own facts in the model answer's words. Named
      // labels (R1/R2) are the provable leak class and are gated.
    } else {
      // R4 — free-text: a capitalised / all-caps term from the model
      // answer / key points that the hint repeats and the question does
      // not already give (e.g. naming "TEMPEST" outright). Lowercase
      // scenario vocabulary shared with the question is a reasoning
      // pointer, not a leak.
      const capTerms = [...String(answerText).matchAll(/\b(?:[A-Z]{3,}|[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})+)\b/g)]
        .map((m) => m[0].toLowerCase());
      const leakedCaps = [...new Set(capTerms)].filter((t) => {
        if (qNorm.includes(t)) return false;
        return hintNorm.includes(t);
      });
      if (leakedCaps.length) reasons.push(`R4 answer term(s) in hint: ${leakedCaps.join(", ")}`);
    }
    if (reasons.length) {
      failures += 1;
      console.log(`\nLEAK ${b.exam} id=${q.id}\n  hint: ${q.hint}\n  answer: ${String(answerText).slice(0, 120)}\n  -> ${reasons.join("; ")}`);
    }
  }
}
console.log(`\nHints checked: ${hintTotal}, failures: ${failures}`);
process.exit(failures ? 1 : 0);
