// CFA Level I Prep — grounded content.
// Facts verified by web search Nov 28, 2026. Date-stamp: verify against
// CFA Institute (cfainstitute.org) before registering. Do not invent figures.

export interface Topic {
  id: string;
  name: string;
  short: string;
  weight: string;
  weightNote: string;
  questions: string;
  hours: string;
  summary: string[];
  rememberThis: string;
  mnemonics: { title: string; text: string }[];
  traps: string[];
  formulas: { name: string; formula: string; note: string }[];
  // Optional: difficulty-graded concept ladder — easy foundations →
  // medium application → hard edge cases/traps. Rendered in the guide.
  concepts?: { level: "easy" | "medium" | "hard"; title: string; text: string }[];
}

export const TOPICS: Topic[] = [
  {
    id: "ethics",
    name: "Ethical and Professional Standards",
    short: "Ethics",
    weight: "10–15%",
    weightNote: "Down from 15–20% in 2026",
    questions: "18–27 of 180",
    hours: "30–45 hrs of ~300",
    summary: [
      "Ethics is the one topic where reading the question carefully matters more than maths. It tests the CFA Institute Code of Ethics and Standards of Professional Conduct — seven Standards that govern how charterholders and candidates must behave toward clients, employers, and the market.",
      "The exam loves grey areas: a situation that looks fine at first glance but breaches a Standard in a subtle way. The winning habit is to ask, for every scenario: whose interests come first, what was disclosed, and was independence compromised?",
      "Expect vignettes about gifts, outside compensation, material nonpublic information, misrepresentation, and conflicts of interest. The correct answer is usually the most conservative, client-first action — disclose, get consent, or decline.",
    ],
    rememberThis:
      "Loyalty, prudence, and care to clients comes first — and a violation can never be fixed by good intentions or by disclosing it after the fact without consent.",
    mnemonics: [
      {
        title: "The seven Standards — in order: P.I.D.D.I.C.R.",
        text: "P — Professionalism · I — Integrity of Capital Markets · D — Duties to Clients · D — Duties to Employers · I — Investment Analysis, Recommendations & Actions · C — Conflicts of Interest · R — Responsibilities as a CFA Institute Member or Candidate. Remember the initials P-I-D-D-I-C-R: Professionalism and Integrity first, then the two Duties (Clients, then Employers), then Investment Analysis, Conflicts, and Responsibilities.",
      },
      {
        title: "Duties to Clients — “L.F.C.”",
        text: "Loyalty, prudence and care; Fair dealing; Confidentiality — plus suitability, and performance presentation. When a client scenario appears, check these three first.",
      },
      {
        title: "Material nonpublic information",
        text: "If you have it, you must encourage the source to disclose it publicly — and you must not act or cause others to act on it. “Encourage disclosure, then wait.”",
      },
    ],
    traps: [
      "Accepting a gift that could reasonably be expected to compromise independence — even a small one, if it is tied to future business.",
      "Disclosing a conflict after acting on it. Disclosure must come before, and consent must be obtained.",
      "Assuming a supervisor's instruction excuses a violation — it does not. You must refuse and document it.",
      "Sharing client information with your employer or colleagues without a legitimate business need.",
    ],
    formulas: [
      { name: "No calculation", formula: "Ethics is tested conceptually, not with formulas.", note: "Spend the time on the Standards and on practice vignettes instead." },
    ],
  },
  {
    id: "quant",
    name: "Quantitative Methods",
    short: "Quant",
    weight: "11–14%",
    weightNote: "Up from 6–9% in 2026 — a bigger topic now",
    questions: "20–25 of 180",
    hours: "33–42 hrs of ~300",
    summary: [
      "Quant is the toolkit every other topic borrows: time value of money, rates of return, probability, distributions, sampling, and hypothesis testing. If Quant is shaky, Fixed Income, Equities, and Portfolio Construction all get harder.",
      "Start with time value of money until the calculator feels automatic — present value, future value, annuities, and uneven cash flows. Then move to returns (holding period, money-weighted vs time-weighted) and risk (variance, standard deviation, covariance, correlation).",
      "The second half is statistics: normal and lognormal distributions, confidence intervals, and hypothesis testing. The exam tests whether you can set up a test and interpret the result — not whether you can memorise a table of critical values.",
    ],
    rememberThis:
      "Time-weighted return removes the effect of cash-flow timing; money-weighted return (IRR) is distorted by it — and the exam will ask you to tell them apart.",
    mnemonics: [
      {
        title: "Hypothesis testing — “H.A.T. Decides”",
        text: "1. State H₀ and H₁ · 2. Choose the test statistic · 3. Set the significance level · 4. Compute the test statistic · 5. Make a decision (reject or fail to reject H₀). Never say “accept H₀” — you only fail to reject it.",
      },
      {
        title: "Type I vs Type II error",
        text: "Type I = rejecting a true null (a false alarm). Type II = failing to reject a false null (a missed signal). Alpha is the probability of a Type I error.",
      },
      {
        title: "Covariance sign",
        text: "Positive covariance: the two assets move together. Negative: they move apart. Correlation just rescales covariance to between −1 and +1.",
      },
    ],
    traps: [
      "Using the arithmetic mean where the geometric mean is required for multi-period returns.",
      "Confusing money-weighted (IRR) and time-weighted returns when cash flows occur mid-period.",
      "Forgetting that a confidence interval widens when confidence rises or the sample shrinks.",
      "Rejecting H₀ when the p-value is greater than alpha — the p-value must be smaller than alpha to reject.",
    ],
    formulas: [
      { name: "Future value", formula: "FV = PV × (1 + r)ⁿ", note: "r = periodic rate, n = number of periods." },
      { name: "Present value", formula: "PV = FV ÷ (1 + r)ⁿ", note: "Discounting is the reverse of compounding." },
      { name: "Holding-period return", formula: "HPR = (P₁ − P₀ + D₁) ÷ P₀", note: "Includes both price change and income." },
      { name: "Geometric mean return", formula: "R̄g = [(1+R₁)(1+R₂)…(1+Rₙ)]^(1/n) − 1", note: "Use for multi-period average returns." },
      { name: "Standard deviation", formula: "σ = √[ Σ (Rᵢ − R̄)² ÷ (n − 1) ]", note: "Sample uses n − 1 in the denominator." },
      { name: "Correlation", formula: "ρ = Cov(R₁, R₂) ÷ (σ₁ × σ₂)", note: "Always between −1 and +1." },
      { name: "z-statistic", formula: "z = (x̄ − μ₀) ÷ (σ ÷ √n)", note: "Use z when the population variance is known." },
    ],
  },
  {
    id: "economics",
    name: "Economics",
    short: "Economics",
    weight: "6–9%",
    weightNote: "Unchanged from 2026",
    questions: "11–16 of 180",
    hours: "18–27 hrs of ~300",
    summary: [
      "Economics covers how firms and markets work (micro) and how whole economies grow and are steered (macro). At Level I the emphasis is on intuition and diagrams, not algebra.",
      "On the micro side, know market structures — perfect competition, monopoly, monopolistic competition, oligopoly — and how each sets price and output. On the macro side, know GDP measurement, the business cycle, inflation, unemployment, and how central banks and governments use monetary and fiscal policy.",
      "International trade and currency exchange rates round it out: why countries trade, what tariffs do, and what moves exchange rates.",
    ],
    rememberThis:
      "In the long run, monetary policy moves prices, not real output — money is neutral in the long run, so central banks target inflation, not permanent growth.",
    mnemonics: [
      {
        title: "Market structures — price vs marginal cost",
        text: "Perfect competition: P = MC. Monopoly: P > MC, and it produces where MR = MC. The further from perfect competition, the bigger the markup over MC.",
      },
      {
        title: "GDP — the expenditure approach",
        text: "GDP = C + I + G + (X − M). Consumption + Investment + Government spending + Net exports. If you can build it, you can spot what counts and what does not (transfer payments and second-hand sales do not).",
      },
      {
        title: "Phillips curve",
        text: "Short run: lower unemployment, higher inflation (a trade-off). Long run: the curve is vertical at the natural rate of unemployment — no permanent trade-off.",
      },
    ],
    traps: [
      "Counting intermediate goods or transfer payments in GDP — only final goods and services count.",
      "Confusing a shift of a demand curve with a movement along it — price changes move along; income, tastes, and substitutes shift.",
      "Assuming expansionary fiscal policy always raises output — in the long run it mainly raises prices and interest rates (crowding out).",
      "Mixing up nominal and real exchange rates — the real rate adjusts for price levels in the two countries.",
    ],
    formulas: [
      { name: "GDP (expenditure)", formula: "GDP = C + I + G + (X − M)", note: "C consumption, I investment, G government, X−M net exports." },
      { name: "Price elasticity of demand", formula: "E = %ΔQ ÷ %ΔP", note: "|E| > 1 is elastic; < 1 is inelastic." },
      { name: "Real interest rate", formula: "r ≈ nominal rate − expected inflation", note: "Fisher approximation; exact form divides by (1 + inflation)." },
      { name: "Money multiplier", formula: "Multiplier = 1 ÷ reserve requirement", note: "A lower reserve requirement means more money creation." },
    ],
  },
  {
    id: "fsa",
    name: "Financial Statement Analysis",
    short: "FSA",
    weight: "11–14%",
    weightNote: "Unchanged from 2026",
    questions: "20–25 of 180",
    hours: "33–42 hrs of ~300",
    summary: [
      "FSA is one of the biggest topics and one of the most practical: reading the income statement, balance sheet, and cash-flow statement, and using ratios to judge a company.",
      "Learn how the three statements connect — net income flows to retained earnings, and the cash-flow statement reconciles accrual profit to cash. Then learn the accounting choices that move the numbers: inventory methods (FIFO vs LIFO), depreciation, and revenue recognition.",
      "The exam rewards analysts who can spot quality of earnings: aggressive revenue recognition, capitalising costs that should be expensed, and one-off gains dressed up as operating performance.",
    ],
    rememberThis:
      "Cash flow from operations is harder to manipulate than net income — when earnings and cash flow disagree for a long time, trust the cash flow and investigate the earnings.",
    mnemonics: [
      {
        title: "DuPont analysis — “P × A × L”",
        text: "ROE = Net profit margin × Asset turnover × Financial leverage. Margin = Net income ÷ Sales · Turnover = Sales ÷ Assets · Leverage = Assets ÷ Equity. Three drivers, one story: is the return from profitability, efficiency, or borrowing?",
      },
      {
        title: "FIFO vs LIFO in rising prices",
        text: "FIFO: higher ending inventory, higher gross profit, higher taxes. LIFO: lower profit, lower taxes, lower inventory on the balance sheet. “FIFO inflates profit when prices rise.”",
      },
      {
        title: "Cash-flow statement — the three buckets",
        text: "Operating (day-to-day business), Investing (long-term assets), Financing (debt and equity). Interest paid is operating under IFRS and US GAAP; dividends paid are financing under IFRS but operating is an option — know the classification differences.",
      },
    ],
    traps: [
      "Treating a rise in accounts receivable as cash — it is revenue recognised but not yet collected, so it reduces operating cash flow.",
      "Forgetting that LIFO reserve converts LIFO inventory to a FIFO basis (LIFO inventory + LIFO reserve = FIFO inventory).",
      "Calling a company healthy on net income alone while operating cash flow is negative.",
      "Confusing the current ratio (liquidity) with the debt-to-equity ratio (solvency) — different questions, different ratios.",
    ],
    formulas: [
      { name: "ROE (DuPont, 3-part)", formula: "ROE = (NI ÷ Sales) × (Sales ÷ Assets) × (Assets ÷ Equity)", note: "Margin × turnover × leverage." },
      { name: "Current ratio", formula: "Current assets ÷ Current liabilities", note: "Above 1 means short-term assets cover short-term debts." },
      { name: "Quick ratio", formula: "(Cash + Marketable securities + Receivables) ÷ Current liabilities", note: "Excludes inventory — the strictest liquidity test." },
      { name: "Debt-to-equity", formula: "Total debt ÷ Total shareholders' equity", note: "Higher = more leverage, more risk." },
      { name: "Interest coverage", formula: "EBIT ÷ Interest expense", note: "How many times earnings cover interest." },
      { name: "Inventory turnover", formula: "COGS ÷ Average inventory", note: "Higher generally means faster-moving stock." },
      { name: "Receivables turnover", formula: "Revenue ÷ Average receivables", note: "Days sales outstanding = 365 ÷ this ratio." },
      { name: "Free cash flow", formula: "FCF = CFO − Capital expenditures", note: "Cash left after maintaining the asset base." },
    ],
  },
  {
    id: "corporate",
    name: "Corporate Finance",
    short: "Corp. Finance",
    weight: "6–9%",
    weightNote: "Renamed from Corporate Issuers in 2027",
    questions: "11–16 of 180",
    hours: "18–27 hrs of ~300",
    summary: [
      "Corporate Finance asks how companies decide what to invest in, how to fund it, and how to return cash to shareholders. It is the bridge between the financial statements and valuation.",
      "Capital budgeting is the core: NPV, IRR, payback, and discounted payback. NPV is king — it measures value created in currency terms, and it is the only rule that is always consistent with maximising shareholder wealth.",
      "Then come the cost of capital (WACC), capital structure (how much debt vs equity), dividends, and corporate governance — who watches management on behalf of shareholders.",
    ],
    rememberThis:
      "When NPV and IRR disagree, follow NPV. IRR can mislead when cash flows change sign or projects differ in scale; NPV never does.",
    mnemonics: [
      {
        title: "Capital budgeting rules — “N.I.P.”",
        text: "NPV > 0 accept · IRR > cost of capital accept · Payback < target accept. NPV is the tiebreaker. IRR assumes reinvestment at the IRR itself — NPV assumes reinvestment at the cost of capital, which is more realistic.",
      },
      {
        title: "WACC — the weighted blend",
        text: "WACC = w(d)×r(d)×(1−t) + w(e)×r(e). Debt is cheaper because interest is tax-deductible and lenders are paid first — but too much debt raises the cost of equity.",
      },
      {
        title: "Dividend theories",
        text: "MM irrelevance: dividends don't matter in a perfect market. Bird-in-the-hand: investors prefer dividends now. Tax preference: investors prefer capital gains if taxed less. Know the argument, not just the name.",
      },
    ],
    traps: [
      "Accepting a project because its IRR is high when its NPV is negative — IRR can be gamed by scale and timing.",
      "Using the book value of debt and equity in WACC — use market values.",
      "Forgetting the tax shield: the after-tax cost of debt is r(d) × (1 − tax rate).",
      "Counting sunk costs in a capital-budgeting decision — only incremental cash flows matter.",
    ],
    formulas: [
      { name: "NPV", formula: "NPV = Σ [ CFₜ ÷ (1 + r)ᵗ ] − Initial outlay", note: "Accept if NPV > 0." },
      { name: "IRR", formula: "The discount rate r where NPV = 0", note: "Accept if IRR > cost of capital." },
      { name: "WACC", formula: "w(d)·r(d)·(1−t) + w(e)·r(e)", note: "Weights are market-value weights." },
      { name: "Cost of equity (CAPM)", formula: "r(e) = Rf + β × (Rm − Rf)", note: "Rf risk-free rate, β beta, Rm market return." },
      { name: "After-tax cost of debt", formula: "r(d) × (1 − tax rate)", note: "Interest is tax-deductible." },
      { name: "Degree of operating leverage", formula: "DOL = %Δ operating income ÷ %Δ sales", note: "High fixed costs = high DOL = more volatile earnings." },
    ],
  },
  {
    id: "equities",
    name: "Equities",
    short: "Equities",
    weight: "11–14%",
    weightNote: "Renamed from Equity Investments in 2027",
    questions: "20–25 of 180",
    hours: "33–42 hrs of ~300",
    summary: [
      "Equities covers how stock markets work and how shares are valued. It starts with market structure — exchanges, order types, indices — and ends with the valuation models you will use again at Levels II and III.",
      "The centrepiece is the dividend discount model: a share is worth the present value of its future dividends. The Gordon growth model is the workhorse version, and free cash flow models are its cousins for companies that pay little or no dividend.",
      "Market efficiency ties it together: in a weak-form efficient market, past prices don't predict future prices; in a semi-strong market, public information is already in the price; in a strong-form market, even private information is.",
    ],
    rememberThis:
      "A share's value is the present value of its future cash flows to shareholders — every valuation model in this topic is just a different way of estimating those cash flows and discounting them.",
    mnemonics: [
      {
        title: "Gordon growth model",
        text: "V₀ = D₁ ÷ (r − g). Value = next year's dividend ÷ (required return − growth). It only works if r > g and growth is constant — if g is close to r, the answer explodes, which tells you the model is being misused.",
      },
      {
        title: "Market efficiency — “W.S.S.”",
        text: "Weak: past prices reflected. Semi-strong: all public info reflected. Strong: all info, public and private, reflected. Each form includes the one before it.",
      },
      {
        title: "P/E intuition",
        text: "Justified P/E rises with growth and payout, and falls with the required return. If a stock's P/E is far above its justified level, the market is pricing in growth the company may not deliver.",
      },
    ],
    traps: [
      "Applying the Gordon growth model when growth exceeds the required return — the model breaks (negative denominator).",
      "Using trailing P/E and forward P/E interchangeably — they use different earnings, so they give different answers.",
      "Assuming a low P/E always means cheap — it can mean low growth or high risk.",
      "Forgetting that in a semi-strong efficient market, fundamental analysis cannot consistently earn abnormal returns.",
    ],
    formulas: [
      { name: "Gordon growth model", formula: "V₀ = D₁ ÷ (r − g)", note: "Requires constant growth g < r." },
      { name: "Dividend discount model", formula: "V₀ = Σ [ Dₜ ÷ (1 + r)ᵗ ]", note: "Present value of all future dividends." },
      { name: "Justified forward P/E", formula: "P₀/E₁ = (1 − b) ÷ (r − g)", note: "b = retention rate, so (1 − b) is the payout ratio." },
      { name: "Sustainable growth rate", formula: "g = Retention rate × ROE", note: "How fast a firm can grow using only internal funds." },
      { name: "CAPM (required return)", formula: "E(R) = Rf + β × [E(Rm) − Rf]", note: "Beta measures systematic risk only." },
      { name: "Holding-period return", formula: "HPR = (P₁ − P₀ + D₁) ÷ P₀", note: "Same return, equity context." },
    ],
  },
  {
    id: "fixed-income",
    name: "Fixed Income",
    short: "Fixed Income",
    weight: "11–14%",
    weightNote: "Unchanged from 2026",
    questions: "20–25 of 180",
    hours: "33–42 hrs of ~300",
    summary: [
      "Fixed Income is bond maths: how bonds are priced, what yield means, and how prices move when rates move. It is heavily tested and very learnable — the formulas are few and they repeat.",
      "A bond's price is the present value of its coupons plus its principal, discounted at the yield. When yields rise, prices fall — and the longer the bond and the lower its coupon, the more the price moves.",
      "Duration measures that sensitivity; convexity refines it. The yield curve and credit spreads explain why two bonds with the same maturity can pay very different yields.",
    ],
    rememberThis:
      "Price and yield always move in opposite directions — and duration tells you how much: a bond with duration 5 loses roughly 5% for a 1% rise in yield.",
    mnemonics: [
      {
        title: "Duration rules",
        text: "Longer maturity → higher duration. Lower coupon → higher duration. Lower yield → higher duration. Zero-coupon bond: duration = maturity. Macaulay duration is in years; modified duration is what you multiply by the yield change.",
      },
      {
        title: "Yield curve shapes",
        text: "Upward sloping (normal): long rates above short rates. Flat: all similar. Inverted: short rates above long rates — often read as a recession warning.",
      },
      {
        title: "Bond price vs par",
        text: "Coupon > yield → price above par (premium). Coupon = yield → price at par. Coupon < yield → price below par (discount). Compare the coupon to the yield, not to anything else.",
      },
    ],
    traps: [
      "Saying a bond's price rises when yields rise — it falls, always.",
      "Confusing Macaulay duration (years) with modified duration (the sensitivity measure) — use modified duration for the price-change estimate.",
      "Forgetting convexity: duration alone underestimates the price gain when yields fall and overestimates the loss when yields rise.",
      "Using the coupon rate as the discount rate — price the bond at the yield, not the coupon.",
    ],
    formulas: [
      { name: "Bond price", formula: "P = Σ [ C ÷ (1 + y)ᵗ ] + FV ÷ (1 + y)ⁿ", note: "Present value of coupons plus principal." },
      { name: "Current yield", formula: "Annual coupon ÷ Bond price", note: "Ignores capital gains and time to maturity." },
      { name: "Yield to maturity", formula: "The rate y that makes price = PV of cash flows", note: "Solved by trial or calculator — the bond's internal rate of return." },
      { name: "Modified duration", formula: "ModDur = MacDur ÷ (1 + y/m)", note: "m = compounding periods per year." },
      { name: "Approx. price change", formula: "%ΔP ≈ −ModDur × Δy", note: "Add +½ × convexity × (Δy)² for the refined estimate." },
      { name: "Credit spread", formula: "Yield on risky bond − Yield on risk-free bond", note: "Wider spreads mean more perceived credit risk." },
    ],
  },
  {
    id: "derivatives",
    name: "Derivatives",
    short: "Derivatives",
    weight: "6–9%",
    weightNote: "Up from 5–8% in 2026",
    questions: "11–16 of 180",
    hours: "18–27 hrs of ~300",
    summary: [
      "Derivatives are contracts whose value comes from something else — forwards, futures, options, and swaps. At Level I you need the payoff logic, not the pricing maths.",
      "Forwards and futures lock in a price today for a transaction later: the long side gains when the price rises, the short side gains when it falls. Futures differ from forwards mainly in daily settlement (marking to market) and standardisation.",
      "Options are different: the buyer pays a premium for the right, not the obligation, to buy (call) or sell (put). The buyer's loss is capped at the premium; the seller's risk is not. Swaps exchange cash flows — most commonly fixed for floating interest payments.",
    ],
    rememberThis:
      "An option buyer's maximum loss is the premium paid — and that asymmetry (limited loss, unlimited gain for a call buyer) is the whole point of options.",
    mnemonics: [
      {
        title: "Call vs put payoffs",
        text: "Call buyer: gains when price rises above the strike. Put buyer: gains when price falls below the strike. “Call up, put down.” The seller is the mirror image — they collect the premium and hope the option expires worthless.",
      },
      {
        title: "In, at, or out of the money",
        text: "Call: in the money if spot > strike. Put: in the money if spot < strike. At the money: spot = strike. Out of the money: no intrinsic value — only time value, if any.",
      },
      {
        title: "Forwards vs futures",
        text: "Forward: private, customised, settled at expiry, counterparty risk. Future: exchange-traded, standardised, marked to market daily, cleared — almost no counterparty risk.",
      },
    ],
    traps: [
      "Saying the option seller's loss is limited — for a naked call writer it is not.",
      "Confusing intrinsic value (in-the-money amount) with the option's total value, which also includes time value.",
      "Forgetting that futures are marked to market daily — gains and losses are settled each day, not only at expiry.",
      "Treating a forward's value at inception as non-zero — at inception a forward is worth zero to both sides.",
    ],
    formulas: [
      { name: "Call payoff at expiry", formula: "max(0, S − X) − premium", note: "S = spot price, X = strike. Buyer’s profit." },
      { name: "Put payoff at expiry", formula: "max(0, X − S) − premium", note: "Buyer’s profit." },
      { name: "Forward price", formula: "F₀ = S₀ × (1 + r)ᵀ", note: "No-arbitrage price (ignoring storage and income)." },
      { name: "Intrinsic value (call)", formula: "max(0, S − X)", note: "Intrinsic value can never be negative." },
      { name: "Option value", formula: "Value = Intrinsic value + Time value", note: "Time value falls to zero at expiry." },
    ],
  },
  {
    id: "alternatives",
    name: "Alternative Investments",
    short: "Alternatives",
    weight: "6–9%",
    weightNote: "Down from 7–10% in 2026",
    questions: "11–16 of 180",
    hours: "18–27 hrs of ~300",
    summary: [
      "Alternative Investments covers everything that is not a stock, bond, or cash: real estate, private equity, hedge funds, commodities, and infrastructure. The theme is diversification — these assets behave differently from public markets.",
      "Each type has its own structure and fee model. Hedge funds charge “2 and 20” (2% management, 20% of profits above a hurdle); private equity uses committed capital drawn over years; real estate is valued by income, not by a daily market price.",
      "The exam focuses on characteristics: illiquidity, high minimums, valuation difficulty, and the diversification benefit — plus the risks, especially leverage and lock-ups.",
    ],
    rememberThis:
      "The main reason to add alternatives is diversification — their returns are less correlated with stocks and bonds, which can smooth a portfolio even if the return is no higher.",
    mnemonics: [
      {
        title: "Hedge fund fees — “2 and 20”",
        text: "2% of assets per year + 20% of profits above the high-water mark. The high-water mark means the manager only earns the performance fee after recovering past losses.",
      },
      {
        title: "REIT vs direct real estate",
        text: "REITs trade like stocks (liquid, daily priced). Direct real estate is illiquid and appraised, not market-priced — so its reported volatility looks lower than it really is.",
      },
      {
        title: "Private equity stages",
        text: "Venture capital (early, high risk) → Growth equity (expanding firms) → Buyout (mature firms, often with leverage). Risk falls as the company matures; so does the expected return.",
      },
    ],
    traps: [
      "Trusting reported volatility of illiquid assets — appraisal-based values smooth returns and understate true risk.",
      "Forgetting the high-water mark: a hedge fund that lost money last year earns no performance fee until it makes it back.",
      "Assuming alternatives always raise returns — their main benefit is diversification, and fees and illiquidity are real costs.",
      "Confusing a hedge fund's lock-up period (when you cannot redeem) with its notice period (how far ahead you must ask).",
    ],
    formulas: [
      { name: "Hedge fund performance fee", formula: "20% × (End value − High-water mark)", note: "Only when the fund exceeds its high-water mark." },
      { name: "Real estate cap rate", formula: "Net operating income ÷ Property value", note: "Higher cap rate = higher income per dollar of value." },
      { name: "Net asset value (fund)", formula: "NAV = (Assets − Liabilities) ÷ Shares outstanding", note: "The per-share value of a fund." },
    ],
  },
  {
    id: "portfolio",
    name: "Portfolio Construction",
    short: "Portfolio",
    weight: "8–12%",
    weightNote: "Renamed from Portfolio Management in 2027",
    questions: "14–22 of 180",
    hours: "24–36 hrs of ~300",
    summary: [
      "Portfolio Construction is where everything comes together: building a portfolio for a real client, given their return needs, risk tolerance, time horizon, and constraints.",
      "The framework is the Investment Policy Statement (IPS): objectives (risk and return) and constraints (liquidity, time horizon, taxes, legal, uniqueness). Learn the RR + LLTTCU structure — it appears on almost every exam that touches this topic.",
      "Then comes the efficient frontier and the Capital Market Line: diversification removes unsystematic risk, leaving only systematic risk — which is what beta measures and what investors are paid for.",
    ],
    rememberThis:
      "Diversification eliminates unsystematic (firm-specific) risk, not systematic (market) risk — a well-diversified portfolio still moves with the market, and that is what beta captures.",
    mnemonics: [
      {
        title: "IPS constraints — “LLTTCU”",
        text: "Liquidity · Legal · Time horizon · Taxes · Constraints (unique circumstances) · Uniqueness. Objectives are Risk and Return (RR). Say “R-R, L-L-T-T-C-U” and you have the whole IPS skeleton.",
      },
      {
        title: "Efficient frontier",
        text: "The set of portfolios with the highest expected return for each level of risk. Anything below the frontier is dominated — the same risk for less return, or more risk for the same return.",
      },
      {
        title: "Risk types",
        text: "Systematic risk = market-wide, cannot be diversified away, measured by beta. Unsystematic risk = firm-specific, can be diversified away. Total risk = systematic + unsystematic.",
      },
    ],
    traps: [
      "Saying diversification removes all risk — it removes only unsystematic risk.",
      "Mixing up the Capital Market Line (efficient portfolios, total risk on the x-axis) with the Security Market Line (individual assets, beta on the x-axis).",
      "Writing an IPS objective as a wish (“grow the money”) instead of a measurable target with a risk tolerance.",
      "Assuming a risk-averse investor and a risk-tolerant investor share the same optimal portfolio — the frontier is the same, the point on it is not.",
    ],
    formulas: [
      { name: "Portfolio expected return", formula: "E(Rp) = Σ wᵢ × E(Rᵢ)", note: "Weighted average of the assets' expected returns." },
      { name: "Portfolio variance (2 assets)", formula: "σp² = w₁²σ₁² + w₂²σ₂² + 2w₁w₂Cov₁₂", note: "The covariance term is where diversification works." },
      { name: "CAPM / SML", formula: "E(Rᵢ) = Rf + βᵢ × [E(Rm) − Rf]", note: "The Security Market Line — expected return for a given beta." },
      { name: "Sharpe ratio", formula: "(Rp − Rf) ÷ σp", note: "Excess return per unit of total risk. Higher is better." },
      { name: "Treynor ratio", formula: "(Rp − Rf) ÷ βp", note: "Excess return per unit of systematic risk." },
      { name: "Jensen's alpha", formula: "α = Rp − [Rf + βp × (Rm − Rf)]", note: "Return above what CAPM predicted — positive alpha means skill (or luck)." },
    ],
  },
];

export interface ExamWindow {
  id: string;
  label: string;
  dates: string;
  registration: string;
  scheduling: string;
  reschedule: string;
  status: string;
  examStart: string;
}

export const EXAM_WINDOWS: ExamWindow[] = [
  {
    id: "feb2027",
    label: "February 2027",
    dates: "Feb 22–28, 2027",
    registration: "Registration closed",
    scheduling: "Scheduling closed",
    reschedule: "Paid deferrals eliminated from Feb 2027 exams",
    status: "Closed",
    examStart: "2027-02-22",
  },
  {
    id: "may2027",
    label: "May 2027",
    dates: "May 11–17, 2027",
    registration: "Standard registration open until Feb 10, 2027",
    scheduling: "Scheduling deadline Feb 16, 2027",
    reschedule: "Reschedule by Apr 30, 2027 (US$250 within the same window)",
    status: "Standard open",
    examStart: "2027-05-11",
  },
  {
    id: "aug2027",
    label: "August 2027",
    dates: "Aug 15–22, 2027",
    registration: "Early registration open until Jan 20, 2027; standard closes Apr 29, 2027",
    scheduling: "Scheduling deadline May 6, 2027",
    reschedule: "Reschedule within the same window US$250",
    status: "Early open",
    examStart: "2027-08-15",
  },
  {
    id: "nov2027",
    label: "November 2027",
    dates: "Nov 13–19, 2027",
    registration: "Dates published; deadlines to be announced",
    scheduling: "To be announced",
    reschedule: "Reschedule within the same window US$250",
    status: "Dates published",
    examStart: "2027-11-13",
  },
];

export const FACTS = {
  updated: "Nov 28, 2026",
  format:
    "180 standalone multiple-choice questions, in two sessions of 135 minutes each (90 questions per session). That is about 90 seconds per question, with no penalty for wrong answers. All questions are equally weighted.",
  fees: "Early registration US$1,140; standard registration US$1,490 (Level I, from Feb 2026). No one-time enrollment fee — eliminated April 2025. Rescheduling within the same window costs US$250. Paid deferrals were eliminated from Feb 2027 exams.",
  calculators: "Texas Instruments BA II Plus (including the BA II Plus Professional) and the Hewlett Packard 12C (including the HP 12C Platinum) are the only approved calculators.",
  passRates:
    "Level I 10-year average pass rate is about 40%. 2026 windows: February 45% (24,006 candidates), May 39% (31,566), August 43% (28,145). First-time candidates pass more often (about 49–52%) than candidates who deferred (about 25%).",
  mps: "The minimum passing score (MPS) is 1600 on the 1000–1900 scale (since Feb 2025). CFA Institute does not publish a fixed percentage of correct answers needed to pass.",
  results: "Results are typically released about 60 days after the exam window closes. Check the CFA Institute website for the exact date for your window.",
  mockTargetNote:
    "The 70% mock-exam target used in this app is guidance from prep providers, not an official CFA Institute figure. CFA Institute does not publish a pass percentage.",
};
