// US CPA Exam — grounded content (CPA Evolution, since Jan 2024).
// Facts verified by web search Nov 28, 2026. Date-stamp: verify against
// AICPA / NASBA and your own state board of accountancy before registering.
// Do not invent figures. Fees and windows change — confirm with your state board.

import type { Topic } from "./data";

export interface CpaSection extends Topic {
  blueprint: { area: string; weight: string }[];
  mcq: number;
  tbs: number;
  mcqWeight: string;
  buildsOn: string;
}

export const CPA_SECTIONS: CpaSection[] = [
  {
    id: "aud",
    name: "Auditing and Attestation",
    short: "AUD",
    weight: "4 hours · 78 MCQ + 7 TBS",
    weightNote: "50% MCQ / 50% task-based simulations",
    questions: "78 MCQ + 7 TBS",
    hours: "100–120 hrs (prep-provider estimate)",
    summary: [
      "AUD tests whether you can plan and perform an audit the way a real auditor does: understand the client, assess the risk of material misstatement, gather enough appropriate evidence, and then form and report an opinion.",
      "The audit risk model is the spine of the whole section — audit risk = inherent risk × control risk × detection risk. Everything else (materiality, sampling, procedures, evidence) hangs off it: when assessed risk is high, you do more work, not less, and you set detection risk lower.",
      "The second half is reporting: the four opinions (unmodified, qualified, adverse, disclaimer), what goes in each paragraph of the auditor's report, and the special cases — going concern, emphasis-of-matter, other-matter, and group audits. The exam loves the exact wording differences between opinions.",
    ],
    rememberThis:
      "An auditor provides reasonable assurance, not absolute assurance — and the opinion is on whether the statements are fairly presented, not on whether the company is well run.",
    mnemonics: [
      {
        title: "Audit risk — “I Can Detect”",
        text: "Audit Risk = Inherent Risk × Control Risk × Detection Risk. Inherent and control risk are assessed, not set — you assess them, then set detection risk (how much work you do) to bring overall audit risk down to an acceptably low level.",
      },
      {
        title: "The four opinions — “U.Q.A.D.”",
        text: "Unmodified (clean) · Qualified (material but not pervasive) · Adverse (material AND pervasive — the statements are misleading) · Disclaimer (cannot obtain enough evidence). 'Material but not pervasive' = qualified; 'material and pervasive' = adverse.",
      },
      {
        title: "Evidence — “S.O.C.I.E.”",
        text: "Sufficiency and appropriateness: evidence must be enough (quantity) and good (quality — relevant and reliable). External evidence beats internal; original documents beat copies; evidence obtained directly beats evidence obtained indirectly.",
      },
    ],
    traps: [
      "Setting control risk low without testing controls — you can only rely on controls you have actually tested and found effective.",
      "Confusing a qualified opinion with an adverse one: the difference is pervasiveness, not just size.",
      "Saying an audit detects all fraud — an audit is designed to detect material misstatement, including fraud, but it provides reasonable, not absolute, assurance.",
      "Treating a management representation letter as sufficient evidence on its own — it supports other evidence, it never replaces it.",
      "Forgetting that the auditor's report on an issuer (public company) differs from a nonissuer — know which report goes with which client.",
    ],
    formulas: [
      { name: "Audit risk model", formula: "AR = IR × CR × DR", note: "Assess IR and CR, then set DR by choosing how much work to do." },
      { name: "Tolerable misstatement", formula: "A portion of overall materiality, set below materiality", note: "Applied to individual account balances so the sum of undetected errors stays below materiality." },
      { name: "Sample size drivers", formula: "Larger when: higher risk, lower tolerable misstatement, larger population", note: "You do not need the formula — know the direction of each driver." },
      { name: "Expected misstatement", formula: "Projected from the sample to the whole population", note: "Compare the projected misstatement to tolerable misstatement, not just the errors found in the sample." },
    ],
    blueprint: [
      { area: "Ethics, Professional Responsibilities and General Principles", weight: "15–25%" },
      { area: "Assessing Risk and Developing a Planned Response", weight: "25–35%" },
      { area: "Performing Further Procedures and Obtaining Evidence", weight: "30–40%" },
      { area: "Forming Conclusions and Reporting", weight: "10–20%" },
    ],
    mcq: 78,
    tbs: 7,
    mcqWeight: "50 / 50",
    buildsOn: "Core — every candidate takes it",
  },
  {
    id: "far",
    name: "Financial Accounting and Reporting",
    short: "FAR",
    weight: "4 hours · 50 MCQ + 7 TBS",
    weightNote: "50% MCQ / 50% task-based simulations",
    questions: "50 MCQ + 7 TBS",
    hours: "120–150 hrs (prep-provider estimate)",
    summary: [
      "FAR is the biggest, broadest section and the one most candidates take first — it covers the conceptual framework, the financial statements, and the accounting for almost every transaction a company can have.",
      "The exam rewards people who can work a transaction from first principles: what is recognised, when, at what amount, and where it is presented. Bonds (effective interest), leases (right-of-use asset and liability), revenue (the five-step model), and business combinations are the heavy hitters.",
      "The last third is governmental and not-for-profit accounting — different rules, different statements, and a favourite source of TBSs because the formats are so specific (fund statements, government-wide statements, net position). Learn the fund types cold.",
    ],
    rememberThis:
      "Under US GAAP, a lease almost always puts a right-of-use asset and a lease liability on the balance sheet — operating or finance only changes how the cost hits the income statement.",
    mnemonics: [
      {
        title: "Revenue recognition — the five steps",
        text: "1. Identify the contract · 2. Identify the performance obligations · 3. Determine the transaction price · 4. Allocate the price to the obligations · 5. Recognise revenue as each obligation is satisfied. If you can walk the five steps, you can answer most revenue questions.",
      },
      {
        title: "Governmental funds — “G.S.P.D.C.”",
        text: "General · Special revenue · Permanent · Debt service · Capital projects. Plus two proprietary funds (enterprise, internal service) and two fiduciary funds (custodial, pension/other employee benefit). Governmental funds use modified accrual; proprietary and fiduciary use full accrual.",
      },
      {
        title: "Bond discount vs premium",
        text: "Issued at a discount when the stated rate is below the market rate — interest expense is higher than cash interest, and the discount amortises up. Premium is the mirror image. Effective interest always uses the market rate at issuance.",
      },
    ],
    traps: [
      "Using the stated (coupon) rate instead of the market rate to compute bond interest expense — interest expense is always market rate × carrying value.",
      "Forgetting that under modified accrual, revenue is recognised only when it is measurable and available (collected within the period or soon after).",
      "Capitalising a cost that should be expensed — or expensing a cost that should be capitalised. The test is whether future benefit is probable.",
      "Mixing up the government-wide statements (full accrual, economic resources) with the fund statements (modified accrual, current financial resources).",
      "Treating a change in accounting estimate as a restatement — estimates change prospectively; only errors and principle changes (usually) go back.",
    ],
    formulas: [
      { name: "Bond interest expense", formula: "Carrying value × market rate at issuance", note: "Amortisation = interest expense − cash interest paid." },
      { name: "Straight-line depreciation", formula: "(Cost − Salvage value) ÷ Useful life", note: "Know double-declining too: 2 × straight-line rate × beginning book value." },
      { name: "Diluted EPS", formula: "(Net income − Preferred dividends) ÷ (Weighted shares + Dilutive securities)", note: "Only include securities that dilute EPS — anti-dilutive ones are left out." },
      { name: "Lease liability", formula: "PV of future lease payments, discounted at the lease rate", note: "The right-of-use asset starts at the liability plus initial direct costs and prepayments." },
      { name: "Allowance for credit losses", formula: "Expected credit losses over the life of the asset (CECL)", note: "Forward-looking — not just losses already incurred." },
    ],
    blueprint: [
      { area: "Financial Reporting", weight: "30–40%" },
      { area: "Select Balance Sheet Accounts", weight: "30–40%" },
      { area: "Select Transactions", weight: "25–35%" },
    ],
    mcq: 50,
    tbs: 7,
    mcqWeight: "50 / 50",
    buildsOn: "Core — every candidate takes it",
  },
  {
    id: "reg",
    name: "Taxation and Regulation",
    short: "REG",
    weight: "4 hours · 72 MCQ + 8 TBS",
    weightNote: "50% MCQ / 50% task-based simulations",
    questions: "72 MCQ + 8 TBS",
    hours: "100–120 hrs (prep-provider estimate)",
    summary: [
      "REG is two subjects in one: federal taxation (the bulk) and business law plus professional ethics (Circular 230, the AICPA Code, and the rules a CPA must follow).",
      "On the tax side, the structure is the same for individuals and entities: gross income, then deductions, then the tax computation — but the rules change at every step. Learn basis first: basis is the running total that decides how much of a distribution is taxable, how much loss you can deduct, and what you gain or lose on a sale.",
      "Business law is narrower but very testable: contracts (offer, acceptance, consideration), agency, and the UCC's treatment of sales of goods. The exam tests the rule and its exception — especially the Statute of Frauds and when a contract is voidable rather than void.",
    ],
    rememberThis:
      "Basis is everything in REG: it decides what is taxable on a distribution, what losses you can take, and your gain or loss on a sale — if you can track basis, you can work most entity questions.",
    mnemonics: [
      {
        title: "S-corporation basis — “S.O.D.”",
        text: "Shareholder basis goes up with income items (ordinary income, separately stated income, capital contributions) and down with distributions and losses. Losses are deductible only up to basis — excess losses are suspended and carried forward.",
      },
      {
        title: "Contracts — “O.A.C.”",
        text: "Offer + Acceptance + Consideration = a valid contract. Add capacity and legality and it is enforceable. A promise without consideration is generally not enforceable — that is the rule the exam keeps testing.",
      },
      {
        title: "Circular 230 — the CPA's tax rules",
        text: "A practitioner must exercise due diligence, may not take a position that is frivolous, and must advise the client of penalties and of the chance a position will be challenged. Contingent fees for preparing original returns are prohibited.",
      },
    ],
    traps: [
      "Deducting a loss above basis — S-corporation and partnership losses stop at basis, and the excess is carried forward, not lost.",
      "Treating a distribution from an S-corporation as a dividend — distributions are generally a tax-free return of basis up to the shareholder's stock basis.",
      "Forgetting the holding period: property held more than a year is generally a capital asset; property held a year or less is ordinary.",
      "Applying the wrong filing status or standard deduction rules — and forgetting that H.R. 1 (One Big Beautiful Bill Act) provisions with 2024–2025 effective dates became testable July 1, 2026.",
      "Assuming a contract is void when it is only voidable — a voidable contract can be enforced by the party with the right to avoid it.",
    ],
    formulas: [
      { name: "Taxable income (individual)", formula: "Gross income − deductions for AGI − deductions from AGI (standard or itemised) − QBI deduction", note: "The order matters: deductions for AGI come before the standard or itemised deduction." },
      { name: "Gain or loss on sale", formula: "Amount realised − adjusted basis", note: "Adjusted basis = cost + improvements − depreciation taken." },
      { name: "Partnership outside basis", formula: "Contributions + share of income − distributions − share of losses", note: "A partner's share of partnership liabilities also increases outside basis." },
      { name: "Depreciation (MACRS)", formula: "Basis × MACRS percentage (half-year convention in year 1)", note: "Real property uses straight-line over 27.5 years (residential) or 39 years (nonresidential)." },
    ],
    blueprint: [
      { area: "Ethics, Professional Responsibilities and Federal Tax Procedures", weight: "10–20%" },
      { area: "Business Law", weight: "15–25%" },
      { area: "Federal Taxation of Property Transactions", weight: "5–15%" },
      { area: "Federal Taxation of Individuals", weight: "22–32%" },
      { area: "Federal Taxation of Entities", weight: "23–33%" },
    ],
    mcq: 72,
    tbs: 8,
    mcqWeight: "50 / 50",
    buildsOn: "Core — every candidate takes it",
  },
  {
    id: "bar",
    name: "Business Analysis and Reporting",
    short: "BAR",
    weight: "4 hours · 50 MCQ + 7 TBS",
    weightNote: "50% MCQ / 50% task-based simulations",
    questions: "50 MCQ + 7 TBS",
    hours: "80–100 hrs (prep-provider estimate)",
    summary: [
      "BAR is the discipline for people who like analysis: it takes the FAR foundation and goes deeper into how a business is actually performing — ratio analysis, forecasting, variance analysis, and data analytics.",
      "The technical accounting half revisits the hardest FAR topics at greater depth (business combinations, consolidations, derivatives and hedging) and adds state and local government accounting, which is its own self-contained world of funds and government-wide statements.",
      "TBSs here are calculation-heavy: expect to build a forecast, reconcile a variance, or complete a consolidation worksheet from exhibits. Practise with a spreadsheet mindset — show your workings, even when the TBS only asks for the final number.",
    ],
    rememberThis:
      "A variance is only useful if you know why it happened — price vs quantity, and then the business reason behind it. The exam asks for the explanation, not just the number.",
    mnemonics: [
      {
        title: "Variance analysis — “P.Q.”",
        text: "Price variance = (actual price − standard price) × actual quantity. Quantity variance = (actual quantity − standard quantity) × standard price. Price first, then quantity — and the same logic works for materials, labour, and overhead.",
      },
      {
        title: "Consolidation — “E.M.I.”",
        text: "Eliminate the investment against the subsidiary's equity · Measure noncontrolling interest at fair value · Intercompany transactions and profits are eliminated. The consolidated statements show the group as one company.",
      },
      {
        title: "Data analytics — “D.D.D.”",
        text: "Descriptive (what happened) · Diagnostic (why it happened) · Predictive (what will happen). The exam moves up this ladder — know which question each type answers.",
      },
    ],
    traps: [
      "Reporting a favourable variance as good news without asking why — a favourable materials price variance can mean cheaper, lower-quality inputs.",
      "Forgetting to eliminate intercompany profit in inventory — the group cannot profit from selling to itself.",
      "Using the wrong fund basis for government accounting — governmental funds use modified accrual, government-wide statements use full accrual.",
      "Confusing a hedge's effective portion (other comprehensive income) with the ineffective portion (current earnings).",
    ],
    formulas: [
      { name: "Materials price variance", formula: "(AP − SP) × AQ", note: "AP actual price, SP standard price, AQ actual quantity." },
      { name: "Materials quantity variance", formula: "(AQ − SQ) × SP", note: "SQ standard quantity allowed for actual output." },
      { name: "Return on investment", formula: "Operating income ÷ Average operating assets", note: "Residual income = operating income − (required rate × average assets)." },
      { name: "Current ratio / quick ratio", formula: "Current assets ÷ current liabilities; (cash + receivables + short-term investments) ÷ current liabilities", note: "Same ratios as FAR — BAR asks what the movement means." },
      { name: "Consolidated goodwill", formula: "Consideration transferred + NCI fair value − fair value of net assets acquired", note: "Goodwill is the plug — what you paid above the fair value of what you got." },
    ],
    blueprint: [
      { area: "Business Analysis", weight: "40–50%" },
      { area: "Technical Accounting and Reporting", weight: "35–45%" },
      { area: "State and Local Governments", weight: "10–20%" },
    ],
    mcq: 50,
    tbs: 7,
    mcqWeight: "50 / 50",
    buildsOn: "FAR — take FAR first",
  },
  {
    id: "isc",
    name: "Information Systems and Controls",
    short: "ISC",
    weight: "4 hours · 82 MCQ + 6 TBS",
    weightNote: "60% MCQ / 40% task-based simulations",
    questions: "82 MCQ + 6 TBS",
    hours: "80–100 hrs (prep-provider estimate)",
    summary: [
      "ISC is the discipline for the systems-minded: how information is captured, processed, stored, and protected — and how an auditor tests whether those controls actually work.",
      "Two ideas carry the section: the system development life cycle (plan, analyse, design, build, test, deploy, maintain) and the control framework (preventive, detective, corrective; general IT controls vs application controls). Every question is one of those ideas wearing a different scenario.",
      "The last third is SOC engagements — SOC 1 (controls over financial reporting, for user auditors), SOC 2 (trust services: security, availability, processing integrity, confidentiality, privacy), and SOC 3 (the public-facing summary). Know which report fits which audience and which criteria.",
    ],
    rememberThis:
      "A SOC 1 report is for user auditors and covers controls over financial reporting; a SOC 2 report is for a broad audience and covers the trust services criteria — mixing them up is the most-tested distinction in ISC.",
    mnemonics: [
      {
        title: "Trust services criteria — “S.A.P.C.P.”",
        text: "Security · Availability · Processing integrity · Confidentiality · Privacy. Security is required in every SOC 2 engagement; the other four are added as the engagement requires.",
      },
      {
        title: "Controls — “P.D.C.”",
        text: "Preventive (stop the error) · Detective (find the error) · Corrective (fix the error). And general controls (over the whole IT environment) vs application controls (over one system or process).",
      },
      {
        title: "SDLC order",
        text: "Planning → Analysis → Design → Development → Testing → Implementation → Maintenance. The exam likes to ask what happens in each phase and what goes wrong when a phase is skipped.",
      },
    ],
    traps: [
      "Saying a SOC 2 report covers financial reporting controls — that is SOC 1. SOC 2 covers trust services criteria.",
      "Calling a detective control preventive — a control that finds an error after it happens is detective, however good it is.",
      "Assuming encryption alone means confidentiality — access controls, segregation of duties, and monitoring all matter too.",
      "Forgetting that a Type 2 SOC report covers a period of time (operating effectiveness), while a Type 1 report is a point in time (design only).",
    ],
    formulas: [
      { name: "No calculation", formula: "ISC is tested conceptually, not with formulas.", note: "Spend the time on the frameworks — COSO, the trust services criteria, and the SOC report types — and on scenario practice." },
    ],
    blueprint: [
      { area: "Information Systems and Data Management", weight: "35–45%" },
      { area: "Security, Confidentiality and Privacy", weight: "35–45%" },
      { area: "SOC Engagements", weight: "15–25%" },
    ],
    mcq: 82,
    tbs: 6,
    mcqWeight: "60 / 40",
    buildsOn: "AUD — take AUD first",
  },
  {
    id: "tcp",
    name: "Tax Compliance and Planning",
    short: "TCP",
    weight: "4 hours · 68 MCQ + 7 TBS",
    weightNote: "50% MCQ / 50% task-based simulations",
    questions: "68 MCQ + 7 TBS",
    hours: "80–100 hrs (prep-provider estimate)",
    summary: [
      "TCP is the discipline for tax: it takes the REG foundation and goes deeper into compliance (getting the return right) and planning (structuring affairs to pay no more tax than the law requires).",
      "The individual half covers personal financial planning — retirement accounts, education funding, estate and gift basics — alongside the compliance detail of individual returns. The entity half covers the planning choices that change the tax bill: entity selection, like-kind exchanges, and the timing of income and deductions.",
      "TBSs here are return-completion tasks: expect to work from exhibits (a trial balance, a K-1, a depreciation schedule) to a number on a form. The skill is reading the exhibit carefully and knowing which line the number belongs on.",
    ],
    rememberThis:
      "Planning is about timing and character: when income is recognised and whether it is ordinary or capital changes the tax more than almost any deduction — and the exam tests the planning move, not just the rule.",
    mnemonics: [
      {
        title: "Entity choice — “C.S.P.”",
        text: "C-corporation: double tax, but the lowest rate on retained earnings and the easiest to sell. S-corporation: one level of tax, but basis limits losses and distributions. Partnership: the most flexible allocations, but the most complex basis rules. The right choice depends on the client's facts.",
      },
      {
        title: "Like-kind exchange — “L.B.T.”",
        text: "Like-kind property · Business or investment use · Timely identification (45 days) and receipt (180 days). Miss a deadline and the exchange is taxable — the exam tests the dates.",
      },
      {
        title: "Retirement accounts — “T.R.I.”",
        text: "Traditional: deductible now, taxed later. Roth: taxed now, tax-free later. IRA contribution limits and income phase-outs change the answer — know which account fits which client.",
      },
    ],
    traps: [
      "Treating a Roth distribution as taxable — qualified Roth distributions are tax-free, which is the whole point of the account.",
      "Missing the 45-day identification and 180-day exchange deadlines in a like-kind exchange — the dates are the test.",
      "Forgetting that S-corporation losses are limited to stock basis (plus debt basis) — excess losses carry forward.",
      "Assuming a C-corporation distribution is always a dividend — it is a dividend only to the extent of earnings and profits; the rest is a return of capital, then capital gain.",
      "Confusing tax planning (legal) with tax evasion (illegal) — the exam draws the line sharply, and so does Circular 230.",
    ],
    formulas: [
      { name: "Gift tax — annual exclusion", formula: "Gifts up to the annual exclusion per donee are not taxable gifts", note: "The exclusion amount changes with inflation — check the current figure; the concept is what the exam tests." },
      { name: "Estate tax — taxable estate", formula: "Gross estate − deductions − exemption", note: "The exemption is the lifetime amount; unused exemption can be ported to a surviving spouse." },
      { name: "Like-kind exchange basis", formula: "Basis in new property = basis in old property + boot paid − boot received − gain recognised", note: "Boot received can trigger recognised gain." },
      { name: "C-corporation dividend", formula: "Distribution taxed as a dividend only to the extent of current and accumulated E&P", note: "Above E&P it is a nontaxable return of capital up to basis, then capital gain." },
    ],
    blueprint: [
      { area: "Tax Compliance and Planning for Individuals and Personal Financial Planning", weight: "30–40%" },
      { area: "Entity Tax Compliance", weight: "30–40%" },
      { area: "Entity Tax Planning", weight: "10–20%" },
      { area: "Property Transactions", weight: "10–20%" },
    ],
    mcq: 68,
    tbs: 7,
    mcqWeight: "50 / 50",
    buildsOn: "REG — take REG first",
  },
];

export const CPA_FACTS = {
  updated: "Nov 28, 2026",
  structure:
    "4 sections, 16 hours total (CPA Evolution, since Jan 2024). 3 Core sections every candidate must pass — AUD (Auditing and Attestation), FAR (Financial Accounting and Reporting), REG (Taxation and Regulation) — plus 1 Discipline section of your choice: BAR (Business Analysis and Reporting), ISC (Information Systems and Controls), or TCP (Tax Compliance and Planning).",
  format:
    "Each section is 4 hours, with 5 testlets (2 multiple-choice testlets + 3 task-based simulation testlets). Passing score is 75 on a 0–99 scale — that is a scaled score, not a percentage of correct answers. Score weight is 50% MCQs / 50% simulations, except ISC at 60% MCQ / 40% simulations.",
  fees:
    "NASBA section fee US$268.59 per section (from July 4, 2026 — it was $262.64 earlier in 2026), so $1,074.36 for all four sections on the first attempt. State board application and education-evaluation fees vary by state (typically about $96 per section application in NASBA states; $0–$200). All-in mandatory first-time total is roughly $1,124–$1,274; with a review course, the ethics exam and the licence, typically $2,000–$5,000+. A retake costs roughly $365 per section. International testing surcharge $390 per section ($460 in India). Always confirm with your own state board.",
  windows:
    "Core sections (AUD, FAR, REG): continuous testing until June 30, 2027. Testing blackout July 1–11, 2027 while the exam moves to a new delivery platform. From July 12, 2027 Core moves to quarterly windows (Jul 12–Sep 30, 2027; Oct 1–Dec 15, 2027) with one score release per window until June 2028. Discipline sections (BAR, ISC, TCP): only in the first month of each quarter — January, April, July, October (Q3 2027 runs Jul 12–Aug 12).",
  scores:
    "Core scores release on a rolling batch schedule. Discipline scores release together per quarter: the Oct 2026 window → Dec 15, 2026; Jan 2027 → Mar 16, 2027; Apr 2027 → Jun 9, 2027.",
  credit:
    "30-month rolling credit window from the score release date to pass the remaining sections (most states; 36 months in Indiana, South Carolina and Washington; Hawaii 18 months from the exam date). The clock starts the day your first section's score is released — passing FAR first is the common guidance, because it is the largest section and it starts the clock on your strongest footing.",
  eligibility:
    "Generally a bachelor's degree and 150 semester hours (varies by state board). Apply to your state Board of Accountancy first; NASBA then issues a Notice to Schedule (NTS), which you use to book at Prometric. Licensure also needs an ethics exam in many states plus experience — requirements vary by state.",
  passRates:
    "AICPA cumulative pass rates, 2026 Q1–Q3: AUD 50.03%, FAR 43.54%, REG 66.32%, BAR 43.88%, ISC 68.56%, TCP 79.75%. 2025 cumulative: AUD 48.21%, FAR 42.12%, REG 63.12%, BAR 41.94%, ISC 67.79%, TCP 77.65%. FAR and BAR are the hardest sections; TCP has the highest pass rate.",
  hr1: "H.R. 1 (One Big Beautiful Bill Act) provisions with 2024–2025 effective dates became testable July 1, 2026 — REG and TCP questions now reflect them.",
};

export interface Discipline {
  id: string;
  name: string;
  short: string;
  buildsOn: string;
  passRate: string;
  suits: string;
  watchOut: string;
}

export const DISCIPLINES: Discipline[] = [
  {
    id: "bar",
    name: "Business Analysis and Reporting",
    short: "BAR",
    buildsOn: "FAR — take FAR first",
    passRate: "43.88% (2026 Q1–Q3) — the hardest discipline",
    suits: "Candidates who like analysis, forecasting and financial reporting depth — future controllers, FP&A, and reporting roles.",
    watchOut: "Calculation-heavy TBSs (forecasts, variances, consolidations) and a full dose of state and local government accounting.",
  },
  {
    id: "isc",
    name: "Information Systems and Controls",
    short: "ISC",
    buildsOn: "AUD — take AUD first",
    passRate: "68.56% (2026 Q1–Q3)",
    suits: "Candidates who like systems, controls and technology — future IT auditors, risk advisory, and SOC engagement work.",
    watchOut: "Conceptual, not mathematical — the SOC report types (SOC 1 vs SOC 2, Type 1 vs Type 2) are the most-tested distinction.",
  },
  {
    id: "tcp",
    name: "Tax Compliance and Planning",
    short: "TCP",
    buildsOn: "REG — take REG first",
    passRate: "79.75% (2026 Q1–Q3) — the highest of all six sections",
    suits: "Candidates who like tax and want to work in tax planning, personal financial planning, or a tax practice.",
    watchOut: "Return-completion TBSs from exhibits — and H.R. 1 provisions are testable from July 1, 2026, so use current materials.",
  },
];
