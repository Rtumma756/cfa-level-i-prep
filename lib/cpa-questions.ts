// 60 ORIGINAL CPA multiple-choice questions + 30 ORIGINAL simulation-style
// constructed-response (free-text) items + 6 task-based simulation tasks,
// written for this app. They are not AICPA questions and are not copied
// from any source. Tax figures are conceptual — dollar thresholds change
// with inflation and with H.R. 1; the exam tests the rule, not the number.

import type { Question, Flashcard } from "./questions";

export const CPA_QUESTIONS: Question[] = [
  // ---- AUD (101–105) ----
  {
    id: 101,
    hint: "Think about Audit risk — what does it tell you about the facts in this question?",
    topic: "aud",
    topicName: "AUD",
    question:
      "An auditor assesses inherent risk as high and control risk as high for accounts receivable. To keep overall audit risk at an acceptably low level, the auditor should:",
    options: [
      "Set detection risk high and do less substantive testing.",
      "Set detection risk low and do more substantive testing.",
      "Increase materiality so fewer misstatements matter.",
      "Issue a disclaimer of opinion immediately.",
    ],
    answer: 1,
    explanation:
      "Audit risk = inherent risk × control risk × detection risk. When assessed inherent and control risk are high, the auditor must set detection risk low — which means doing more substantive procedures — to bring overall audit risk down to an acceptably low level.",
  },
  {
    id: 102,
    hint: "Think about Material but not pervasive — what does it tell you about the facts in this question?",
    topic: "aud",
    topicName: "AUD",
    question:
      "A company's financial statements contain a material misstatement that is confined to one account and does not affect the statements as a whole. The auditor should issue:",
    options: [
      "An unmodified opinion.",
      "A qualified opinion.",
      "An adverse opinion.",
      "A disclaimer of opinion.",
    ],
    answer: 1,
    explanation:
      "Material but not pervasive = qualified opinion. An adverse opinion is reserved for misstatements that are both material and pervasive — the statements as a whole are misleading. A disclaimer is used when the auditor cannot obtain sufficient evidence, not when a misstatement is found.",
  },
  {
    id: 103,
    hint: "Ask which AUD idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "aud",
    topicName: "AUD",
    question:
      "Which of the following is the most reliable form of audit evidence?",
    options: [
      "A management representation letter confirming the inventory count.",
      "An internally generated sales report.",
      "A bank confirmation received directly from the bank.",
      "An oral statement from the client's controller.",
    ],
    answer: 2,
    explanation:
      "External evidence obtained directly by the auditor is the most reliable. A bank confirmation comes from an independent third party straight to the auditor. Internal documents and oral statements are weaker, and a representation letter supports other evidence — it never replaces it.",
  },
  {
    id: 104,
    hint: "Ask which AUD idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "aud",
    topicName: "AUD",
    question:
      "An auditor wants to rely on the client's internal controls over cash disbursements. Before relying on them, the auditor must:",
    options: [
      "Ask management whether the controls work.",
      "Test the operating effectiveness of the controls.",
      "Set control risk at maximum and skip testing.",
      "Perform only substantive procedures instead.",
    ],
    answer: 1,
    explanation:
      "You can only rely on controls you have tested. Assessing control risk below maximum requires tests of controls — observing, inspecting, and re-performing them. Management's word is not a test, and skipping testing means control risk stays at maximum.",
  },
  {
    id: 105,
    hint: "Think about what the bankruptcy tells you about the receivable's condition at year-end — did it exist then, or arise later?",
    topic: "aud",
    topicName: "AUD",
    question:
      "After the balance-sheet date but before the auditor's report is issued, the auditor learns a major customer has gone bankrupt. The customer owed a large balance at year-end. The auditor should:",
    options: [
      "Ignore it — it happened after year-end.",
      "Treat it as a Type I subsequent event and ask the client to adjust the statements.",
      "Treat it as a Type II subsequent event and only disclose it.",
      "Withdraw from the engagement immediately.",
    ],
    answer: 1,
    explanation:
      "A customer bankruptcy shortly after year-end is evidence about a condition that existed at year-end (the receivable was already uncollectible) — a Type I subsequent event, which requires adjustment of the financial statements. A Type II event is a new condition arising after year-end, which is disclosed but not adjusted.",
  },
  // ---- FAR (106–110) ----
  {
    id: 106,
    hint: "Ask which FAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "far",
    topicName: "FAR",
    question:
      "A company issues a 5-year bond with a face value of $100,000 and a 4% stated rate when the market rate is 6%. The bond will be issued at:",
    options: [
      "A premium, because the stated rate is below the market rate.",
      "A discount, because the stated rate is below the market rate.",
      "Par, because the face value equals the issue price.",
      "A premium, because the term is five years.",
    ],
    answer: 1,
    explanation:
      "When the stated rate is below the market rate, investors will only buy the bond for less than face value — a discount. The discount compensates them for the below-market coupon. Interest expense is then computed on the carrying value at the market rate, which is higher than the cash interest paid.",
  },
  {
    id: 107,
    hint: "Ask which FAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "far",
    topicName: "FAR",
    question:
      "Under the five-step revenue model, when should a company recognise revenue for a service performed over time?",
    options: [
      "Only when the cash is received.",
      "When the contract is signed.",
      "As the performance obligation is satisfied over time.",
      "At the end of the fiscal year, in a single amount.",
    ],
    answer: 2,
    explanation:
      "Step 5 of the model: recognise revenue when (or as) the performance obligation is satisfied — by transferring control of the good or service to the customer. For a service performed over time, that means recognising revenue progressively, not waiting for cash or for the contract to end.",
  },
  {
    id: 108,
    hint: "Ask which FAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "far",
    topicName: "FAR",
    question:
      "A company signs a 5-year lease for equipment. The lease transfers ownership at the end of the term. Under US GAAP, the lessee should:",
    options: [
      "Record nothing — leases are off-balance-sheet.",
      "Record a right-of-use asset and a lease liability, and treat it as a finance lease.",
      "Record rent expense each year and nothing else.",
      "Record the asset but not the liability.",
    ],
    answer: 1,
    explanation:
      "A lease that transfers ownership is a finance lease. The lessee records a right-of-use asset and a lease liability at the present value of the lease payments, then amortises the asset and records interest on the liability. Operating vs finance changes how the cost hits the income statement, not whether the lease is on the balance sheet.",
  },
  {
    id: 109,
    hint: "Ask which FAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "far",
    topicName: "FAR",
    question:
      "A city government collects property taxes that are measurable but will not be collected until 90 days after year-end. Under modified accrual accounting for its governmental funds, the revenue is:",
    options: [
      "Recognised in full in the current year.",
      "Recognised only when collected.",
      "Not recognised in the current year — it is not 'available' soon enough after year-end.",
      "Recognised as a liability instead.",
    ],
    answer: 2,
    explanation:
      "Modified accrual recognises revenue only when it is measurable and available — collected within the current period or soon enough after year-end to pay current-period liabilities (commonly 60 days). Taxes collected 90 days out fail the availability test, so they are deferred, not recognised.",
  },
  {
    id: 110,
    hint: "Think about change in depreciation method — what does it tell you about the facts in this question?",
    topic: "far",
    topicName: "FAR",
    question:
      "A company changes from straight-line to double-declining-balance depreciation for a class of assets. How is this change treated?",
    options: [
      "As a change in accounting estimate — applied prospectively.",
      "As a change in accounting principle — applied retrospectively with restatement.",
      "As a correction of an error — prior statements are restated.",
      "It is not permitted under US GAAP.",
    ],
    answer: 0,
    explanation:
      "A change in depreciation method is treated as a change in accounting estimate (it reflects a revised view of how the asset's benefits are consumed), so it is applied prospectively — no restatement of prior periods. A change in accounting principle is applied retrospectively; an error correction restates prior periods.",
  },
  // ---- REG (111–115) ----
  {
    id: 111,
    hint: "Think about S-corporation losses — what does it tell you about the facts in this question?",
    topic: "reg",
    topicName: "REG",
    question:
      "An S-corporation shareholder has a stock basis of $20,000. The corporation passes through a $30,000 ordinary loss to the shareholder. How much of the loss can the shareholder deduct this year?",
    options: [
      "$30,000 — the full loss passes through.",
      "$20,000 — losses are limited to stock basis, and the $10,000 excess carries forward.",
      "$0 — S-corporation losses are never deductible.",
      "$10,000 — only the excess over basis is deductible.",
    ],
    answer: 1,
    explanation:
      "S-corporation losses are deductible only up to the shareholder's stock basis (plus debt basis, if any). Here the $20,000 basis caps the deduction, and the $10,000 excess is not lost — it is suspended and carried forward to future years when basis is restored.",
  },
  {
    id: 112,
    hint: "Ask which REG idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "reg",
    topicName: "REG",
    question:
      "A sole proprietor sells equipment used in the business, held for three years, for more than its adjusted basis. The gain is generally treated as:",
    options: [
      "Ordinary income.",
      "A Section 1231 gain — generally capital in character.",
      "A nontaxable return of capital.",
      "A dividend.",
    ],
    answer: 1,
    explanation:
      "Property used in a trade or business and held more than one year is Section 1231 property. Gains on Section 1231 property are generally treated as long-term capital gains (after netting Section 1231 losses), while losses are treated as ordinary — the best of both worlds for the taxpayer.",
  },
  {
    id: 113,
    hint: "Ask which REG idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "reg",
    topicName: "REG",
    question:
      "For a contract to be enforceable, which element is missing if one party promises to make a gift of $5,000 and the other party gives nothing in return?",
    options: [
      "Offer.",
      "Acceptance.",
      "Consideration.",
      "Capacity.",
    ],
    answer: 2,
    explanation:
      "A valid contract needs offer, acceptance, and consideration — something of value exchanged by each side. A pure promise to make a gift has no consideration, so it is generally unenforceable (with narrow exceptions such as promissory estoppel).",
  },
  {
    id: 114,
    hint: "Think about what Circular 230 requires before a CPA takes a position on a return.",
    topic: "reg",
    topicName: "REG",
    question:
      "A CPA prepares a tax return taking a position that has no realistic possibility of being sustained. Under Circular 230, the practitioner:",
    options: [
      "May take the position as long as the client is told about it.",
      "May take the position only if it is disclosed on the return.",
      "Must not take a position that is frivolous, and must advise the client of the penalties.",
      "May take any position the client requests — the client bears the risk.",
    ],
    answer: 2,
    explanation:
      "Circular 230 requires due diligence and prohibits frivolous positions. A practitioner must advise the client of the penalties that could apply and of the likelihood the position will be challenged. The client's instructions do not excuse a position the practitioner knows is frivolous.",
  },
  {
    id: 115,
    hint: "Think about contribution of property to a partnership — what does it tell you about the facts in this question?",
    topic: "reg",
    topicName: "REG",
    question:
      "A partner contributes property with a fair market value of $50,000 and an adjusted basis of $30,000 to a partnership in exchange for a 25% interest. The partnership's basis in the property is:",
    options: [
      "$50,000 — the fair market value.",
      "$30,000 — the carryover basis from the contributing partner.",
      "$0 — contributions are not recorded.",
      "$20,000 — the built-in gain.",
    ],
    answer: 1,
    explanation:
      "A contribution of property to a partnership is generally tax-free, and the partnership takes a carryover basis — the contributor's $30,000 adjusted basis. The $20,000 of built-in gain is preserved and will be allocated back to the contributing partner when the property is sold.",
  },
  // ---- BAR (116–120) ----
  {
    id: 116,
    hint: "Think about Price variance — what does it tell you about the facts in this question?",
    topic: "bar",
    topicName: "BAR",
    question:
      "A company budgeted materials at $5.00 per unit for 1,000 units, but actually paid $5.50 per unit for 1,100 units. What is the materials price variance?",
    options: [
      "$550 unfavourable.",
      "$500 unfavourable.",
      "$500 favourable.",
      "$550 favourable.",
    ],
    answer: 0,
    explanation:
      "Price variance = (actual price − standard price) × actual quantity = ($5.50 − $5.00) × 1,100 = $550 unfavourable — the company paid more per unit than budgeted. (The quantity variance would be (1,100 − 1,000) × $5.00 = $500 unfavourable.)",
  },
  {
    id: 117,
    hint: "Start from Goodwill and work it through one step at a time — check what each number in the question is actually for.",
    topic: "bar",
    topicName: "BAR",
    question:
      "A parent company buys 80% of a subsidiary for $800,000. The fair value of the subsidiary's net assets is $900,000 and the fair value of the noncontrolling interest is $200,000. Consolidated goodwill is:",
    options: [
      "$0 — the price was below the net asset value.",
      "$100,000.",
      "$200,000.",
      "$800,000.",
    ],
    answer: 1,
    explanation:
      "Goodwill = consideration transferred + fair value of NCI − fair value of net assets acquired = $800,000 + $200,000 − $900,000 = $100,000. Goodwill is the plug: what the group paid above the fair value of what it got.",
  },
  {
    id: 118,
    hint: "Start from Residual income and work it through one step at a time — check what each number in the question is actually for.",
    topic: "bar",
    topicName: "BAR",
    question:
      "A division earns operating income of $120,000 on average operating assets of $1,000,000. The required rate of return is 10%. What is the division's residual income?",
    options: [
      "$20,000.",
      "$120,000.",
      "$100,000.",
      "$0.",
    ],
    answer: 0,
    explanation:
      "Residual income = operating income − (required rate × average operating assets) = $120,000 − (10% × $1,000,000) = $120,000 − $100,000 = $20,000. Unlike ROI, residual income is a dollar amount — it rewards a division for earning above its cost of capital.",
  },
  {
    id: 119,
    hint: "Think about Descriptive analytics — what does it tell you about the facts in this question?",
    topic: "bar",
    topicName: "BAR",
    question:
      "Which type of data analytics answers the question 'Why did sales fall last quarter?'",
    options: [
      "Descriptive analytics.",
      "Diagnostic analytics.",
      "Predictive analytics.",
      "Prescriptive analytics.",
    ],
    answer: 1,
    explanation:
      "Descriptive analytics says what happened; diagnostic analytics says why it happened; predictive says what will happen; prescriptive says what to do about it. 'Why did sales fall?' is a diagnostic question — it needs drill-downs, variance analysis, and root-cause work.",
  },
  {
    id: 120,
    hint: "Ask which BAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "bar",
    topicName: "BAR",
    question:
      "A hedge of a forecasted foreign-currency sale is highly effective. Where is the effective portion of the gain or loss on the hedging instrument reported?",
    options: [
      "In current-period net income.",
      "In other comprehensive income, until the hedged transaction affects earnings.",
      "As a direct adjustment to retained earnings.",
      "It is not reported at all.",
    ],
    answer: 1,
    explanation:
      "For a cash-flow hedge, the effective portion of the gain or loss goes to other comprehensive income and is reclassified to earnings when the hedged transaction affects earnings. The ineffective portion goes straight to current earnings — that split is a favourite exam point.",
  },
  // ---- ISC (121–125) ----
  {
    id: 121,
    hint: "Think about SOC — what does it tell you about the facts in this question?",
    topic: "isc",
    topicName: "ISC",
    question:
      "A service organisation wants to give its customers' auditors evidence about controls over financial reporting. Which SOC report should it obtain?",
    options: [
      "SOC 1, Type 2.",
      "SOC 2, Type 2.",
      "SOC 3.",
      "SOC 1, Type 1.",
    ],
    answer: 0,
    explanation:
      "SOC 1 covers internal controls over financial reporting and is written for user auditors — exactly this audience. SOC 2 covers the trust services criteria for a broad audience. Type 2 (operating effectiveness over a period) is stronger than Type 1 (design at a point in time).",
  },
  {
    id: 122,
    hint: "Ask which ISC idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "isc",
    topicName: "ISC",
    question:
      "A control that reviews a daily exception report and follows up on errors is best described as:",
    options: [
      "A preventive control.",
      "A detective control.",
      "A corrective control.",
      "A general IT control.",
    ],
    answer: 1,
    explanation:
      "Reviewing an exception report finds errors after they have happened — that is a detective control. A preventive control stops the error (for example, an input validation rule). A corrective control fixes the error once found. The exam tests the classification, not just the label.",
  },
  {
    id: 123,
    hint: "Ask which ISC idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "isc",
    topicName: "ISC",
    question:
      "In a SOC 2 engagement, which trust services criterion is required in every engagement?",
    options: [
      "Availability.",
      "Confidentiality.",
      "Security.",
      "Privacy.",
    ],
    answer: 2,
    explanation:
      "Security is the common criterion — it is required in every SOC 2 engagement. Availability, processing integrity, confidentiality, and privacy are included only when the engagement calls for them.",
  },
  {
    id: 124,
    hint: "Ask which ISC idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "isc",
    topicName: "ISC",
    question:
      "During which phase of the system development life cycle should user acceptance testing take place?",
    options: [
      "Planning.",
      "Design.",
      "Testing — after development and before implementation.",
      "Maintenance.",
    ],
    answer: 2,
    explanation:
      "The SDLC runs planning → analysis → design → development → testing → implementation → maintenance. User acceptance testing belongs in the testing phase, after the system is built and before it goes live — skipping it is how broken systems reach production.",
  },
  {
    id: 125,
    hint: "Ask which ISC idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "isc",
    topicName: "ISC",
    question:
      "A Type 1 SOC report differs from a Type 2 SOC report in that a Type 1 report:",
    options: [
      "Covers a period of time and tests operating effectiveness.",
      "Is a point-in-time report on the design of controls only.",
      "Is distributed publicly, while Type 2 is restricted.",
      "Covers the trust services criteria instead of financial reporting.",
    ],
    answer: 1,
    explanation:
      "Type 1 is a point-in-time report on whether controls are suitably designed; Type 2 covers a period of time and tests whether they operated effectively. A Type 2 report is the stronger evidence — and the one user auditors actually want.",
  },
  // ---- TCP (126–130) ----
  {
    id: 126,
    hint: "Think about what an exchange of business real estate has to satisfy to defer the tax — and what the timing rules demand.",
    topic: "tcp",
    topicName: "TCP",
    question:
      "A taxpayer exchanges business real estate held for 5 years for other business real estate of equal value, identifying the replacement property within 45 days and receiving it within 180 days. The exchange is:",
    options: [
      "Taxable — exchanges of real estate are always taxable.",
      "A tax-free like-kind exchange, if all requirements are met.",
      "Taxable, because the properties are of equal value.",
      "A gift, not an exchange.",
    ],
    answer: 1,
    explanation:
      "A like-kind exchange of business or investment real property is tax-free when the requirements are met — like-kind property, business or investment use, identification within 45 days, and receipt within 180 days. The basis carries over to the new property. Missing a deadline makes the exchange taxable.",
  },
  {
    id: 127,
    hint: "Think about distribution — what does it tell you about the facts in this question?",
    topic: "tcp",
    topicName: "TCP",
    question:
      "A C-corporation with current earnings and profits of $50,000 and accumulated earnings and profits of $30,000 distributes $100,000 in cash to its sole shareholder. How much of the distribution is taxed as a dividend?",
    options: [
      "$100,000 — the full distribution.",
      "$80,000 — current plus accumulated E&P.",
      "$50,000 — current E&P only.",
      "$0 — distributions are never dividends.",
    ],
    answer: 1,
    explanation:
      "A distribution is a dividend to the extent of current E&P plus accumulated E&P — here $50,000 + $30,000 = $80,000. The remaining $20,000 is a nontaxable return of capital up to the shareholder's stock basis, and capital gain beyond that.",
  },
  {
    id: 128,
    hint: "Think about Tax planning — what does it tell you about the facts in this question?",
    topic: "tcp",
    topicName: "TCP",
    question:
      "A client in a high tax bracket this year expects a much lower bracket next year, and can choose when to receive a $40,000 bonus. The best planning move is generally to:",
    options: [
      "Take the bonus this year to get the cash sooner.",
      "Defer the bonus to next year, when the rate will be lower.",
      "Split the bonus evenly across both years regardless of the rates.",
      "Decline the bonus — bonuses are always taxed at the highest rate.",
    ],
    answer: 1,
    explanation:
      "Tax planning is mostly about timing and character: recognising income in the lower-rate year saves tax. Deferring the bonus to the low-bracket year is the classic move — provided the deferral is genuine and the client can wait for the cash.",
  },
  {
    id: 129,
    hint: "Ask which TCP idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "tcp",
    topicName: "TCP",
    question:
      "A qualified distribution from a Roth IRA is:",
    options: [
      "Taxed as ordinary income.",
      "Tax-free, including the earnings.",
      "Taxed at capital gains rates.",
      "Subject to a 10% penalty but no income tax.",
    ],
    answer: 1,
    explanation:
      "Qualified Roth distributions — after the 5-year rule and a qualifying event such as reaching age 59½ — are entirely tax-free, including the earnings. That is the trade-off against a traditional IRA, where contributions are deductible now and distributions are taxed later.",
  },
  {
    id: 130,
    hint: "Think about how a shareholder's stock basis moves during the year — what adds to it, and what uses it up?",
    topic: "tcp",
    topicName: "TCP",
    question:
      "An S-corporation shareholder's stock basis at the start of the year is $10,000. During the year the corporation earns $25,000 of ordinary income, distributes $15,000 cash, and the shareholder's share of a capital loss is $5,000. What is the ending stock basis?",
    options: [
      "$25,000.",
      "$15,000.",
      "$30,000.",
      "$10,000.",
    ],
    answer: 1,
    explanation:
      "Basis: $10,000 + $25,000 income − $15,000 distribution − $5,000 loss = $15,000. Basis rises with income, falls with distributions and losses — and the ordering matters: distributions come out before losses are applied, which can change how much loss is deductible.",
  },
  // ---- AUD (131–135) — added Nov 29, 2026: 5 → 10 ----
  {
    id: 131,
    hint: "Think about Tolerable misstatement — what does it tell you about the facts in this question?",
    topic: "aud",
    topicName: "AUD",
    question:
      "An auditor sets overall materiality for a client at $200,000. Tolerable misstatement for an individual account balance should be set at:",
    options: [
      "Exactly $200,000 — the same as overall materiality.",
      "More than $200,000, to give the auditor room to work.",
      "Less than $200,000, so that undetected misstatements across accounts stay below materiality in total.",
      "Zero — no misstatement is ever tolerable.",
    ],
    answer: 2,
    explanation:
      "Tolerable misstatement is set below overall materiality for each account or class of transactions. The point is aggregation: several small undetected errors across accounts could add up to a material amount, so each account's tolerable error must leave headroom. Setting it equal to materiality would let the combined errors exceed it.",
  },
  {
    id: 132,
    hint: "Ask which AUD idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "aud",
    topicName: "AUD",
    question:
      "An auditor concludes that substantial doubt exists about a client's ability to continue as a going concern, and management's plans do not alleviate that doubt. The financial statements are otherwise fairly presented. The auditor should issue:",
    options: [
      "An adverse opinion, because the company may fail.",
      "A qualified opinion, because of the uncertainty.",
      "An unmodified opinion with a separate section describing the substantial doubt about going concern.",
      "A disclaimer of opinion, because the future cannot be audited.",
    ],
    answer: 2,
    explanation:
      "Substantial doubt about going concern does not by itself mean the statements are misstated, so the opinion is not qualified or adverse. The auditor issues an unmodified opinion with a separate 'Substantial Doubt About the Entity's Ability to Continue as a Going Concern' section (for a nonissuer) that draws attention to the disclosure. A disclaimer is used when the auditor cannot obtain sufficient evidence — not when the future is uncertain.",
  },
  {
    id: 133,
    hint: "Ask which AUD idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "aud",
    topicName: "AUD",
    question:
      "All else equal, if an auditor lowers tolerable misstatement for accounts receivable, the required sample size will:",
    options: [
      "Increase, because less error can be tolerated so more items must be tested.",
      "Decrease, because a lower tolerable misstatement means less work.",
      "Stay the same — sample size depends only on the size of the population.",
      "Decrease, because the auditor will rely on controls instead.",
    ],
    answer: 0,
    explanation:
      "Sample size moves inversely to tolerable misstatement: the less error you are willing to accept, the more items you must test to get comfortable. The same direction holds for assessed risk of material misstatement (higher risk → larger sample) and expected misstatement (higher expected error → larger sample). Population size matters much less than these three drivers.",
  },
  {
    id: 134,
    hint: "Think about trigger words — what does it tell you about the facts in this question?",
    topic: "aud",
    topicName: "AUD",
    question:
      "During an audit, the auditor finds a control deficiency that creates a reasonable possibility that a material misstatement will not be prevented or detected on a timely basis. This deficiency is a:",
    options: [
      "Deficiency — any control weakness gets this label.",
      "Significant deficiency — it is important but not severe enough to matter.",
      "Material weakness — the most severe category, which must be communicated in writing to management and those charged with governance.",
      "Control risk, which is set at maximum and needs no communication.",
    ],
    answer: 2,
    explanation:
      "The trigger words are 'reasonable possibility' plus 'material misstatement' — that is the definition of a material weakness. A significant deficiency is less severe but still important enough to merit the attention of those charged with governance. A plain deficiency is the weakest category. Material weaknesses and significant deficiencies must be communicated in writing to management and those charged with governance.",
  },
  {
    id: 135,
    hint: "Ask which AUD idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "aud",
    topicName: "AUD",
    question:
      "During fieldwork, an auditor uncovers evidence that the chief financial officer has been recording fictitious sales. The amounts are material. The auditor's first responsibility is to:",
    options: [
      "Report the matter to those charged with governance, such as the audit committee.",
      "Tell the CFO privately and give the CFO a chance to fix it quietly.",
      "Ignore it — detecting fraud is management's job, not the auditor's.",
      "Issue an unmodified opinion, since the fraud was found before the report date.",
    ],
    answer: 0,
    explanation:
      "An audit provides reasonable assurance about material misstatement, including misstatement due to fraud — and fraud by senior management is exactly the case the auditor must escalate. Evidence of fraud involving management is communicated to those charged with governance (the audit committee), not to the person suspected of the fraud. The auditor then considers the effect on the opinion and whether the engagement can continue.",
  },
  // ---- FAR (136–140) — added Nov 29, 2026: 5 → 10 ----
  {
    id: 136,
    hint: "Ask which FAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "far",
    topicName: "FAR",
    question:
      "A machine has a carrying amount of $500,000. Its undiscounted future cash flows are $420,000 and its fair value is $380,000. Under US GAAP, the impairment loss is:",
    options: [
      "$0 — the asset is not impaired because it still generates cash.",
      "$80,000 — carrying amount less undiscounted cash flows.",
      "$120,000 — carrying amount less fair value.",
      "$420,000 — the full amount of the future cash flows.",
    ],
    answer: 2,
    explanation:
      "Impairment testing has two steps. Step 1, recoverability: compare carrying amount ($500,000) with undiscounted future cash flows ($420,000). Carrying amount is higher, so the asset fails the test and is impaired. Step 2, measurement: the loss is carrying amount less fair value = $500,000 − $380,000 = $120,000. The undiscounted cash flows are only used for the step-1 test, never for the loss itself.",
  },
  {
    id: 137,
    hint: "Think about how inventory is shown when its selling price drops below what it cost — which figure is reported?",
    topic: "far",
    topicName: "FAR",
    question:
      "A company's inventory has a cost of $60,000 and a net realisable value of $52,000. Under US GAAP, the company should:",
    options: [
      "Leave the inventory at $60,000 — cost is always the carrying amount.",
      "Write the inventory down by $8,000 to its net realisable value.",
      "Write the inventory up to $60,000 plus a profit margin.",
      "Reclassify the inventory as a long-term asset.",
    ],
    answer: 1,
    explanation:
      "Inventory is carried at the lower of cost or net realisable value (NRV = estimated selling price less costs of completion, disposal, and transportation). Here NRV ($52,000) is below cost ($60,000), so the company records an $8,000 write-down, usually in cost of goods sold. The write-down is recognised in the period the value drops, not when the goods are sold.",
  },
  {
    id: 138,
    hint: "Start from Basic EPS and work it through one step at a time — check what each number in the question is actually for.",
    topic: "far",
    topicName: "FAR",
    question:
      "A company reports net income of $500,000 and pays $50,000 of preferred dividends. The weighted-average number of common shares outstanding is 450,000. Basic earnings per share is:",
    options: [
      "$1.00.",
      "$1.11.",
      "$0.90.",
      "$1.25.",
    ],
    answer: 0,
    explanation:
      "Basic EPS = (net income − preferred dividends) ÷ weighted-average common shares outstanding = ($500,000 − $50,000) ÷ 450,000 = $1.00. Preferred dividends are subtracted because those earnings belong to preferred shareholders, not common shareholders. $1.11 is the trap answer — it forgets to subtract the preferred dividends first.",
  },
  {
    id: 139,
    hint: "Ask which FAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "far",
    topicName: "FAR",
    question:
      "A company depreciates its equipment on a straight-line basis for its books but uses accelerated depreciation for its tax return. In the early years of the equipment's life, this creates:",
    options: [
      "A deferred tax asset, because taxable income is higher than book income.",
      "A deferred tax liability, because taxable income is lower now and will be higher later when book depreciation catches up.",
      "No deferred tax — depreciation differences are permanent.",
      "A current tax refund, because the company overpaid.",
    ],
    answer: 1,
    explanation:
      "Accelerated tax depreciation makes taxable income lower than book income in the early years — a taxable temporary difference. The tax saved now will be paid later, when tax depreciation runs out and book depreciation continues, so the company records a deferred tax liability (temporary difference × the enacted tax rate). A deferred tax asset arises from the opposite pattern — deductible temporary differences, such as warranty accruals.",
  },
  {
    id: 140,
    hint: "Ask which FAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "far",
    topicName: "FAR",
    question:
      "Under US GAAP, which of the following is classified as a financing cash flow?",
    options: [
      "Interest paid on a loan.",
      "Cash paid to purchase equipment.",
      "Dividends paid to shareholders.",
      "Cash collected from customers.",
    ],
    answer: 2,
    explanation:
      "Dividends paid are a financing activity — they are a return to the providers of capital. Interest paid is an operating activity under US GAAP (unlike IFRS, where it may be financing), cash paid for equipment is investing, and collections from customers are operating. The exam tests this US GAAP classification, so do not import the IFRS treatment.",
  },
  // ---- REG (141–145) — added Nov 29, 2026: 5 → 10 ----
  {
    id: 141,
    hint: "Ask which REG idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "reg",
    topicName: "REG",
    question:
      "A taxpayer receives a $25,000 cash gift from an aunt. How is the gift treated for federal income tax purposes for the recipient?",
    options: [
      "It is taxable as ordinary income.",
      "It is excluded from the recipient's gross income.",
      "It is taxed as a long-term capital gain.",
      "It is taxable only to the extent it exceeds the annual gift-tax exclusion.",
    ],
    answer: 1,
    explanation:
      "Under Internal Revenue Code §102, gifts and bequests are excluded from the recipient's gross income — the recipient pays no income tax on the gift, whatever its size. The annual gift-tax exclusion is a limit on the donor's gift-tax exposure, not a threshold for the recipient's income tax. Income the gifted property later produces (such as interest) is taxable; the gift itself is not.",
  },
  {
    id: 142,
    hint: "Think about the safe harbours that protect a taxpayer from an underpayment penalty — which one fits these numbers?",
    topic: "reg",
    topicName: "REG",
    question:
      "An individual taxpayer's tax required to be shown on the return is $100,000, and the taxpayer understates it by $12,000. The understatement is a substantial understatement, and the accuracy-related penalty that may apply is:",
    options: [
      "No penalty — the understatement is too small.",
      "75% of the understatement, as a fraud penalty.",
      "20% of the understatement, as an accuracy-related penalty.",
      "5% per month, as a late-filing penalty.",
    ],
    answer: 2,
    explanation:
      "For an individual, a substantial understatement is the greater of $5,000 or 10% of the tax required — here 10% × $100,000 = $10,000, and the $12,000 understatement exceeds it. The accuracy-related penalty is 20% of the portion of the underpayment attributable to the understatement. The 75% penalty is for fraud, which requires intent to evade tax, and the 5%-per-month penalty is for late filing.",
  },
  {
    id: 143,
    hint: "Ask which REG idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "reg",
    topicName: "REG",
    question:
      "Two businesses orally agree to a sale of goods for $800. Under the Uniform Commercial Code, the agreement is generally:",
    options: [
      "Unenforceable — the UCC Statute of Frauds requires a writing for a sale of goods of $500 or more.",
      "Enforceable — oral contracts for goods are always binding.",
      "Enforceable only if the goods are delivered the same day.",
      "Unenforceable — the UCC requires a writing for every sale, whatever the price.",
    ],
    answer: 0,
    explanation:
      "UCC §2-201 (the Statute of Frauds) requires a writing sufficient to indicate a contract for the sale of goods of $500 or more; without one, the contract is generally unenforceable. Narrow exceptions exist — for example, goods specially manufactured for the buyer, an admission in court, or partial payment or acceptance. Below $500, an oral contract for goods can be enforceable.",
  },
  {
    id: 144,
    hint: "Ask which REG idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "reg",
    topicName: "REG",
    question:
      "A partner receives a $30,000 guaranteed payment for services rendered to the partnership, determined without regard to partnership income. The payment is:",
    options: [
      "Ordinary income to the partner and deductible by the partnership in computing ordinary income.",
      "A nontaxable distribution of partnership capital.",
      "A long-term capital gain to the partner.",
      "Taxable to the partner only when the partnership has income.",
    ],
    answer: 0,
    explanation:
      "Under §707(c), a guaranteed payment is treated as if made to a non-partner: it is ordinary income to the recipient (like salary) and is deductible by the partnership in computing its ordinary income. It is paid regardless of whether the partnership earns income — that 'without regard to income' feature is what makes it guaranteed, and what distinguishes it from a distributive share of profits.",
  },
  {
    id: 145,
    hint: "Think about when forgiven debt counts as income — and which exclusions can take it out again.",
    topic: "reg",
    topicName: "REG",
    question:
      "A solvent taxpayer who is not in bankruptcy has $20,000 of credit-card debt forgiven by the lender. For federal income tax purposes, the forgiven debt is generally:",
    options: [
      "Included in gross income as cancellation-of-debt income.",
      "Excluded from gross income — forgiven debt is never taxed.",
      "Taxed as a capital gain.",
      "Excluded because the amount is below $25,000.",
    ],
    answer: 0,
    explanation:
      "Under §61(a)(11), discharge of indebtedness is included in gross income — the borrower got $20,000 of value and never repaid it. The exclusions in §108 are narrow: debt discharged in a Title 11 bankruptcy case, debt of an insolvent taxpayer (to the extent of insolvency), qualified farm debt, and qualified real property business debt. A solvent taxpayer outside bankruptcy gets none of them.",
  },
  // ---- BAR (146–150) — added Nov 29, 2026: 5 → 10 ----
  {
    id: 146,
    hint: "Think about Contribution margin per unit — what does it tell you about the facts in this question?",
    topic: "bar",
    topicName: "BAR",
    question:
      "A company sells a product for $80 per unit with variable costs of $50 per unit. Fixed costs are $240,000 per year. The break-even point in units is:",
    options: [
      "3,000 units.",
      "8,000 units.",
      "4,800 units.",
      "12,000 units.",
    ],
    answer: 1,
    explanation:
      "Contribution margin per unit = $80 − $50 = $30. Break-even units = fixed costs ÷ contribution margin per unit = $240,000 ÷ $30 = 8,000 units. At 8,000 units the $240,000 of contribution exactly covers fixed costs. 3,000 units is the trap — it divides fixed costs by the selling price instead of by the contribution margin.",
  },
  {
    id: 147,
    hint: "Ask which BAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "bar",
    topicName: "BAR",
    question:
      "A company can make a component in-house for $12 per unit, which includes $4 of allocated fixed overhead that will continue even if production stops. A supplier offers the component for $10 per unit. The correct decision is to:",
    options: [
      "Buy — $10 is less than the $12 in-house cost.",
      "Make — sunk costs should always be included in the comparison.",
      "Buy — fixed overhead is always a relevant cost.",
      "Make — the $4 of fixed overhead continues either way, so the relevant cost of making is $8, which beats the supplier's $10.",
    ],
    answer: 3,
    explanation:
      "Only costs that differ between the alternatives are relevant. The $4 of allocated fixed overhead is unavoidable — it is incurred whether the company makes or buys — so it drops out of the comparison. The relevant cost of making is $12 − $4 = $8 per unit, which is $2 cheaper than buying. Comparing the full $12 with the $10 is the classic trap.",
  },
  {
    id: 148,
    hint: "Ask which BAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "bar",
    topicName: "BAR",
    question:
      "In a balanced scorecard, the measure 'average hours of employee training per year' belongs to which perspective?",
    options: [
      "Financial perspective.",
      "Customer perspective.",
      "Internal business process perspective.",
      "Learning and growth perspective.",
    ],
    answer: 3,
    explanation:
      "The balanced scorecard has four perspectives: financial (for example, return on investment), customer (customer satisfaction), internal business process (defect rate, cycle time), and learning and growth (employee training, skills, information systems). Training builds the capability that drives better processes, happier customers, and eventually better financial results — that cause-and-effect chain is the whole point of the scorecard.",
  },
  {
    id: 149,
    hint: "Ask which BAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "bar",
    topicName: "BAR",
    question:
      "A company has current assets of $300,000 and current liabilities of $150,000, a current ratio of 2.0. It pays $50,000 of accounts payable with cash. The current ratio will:",
    options: [
      "Fall to 1.67.",
      "Rise to 2.5.",
      "Stay at 2.0.",
      "Fall to 1.5.",
    ],
    answer: 1,
    explanation:
      "Paying the payable reduces both sides by $50,000: current assets fall to $250,000 and current liabilities fall to $100,000, so the ratio becomes $250,000 ÷ $100,000 = 2.5. When the current ratio is above 1.0, paying a current liability with cash raises the ratio, because the same dollar amount is a larger share of the smaller liabilities. If the ratio were below 1.0, the same payment would lower it.",
  },
  {
    id: 150,
    hint: "Ask which BAR idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "bar",
    topicName: "BAR",
    question:
      "A US parent's foreign subsidiary uses the local currency (the euro) as its functional currency. The subsidiary's financial statements are translated into US dollars, and the resulting translation adjustment is reported in:",
    options: [
      "Other comprehensive income, as a cumulative translation adjustment.",
      "Current-period net income.",
      "Retained earnings, as a direct adjustment.",
      "It is not reported anywhere — translation has no accounting effect.",
    ],
    answer: 0,
    explanation:
      "When the functional currency is the local currency, the current rate method applies: assets and liabilities at the current rate, income statement items at the average rate, and the plug — the cumulative translation adjustment — goes to other comprehensive income. If the functional currency were the US dollar instead, the temporal (remeasurement) method would apply and the gains and losses would hit net income. The exam tests exactly this fork.",
  },
  // ---- ISC (151–155) — added Nov 29, 2026: 5 → 10 ----
  {
    id: 151,
    hint: "Ask which ISC idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "isc",
    topicName: "ISC",
    question:
      "Which of the following is a general IT control rather than an application control?",
    options: [
      "An input validation check that rejects invoice amounts over the approved limit.",
      "A range check on the quantity field in a sales order.",
      "A three-way match of purchase order, receiving report, and invoice.",
      "Program change management — controls over moving code into production.",
    ],
    answer: 3,
    explanation:
      "General IT controls apply across the whole IT environment — program change management, access security, backup and recovery, and IT operations. Application controls apply to one application or process: input validations, range checks, and three-way matches. The distinction matters because a weak general control can undermine every application control that sits on top of it.",
  },
  {
    id: 152,
    hint: "Ask which ISC idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "isc",
    topicName: "ISC",
    question:
      "In the COSO internal control framework, 'tone at the top' — integrity, ethical values, and management's operating style — is part of which component?",
    options: [
      "Risk assessment.",
      "Control environment.",
      "Monitoring activities.",
      "Information and communication.",
    ],
    answer: 1,
    explanation:
      "COSO's five components are control environment, risk assessment, control activities, information and communication, and monitoring activities. The control environment is the foundation: integrity and ethical values, board oversight, organisational structure, and accountability. If the tone at the top is weak, the other four components rarely compensate — which is why auditors assess it first.",
  },
  {
    id: 153,
    hint: "Ask which ISC idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "isc",
    topicName: "ISC",
    question:
      "An employee's password is stolen in a phishing attack. Which control most effectively prevents the attacker from using the stolen password to access the company's systems?",
    options: [
      "Requiring longer passwords.",
      "A firewall at the network perimeter.",
      "Antivirus software on every workstation.",
      "Multi-factor authentication.",
    ],
    answer: 3,
    explanation:
      "Multi-factor authentication requires a second factor — something the user has (a phone or token) or is (a fingerprint) — in addition to the password. A stolen password alone is then useless to the attacker. Longer passwords, antivirus, and firewalls all help in other ways, but none of them stops a valid credential from being used by the wrong person.",
  },
  {
    id: 154,
    hint: "Ask which ISC idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "isc",
    topicName: "ISC",
    question:
      "A bank is replacing its core transaction system and cannot afford any downtime or undetected errors during the switch. The safest conversion approach is:",
    options: [
      "Direct cutover (big bang) — switch everything over a single weekend.",
      "Pilot conversion — switch one branch first.",
      "Phased conversion — switch one module at a time.",
      "Parallel conversion — run the old and new systems together and compare results before retiring the old one.",
    ],
    answer: 3,
    explanation:
      "Parallel conversion runs both systems side by side and compares their output; if the new system fails, the old one is still there. It is the safest approach and also the most expensive, since the organisation pays to run two systems. Direct cutover is the cheapest and the riskiest. Phased and pilot conversions limit the blast radius but do not give the same full-system comparison that parallel running does.",
  },
  {
    id: 155,
    hint: "Ask which ISC idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "isc",
    topicName: "ISC",
    question:
      "An accountant who never works with payroll is given administrator access to the payroll system 'just in case'. Which principle does this violate?",
    options: [
      "Segregation of duties.",
      "Compensating controls.",
      "Defence in depth.",
      "Least privilege — users should have only the access needed to do their jobs.",
    ],
    answer: 3,
    explanation:
      "Least privilege means every user gets the minimum access needed for their job — nothing more, and access is reviewed periodically. Giving payroll admin rights to someone who never touches payroll is excess privilege: it widens the damage if that account is compromised and invites errors. Segregation of duties is different — it splits a single transaction across people so no one person controls it end to end. Defence in depth is layering several controls so one failure does not expose the system.",
  },
  // ---- TCP (156–160) — added Nov 29, 2026: 5 → 10 ----
  {
    id: 156,
    hint: "Think about Capital gains and losses — what does it tell you about the facts in this question?",
    topic: "tcp",
    topicName: "TCP",
    question:
      "A taxpayer realises a $12,000 long-term capital gain and a $5,000 short-term capital loss in the same year, with no other capital gains or losses. The net result is:",
    options: [
      "A $7,000 net long-term capital gain.",
      "A $12,000 long-term gain and a $5,000 short-term loss, reported separately with no netting.",
      "A $7,000 net short-term capital gain.",
      "A $17,000 net capital gain.",
    ],
    answer: 0,
    explanation:
      "Capital gains and losses are netted: short-term against short-term, long-term against long-term, and then any net short-term position against any net long-term position. Here the $5,000 net short-term loss offsets part of the $12,000 net long-term gain, leaving a $7,000 net long-term capital gain — and the character follows the net position, so the $7,000 is taxed at long-term rates.",
  },
  {
    id: 157,
    hint: "Think about annual exclusion — what does it tell you about the facts in this question?",
    topic: "tcp",
    topicName: "TCP",
    question:
      "A taxpayer makes cash gifts to each of two adult children in the same year. How does the gift-tax annual exclusion apply?",
    options: [
      "One exclusion covers all gifts the taxpayer makes in the year, however many recipients there are.",
      "The annual exclusion applies separately to each donee — each child's gift gets its own exclusion.",
      "The annual exclusion applies only to gifts of property, not cash.",
      "There is no annual exclusion for gifts to the taxpayer's own children.",
    ],
    answer: 1,
    explanation:
      "The annual exclusion is per donee, per year: a taxpayer can give up to the exclusion amount (indexed for inflation) to each recipient each year without using any lifetime exemption or filing a gift-tax return. Only the amount above the exclusion for a given donee counts against the lifetime exemption. Gifts to a spouse are covered separately by the unlimited marital deduction.",
  },
  {
    id: 158,
    hint: "Think about S-corporation — what does it tell you about the facts in this question?",
    topic: "tcp",
    topicName: "TCP",
    question:
      "Which of the following would disqualify a corporation's S-corporation election?",
    options: [
      "Having 90 shareholders, all US individuals.",
      "Having a shareholder who is a US resident individual.",
      "Electing a calendar tax year.",
      "Issuing a second class of stock with different distribution rights.",
    ],
    answer: 3,
    explanation:
      "An S-corporation may have only one class of stock — shares must carry identical rights to distributions and liquidation proceeds. A second class with different distribution rights breaks the election. The other choices are all permitted: the limit is 100 shareholders (90 is fine), and shareholders must be eligible persons, which includes US individuals. Corporations, partnerships, and nonresident aliens may not be S-corporation shareholders.",
  },
  {
    id: 159,
    hint: "Ask which TCP idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "tcp",
    topicName: "TCP",
    question:
      "Which retirement account has no required minimum distributions for the owner during the owner's lifetime?",
    options: [
      "A traditional IRA.",
      "A 401(k) plan.",
      "A Roth IRA.",
      "A SEP IRA.",
    ],
    answer: 2,
    explanation:
      "Owners of traditional IRAs, 401(k)s, and SEP IRAs must begin required minimum distributions by the required beginning date set by law — the trade-off for the upfront tax deduction. A Roth IRA owner has no required minimum distributions during their lifetime, because the contributions were already taxed. (Roth IRA beneficiaries, however, are generally subject to distribution rules.)",
  },
  {
    id: 160,
    hint: "Ask which TCP idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "tcp",
    topicName: "TCP",
    question:
      "A taxpayer in the 22% marginal bracket is choosing between a $1,000 tax credit and a $1,000 tax deduction. The correct comparison is:",
    options: [
      "The deduction saves $1,000 and the credit saves $220.",
      "The deduction saves more, because it also lowers adjusted gross income.",
      "Both save exactly $1,000.",
      "The credit saves $1,000 of tax; the deduction saves only $220 (22% × $1,000).",
    ],
    answer: 3,
    explanation:
      "A credit reduces the tax liability itself, dollar for dollar — a $1,000 credit saves $1,000. A deduction reduces taxable income, so it is worth only the taxpayer's marginal rate times the deduction: 22% × $1,000 = $220. That is why a credit is generally worth more than an equal-sized deduction, and why the exam asks you to compare them in dollars, not in labels.",
  },
  // ---- Free-text (161–190): simulation-style constructed-response items ----
  // Free items carry type: "free", options: [] and answer: -1 (per the shared
  // Question type in lib/questions.ts). The UI branches on type === "free".
  // ---- AUD free-text (161–165) ----
  {
    id: 161,
    hint: "Start from the AUD principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "aud",
    topicName: "AUD",
    type: "free",
    question:
      "Your client discloses in the notes that it is the defendant in a lawsuit claiming $5 million; the outcome is uncertain and the amount, if lost, would be material. The financial statements are otherwise fairly presented and the disclosure is adequate. Draft the substance of what the auditor's report should say about this matter, and state where it appears in the report.",
    options: [],
    answer: -1,
    explanation:
      "A properly disclosed matter that is fundamental to users' understanding calls for an emphasis-of-matter paragraph — not a modified opinion.",
    modelAnswer:
      "Issue an unmodified (clean) opinion. Add a separate emphasis-of-matter paragraph to the report, placed after the Opinion and Basis for Opinion paragraphs, that draws attention to the note disclosing the litigation and states that the auditor's opinion is not modified in respect of this matter. An emphasis-of-matter paragraph is used when a matter is appropriately presented and disclosed but is of such importance that it is fundamental to users' understanding of the statements — it highlights the matter without changing the opinion.",
    keyPoints: [
      "Opinion stays unmodified (clean) — the disclosure is adequate.",
      "A separate emphasis-of-matter paragraph is added to the report.",
      "The paragraph refers the reader to the note disclosing the litigation.",
      "It states the opinion is not modified in respect of this matter.",
    ],
  },
  {
    id: 162,
    hint: "Start from the AUD principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "aud",
    topicName: "AUD",
    type: "free",
    question:
      "You test a sample of 100 receivables from a population of 1,000 accounts. The book value of the sample is $50,000 and its audited value is $48,000. The book value of the whole population is $500,000. Tolerable misstatement for receivables is $15,000. Work the projection and state your conclusion.",
    options: [],
    answer: -1,
    explanation:
      "Project the sample misstatement to the population and compare it with tolerable misstatement — not with the errors found in the sample alone.",
    modelAnswer:
      "Misstatement in the sample = $50,000 − $48,000 = $2,000, which is $2,000 ÷ $50,000 = 4% of the sample's book value. Projected misstatement = 4% × $500,000 = $20,000. The projected misstatement of $20,000 exceeds tolerable misstatement of $15,000, so the auditor cannot accept the receivables balance as fairly stated — investigate further, ask management to adjust, or extend procedures before concluding.",
    keyPoints: [
      "Sample misstatement is $2,000 (4% of the $50,000 sample).",
      "Projected misstatement is $20,000 (4% of the $500,000 population).",
      "Compare the projection with tolerable misstatement ($15,000), not with the $2,000 found.",
      "Conclusion: $20,000 exceeds tolerable — further work or an adjustment is needed.",
    ],
  },
  {
    id: 163,
    hint: "Start from the AUD principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "aud",
    topicName: "AUD",
    type: "free",
    question:
      "A senior manager on your audit engagement discovers that her spouse has just inherited 2,000 shares of the audit client, worth about $80,000. The senior manager is not the engagement partner. Identify the threat, the rule, and the required action.",
    options: [],
    answer: -1,
    explanation:
      "A direct financial interest held by a covered member's immediate family is attributed to the member and impairs independence.",
    modelAnswer:
      "This is a self-interest threat to independence: a direct financial interest in an attest client held by a covered member — or by the member's immediate family, whose interests are attributed to the member — impairs independence under the AICPA Code of Professional Conduct. The required action is to dispose of the shares promptly, or to remove the senior manager from the engagement team; if she stays on the team, the interest must be disposed of. Document the threat identified, the safeguard applied, and the conclusion.",
    keyPoints: [
      "The spouse's shares are attributed to the senior manager (immediate family).",
      "A direct financial interest in an attest client impairs independence.",
      "Required action: dispose of the shares, or remove her from the engagement.",
      "Document the threat, the safeguard, and the conclusion.",
    ],
  },
  {
    id: 164,
    hint: "Start from the AUD principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "aud",
    topicName: "AUD",
    type: "free",
    question:
      "During planning you notice revenue is up 40% year over year while the industry grew 3% and accounts receivable is up 60%, with days sales outstanding rising from 45 to 78 days. Draft the auditor's response: what risk does this point to, and what should the auditor do?",
    options: [],
    answer: -1,
    explanation:
      "Revenue growing far faster than the industry and far faster than cash collections is a classic revenue-recognition red flag — existence and occurrence are at risk.",
    modelAnswer:
      "The pattern points to a heightened risk of material misstatement in revenue — specifically existence and occurrence: revenue may be overstated or recorded early, because sales are growing far faster than the industry and far faster than cash is being collected. Raise the assessed risk for revenue and design further procedures: confirm receivables directly with customers, trace a sample of recorded sales to shipping records and contracts, test sales cutoff around year-end, investigate unusual journal entries, and follow up subsequent cash receipts against the year-end receivable balances.",
    keyPoints: [
      "Names the risk: revenue existence/occurrence — possible overstatement or early recognition.",
      "Notes the mismatch: revenue up 40% vs industry up 3% and receivables up 60%.",
      "Raises the assessed risk and increases substantive procedures for revenue.",
      "Lists concrete procedures: confirmations, shipping/contract tracing, cutoff, journal-entry review, subsequent receipts.",
    ],
  },
  {
    id: 165,
    hint: "Think about when the condition arose — before or after the balance-sheet date — and what that timing decides.",
    topic: "aud",
    topicName: "AUD",
    type: "free",
    question:
      "On January 20, after the December 31 year-end but before the auditor's report is issued, a fire destroys one of the client's two warehouses. The warehouse and its inventory were undamaged at year-end. The loss is material and uninsured. State the treatment and draft the substance of what goes in the financial statements.",
    options: [],
    answer: -1,
    explanation:
      "A condition that arose after year-end is a Type II subsequent event: disclose it, do not adjust for it.",
    modelAnswer:
      "This is a Type II subsequent event — a condition that did not exist at the balance-sheet date — so the financial statements are NOT adjusted for the loss. Instead the event is disclosed in the notes: the nature of the fire, the assets destroyed, and an estimate of the financial effect (or a statement that an estimate cannot be made). The auditor must check that the disclosure is adequate; if management refuses to disclose a material Type II event, the auditor's opinion is modified.",
    keyPoints: [
      "Identifies it as a Type II subsequent event (condition arose after year-end).",
      "States the statements are not adjusted for the loss.",
      "Requires note disclosure: nature of the event and an estimate of the effect.",
      "Notes the auditor verifies the disclosure and modifies the opinion if it is omitted.",
    ],
  },
  // ---- FAR free-text (166–170) ----
  {
    id: 166,
    hint: "Think about the five lease-classification tests — check the lease against each one, and see how many it meets.",
    topic: "far",
    topicName: "FAR",
    type: "free",
    question:
      "On January 1, a lessee signs a 5-year lease for equipment with annual payments of $48,000, payable at each year-end. The equipment's fair value is $220,000 and its economic life is 6 years. The present value of the lease payments is $202,000. There is no transfer of ownership and no purchase option. Classify the lease, justify it, and give the initial journal entry.",
    options: [],
    answer: -1,
    explanation:
      "Under ASC 842, meeting any one of the five finance-lease criteria makes the lease a finance lease — here two are met.",
    modelAnswer:
      "Finance lease. Two of the five ASC 842 criteria are met: the lease term of 5 years is a major part of the 6-year economic life (5 ÷ 6 = 83%, above the 75% guideline), and the present value of the lease payments, $202,000, is substantially all of the $220,000 fair value ($202,000 ÷ $220,000 = 92%, above the 90% guideline). Either criterion alone is enough. Initial entry: debit Right-of-use asset $202,000 and credit Lease liability $202,000.",
    keyPoints: [
      "Classifies the lease as a finance lease.",
      "Lease term is 83% of economic life — a major part (75% guideline).",
      "Present value is 92% of fair value — substantially all (90% guideline).",
      "Initial entry: right-of-use asset $202,000 and lease liability $202,000.",
    ],
  },
  {
    id: 167,
    hint: "Start from the FAR principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "far",
    topicName: "FAR",
    type: "free",
    question:
      "A parent sells inventory to its wholly-owned subsidiary for $100,000; the inventory cost the parent $70,000. At year-end the subsidiary still holds half of the goods. Work the consolidation elimination: give the entry and the consolidated inventory amount for these goods.",
    options: [],
    answer: -1,
    explanation:
      "A group cannot profit from selling to itself — the unrealised profit in the inventory still held must be eliminated.",
    modelAnswer:
      "Unrealised profit = ($100,000 − $70,000) × 50% still held = $15,000. Elimination entry: debit Sales $100,000, credit Cost of goods sold $70,000, credit Inventory $15,000. The subsidiary's inventory of $50,000 (half of the $100,000 transfer price) is reduced by $15,000, so the consolidated inventory for these goods is $35,000 — half of the parent's original $70,000 cost.",
    keyPoints: [
      "Unrealised profit is $15,000 (half of the $30,000 markup).",
      "Elimination entry: Dr Sales $100,000; Cr COGS $70,000; Cr Inventory $15,000.",
      "Consolidated inventory is $35,000 — the original cost, not the transfer price.",
    ],
  },
  {
    id: 168,
    hint: "Start from the FAR principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "far",
    topicName: "FAR",
    type: "free",
    question:
      "A company acquires 100% of a business for $900,000 cash. The fair value of the identifiable net assets acquired is $950,000, and there is no noncontrolling interest. Work the accounting: is there goodwill, and if not, what is recognised and where?",
    options: [],
    answer: -1,
    explanation:
      "When consideration is less than the fair value of net assets acquired, the result is a bargain purchase gain — not negative goodwill.",
    modelAnswer:
      "There is no goodwill: goodwill arises only when the consideration transferred exceeds the fair value of the identifiable net assets acquired, and here $900,000 is less than $950,000. This is a bargain purchase. After reassessing whether all assets and liabilities have been identified and measured correctly, the acquirer recognises a gain on bargain purchase of $950,000 − $900,000 = $50,000 in current earnings, in the income statement.",
    keyPoints: [
      "No goodwill — consideration is below the fair value of net assets.",
      "Identifies the result as a bargain purchase.",
      "Gain is $50,000 ($950,000 − $900,000).",
      "Gain is recognised in current earnings, after reassessing the measurements.",
    ],
  },
  {
    id: 169,
    hint: "Start from the FAR principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "far",
    topicName: "FAR",
    type: "free",
    question:
      "A city receives a $500,000 state grant restricted to building a new road. State which fund reports it, which basis of accounting that fund uses, and where the road project also appears in the city's reporting.",
    options: [],
    answer: -1,
    explanation:
      "Restricted capital grants go to a capital projects fund on modified accrual — and the same project appears on full accrual in the government-wide statements.",
    modelAnswer:
      "The grant is reported in a capital projects fund, the governmental fund used for resources restricted to acquiring or constructing major capital facilities. Governmental funds use modified accrual: revenue is recognised when it is measurable and available, and the road construction is recorded as an expenditure when the liability is incurred. The project also appears in the government-wide statements (governmental activities column) on full accrual, where the completed road is capitalised as an asset and depreciated over its useful life.",
    keyPoints: [
      "Capital projects fund — for resources restricted to major capital facilities.",
      "Modified accrual: revenue when measurable and available; outlay recorded as expenditure.",
      "Also reported in the government-wide statements on full accrual.",
      "The completed road is capitalised and depreciated in the government-wide statements.",
    ],
  },
  {
    id: 170,
    hint: "Start from the FAR principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "far",
    topicName: "FAR",
    type: "free",
    question:
      "A company is the defendant in a lawsuit. Its lawyers say an unfavourable outcome is probable and the loss will be between $200,000 and $300,000, with no amount in the range more likely than any other. State the accounting treatment and the amounts.",
    options: [],
    answer: -1,
    explanation:
      "Under ASC 450, a probable and reasonably estimable loss is accrued — and with no best estimate in a range, the low end is accrued.",
    modelAnswer:
      "Under ASC 450, a loss contingency is accrued when the loss is probable and the amount is reasonably estimable — both conditions are met here. When the estimate is a range with no amount more likely than any other, accrue the low end: a $200,000 liability and a $200,000 loss in the income statement. Disclose the nature of the contingency and the additional exposure up to $300,000 (a further $100,000). If the loss were only reasonably possible, the company would disclose it without accruing.",
    keyPoints: [
      "Accrue — the loss is probable and reasonably estimable (ASC 450).",
      "Accrue the low end of the range: $200,000.",
      "Disclose the contingency and the additional exposure up to $300,000.",
      "States the contrast: reasonably possible means disclose only, no accrual.",
    ],
  },
  // ---- REG free-text (171–175) ----
  {
    id: 171,
    hint: "Build your answer from QBI deduction: name the principle, explain how it works, then apply it to the facts here.",
    topic: "reg",
    topicName: "REG",
    type: "free",
    question:
      "A sole proprietor has qualified business income of $100,000. Her taxable income before the QBI deduction is $150,000 and she has no capital gains. Her business is not a specified service trade or business. Work the Section 199A deduction.",
    options: [],
    answer: -1,
    explanation:
      "The QBI deduction is 20% of qualified business income, capped at 20% of taxable income before the deduction (less net capital gain).",
    modelAnswer:
      "Tentative deduction = 20% × qualified business income = 20% × $100,000 = $20,000. Overall limit = 20% × (taxable income before the QBI deduction − net capital gain) = 20% × $150,000 = $30,000. The deduction is the lesser of the two, so $20,000. The W-2 wage and property limits do not bind here because taxable income is below the threshold. The deduction is taken from AGI — it reduces taxable income but is not a business expense.",
    keyPoints: [
      "Tentative deduction is 20% × $100,000 = $20,000.",
      "Overall limit is 20% × $150,000 = $30,000.",
      "Deduction is the lesser amount: $20,000.",
      "It is a deduction from AGI, not a business expense.",
    ],
  },
  {
    id: 172,
    hint: "Build your answer from cash distribution: name the principle, explain how it works, then apply it to the facts here.",
    topic: "reg",
    topicName: "REG",
    type: "free",
    question:
      "A partner has an outside basis of $60,000. The partnership distributes $80,000 cash to her, and she has no share of partnership liabilities. Work the tax consequences of the distribution.",
    options: [],
    answer: -1,
    explanation:
      "A cash distribution is a tax-free return of basis up to basis; only the excess is gain.",
    modelAnswer:
      "The distribution is first a tax-free return of basis up to the partner's outside basis: $60,000 comes out tax-free and reduces her outside basis to $0. The remaining $20,000 exceeds her basis and is recognised as capital gain. After the distribution her outside basis is $0, and the $20,000 gain is reported on her return.",
    keyPoints: [
      "$60,000 is a tax-free return of basis (up to outside basis).",
      "The remaining $20,000 is recognised as capital gain.",
      "Outside basis after the distribution is $0.",
    ],
  },
  {
    id: 173,
    hint: "Start from the REG principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "reg",
    topicName: "REG",
    type: "free",
    question:
      "A taxpayer sells land for $300,000. Her adjusted basis is $210,000. She collects $100,000 in year 1 and the remaining $200,000 over the next two years. Work the gain recognised in year 1 under the installment method.",
    options: [],
    answer: -1,
    explanation:
      "Under the installment method, gain is recognised in proportion to the cash collected, using the gross profit ratio.",
    modelAnswer:
      "Total gain = $300,000 − $210,000 = $90,000. Gross profit ratio = $90,000 ÷ $300,000 = 30%. Gain recognised in year 1 = 30% × $100,000 collected = $30,000. The remaining $60,000 of gain is deferred and recognised as the later payments are collected — $30,000 in each year that $100,000 is collected.",
    keyPoints: [
      "Total gain is $90,000 ($300,000 − $210,000).",
      "Gross profit ratio is 30% ($90,000 ÷ $300,000).",
      "Year-1 gain is $30,000 (30% × $100,000 collected).",
      "The remaining $60,000 is recognised as later payments are collected.",
    ],
  },
  {
    id: 174,
    hint: "Start from the REG principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "reg",
    topicName: "REG",
    type: "free",
    question:
      "A buyer and seller orally agree to the sale of a parcel of land for $500,000. The buyer pays a $50,000 deposit, and the seller then refuses to complete the sale. The buyer sues to enforce the agreement. State the likely outcome and why.",
    options: [],
    answer: -1,
    explanation:
      "Contracts for the sale of land fall under the Statute of Frauds and must be in writing to be enforceable.",
    modelAnswer:
      "The buyer is unlikely to succeed in enforcing the sale. Contracts for the sale of an interest in land fall under the Statute of Frauds and must be in writing, signed by the party to be charged, to be enforceable — an oral agreement is generally unenforceable. The buyer can, however, recover the $50,000 deposit on restitution or unjust-enrichment grounds, since the seller kept money for a sale that will not happen. Part performance or promissory estoppel is argued in some states but is a narrow exception, not the general rule.",
    keyPoints: [
      "A land-sale contract must be in writing under the Statute of Frauds.",
      "The oral agreement is unenforceable — the buyer cannot force the sale.",
      "The $50,000 deposit is recoverable (restitution).",
      "Part performance is a narrow exception, not the rule.",
    ],
  },
  {
    id: 175,
    hint: "Start from the REG principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "reg",
    topicName: "REG",
    type: "free",
    question:
      "While preparing this year's return, a CPA discovers the client omitted $15,000 of income from last year's filed return. The client says to leave it — 'the IRS will never notice.' State the CPA's duty and the recommended course of action.",
    options: [],
    answer: -1,
    explanation:
      "Circular 230 §10.21 requires a practitioner who discovers an error on a client's return to advise the client promptly and recommend correction.",
    modelAnswer:
      "Under Circular 230 §10.21, a practitioner who discovers an error or omission on a client's return must promptly advise the client of the error and of its consequences — additional tax, interest, and possible penalties — and recommend correcting it by filing an amended return. The CPA must not disclose the error to the IRS without the client's consent, and must not prepare this year's return in a way that repeats or conceals the error. If the client refuses to correct it, the CPA should consider withdrawing from the engagement.",
    keyPoints: [
      "Promptly advise the client of the error and its consequences (tax, interest, penalties).",
      "Recommend filing an amended return to correct it.",
      "Do not disclose the error to the IRS without the client's consent.",
      "Consider withdrawing if the client refuses to correct it.",
    ],
  },
  // ---- BAR free-text (176–180) ----
  {
    id: 176,
    hint: "Work it one step at a time from the definition, showing each step — then state the result.",
    topic: "bar",
    topicName: "BAR",
    type: "free",
    question:
      "A factory's standard is 2 direct-labour hours per unit at $20 per hour. Actual production was 2,100 units using 4,400 hours at $21 per hour. Compute the labour rate and efficiency variances and state the total.",
    options: [],
    answer: -1,
    explanation:
      "Labour variances follow the same price/quantity logic as materials: rate first, then efficiency, both against the standard allowed for actual output.",
    modelAnswer:
      "Labour rate variance = (actual rate − standard rate) × actual hours = ($21 − $20) × 4,400 = $4,400 unfavourable. Standard hours allowed = 2,100 units × 2 hours = 4,200. Labour efficiency variance = (actual hours − standard hours) × standard rate = (4,400 − 4,200) × $20 = $4,000 unfavourable. Total labour variance = $8,400 unfavourable. Check: actual cost 4,400 × $21 = $92,400 against standard cost 4,200 × $20 = $84,000 — a difference of $8,400. Both variances are unfavourable: the factory paid more per hour and used more hours than standard.",
    keyPoints: [
      "Rate variance is $4,400 unfavourable (($21 − $20) × 4,400).",
      "Standard hours allowed are 4,200 (2,100 × 2).",
      "Efficiency variance is $4,000 unfavourable ((4,400 − 4,200) × $20).",
      "Total variance is $8,400 unfavourable, and both parts are unfavourable.",
    ],
  },
  {
    id: 177,
    hint: "Build your answer from government-wide: name the principle, explain how it works, then apply it to the facts here.",
    topic: "bar",
    topicName: "BAR",
    type: "free",
    question:
      "A city's general fund reports a fund balance of $2,000,000, but its government-wide statement of net position reports a different figure for governmental activities. Name three reconciling items and state the direction of each.",
    options: [],
    answer: -1,
    explanation:
      "Fund statements use modified accrual and current financial resources; government-wide statements use full accrual and economic resources — the reconciliation bridges that gap.",
    modelAnswer:
      "Three reconciling items: (1) Capital assets are added in the government-wide statements, net of accumulated depreciation, because the funds record capital outlay as an expenditure rather than an asset. (2) Long-term liabilities — bonds payable, compensated absences, pension liability — are subtracted, because the funds only record amounts due in the current period. (3) Revenues that are not yet available, such as property taxes collected after the availability period, are deferred inflows in the funds but recognised as revenue in the government-wide statements, so they are added.",
    keyPoints: [
      "Capital assets are added (net of depreciation) — funds expense them instead.",
      "Long-term liabilities are subtracted — funds record only current amounts.",
      "Unavailable revenues are added — recognised government-wide, deferred in funds.",
      "The cause is the basis difference: modified accrual vs full accrual.",
    ],
  },
  {
    id: 178,
    hint: "Build your answer from regression forecast: name the principle, explain how it works, then apply it to the facts here.",
    topic: "bar",
    topicName: "BAR",
    type: "free",
    question:
      "A regression of monthly sales on advertising spend gives: Sales = $50,000 + $120 × advertising spend, with R² = 0.85. Forecast sales for a month with $2,000 of advertising, and state what R² = 0.85 means.",
    options: [],
    answer: -1,
    explanation:
      "A regression forecast is the intercept plus the slope times the input — and R² measures fit, not causation.",
    modelAnswer:
      "Forecast sales = $50,000 + $120 × 2,000 = $50,000 + $240,000 = $290,000. R² = 0.85 means 85% of the variation in monthly sales is explained by advertising spend in this model — a strong fit. It does not prove advertising causes the sales (correlation is not causation), and forecasts are unreliable if the $2,000 spend lies outside the range of advertising actually observed.",
    keyPoints: [
      "Forecast is $290,000 ($50,000 + $120 × $2,000).",
      "R² = 0.85 means 85% of the variation in sales is explained by the model.",
      "R² does not prove causation.",
      "Forecasting outside the observed range of spend is unreliable.",
    ],
  },
  {
    id: 179,
    hint: "Start from the BAR principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "bar",
    topicName: "BAR",
    type: "free",
    question:
      "Division A makes a component with a variable cost of $25 per unit and a market price of $40. Division A has idle capacity. Division B wants 1,000 units internally. State the minimum transfer price Division A should accept, the maximum Division B should pay, and the transfer price range for the negotiation.",
    options: [],
    answer: -1,
    explanation:
      "With idle capacity the seller's minimum is variable cost; the buyer's maximum is the market price — any price between them benefits both divisions.",
    modelAnswer:
      "With idle capacity, Division A's minimum transfer price is its variable cost, $25 — it gives up no outside sale, so there is no opportunity cost. Division B's maximum is the market price it would otherwise pay, $40. Any price between $25 and $40 benefits both divisions and the company as a whole; the exact price is a negotiation that splits the $15 per unit of contribution. If Division A were at full capacity, its minimum would be the market price of $40, because each internal unit would displace an outside sale.",
    keyPoints: [
      "Minimum for Division A is $25 (variable cost, idle capacity).",
      "Maximum for Division B is $40 (market price).",
      "Negotiation range is $25–$40; any price in it benefits both divisions.",
      "At full capacity the minimum rises to $40 (opportunity cost of a lost outside sale).",
    ],
  },
  {
    id: 180,
    hint: "Work it from the 10% tests for reportable segments — check revenue, profit and assets one at a time.",
    topic: "bar",
    topicName: "BAR",
    type: "free",
    question:
      "A company has total revenue of $10,000,000 and combined profit of its profit-making segments of $1,000,000. One division has revenue of $800,000 and profit of $150,000. Is the division a reportable segment? Apply the 10% tests.",
    options: [],
    answer: -1,
    explanation:
      "A segment is reportable if it meets any one of the 10% tests — revenue, profit or loss, or assets — not all of them.",
    modelAnswer:
      "Yes, it is reportable. Revenue test: $800,000 ÷ $10,000,000 = 8% — below 10%, so it fails the revenue test. Profit test: $150,000 ÷ $1,000,000 = 15% — above 10%, so it passes the profit test. A segment is reportable if it meets any one of the three 10% tests (revenue, profit or loss, or assets), so passing the profit test is enough. The asset test would compare the division's assets with 10% of the combined assets of all segments.",
    keyPoints: [
      "Revenue test is 8% — fails (below 10%).",
      "Profit test is 15% — passes (above 10%).",
      "Meeting any one of the three 10% tests is enough.",
      "Conclusion: the division is a reportable segment.",
    ],
  },
  // ---- ISC free-text (181–185) ----
  {
    id: 181,
    hint: "Start from the ISC principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "isc",
    topicName: "ISC",
    type: "free",
    question:
      "At a small company, one employee can create new vendors in the system, approve payments to them, and reconcile the bank account. Identify the control weakness, the risk, and the fix — including a compensating control if the company cannot hire more staff.",
    options: [],
    answer: -1,
    explanation:
      "One person controlling a transaction end to end defeats segregation of duties — the classic fictitious-vendor fraud setup.",
    modelAnswer:
      "Segregation of duties is violated: the same person controls authorisation (approving payments), custody and record-keeping (creating vendors, reconciling the bank) across the whole disbursement cycle, so a fictitious vendor could be created and paid without detection. The risk is fraud and error going undetected. The fix is to split the duties — one person creates vendors, another approves payments, a third reconciles. If headcount prevents that, use compensating controls: independent review of vendor master-file changes and of the bank reconciliation by the owner or manager, plus mandatory vacations and periodic vendor audits.",
    keyPoints: [
      "Names the weakness: segregation of duties violated across the payment cycle.",
      "Names the risk: a fictitious vendor could be created and paid undetected.",
      "Fix: split vendor creation, payment approval, and reconciliation across people.",
      "Compensating control: independent review of vendor changes and the reconciliation.",
    ],
  },
  {
    id: 182,
    hint: "Start from the ISC principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "isc",
    topicName: "ISC",
    type: "free",
    question:
      "A critical payroll system fails on a Friday. The IT team fixes it by deploying a code change directly to production, with no ticket, no approval, and no test. On Monday the fix works, but nobody can say exactly what was changed. Identify the control failure and state the required procedure.",
    options: [],
    answer: -1,
    explanation:
      "Program change management applies to every change to production — emergency changes get retrospective approval and testing, not a free pass.",
    modelAnswer:
      "Program change management controls were bypassed: every change to production must be authorised, documented, tested in a non-production environment, and approved before deployment. A genuine emergency still follows the procedure — the change is documented, retrospective (post-implementation) approval is obtained, it is tested after deployment, and exactly what was changed is recorded so the system can be reviewed and rolled back if needed. The Monday review should verify the change, test it, and update the change log.",
    keyPoints: [
      "Names the failure: program change management controls were bypassed.",
      "Emergency changes still need documentation and retrospective approval.",
      "The change must be tested after deployment.",
      "The change log must record what was changed, for review and rollback.",
    ],
  },
  {
    id: 183,
    hint: "Think about what the exception says about the control it relates to — and what the user auditor must do with that finding.",
    topic: "isc",
    topicName: "ISC",
    type: "free",
    question:
      "A vendor's SOC 2 Type 2 report covers security and availability. The report lists an exception: one terminated employee's system access remained active for 30 days after departure. Explain what the exception means for a user auditor and what follow-up is needed.",
    options: [],
    answer: -1,
    explanation:
      "An exception means the control did not operate effectively in that instance — the user auditor must assess whether it matters and whether it is systemic.",
    modelAnswer:
      "An exception means the control over timely removal of access did not operate effectively during the period — the security criterion was not fully met for that instance. The user auditor must assess the impact: whether the account was used during those 30 days, whether any data was accessed, and whether the failure is isolated or systemic. Follow-up: ask the vendor for the root cause and remediation, check whether other terminations were handled late, and consider whether additional user-entity controls or monitoring are needed before relying on the report.",
    keyPoints: [
      "An exception means the control failed in that instance — security was not fully met.",
      "Assess impact: was the account used, and was data accessed?",
      "Check whether the failure is isolated or systemic (other terminations).",
      "Ask for root cause and remediation, and decide whether reliance on the report still holds.",
    ],
  },
  {
    id: 184,
    hint: "Build your answer from Application controls: name the principle, explain how it works, then apply it to the facts here.",
    topic: "isc",
    topicName: "ISC",
    type: "free",
    question:
      "A company is building a payroll entry screen. Design three input controls for the hours-worked field and state what error each one catches.",
    options: [],
    answer: -1,
    explanation:
      "Application controls are matched to the field: range, reasonableness, and completeness each catch a different kind of input error.",
    modelAnswer:
      "(1) A range check — hours per week must be between 0 and 80; it catches an impossible value such as 400 hours typed by mistake. (2) A reasonableness or limit check — hours above the standard 40 trigger a warning and require supervisor approval; it catches overtime entered in error. (3) A completeness check — the field cannot be left blank, and the batch must balance, with total hours entered matching the control total from the time sheets; it catches missing entries. The control must match the field: a check digit belongs on a coded field such as an employee ID, not on hours.",
    keyPoints: [
      "Range check (0–80 hours) catches impossible values such as 400 hours.",
      "Limit check flags hours above 40 for supervisor approval.",
      "Completeness/batch check catches missing entries against the control total.",
      "Each control is matched to the field — a check digit would suit an employee ID, not hours.",
    ],
  },
  {
    id: 185,
    hint: "Build your answer from Incident response: name the principle, explain how it works, then apply it to the facts here.",
    topic: "isc",
    topicName: "ISC",
    type: "free",
    question:
      "Ransomware encrypts a company's accounting system on a Tuesday morning. The backups are intact and stored off-site. State the first four steps of the response and which trust services criteria are affected.",
    options: [],
    answer: -1,
    explanation:
      "Incident response is isolate, invoke the plan, assess the scope, then restore from clean backups — paying the ransom is not a first step.",
    modelAnswer:
      "(1) Isolate the affected systems — disconnect them from the network to stop the spread. (2) Invoke the incident response plan and notify the response team and management. (3) Preserve evidence and assess the scope — which systems and data are affected, and whether data was exfiltrated. (4) Restore from the clean off-site backups and verify integrity before returning to service. Do not pay the ransom as a first step: it does not guarantee decryption and may be illegal. Criteria affected: security (unauthorised access) and availability (the system is down); confidentiality and privacy are also in scope if data was taken.",
    keyPoints: [
      "Isolate the affected systems first to stop the spread.",
      "Invoke the incident response plan and notify the team and management.",
      "Assess the scope and preserve evidence before restoring.",
      "Restore from clean off-site backups and verify integrity; do not pay the ransom first.",
      "Criteria affected: security and availability (plus confidentiality/privacy if data was taken).",
    ],
  },
  // ---- TCP free-text (186–190) ----
  {
    id: 186,
    hint: "Start from the TCP principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "tcp",
    topicName: "TCP",
    type: "free",
    question:
      "A new business expects $200,000 of annual profit, all of which it will distribute to its single owner. The owner is in the 37% individual bracket. Compare the tax if the business is a C-corporation (21% corporate rate; qualified dividends taxed at 20%) with an S-corporation, using these assumed rates, and state the planning point.",
    options: [],
    answer: -1,
    explanation:
      "Entity choice turns on double tax versus single tax — and on whether the profits are distributed or retained.",
    modelAnswer:
      "C-corporation: corporate tax = 21% × $200,000 = $42,000, leaving $158,000; dividend tax = 20% × $158,000 = $31,600; total = $73,600. S-corporation: the $200,000 flows through and is taxed once at 37% = $74,000. On these assumed rates the two are almost identical ($73,600 vs $74,000) — the real planning point is that the answer turns on the rates and on retention: if profits are retained rather than distributed, the C-corporation's single 21% layer wins; if the owner needs the cash, the S-corporation avoids the second layer of tax.",
    keyPoints: [
      "C-corporation total is $73,600 ($42,000 corporate tax + $31,600 dividend tax).",
      "S-corporation total is $74,000 (37% × $200,000, taxed once).",
      "On these assumed rates the two are almost identical.",
      "Retention changes the answer: a C-corporation wins if profits are retained.",
    ],
  },
  {
    id: 187,
    hint: "Build your answer from Traditional vs Roth: name the principle, explain how it works, then apply it to the facts here.",
    topic: "tcp",
    topicName: "TCP",
    type: "free",
    question:
      "A client earns in the 32% marginal bracket this year and expects to be in the 12% bracket in retirement. She can contribute $7,000 to either a traditional IRA or a Roth IRA. Work the numbers and recommend.",
    options: [],
    answer: -1,
    explanation:
      "Traditional vs Roth is a bracket comparison: pay tax now or later, at whichever rate is lower.",
    modelAnswer:
      "Traditional IRA: the $7,000 contribution is deductible now, saving 32% × $7,000 = $2,240 of tax this year; the distribution in retirement is taxed at 12%, so tax on a $7,000 distribution would be $840 — a net saving of $1,400, ignoring growth. Roth IRA: no deduction now (the $2,240 saving is given up), but qualified distributions are tax-free. Because her bracket will fall from 32% to 12%, the traditional IRA is better — pay the tax later at the lower rate. The rule: contribute to the traditional when today's bracket is higher than retirement's, and to the Roth when today's is lower.",
    keyPoints: [
      "Traditional saves $2,240 now (32% × $7,000).",
      "Retirement tax on the distribution would be $840 (12% × $7,000).",
      "Roth gives up the $2,240 deduction for tax-free distributions later.",
      "Recommend the traditional IRA, because her bracket will fall from 32% to 12%.",
    ],
  },
  {
    id: 188,
    hint: "Build your answer from gift above the annual exclusion: name the principle, explain how it works, then apply it to the facts here.",
    topic: "tcp",
    topicName: "TCP",
    type: "free",
    question:
      "A client gives $100,000 cash to her adult son this year. Assume the annual exclusion is $19,000 per donee and her lifetime exemption is not yet used. Work the gift-tax consequence.",
    options: [],
    answer: -1,
    explanation:
      "A gift above the annual exclusion is a taxable gift that uses lifetime exemption — but no tax is due until the exemption is exhausted.",
    modelAnswer:
      "Taxable gift = $100,000 − $19,000 annual exclusion = $81,000. The $81,000 is a taxable gift that must be reported on Form 709, but no gift tax is due yet — it uses $81,000 of her lifetime exemption, reducing the exemption available for future gifts and for her estate. Only if the lifetime exemption were exhausted would tax be payable now.",
    keyPoints: [
      "Annual exclusion of $19,000 applies to the gift.",
      "Taxable gift is $81,000 ($100,000 − $19,000).",
      "Report the gift on Form 709.",
      "No tax is due — the $81,000 uses lifetime exemption instead.",
    ],
  },
  {
    id: 189,
    hint: "Start from the TCP principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "tcp",
    topicName: "TCP",
    type: "free",
    question:
      "A taxpayer sells business equipment for $100,000. Its original cost was $120,000 and its adjusted basis is $40,000 (so $80,000 of depreciation was taken). Work the gain and its character.",
    options: [],
    answer: -1,
    explanation:
      "Under §1245, gain on depreciable personal property is recaptured as ordinary income up to the depreciation taken.",
    modelAnswer:
      "Amount realised $100,000 − adjusted basis $40,000 = $60,000 of gain. Under §1245, gain on the sale of depreciable personal property is recaptured as ordinary income up to the depreciation taken, which is $80,000 ($120,000 cost − $40,000 basis). Here the $60,000 gain is less than the $80,000 of depreciation, so the entire $60,000 is ordinary income and none of it is §1231 gain. If the sale price had exceeded the original cost of $120,000, the excess would be §1231 gain.",
    keyPoints: [
      "Total gain is $60,000 ($100,000 − $40,000).",
      "Depreciation taken is $80,000 ($120,000 − $40,000).",
      "§1245 recaptures gain as ordinary income up to the depreciation taken.",
      "The entire $60,000 is ordinary income — no §1231 gain here.",
    ],
  },
  {
    id: 190,
    hint: "Build your answer from estimated-tax safe harbours: name the principle, explain how it works, then apply it to the facts here.",
    topic: "tcp",
    topicName: "TCP",
    type: "free",
    question:
      "A taxpayer's prior-year total tax was $20,000 and this year's tax will be $30,000. So far this year she has paid $18,000 through withholding. Does a safe harbour protect her from the underpayment penalty? Work both safe harbours.",
    options: [],
    answer: -1,
    explanation:
      "The estimated-tax safe harbours are 100% of prior-year tax or 90% of current-year tax — she meets neither.",
    modelAnswer:
      "No safe harbour applies. Prior-year safe harbour: pay 100% of prior-year tax = $20,000 (110% if AGI exceeds $150,000). She has paid $18,000, which is less than $20,000, so it fails. Current-year safe harbour: pay 90% of current-year tax = 90% × $30,000 = $27,000. She has paid $18,000, which is less than $27,000, so it fails too. She should pay at least another $2,000 promptly to reach the prior-year safe harbour (or $9,000 to reach the current-year one), because the penalty accrues on the shortfall.",
    keyPoints: [
      "Prior-year safe harbour is $20,000 — not met ($18,000 paid).",
      "Current-year safe harbour is $27,000 (90% × $30,000) — not met.",
      "No safe harbour applies, so the underpayment penalty can apply.",
      "Paying another $2,000 reaches the prior-year safe harbour.",
    ],
  },
];

export interface TbsTask {
  id: number;
  section: string;
  sectionName: string;
  title: string;
  exhibit: string;
  parts: { q: string; options: string[]; answer: number; explanation: string }[];
}

export const CPA_TBS: TbsTask[] = [
  {
    id: 1,
    section: "aud",
    sectionName: "AUD",
    title: "Substantive procedures — accounts receivable",
    exhibit:
      "You are auditing Trent Co. at December 31. Accounts receivable is $4,200,000. The allowance for doubtful accounts is $60,000. During the year, receivables grew 40% while sales grew 8%. The client's credit manager says the growth is from a new large customer, Hall Inc., which owes $900,000 and is 120 days past due on its first invoice.",
    parts: [
      {
        q: "Given the facts, the auditor's assessed risk of material misstatement for the existence and valuation of receivables is:",
        options: ["Low — receivables are a routine account.", "High — the growth pattern and the past-due balance are red flags.", "Not assessable from these facts.", "Low — the allowance covers the risk."],
        answer: 1,
        explanation:
          "Receivables growing five times faster than sales, plus a $900,000 balance 120 days past due, is a classic fraud-and-valuation red flag. Assessed risk is high, so the auditor must do more substantive work — not less.",
      },
      {
        q: "Which procedure gives the strongest evidence about the existence of the Hall Inc. balance?",
        options: ["Ask the credit manager about Hall Inc.", "Send a positive confirmation directly to Hall Inc.", "Recompute the ageing schedule.", "Review the client's sales contracts."],
        answer: 1,
        explanation:
          "A positive confirmation sent directly to the debtor and returned to the auditor is external evidence about existence — the strongest available here. Recomputing the ageing tests accuracy of the schedule, not whether the balance is real.",
      },
      {
        q: "The $60,000 allowance looks small against a $900,000 past-due balance. The auditor should:",
        options: ["Accept the allowance — management estimated it.", "Propose an adjustment or accumulate the difference if management refuses.", "Increase materiality to make the difference immaterial.", "Issue an unmodified opinion regardless."],
        answer: 1,
        explanation:
          "When the allowance is clearly inadequate, the auditor proposes an adjustment. If management refuses and the amount is material, the auditor accumulates the misstatement and considers its effect on the opinion. Materiality is set before fieldwork — it is not raised to make a problem disappear.",
      },
    ],
  },
  {
    id: 2,
    section: "far",
    sectionName: "FAR",
    title: "Bond issued at a discount — journal entries",
    exhibit:
      "On January 1, Mason Corp. issues $500,000 of 5-year bonds with a 6% stated rate, payable annually. The market rate at issuance is 8%. The bonds are issued for $460,000. Mason uses the effective-interest method.",
    parts: [
      {
        q: "The journal entry at issuance is:",
        options: ["Debit Cash $500,000; Credit Bonds payable $500,000.", "Debit Cash $460,000 and Discount on bonds payable $40,000; Credit Bonds payable $500,000.", "Debit Cash $460,000; Credit Bonds payable $460,000.", "Debit Cash $460,000 and Premium on bonds payable $40,000; Credit Bonds payable $500,000."],
        answer: 1,
        explanation:
          "The bonds sell below face value because the stated rate (6%) is below the market rate (8%). Cash $460,000 + Discount $40,000 = Bonds payable $500,000. The discount is a contra-liability, amortised over the bond's life.",
      },
      {
        q: "Interest expense in year 1 is:",
        options: ["$30,000 (6% × $500,000).", "$36,800 (8% × $460,000).", "$40,000 (the discount).", "$27,600 (6% × $460,000)."],
        answer: 1,
        explanation:
          "Interest expense is always the market rate × the carrying value: 8% × $460,000 = $36,800. Cash interest is 6% × $500,000 = $30,000. The $6,800 difference is the discount amortisation for year 1.",
      },
      {
        q: "After year 1, the carrying value of the bonds is:",
        options: ["$460,000.", "$466,800.", "$453,200.", "$500,000."],
        answer: 1,
        explanation:
          "Carrying value = $460,000 + $6,800 amortisation = $466,800. The discount shrinks each year as it amortises, so the carrying value climbs toward the $500,000 face value at maturity.",
      },
    ],
  },
  {
    id: 3,
    section: "reg",
    sectionName: "REG",
    title: "S-corporation basis and loss limitation",
    exhibit:
      "Dana is the sole shareholder of Reed Inc., an S-corporation. Her stock basis at January 1 is $25,000. During the year Reed earns $40,000 of ordinary income, distributes $30,000 cash to Dana, and passes through a $50,000 Section 1231 loss.",
    parts: [
      {
        q: "Dana's stock basis before applying the loss is:",
        options: ["$25,000.", "$35,000.", "$65,000.", "$15,000."],
        answer: 1,
        explanation:
          "Basis: $25,000 + $40,000 income − $30,000 distribution = $35,000. Income increases basis, distributions decrease it, and the loss is applied last.",
      },
      {
        q: "How much of the $50,000 loss can Dana deduct this year?",
        options: ["$50,000 — the full loss.", "$35,000 — limited to basis; the $15,000 excess carries forward.", "$25,000 — limited to beginning basis.", "$0 — the distribution eliminates the loss."],
        answer: 1,
        explanation:
          "Losses are deductible only up to stock basis (plus debt basis, if any). Dana's $35,000 basis caps the deduction; the $15,000 excess is suspended and carried forward to years when basis is restored.",
      },
      {
        q: "The $30,000 cash distribution is:",
        options: ["Taxed as a dividend.", "A tax-free return of basis, because it does not exceed her basis.", "Taxed as a capital gain.", "Not reported at all."],
        answer: 1,
        explanation:
          "S-corporation distributions are generally a tax-free return of basis up to the shareholder's stock basis — here her basis before the distribution was $65,000 ($25,000 + $40,000), so the full $30,000 is a tax-free return of basis.",
      },
    ],
  },
  {
    id: 4,
    section: "bar",
    sectionName: "BAR",
    title: "Variance analysis — materials",
    exhibit:
      "Kline Manufacturing budgeted 2,000 units at a standard of 3 kg of material per unit at $4.00 per kg. Actual production was 2,100 units. Actual material used was 6,500 kg at a total cost of $27,300.",
    parts: [
      {
        q: "The materials price variance is:",
        options: ["$1,300 unfavourable.", "$1,200 favourable.", "$800 unfavourable.", "$1,300 favourable."],
        answer: 0,
        explanation:
          "Actual price = $27,300 ÷ 6,500 kg = $4.20 per kg. Price variance = (AP − SP) × AQ = ($4.20 − $4.00) × 6,500 = $1,300 unfavourable. The company paid 20 cents more per kilo than standard.",
      },
      {
        q: "The materials quantity variance is:",
        options: ["$800 unfavourable.", "$800 favourable.", "$1,300 unfavourable.", "$0 — quantity was exactly standard."],
        answer: 0,
        explanation:
          "Standard quantity allowed = 2,100 units × 3 kg = 6,300 kg. Quantity variance = (AQ − SQ) × SP = (6,500 − 6,300) × $4.00 = $800 unfavourable. The company used 200 kg more than standard for the output achieved.",
      },
      {
        q: "The most useful follow-up for the price variance is to:",
        options: ["Ignore it — $1,300 is immaterial.", "Ask purchasing why the price rose — it may reflect lower-quality material that also explains the quantity variance.", "Blame production for using too much material.", "Increase the standard price immediately."],
        answer: 1,
        explanation:
          "Variances are connected: cheaper or more expensive material can change usage. A price rise may mean the supplier changed — or that purchasing bought lower-quality material that production then wasted. The variance is the start of the investigation, not the answer.",
      },
    ],
  },
  {
    id: 5,
    section: "isc",
    sectionName: "ISC",
    title: "SOC report selection",
    exhibit:
      "DataVault Inc. hosts payroll data for 200 client companies. Its customers' auditors need evidence about the controls over the payroll data. Separately, DataVault's sales team wants a report it can show to any prospective customer on its website.",
    parts: [
      {
        q: "For the customers' auditors, DataVault should obtain:",
        options: ["A SOC 1, Type 2 report.", "A SOC 2 report.", "A SOC 3 report.", "An agreed-upon procedures report."],
        answer: 0,
        explanation:
          "User auditors need evidence about controls over financial reporting — that is SOC 1. Type 2 (operating effectiveness over a period) is what they actually rely on.",
      },
      {
        q: "For the sales team's public-facing use, the right report is:",
        options: ["A SOC 1 report — it can be shared publicly.", "A SOC 2 report with the security criterion.", "A SOC 3 report — a general-use summary of a SOC 2 examination.", "No report — SOC reports are never public."],
        answer: 2,
        explanation:
          "SOC 3 is the general-use report: a short public summary of a SOC 2 examination, with no detailed control descriptions. SOC 1 and SOC 2 reports are restricted-use and cannot be posted publicly.",
      },
      {
        q: "DataVault's SOC 2 examination covers security and availability. A customer asks whether confidentiality is covered. The correct answer is:",
        options: ["Yes — all five criteria are always covered.", "No — only the criteria in the engagement scope are covered; confidentiality must be added to the scope.", "Yes — confidentiality is part of security.", "No — SOC 2 never covers confidentiality."],
        answer: 1,
        explanation:
          "Security is the only criterion required in every SOC 2 engagement. Availability, processing integrity, confidentiality, and privacy are included only when the engagement scope calls for them — a customer who needs confidentiality must ask for it in scope.",
      },
    ],
  },
  {
    id: 6,
    section: "tcp",
    sectionName: "TCP",
    title: "Like-kind exchange — timing and basis",
    exhibit:
      "On March 1, Patel exchanges a warehouse (adjusted basis $400,000, fair market value $650,000) for another warehouse worth $600,000 plus $50,000 cash. Patel identifies the replacement property on April 10 and receives it on August 15.",
    parts: [
      {
        q: "The exchange qualifies as a like-kind exchange:",
        options: ["Yes — the identification and receipt dates are within the limits.", "No — the 45-day identification deadline was missed.", "No — like-kind exchanges no longer exist.", "Yes — but only the real estate portion qualifies."],
        answer: 0,
        explanation:
          "Identification within 45 days (March 1 → April 10 is 40 days) and receipt within 180 days (March 1 → August 15 is 167 days) — both deadlines are met, and both properties are business real property, so the exchange qualifies.",
      },
      {
        q: "Gain recognised on the exchange is:",
        options: ["$0 — the exchange is fully tax-free.", "$50,000 — the cash boot received.", "$250,000 — the full realised gain.", "$200,000 — the realised gain less the boot."],
        answer: 1,
        explanation:
          "Realised gain is $250,000 ($650,000 − $400,000), but boot received triggers recognised gain up to the boot amount: $50,000 of cash boot means $50,000 of gain is recognised. The remaining $200,000 is deferred.",
      },
      {
        q: "Patel's basis in the new warehouse is:",
        options: ["$600,000 — its fair market value.", "$400,000 — the old basis, unchanged.", "$350,000 — old basis − boot received − gain recognised.", "$450,000 — old basis + boot received − gain recognised."],
        answer: 1,
        explanation:
          "Basis in the replacement property = old basis + boot paid − boot received + gain recognised = $400,000 + $0 − $50,000 + $50,000 = $400,000. The boot received and the gain recognised offset each other exactly here, so the basis carries over unchanged.",
      },
    ],
  },
];

export const CPA_FLASHCARDS: Flashcard[] = [
  { id: 101, topic: "AUD", front: "Audit risk = ?", back: "AR = IR × CR × DR. Assess inherent and control risk, then set detection risk (how much work you do) to bring audit risk down to an acceptably low level." },
  { id: 102, topic: "AUD", front: "Qualified vs adverse opinion — what decides it?", back: "Pervasiveness. Material but not pervasive = qualified. Material AND pervasive (the statements as a whole are misleading) = adverse. Cannot get enough evidence = disclaimer." },
  { id: 103, topic: "AUD", front: "What is the most reliable audit evidence?", back: "External evidence obtained directly by the auditor — e.g. a bank confirmation sent straight to the auditor. Internal documents and oral statements are weaker." },
  { id: 104, topic: "FAR", front: "Revenue recognition — the five steps?", back: "1. Identify the contract · 2. Identify the performance obligations · 3. Determine the transaction price · 4. Allocate the price · 5. Recognise revenue as each obligation is satisfied." },
  { id: 105, topic: "FAR", front: "Governmental funds — which basis of accounting?", back: "Modified accrual: revenue recognised only when measurable and available (collected within the period or soon after, commonly 60 days). Government-wide statements use full accrual." },
  { id: 106, topic: "FAR", front: "Bond interest expense = ?", back: "Carrying value × market rate at issuance. Cash interest is the stated rate × face value. The difference amortises the discount or premium." },
  { id: 107, topic: "REG", front: "S-corporation loss limit?", back: "Losses are deductible only up to stock basis (plus debt basis). The excess is suspended and carried forward — not lost." },
  { id: 108, topic: "REG", front: "What makes a contract enforceable?", back: "Offer + acceptance + consideration, plus capacity and legality. A promise without consideration is generally unenforceable." },
  { id: 109, topic: "REG", front: "Circular 230 — the key duties?", back: "Due diligence, no frivolous positions, advise the client of penalties and the chance of challenge. No contingent fees for preparing original returns." },
  { id: 110, topic: "BAR", front: "Materials price variance = ?", back: "(Actual price − standard price) × actual quantity. Quantity variance = (actual quantity − standard quantity) × standard price." },
  { id: 111, topic: "BAR", front: "Consolidated goodwill = ?", back: "Consideration transferred + fair value of NCI − fair value of net assets acquired." },
  { id: 112, topic: "BAR", front: "Descriptive, diagnostic, predictive — which answers 'why'?", back: "Diagnostic — why it happened. Descriptive is what happened; predictive is what will happen; prescriptive is what to do." },
  { id: 113, topic: "ISC", front: "Trust services criteria — which one is required in every SOC 2?", back: "Security. Availability, processing integrity, confidentiality, and privacy are added only when the engagement requires them." },
  { id: 114, topic: "ISC", front: "SOC 1 vs SOC 2 vs SOC 3?", back: "SOC 1: controls over financial reporting, for user auditors. SOC 2: trust services criteria, broad audience, restricted use. SOC 3: public summary of a SOC 2. Type 1 = design at a point in time; Type 2 = operating effectiveness over a period." },
  { id: 115, topic: "ISC", front: "Preventive vs detective vs corrective control?", back: "Preventive stops the error; detective finds it after it happens; corrective fixes it. General controls cover the whole IT environment; application controls cover one system or process." },
  { id: 116, topic: "TCP", front: "Like-kind exchange deadlines?", back: "Identify the replacement property within 45 days; receive it within 180 days. Miss a deadline and the exchange is taxable. Boot received triggers recognised gain." },
  { id: 117, topic: "TCP", front: "C-corporation distribution — how much is a dividend?", back: "Only to the extent of current + accumulated earnings and profits. Above E&P it is a return of capital up to basis, then capital gain." },
  { id: 118, topic: "TCP", front: "Roth IRA vs traditional IRA?", back: "Roth: taxed now, qualified distributions tax-free (including earnings). Traditional: deductible now, taxed later. The trade-off is timing." },
];
