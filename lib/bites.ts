// Bite-size lessons: 5–10 minute single-concept lessons.
// Each bite: Learn → Recall (flashcard) → Drill (5 questions) → Review.
// Review schedule: revisit at 1 day, 3 days, 7 days, 14 days.

export interface Bite {
  id: string;
  exam: "cfa" | "cpa" | "cism" | "cissp" | "databricks";
  sectionId: string;
  sectionName: string;
  title: string;
  minutes: number;
  learn: string[];
  keyPoints: string[];
  recallFront: string;
  recallBack: string;
}

export const BITES: Bite[] = [
  // ================= CFA =================
  // Ethics
  {
    id: "cfa-ethics-1", exam: "cfa", sectionId: "ethics", sectionName: "Ethics",
    title: "The seven Standards, in order", minutes: 8,
    learn: [
      "Everything in Ethics hangs on seven Standards, and the exam often asks which Standard a scenario breaches. Learn them in order, because the order is the map.",
      "Standard I is Professionalism, II is Integrity of Capital Markets, III is Duties to Clients, IV is Duties to Employers, V is Investment Analysis, VI is Conflicts of Interest, VII is Responsibilities as a Member or Candidate.",
    ],
    keyPoints: ["Say them in order by their initials: P.I.D.D.I.C.R. — Professionalism, Integrity, Duties to Clients, Duties to Employers, Investment Analysis, Conflicts of Interest, Responsibilities.", "Client scenarios usually live in Standard III; market scenarios in Standard II.", "If two Standards could apply, the exam wants the more specific one."],
    recallFront: "Name the seven Standards of Professional Conduct, in order.",
    recallBack: "I. Professionalism · II. Integrity of Capital Markets · III. Duties to Clients · IV. Duties to Employers · V. Investment Analysis, Recommendations & Actions · VI. Conflicts of Interest · VII. Responsibilities as a CFA Institute Member or Candidate.",
  },
  {
    id: "cfa-ethics-2", exam: "cfa", sectionId: "ethics", sectionName: "Ethics",
    title: "Gifts and independence", minutes: 6,
    learn: [
      "Standard I(B) says you must not accept any gift that could reasonably be expected to compromise your independence and objectivity. The test is 'could reasonably be expected' — not whether you personally feel influenced.",
      "A $400 gift tied to winning business fails the test. Disclosing it afterwards does not fix it, because the compromise happens when you accept.",
    ],
    keyPoints: ["The test is objective: would a reasonable person see a compromise?", "Disclosure must come before acting, and consent must be obtained.", "A supervisor's instruction never excuses a violation."],
    recallFront: "A broker offers you $400 courtside seats to win your firm's business. Accept?",
    recallBack: "No. Standard I(B): the gift could reasonably be expected to compromise independence and objectivity — decline it.",
  },
  {
    id: "cfa-ethics-3", exam: "cfa", sectionId: "ethics", sectionName: "Ethics",
    title: "Material nonpublic information", minutes: 7,
    learn: [
      "If you hold material nonpublic information, Standard II(A) requires two things: encourage the source to disclose it publicly, and do not act — or cause others to act — on it meanwhile.",
      "Trading options, tipping a favoured client, or trading through someone else are all still acting on it. The exam tests these disguises.",
    ],
    keyPoints: ["Encourage disclosure first, then wait.", "Acting through derivatives or through another person still counts.", "Mosaic theory is different: public information pieced together is fine."],
    recallFront: "You learn, in confidence, that a company will miss earnings badly. What do you do?",
    recallBack: "Encourage the source to disclose it publicly — and do not trade or cause others to trade on it meanwhile.",
  },
  // Quant
  {
    id: "cfa-quant-1", exam: "cfa", sectionId: "quant", sectionName: "Quant",
    title: "Time value of money — the one formula", minutes: 8,
    learn: [
      "Every time-value question is the same formula in disguise: FV = PV × (1 + r)ⁿ. Present value is the same formula run backwards.",
      "The exam's favourite twist is the compounding frequency: 6% compounded monthly is not 6% a year — divide the rate by 12 and multiply the periods by 12.",
    ],
    keyPoints: ["FV = PV × (1 + r)ⁿ — learn it until it is automatic on the calculator.", "More frequent compounding = slightly more value.", "Annuities are just a series of these, one per payment."],
    recallFront: "$1,000 at 6% compounded annually for 3 years is worth…?",
    recallBack: "$1,191.02 — FV = $1,000 × (1.06)³ = $1,191.02. Simple interest would give only $1,180.",
  },
  {
    id: "cfa-quant-2", exam: "cfa", sectionId: "quant", sectionName: "Quant",
    title: "Money-weighted vs time-weighted return", minutes: 6,
    learn: [
      "Money-weighted return is the IRR — it is distorted by when cash flows in and out. Time-weighted return removes that distortion by breaking the period at each cash flow.",
      "The exam's classic trap: a fund that gains 20% then loses 10% has a time-weighted return of 3.92% a year, not 5% — the geometric mean, not the arithmetic mean.",
    ],
    keyPoints: ["Geometric mean for multi-period returns; arithmetic mean overstates them.", "Time-weighted is the standard for comparing managers.", "IRR answers 'what did I earn'; time-weighted answers 'how good was the manager'."],
    recallFront: "A fund returns +20% then −10%. What is the geometric mean return?",
    recallBack: "3.92% — [(1.20)(0.90)]^(1/2) − 1 = 3.92%. The arithmetic mean (5%) ignores compounding.",
  },
  {
    id: "cfa-quant-3", exam: "cfa", sectionId: "quant", sectionName: "Quant",
    title: "Hypothesis testing in five steps", minutes: 7,
    learn: [
      "Every hypothesis test follows the same five steps: state H₀ and H₁, choose the test statistic, set the significance level, compute the test statistic, make a decision.",
      "The decision rule is one sentence: reject H₀ only when the p-value is smaller than alpha. And you never 'accept' H₀ — you only fail to reject it.",
    ],
    keyPoints: ["H.A.T. Decides: Hypotheses → statistic → Alpha → Test → Decide.", "p < alpha → reject; p > alpha → fail to reject.", "Type I error = rejecting a true null (false alarm); Type II = missing a false null."],
    recallFront: "At the 5% level the p-value is 0.08. Reject or fail to reject H₀?",
    recallBack: "Fail to reject — 0.08 > 0.05. And never say 'accept H₀'.",
  },
  // Economics
  {
    id: "cfa-econ-1", exam: "cfa", sectionId: "economics", sectionName: "Economics",
    title: "GDP — what counts and what does not", minutes: 6,
    learn: [
      "GDP counts only final goods and services produced in the period. The expenditure approach is GDP = C + I + G + (X − M).",
      "Transfer payments, second-hand sales, and unreported cash work do not count. A business buying new machinery does — it is investment.",
    ],
    keyPoints: ["C + I + G + (X − M) — build it and you can spot what counts.", "Intermediate goods are excluded to avoid double counting.", "Real GDP adjusts for prices; nominal GDP does not."],
    recallFront: "GDP = ?",
    recallBack: "GDP = C + I + G + (X − M): consumption + investment + government spending + net exports.",
  },
  {
    id: "cfa-econ-2", exam: "cfa", sectionId: "economics", sectionName: "Economics",
    title: "Market structures — who sets the price", minutes: 7,
    learn: [
      "Perfect competition: price equals marginal cost, and no firm has pricing power. Monopoly: price is above marginal cost, and the firm produces where marginal revenue equals marginal cost.",
      "The further a market is from perfect competition, the bigger the markup over marginal cost — and the more deadweight loss.",
    ],
    keyPoints: ["Perfect competition: P = MC. Monopoly: MR = MC, P > MC.", "Oligopoly: few firms, strategic behaviour, prices are sticky.", "Monopolistic competition: many firms, differentiated products, some pricing power."],
    recallFront: "In perfect competition, price equals…? And in a monopoly?",
    recallBack: "Perfect competition: P = MC. Monopoly: produces where MR = MC, but charges P > MC.",
  },
  {
    id: "cfa-econ-3", exam: "cfa", sectionId: "economics", sectionName: "Economics",
    title: "The Phillips curve — short run vs long run", minutes: 6,
    learn: [
      "In the short run there is a trade-off: lower unemployment comes with higher inflation. In the long run the curve is vertical at the natural rate of unemployment — no permanent trade-off.",
      "The reason is expectations: once workers and firms expect the higher inflation, they build it into wages and prices, and unemployment returns to its natural rate.",
    ],
    keyPoints: ["Short run: trade-off exists. Long run: vertical — no trade-off.", "The natural rate is where the long-run curve sits.", "Central banks target inflation in the long run, not permanent growth."],
    recallFront: "What does a vertical long-run Phillips curve mean?",
    recallBack: "No permanent trade-off between inflation and unemployment — unemployment returns to its natural rate.",
  },
  // FSA
  {
    id: "cfa-fsa-1", exam: "cfa", sectionId: "fsa", sectionName: "FSA",
    title: "DuPont — three drivers, one story", minutes: 8,
    learn: [
      "ROE = net profit margin × asset turnover × financial leverage. Three numbers that answer one question: is the return coming from profitability, efficiency, or borrowing?",
      "A high ROE from leverage is fragile; a high ROE from margin is usually durable. The exam asks you to tell the difference.",
    ],
    keyPoints: ["Margin = NI ÷ Sales · Turnover = Sales ÷ Assets · Leverage = Assets ÷ Equity.", "Compare the three drivers across companies, not just the ROE.", "Leverage boosts ROE in good years and destroys it in bad ones."],
    recallFront: "DuPont: ROE = ?",
    recallBack: "ROE = (NI ÷ Sales) × (Sales ÷ Assets) × (Assets ÷ Equity) — margin × turnover × leverage.",
  },
  {
    id: "cfa-fsa-2", exam: "cfa", sectionId: "fsa", sectionName: "FSA",
    title: "FIFO vs LIFO in rising prices", minutes: 7,
    learn: [
      "In rising prices, FIFO reports higher profit and higher ending inventory, because the older, cheaper units are treated as sold. LIFO reports lower profit and lower taxes.",
      "The LIFO reserve converts LIFO inventory to a FIFO basis: LIFO inventory + LIFO reserve = FIFO inventory. The exam loves that conversion.",
    ],
    keyPoints: ["FIFO inflates profit when prices rise; LIFO deflates it.", "LIFO's lower profit means a lower tax bill — the main reason firms choose it.", "COGS is the mirror image: LIFO has higher COGS in rising prices."],
    recallFront: "In rising prices, how does LIFO differ from FIFO?",
    recallBack: "LIFO: higher COGS, lower net income, lower taxes, lower ending inventory. FIFO: the opposite.",
  },
  {
    id: "cfa-fsa-3", exam: "cfa", sectionId: "fsa", sectionName: "FSA",
    title: "Earnings vs cash flow — trust the cash", minutes: 6,
    learn: [
      "Net income is an opinion built on accruals; operating cash flow is much harder to manipulate. When earnings grow for years while operating cash flow stays negative, earnings quality should be questioned.",
      "The usual culprits are aggressive revenue recognition and growing receivables — revenue booked before the cash arrives.",
    ],
    keyPoints: ["Rising receivables with flat cash collection = a warning sign.", "Capitalising costs that should be expensed inflates both earnings and assets.", "Free cash flow = CFO − capital expenditures."],
    recallFront: "Earnings grow 15% a year but operating cash flow is negative for three years. What does it mean?",
    recallBack: "Question the earnings quality — investigate receivables, revenue policy, and working capital. It does not prove fraud, but it needs digging.",
  },
  // Corporate Finance
  {
    id: "cfa-corp-1", exam: "cfa", sectionId: "corporate", sectionName: "Corp. Finance",
    title: "NPV vs IRR — follow NPV", minutes: 7,
    learn: [
      "NPV measures value created in currency terms; IRR measures it as a percentage. When they disagree, follow NPV — it is the only rule always consistent with maximising shareholder wealth.",
      "IRR misleads when cash flows change sign (multiple IRRs) or when projects differ in scale (a small project can have a huge IRR and create little value).",
    ],
    keyPoints: ["NPV > 0 → accept. IRR > cost of capital → accept. When they disagree, NPV wins.", "IRR assumes reinvestment at the IRR; NPV assumes reinvestment at the cost of capital.", "Payback ignores the time value of money — discounted payback fixes that, partly."],
    recallFront: "Project A: NPV $50,000, IRR 25%. Project B: NPV $80,000, IRR 18%. Which do you choose?",
    recallBack: "Project B — NPV is higher. IRR can mislead when projects differ in scale; NPV measures wealth created.",
  },
  {
    id: "cfa-corp-2", exam: "cfa", sectionId: "corporate", sectionName: "Corp. Finance",
    title: "WACC — the weighted blend", minutes: 7,
    learn: [
      "WACC = w(d)×r(d)×(1−t) + w(e)×r(e). Debt is cheaper because interest is tax-deductible and lenders are paid first — but too much debt raises the cost of equity.",
      "Two traps: use market values for the weights, not book values — and use the after-tax cost of debt, not the coupon rate.",
    ],
    keyPoints: ["Weights are market-value weights.", "After-tax cost of debt = r(d) × (1 − tax rate).", "WACC is the discount rate for the whole firm; a riskier project needs a higher rate."],
    recallFront: "WACC = ?",
    recallBack: "WACC = w(d)·r(d)·(1 − t) + w(e)·r(e), using market-value weights and the after-tax cost of debt.",
  },
  {
    id: "cfa-corp-3", exam: "cfa", sectionId: "corporate", sectionName: "Corp. Finance",
    title: "Capital budgeting — only incremental cash flows", minutes: 6,
    learn: [
      "A capital-budgeting decision counts only incremental cash flows: the cash that changes because of the project. Sunk costs are ignored — money already spent is gone whatever you decide.",
      "Opportunity costs count (using a building you own costs the rent you forgo), and so do side effects on other products, working capital changes, and taxes.",
    ],
    keyPoints: ["Sunk costs: ignore. Opportunity costs: include.", "Include changes in working capital and the tax effect of depreciation.", "Financing costs are in the discount rate, not in the cash flows — never double-count them."],
    recallFront: "A company already spent $200,000 studying a project. Should that cost be in the NPV?",
    recallBack: "No — it is a sunk cost. Only incremental cash flows (what changes because of the project) belong in the NPV.",
  },
  // Equities
  {
    id: "cfa-eq-1", exam: "cfa", sectionId: "equities", sectionName: "Equities",
    title: "Gordon growth model", minutes: 7,
    learn: [
      "A share is worth the present value of its future dividends. The Gordon growth model is the shortcut: V₀ = D₁ ÷ (r − g).",
      "It only works with constant growth and r > g. If growth is close to the required return, the answer explodes — which tells you the model is being misused, not that the share is worth infinity.",
    ],
    keyPoints: ["V₀ = D₁ ÷ (r − g). D₁ is next year's dividend, not last year's.", "Value rises with growth and payout, falls with the required return.", "Sustainable growth g = retention rate × ROE."],
    recallFront: "Dividend next year $2.00, growth 4% forever, required return 10%. Value?",
    recallBack: "$33.33 — V₀ = $2.00 ÷ (0.10 − 0.04) = $33.33.",
  },
  {
    id: "cfa-eq-2", exam: "cfa", sectionId: "equities", sectionName: "Equities",
    title: "Market efficiency — weak, semi-strong, strong", minutes: 6,
    learn: [
      "Weak-form: past prices are reflected — technical analysis cannot beat the market. Semi-strong: all public information is reflected — fundamental analysis cannot either. Strong: even private information is reflected.",
      "Each form includes the one before it. In a semi-strong market, only nonpublic information could earn abnormal returns — and trading on it is illegal.",
    ],
    keyPoints: ["W.S.S. — Weak: prices. Semi-strong: public info. Strong: all info.", "Anomalies (like the January effect) are the evidence against efficiency.", "Efficiency is about information, not about prices being 'right'."],
    recallFront: "In a semi-strong efficient market, which strategy can consistently earn abnormal returns?",
    recallBack: "None using public information — only nonpublic information is not yet reflected, and trading on it is illegal.",
  },
  {
    id: "cfa-eq-3", exam: "cfa", sectionId: "equities", sectionName: "Equities",
    title: "P/E — cheap or just low growth?", minutes: 6,
    learn: [
      "A low P/E does not automatically mean cheap — it can mean low growth or high risk. The justified P/E rises with growth and payout, and falls with the required return.",
      "Compare a company's P/E with its own history and its justified level, not just with other companies.",
    ],
    keyPoints: ["Justified forward P/E = (1 − b) ÷ (r − g), where b is the retention rate.", "Trailing P/E uses past earnings; forward P/E uses forecast earnings.", "A P/E far above its justified level means the market is pricing in growth the company may not deliver."],
    recallFront: "Justified forward P/E = ?",
    recallBack: "P₀/E₁ = (1 − b) ÷ (r − g). Rises with growth and payout; falls with the required return.",
  },
  // Fixed Income
  {
    id: "cfa-fi-1", exam: "cfa", sectionId: "fixed-income", sectionName: "Fixed Income",
    title: "Price vs yield — always opposites", minutes: 6,
    learn: [
      "A bond's price is the present value of its coupons plus its principal, discounted at the yield. When yields rise, the price falls — always.",
      "Coupon > yield → price above par (premium). Coupon = yield → at par. Coupon < yield → below par (discount). Compare the coupon to the yield, not to anything else.",
    ],
    keyPoints: ["Price and yield move in opposite directions, always.", "Premium / par / discount is decided by coupon vs yield.", "Yield to maturity is the bond's internal rate of return."],
    recallFront: "A bond's coupon is 5% and its yield is 7%. Premium or discount?",
    recallBack: "Discount — below par. Coupon < yield means the price must fall below face value.",
  },
  {
    id: "cfa-fi-2", exam: "cfa", sectionId: "fixed-income", sectionName: "Fixed Income",
    title: "Duration — how much the price moves", minutes: 8,
    learn: [
      "Duration measures a bond's price sensitivity to yield changes: %ΔP ≈ −Modified duration × Δy. A bond with modified duration 6 loses roughly 6% for a 1% rise in yield.",
      "Duration rises with maturity and falls with coupon and yield. A zero-coupon bond's Macaulay duration equals its maturity.",
    ],
    keyPoints: ["Macaulay duration is in years; modified duration is the sensitivity measure.", "Longer maturity, lower coupon, lower yield → higher duration.", "Convexity refines the estimate: duration alone underestimates gains when yields fall."],
    recallFront: "Modified duration 6, yields rise 0.5%. Price change?",
    recallBack: "About −3.0% — %ΔP ≈ −6 × 0.5% = −3%.",
  },
  {
    id: "cfa-fi-3", exam: "cfa", sectionId: "fixed-income", sectionName: "Fixed Income",
    title: "The yield curve and credit spreads", minutes: 6,
    learn: [
      "The yield curve plots yields against maturity. Upward sloping is normal; flat means all maturities pay similar yields; inverted (short rates above long rates) is often read as a recession warning.",
      "A credit spread is the yield on a risky bond minus the yield on a risk-free bond. Wider spreads mean more perceived credit risk.",
    ],
    keyPoints: ["Inverted curve = short rates above long rates.", "Credit spread = risky yield − risk-free yield.", "Downgrades widen spreads; upgrades narrow them."],
    recallFront: "What does an inverted yield curve usually signal?",
    recallBack: "Short-term rates above long-term rates — often read as a recession warning.",
  },
  // Derivatives
  {
    id: "cfa-der-1", exam: "cfa", sectionId: "derivatives", sectionName: "Derivatives",
    title: "Call up, put down", minutes: 6,
    learn: [
      "A call buyer gains when the price rises above the strike; a put buyer gains when it falls below the strike. 'Call up, put down.'",
      "The buyer's maximum loss is the premium paid — that asymmetry is the whole point of options. The seller is the mirror image: they collect the premium and hope the option expires worthless.",
    ],
    keyPoints: ["Call payoff = max(0, S − X) − premium. Put payoff = max(0, X − S) − premium.", "In the money: call if spot > strike; put if spot < strike.", "Option value = intrinsic value + time value; time value falls to zero at expiry."],
    recallFront: "Call with strike $50, premium $3, share at $60 at expiry. Profit?",
    recallBack: "$7 — payoff $10 minus premium $3. The premium is a sunk cost paid up front.",
  },
  {
    id: "cfa-der-2", exam: "cfa", sectionId: "derivatives", sectionName: "Derivatives",
    title: "Forwards vs futures", minutes: 6,
    learn: [
      "Forwards are private, customised, settled at expiry, with counterparty risk. Futures are exchange-traded, standardised, marked to market daily, and cleared — almost no counterparty risk.",
      "Marking to market means gains and losses are settled each day, not only at expiry. And a forward is worth zero to both sides at inception.",
    ],
    keyPoints: ["Forward: private, customised, expiry settlement, counterparty risk.", "Future: exchange, standardised, daily settlement, cleared.", "Forward price F₀ = S₀ × (1 + r)ᵀ (no-arbitrage, ignoring storage and income)."],
    recallFront: "What is the main difference between a forward and a future?",
    recallBack: "Futures are marked to market daily and traded on an exchange; forwards are private, customised, and settled at expiry.",
  },
  {
    id: "cfa-der-3", exam: "cfa", sectionId: "derivatives", sectionName: "Derivatives",
    title: "Intrinsic value can never be negative", minutes: 5,
    learn: [
      "Intrinsic value is the in-the-money amount: max(0, S − X) for a call, max(0, X − S) for a put. An out-of-the-money option has zero intrinsic value — not a negative one.",
      "The option's total value is intrinsic value plus time value. Time value is highest for at-the-money options with long to expiry.",
    ],
    keyPoints: ["Intrinsic value ≥ 0, always.", "At the money: spot = strike. Out of the money: no intrinsic value.", "The option seller's loss is not limited — for a naked call writer it is not."],
    recallFront: "Put with strike $40, share at $35. Intrinsic value?",
    recallBack: "$5 — max(0, 40 − 35) = $5. The put is in the money.",
  },
  // Alternatives
  {
    id: "cfa-alt-1", exam: "cfa", sectionId: "alternatives", sectionName: "Alternatives",
    title: "Hedge funds — '2 and 20' and the high-water mark", minutes: 6,
    learn: [
      "Hedge funds typically charge 2% of assets a year plus 20% of profits above a high-water mark — the highest value the fund has reached.",
      "The high-water mark matters: a fund that lost money last year earns no performance fee until it makes the loss back.",
    ],
    keyPoints: ["2% management + 20% of profits above the high-water mark.", "No performance fee until past losses are recovered.", "Lock-up period = when you cannot redeem; notice period = how far ahead you must ask."],
    recallFront: "A hedge fund fell 10% last year, then gains 15% this year. What is the performance fee charged on?",
    recallBack: "Only the gain above the previous high-water mark — the fund must recover last year's loss first.",
  },
  {
    id: "cfa-alt-2", exam: "cfa", sectionId: "alternatives", sectionName: "Alternatives",
    title: "Why add alternatives at all", minutes: 5,
    learn: [
      "The main reason is diversification: alternative returns are less correlated with stocks and bonds, which can smooth a portfolio even if the return is no higher.",
      "The costs are real: illiquidity, high minimums, valuation difficulty, and fees. Appraisal-based values also understate true risk — reported volatility looks lower than it is.",
    ],
    keyPoints: ["Diversification is the benefit; illiquidity and fees are the costs.", "REITs trade like stocks (liquid); direct real estate is appraised, not market-priced.", "Private equity risk falls as the company matures: venture → growth → buyout."],
    recallFront: "What is the main reason to add alternative investments to a portfolio?",
    recallBack: "Diversification — their returns are less correlated with stocks and bonds.",
  },
  {
    id: "cfa-alt-3", exam: "cfa", sectionId: "alternatives", sectionName: "Alternatives",
    title: "Real estate — the cap rate", minutes: 5,
    learn: [
      "The capitalisation rate is net operating income divided by property value. It is the income return on a property — a higher cap rate means more income per dollar of value, which usually signals higher perceived risk.",
      "Real estate is valued by income, not by a daily market price — which is why its reported returns look smoother than they are.",
    ],
    keyPoints: ["Cap rate = NOI ÷ property value.", "Higher cap rate = higher income per dollar, usually higher risk.", "NAV = (assets − liabilities) ÷ shares outstanding."],
    recallFront: "NOI $120,000, property value $1,500,000. Cap rate?",
    recallBack: "8.0% — $120,000 ÷ $1,500,000.",
  },
  // Portfolio
  {
    id: "cfa-pf-1", exam: "cfa", sectionId: "portfolio", sectionName: "Portfolio",
    title: "The IPS — RR and LLTTCU", minutes: 8,
    learn: [
      "An Investment Policy Statement has two objectives — risk and return — and five constraints: liquidity, legal, time horizon, taxes, and unique circumstances.",
      "Say 'R-R, L-L-T-T-C-U' and you have the whole skeleton. The exam asks you to build one from a client's facts, and to spot which items are objectives and which are constraints.",
    ],
    keyPoints: ["Objectives: risk and return. Constraints: LLTTCU.", "Objectives must be measurable — 'grow the money' is not an objective.", "A 25-year horizon is a constraint, not an objective."],
    recallFront: "IPS constraints — what does LLTTCU stand for?",
    recallBack: "Liquidity · Legal · Time horizon · Taxes · (unique) Constraints · Uniqueness. Objectives are Risk and Return.",
  },
  {
    id: "cfa-pf-2", exam: "cfa", sectionId: "portfolio", sectionName: "Portfolio",
    title: "Diversification — what it removes and what it cannot", minutes: 6,
    learn: [
      "Diversification eliminates unsystematic (firm-specific) risk, not systematic (market) risk. A well-diversified portfolio still moves with the market — and that is what beta captures.",
      "The efficient frontier is the set of portfolios with the highest expected return for each level of risk. Anything below it is dominated.",
    ],
    keyPoints: ["Systematic risk: market-wide, cannot be diversified away, measured by beta.", "Unsystematic risk: firm-specific, can be diversified away.", "Total risk = systematic + unsystematic."],
    recallFront: "What does diversification remove — and what can it never remove?",
    recallBack: "It removes unsystematic (firm-specific) risk. It can never remove systematic (market) risk.",
  },
  {
    id: "cfa-pf-3", exam: "cfa", sectionId: "portfolio", sectionName: "Portfolio",
    title: "Sharpe, Treynor, Jensen — three rulers", minutes: 7,
    learn: [
      "Sharpe measures excess return per unit of total risk: (Rp − Rf) ÷ σp. Treynor measures it per unit of systematic risk: (Rp − Rf) ÷ βp. Jensen's alpha measures return above what CAPM predicted.",
      "Use Sharpe when the portfolio is the investor's whole portfolio (total risk matters); use Treynor when it is one piece of a diversified portfolio (only systematic risk matters).",
    ],
    keyPoints: ["Sharpe: total risk (σ). Treynor: systematic risk (β).", "Jensen's alpha = Rp − [Rf + βp × (Rm − Rf)].", "Positive alpha means return above CAPM's prediction — skill, or luck."],
    recallFront: "Sharpe ratio = ?",
    recallBack: "(Rp − Rf) ÷ σp — excess return per unit of total risk. Treynor uses beta instead.",
  },

  // ================= CPA =================
  // AUD
  {
    id: "cpa-aud-1", exam: "cpa", sectionId: "aud", sectionName: "AUD",
    title: "The audit risk model", minutes: 7,
    learn: [
      "Audit risk = inherent risk × control risk × detection risk. Inherent and control risk are assessed — you judge them. Detection risk is set — you choose how much work to do.",
      "When assessed risk is high, you set detection risk low, which means more substantive procedures. That one sentence answers a large share of AUD questions.",
    ],
    keyPoints: ["I Can Detect: IR × CR × DR.", "Assess IR and CR; set DR by choosing the work.", "Higher assessed risk → lower detection risk → more testing."],
    recallFront: "Inherent and control risk are assessed as high. What do you do to detection risk?",
    recallBack: "Set it low — do more substantive testing — to bring overall audit risk down.",
  },
  {
    id: "cpa-aud-2", exam: "cpa", sectionId: "aud", sectionName: "AUD",
    title: "The four opinions", minutes: 7,
    learn: [
      "Unmodified (clean): the statements are fairly presented. Qualified: a material misstatement that is not pervasive. Adverse: material and pervasive — the statements are misleading. Disclaimer: the auditor cannot obtain enough evidence.",
      "The deciding word is 'pervasive'. A misstatement confined to one account is qualified; one that poisons the statements as a whole is adverse.",
    ],
    keyPoints: ["Material but not pervasive = qualified. Material and pervasive = adverse.", "Cannot get evidence = disclaimer, not adverse.", "Going concern doubt does not automatically change the opinion — it adds an emphasis-of-matter paragraph."],
    recallFront: "A material misstatement confined to one account. Which opinion?",
    recallBack: "Qualified — material but not pervasive. Adverse needs material AND pervasive.",
  },
  {
    id: "cpa-aud-3", exam: "cpa", sectionId: "aud", sectionName: "AUD",
    title: "Evidence — what counts most", minutes: 6,
    learn: [
      "Evidence must be sufficient (enough of it) and appropriate (relevant and reliable). External evidence obtained directly by the auditor is the most reliable; internal documents and oral statements are weaker.",
      "A management representation letter supports other evidence — it never replaces it. And you can only rely on controls you have actually tested.",
    ],
    keyPoints: ["External + direct = most reliable. Internal + indirect = weakest.", "Originals beat copies; direct observation beats inquiry.", "Subsequent events: Type I (existed at year-end) adjust; Type II (new condition) disclose."],
    recallFront: "What is the most reliable form of audit evidence?",
    recallBack: "External evidence obtained directly by the auditor — e.g. a bank confirmation sent straight to the auditor.",
  },
  // FAR
  {
    id: "cpa-far-1", exam: "cpa", sectionId: "far", sectionName: "FAR",
    title: "Revenue — the five steps", minutes: 8,
    learn: [
      "Revenue recognition has five steps: identify the contract, identify the performance obligations, determine the transaction price, allocate the price, recognise revenue as each obligation is satisfied.",
      "The key word is 'satisfied' — revenue is recognised when control transfers to the customer, not when cash arrives and not when the contract is signed.",
    ],
    keyPoints: ["Five steps, in order — walk them for any revenue question.", "Control transfers over time or at a point in time.", "Variable consideration is estimated, then constrained so a reversal is not probable."],
    recallFront: "Revenue recognition — the five steps?",
    recallBack: "1. Contract · 2. Performance obligations · 3. Transaction price · 4. Allocate · 5. Recognise as satisfied.",
  },
  {
    id: "cpa-far-2", exam: "cpa", sectionId: "far", sectionName: "FAR",
    title: "Bonds — market rate rules", minutes: 7,
    learn: [
      "A bond sells at a discount when its stated rate is below the market rate, and at a premium when it is above. Interest expense is always the market rate times the carrying value — never the stated rate times the face value.",
      "The discount or premium amortises over the bond's life, so the carrying value walks toward face value at maturity.",
    ],
    keyPoints: ["Stated < market → discount. Stated > market → premium.", "Interest expense = carrying value × market rate.", "Cash interest = face value × stated rate. The difference is the amortisation."],
    recallFront: "Bond issued at $460,000, face $500,000, market rate 8%. Year 1 interest expense?",
    recallBack: "$36,800 — 8% × $460,000. Cash interest is only $30,000; the $6,800 difference amortises the discount.",
  },
  {
    id: "cpa-far-3", exam: "cpa", sectionId: "far", sectionName: "FAR",
    title: "Governmental funds — modified accrual", minutes: 7,
    learn: [
      "Governmental funds use modified accrual: revenue is recognised only when it is measurable and available — collected within the period or soon enough after year-end (commonly 60 days) to pay current-period liabilities.",
      "Government-wide statements use full accrual. The two sets of statements answer different questions, and the exam tests whether you know which one you are in.",
    ],
    keyPoints: ["Governmental funds: modified accrual. Proprietary and fiduciary funds: full accrual.", "Fund types: G.S.P.D.C. — General, Special revenue, Permanent, Debt service, Capital projects.", "Available usually means collected within 60 days after year-end."],
    recallFront: "Property taxes measurable but collected 90 days after year-end. Recognised under modified accrual?",
    recallBack: "No — not 'available' soon enough (commonly 60 days), so the revenue is deferred.",
  },
  // REG
  {
    id: "cpa-reg-1", exam: "cpa", sectionId: "reg", sectionName: "REG",
    title: "Basis is everything", minutes: 8,
    learn: [
      "Basis is the running total that decides how much of a distribution is taxable, how much loss you can deduct, and your gain or loss on a sale. If you can track basis, you can work most entity questions.",
      "For an S-corporation shareholder: basis rises with income and contributions, falls with distributions and losses. Losses stop at basis — the excess is suspended and carried forward, not lost.",
    ],
    keyPoints: ["Basis up: income, contributions. Basis down: distributions, losses.", "Losses limited to basis; excess carries forward.", "Distributions are a tax-free return of basis up to basis."],
    recallFront: "S-corp shareholder, basis $20,000, $30,000 loss passed through. Deductible?",
    recallBack: "$20,000 — limited to basis. The $10,000 excess is suspended and carried forward.",
  },
  {
    id: "cpa-reg-2", exam: "cpa", sectionId: "reg", sectionName: "REG",
    title: "Contracts — offer, acceptance, consideration", minutes: 6,
    learn: [
      "A valid contract needs offer, acceptance, and consideration — something of value exchanged by each side. Add capacity and legality and it is enforceable.",
      "A promise without consideration is generally unenforceable. And a contract that is voidable (for example, signed by a minor) can still be enforced by the party with the right to avoid it — voidable is not void.",
    ],
    keyPoints: ["O.A.C. — offer, acceptance, consideration.", "No consideration → generally unenforceable.", "Voidable ≠ void. Statute of Frauds: some contracts must be in writing."],
    recallFront: "One party promises a $5,000 gift and the other gives nothing. Enforceable?",
    recallBack: "No — there is no consideration, so the promise is generally unenforceable.",
  },
  {
    id: "cpa-reg-3", exam: "cpa", sectionId: "reg", sectionName: "REG",
    title: "Section 1231 — the best of both worlds", minutes: 6,
    learn: [
      "Property used in a trade or business and held more than one year is Section 1231 property. Gains are generally treated as long-term capital gains; losses are treated as ordinary.",
      "That asymmetry is the point: gains get the favourable capital rate, losses get the fully deductible ordinary treatment.",
    ],
    keyPoints: ["Held > 1 year + used in the business = Section 1231.", "Net Section 1231 gains → capital; net losses → ordinary.", "Property held a year or less is ordinary, not Section 1231."],
    recallFront: "Business equipment held 3 years, sold at a gain. How is the gain treated?",
    recallBack: "Section 1231 gain — generally capital in character (after netting Section 1231 losses).",
  },
  // BAR
  {
    id: "cpa-bar-1", exam: "cpa", sectionId: "bar", sectionName: "BAR",
    title: "Variances — price first, then quantity", minutes: 7,
    learn: [
      "Price variance = (actual price − standard price) × actual quantity. Quantity variance = (actual quantity − standard quantity) × standard price.",
      "The two variances are connected: cheaper material can explain higher usage, and vice versa. The variance is the start of the investigation, not the answer.",
    ],
    keyPoints: ["Price variance uses actual quantity; quantity variance uses standard price.", "Favourable is not always good — a favourable price variance can mean poor quality.", "The same logic works for materials, labour, and overhead."],
    recallFront: "Materials price variance = ?",
    recallBack: "(Actual price − standard price) × actual quantity.",
  },
  {
    id: "cpa-bar-2", exam: "cpa", sectionId: "bar", sectionName: "BAR",
    title: "Consolidation — goodwill is the plug", minutes: 7,
    learn: [
      "When a parent buys a subsidiary, the consolidated statements show the group as one company: eliminate the investment against the subsidiary's equity, measure noncontrolling interest at fair value, and eliminate intercompany transactions and profits.",
      "Goodwill = consideration transferred + fair value of NCI − fair value of net assets acquired. It is the plug — what you paid above the fair value of what you got.",
    ],
    keyPoints: ["Eliminate the investment; eliminate intercompany profit (a group cannot profit from selling to itself).", "NCI is measured at fair value.", "Goodwill = price + NCI − net assets at fair value."],
    recallFront: "Parent pays $800,000 for 80%, NCI fair value $200,000, net assets $900,000. Goodwill?",
    recallBack: "$100,000 — $800,000 + $200,000 − $900,000.",
  },
  {
    id: "cpa-bar-3", exam: "cpa", sectionId: "bar", sectionName: "BAR",
    title: "Descriptive, diagnostic, predictive", minutes: 5,
    learn: [
      "Descriptive analytics says what happened; diagnostic says why; predictive says what will happen; prescriptive says what to do about it.",
      "The exam moves up this ladder. 'Why did sales fall?' is diagnostic — it needs drill-downs and variance analysis, not a forecast.",
    ],
    keyPoints: ["What → descriptive. Why → diagnostic. What next → predictive.", "Diagnostic work uses drill-downs, variance analysis, and root-cause analysis.", "A dashboard is descriptive; a forecast model is predictive."],
    recallFront: "Which analytics answers 'Why did sales fall last quarter?'",
    recallBack: "Diagnostic analytics.",
  },
  // ISC
  {
    id: "cpa-isc-1", exam: "cpa", sectionId: "isc", sectionName: "ISC",
    title: "SOC 1 vs SOC 2 vs SOC 3", minutes: 8,
    learn: [
      "SOC 1 covers internal controls over financial reporting and is written for user auditors. SOC 2 covers the trust services criteria for a broad audience and is restricted-use. SOC 3 is the public summary of a SOC 2.",
      "Type 1 is a point-in-time report on design; Type 2 covers a period and tests operating effectiveness. Type 2 is the stronger evidence.",
    ],
    keyPoints: ["SOC 1 → user auditors, financial reporting. SOC 2 → trust services, broad audience.", "SOC 3 → public summary. Never post a SOC 1 or SOC 2 report publicly.", "Type 1 = design at a point in time. Type 2 = effectiveness over a period."],
    recallFront: "A service organisation's customers' auditors need evidence about controls over financial reporting. Which report?",
    recallBack: "SOC 1, Type 2 — SOC 1 is for user auditors, and Type 2 tests operating effectiveness over a period.",
  },
  {
    id: "cpa-isc-2", exam: "cpa", sectionId: "isc", sectionName: "ISC",
    title: "Trust services criteria — S.A.P.C.P.", minutes: 6,
    learn: [
      "The five trust services criteria are Security, Availability, Processing integrity, Confidentiality, and Privacy. Security is required in every SOC 2 engagement; the other four are added as the engagement requires.",
      "A customer who needs confidentiality covered must ask for it in scope — it is not automatic.",
    ],
    keyPoints: ["Security is the common criterion — always in scope.", "The other four are optional by engagement.", "Processing integrity = complete, valid, accurate, timely processing."],
    recallFront: "Which trust services criterion is required in every SOC 2 engagement?",
    recallBack: "Security. Availability, processing integrity, confidentiality, and privacy are added only when required.",
  },
  {
    id: "cpa-isc-3", exam: "cpa", sectionId: "isc", sectionName: "ISC",
    title: "Preventive, detective, corrective", minutes: 6,
    learn: [
      "Preventive controls stop the error (an input validation rule). Detective controls find it after it happens (reviewing an exception report). Corrective controls fix it once found.",
      "General controls cover the whole IT environment; application controls cover one system or process. The exam tests the classification, not just the label.",
    ],
    keyPoints: ["Preventive → stop. Detective → find. Corrective → fix.", "A control that finds errors after the fact is detective, however good it is.", "Segregation of duties is the classic preventive control."],
    recallFront: "A control that reviews a daily exception report and follows up on errors is…?",
    recallBack: "A detective control — it finds errors after they happen.",
  },
  // TCP
  {
    id: "cpa-tcp-1", exam: "cpa", sectionId: "tcp", sectionName: "TCP",
    title: "Like-kind exchanges — the two deadlines", minutes: 7,
    learn: [
      "A like-kind exchange of business or investment real property is tax-free when the requirements are met: like-kind property, business or investment use, identification within 45 days, and receipt within 180 days.",
      "Boot received triggers recognised gain up to the boot amount. Basis in the new property = old basis + boot paid − boot received + gain recognised.",
    ],
    keyPoints: ["45 days to identify, 180 days to receive — miss one and the exchange is taxable.", "Boot received = recognised gain, up to the boot.", "Basis carries over, adjusted for boot and gain recognised."],
    recallFront: "Like-kind exchange deadlines?",
    recallBack: "Identify the replacement property within 45 days; receive it within 180 days.",
  },
  {
    id: "cpa-tcp-2", exam: "cpa", sectionId: "tcp", sectionName: "TCP",
    title: "C-corporation distributions — E&P decides", minutes: 7,
    learn: [
      "A distribution from a C-corporation is a dividend only to the extent of current plus accumulated earnings and profits. Above E&P it is a nontaxable return of capital up to the shareholder's stock basis, then capital gain.",
      "That order matters: dividend first (to the extent of E&P), then return of capital, then gain. The exam tests the ordering.",
    ],
    keyPoints: ["Dividend = distribution up to current + accumulated E&P.", "Above E&P → return of capital up to basis → then capital gain.", "E&P is a tax concept, not the same as retained earnings."],
    recallFront: "C-corp with $50,000 current E&P and $30,000 accumulated E&P distributes $100,000. Dividend amount?",
    recallBack: "$80,000 — current + accumulated E&P. The other $20,000 is a return of capital up to basis, then gain.",
  },
  {
    id: "cpa-tcp-3", exam: "cpa", sectionId: "tcp", sectionName: "TCP",
    title: "Roth vs traditional IRA", minutes: 6,
    learn: [
      "Traditional IRA: deductible now, taxed later. Roth IRA: taxed now, qualified distributions tax-free — including the earnings.",
      "Planning is about timing and character: recognising income in a lower-rate year saves tax, and the choice between Roth and traditional is a bet on whether your rate will be higher now or later.",
    ],
    keyPoints: ["Roth: pay tax now, withdraw tax-free (qualified). Traditional: deduct now, pay later.", "Qualified Roth distribution needs the 5-year rule and a qualifying event.", "Deferring income to a lower-bracket year is the classic planning move."],
    recallFront: "A qualified distribution from a Roth IRA is…?",
    recallBack: "Tax-free, including the earnings.",
  },
];
