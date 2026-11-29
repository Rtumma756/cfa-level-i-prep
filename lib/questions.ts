// 100 ORIGINAL practice questions written for this app.
// They are not CFA Institute questions and are not copied from any source.

export interface Question {
  id: number;
  topic: string;
  topicName: string;
  question: string;
  options: string[];
  answer: number; // index of correct option; -1 for free-text items (no options)
  explanation: string;
  // Optional: mixed banks. 'mcq' is the default when omitted.
  // Free-text items carry type: 'free' plus a modelAnswer and
  // checkable keyPoints for self-scoring; options is [] and answer -1.
  type?: "mcq" | "free";
  modelAnswer?: string;
  keyPoints?: string[];
}

export const QUESTIONS: Question[] = [
  // ---- Ethics (1–3) ----
  {
    id: 1,
    topic: "ethics",
    topicName: "Ethics",
    question:
      "An analyst is offered courtside seats by a brokerage that hopes to win her firm's trading business. The seats are worth $400. She has never accepted gifts from brokers before. What should she do?",
    options: [
      "Accept them — $400 is too small to influence a professional.",
      "Accept them but disclose the gift to her employer afterwards.",
      "Decline them, because the gift could reasonably be expected to compromise her independence and objectivity.",
      "Accept them only if she also buys seats for her colleagues.",
    ],
    answer: 2,
    explanation:
      "Standard I(B) Independence and Objectivity: a member must not accept any gift or benefit that could reasonably be expected to compromise independence and objectivity. A $400 gift tied to winning business is exactly that — the test is whether it could reasonably be expected to compromise her, not whether she personally feels influenced.",
  },
  {
    id: 2,
    topic: "ethics",
    topicName: "Ethics",
    question:
      "A portfolio manager learns from a company executive, in confidence, that the company will miss earnings badly. The information is not public. Which action is most appropriate?",
    options: [
      "Sell the stock immediately before the news breaks.",
      "Tell a favoured client first so the client can sell.",
      "Encourage the executive to make the information public, and do not trade or cause others to trade on it meanwhile.",
      "Buy put options, since that is not the same as selling the stock.",
    ],
    answer: 2,
    explanation:
      "Standard II(A) Material Nonpublic Information: if you possess material nonpublic information, you must encourage the source to disclose it publicly, and you must not act or cause others to act on it. Trading options on the same information is still acting on it.",
  },
  {
    id: 3,
    topic: "ethics",
    topicName: "Ethics",
    question:
      "A supervisor instructs an analyst to record revenue a week early so the quarter looks better. The analyst knows this misstates the accounts. What is the correct response?",
    options: [
      "Follow the instruction — the supervisor bears the responsibility.",
      "Refuse, and document the instruction and the refusal.",
      "Follow it once, then raise it at the next review.",
      "Record the revenue but add a footnote explaining the timing.",
    ],
    answer: 1,
    explanation:
      "A supervisor's instruction never excuses a violation. Standard I(A) Knowledge of the Law and Standard IV(C) Responsibilities of Supervisors both point the same way: the analyst must not knowingly participate in a misrepresentation, and should refuse and keep a record.",
  },
  // ---- Quantitative Methods (4–6) ----
  {
    id: 4,
    topic: "quant",
    topicName: "Quantitative Methods",
    question:
      "You invest $1,000 today at 6% per year, compounded annually. What is the value after 3 years?",
    options: ["$1,180.00", "$1,191.02", "$1,200.00", "$1,060.00"],
    answer: 1,
    explanation:
      "FV = PV × (1 + r)ⁿ = $1,000 × (1.06)³ = $1,000 × 1.191016 = $1,191.02. Simple interest would give $1,180 — the extra $11.02 is interest on interest, which is the whole point of compounding.",
  },
  {
    id: 5,
    topic: "quant",
    topicName: "Quantitative Methods",
    question:
      "A fund returned +20% in year 1 and −10% in year 2. What is its geometric mean return over the two years?",
    options: ["5.00%", "3.92%", "10.00%", "4.47%"],
    answer: 1,
    explanation:
      "Geometric mean = [(1.20)(0.90)]^(1/2) − 1 = (1.08)^0.5 − 1 = 1.03923 − 1 = 3.92%. The arithmetic mean (5%) overstates the result because it ignores compounding — the investor actually ended with $1,080 on $1,000, which is 3.92% a year.",
  },
  {
    id: 6,
    topic: "quant",
    topicName: "Quantitative Methods",
    question:
      "In a hypothesis test at the 5% significance level, the p-value is 0.08. What is the correct conclusion?",
    options: [
      "Reject the null hypothesis.",
      "Fail to reject the null hypothesis.",
      "Accept the null hypothesis as proven true.",
      "The test is inconclusive because the sample is too small.",
    ],
    answer: 1,
    explanation:
      "Reject H₀ only when the p-value is smaller than alpha. Here 0.08 > 0.05, so you fail to reject H₀. And you never 'accept' H₀ — failing to reject is not proof that the null is true, only that the evidence was not strong enough to overturn it.",
  },
  // ---- Economics (7–9) ----
  {
    id: 7,
    topic: "economics",
    topicName: "Economics",
    question:
      "A government raises spending on roads and pays for it by borrowing. In the long run, the most likely effect is:",
    options: [
      "Permanently higher real GDP growth.",
      "Higher interest rates and some crowding out of private investment.",
      "Lower prices across the economy.",
      "A permanently lower unemployment rate.",
    ],
    answer: 1,
    explanation:
      "Expansionary fiscal policy can lift output in the short run, but in the long run the extra government borrowing competes for savings, pushing interest rates up and crowding out private investment. Long-run growth comes from labour, capital, and productivity — not from borrowing to spend.",
  },
  {
    id: 8,
    topic: "economics",
    topicName: "Economics",
    question:
      "Which of the following is included in GDP under the expenditure approach?",
    options: [
      "A $500 government transfer payment to a retiree.",
      "The sale of a ten-year-old house for $800,000.",
      "A business buying $20,000 of new machinery.",
      "A parent paying a neighbour $100 in cash to babysit, unreported.",
    ],
    answer: 2,
    explanation:
      "GDP = C + I + G + (X − M). New machinery is investment (I), so it counts. Transfer payments are not payments for goods or services, second-hand sales are not new production, and unreported cash work is not captured in official GDP.",
  },
  {
    id: 9,
    topic: "economics",
    topicName: "Economics",
    question:
      "In the long run, the Phillips curve is vertical. This means:",
    options: [
      "Inflation and unemployment always move together.",
      "There is no permanent trade-off between inflation and unemployment.",
      "Unemployment can be reduced forever by accepting higher inflation.",
      "Central banks cannot influence inflation at all.",
    ],
    answer: 1,
    explanation:
      "The long-run Phillips curve is vertical at the natural rate of unemployment. Higher inflation in the long run does not buy lower unemployment — expectations adjust, and unemployment returns to its natural rate. The short-run trade-off exists only while expectations lag.",
  },
  // ---- Financial Statement Analysis (10–12) ----
  {
    id: 10,
    topic: "fsa",
    topicName: "Financial Statement Analysis",
    question:
      "A company has net income of $50,000, sales of $500,000, total assets of $250,000, and equity of $100,000. What is its ROE under the three-part DuPont analysis?",
    options: ["10%", "20%", "25%", "50%"],
    answer: 3,
    explanation:
      "ROE = margin × turnover × leverage = (50,000 ÷ 500,000) × (500,000 ÷ 250,000) × (250,000 ÷ 100,000) = 0.10 × 2.0 × 2.5 = 0.50 = 50%. The three parts tell the story: a 10% margin, turning assets twice, with 2.5× leverage.",
  },
  {
    id: 11,
    topic: "fsa",
    topicName: "Financial Statement Analysis",
    question:
      "In a period of rising prices, a company using LIFO instead of FIFO will report:",
    options: [
      "Higher net income and higher ending inventory.",
      "Lower net income and lower ending inventory.",
      "Higher net income and lower ending inventory.",
      "The same net income, since inventory method is only a disclosure choice.",
    ],
    answer: 1,
    explanation:
      "Under LIFO in rising prices, the most recent (most expensive) units are treated as sold, so cost of goods sold is higher and net income is lower; the older, cheaper units stay in ending inventory, so inventory is lower. The tax bill is also lower — the main reason firms choose LIFO where it is allowed.",
  },
  {
    id: 12,
    topic: "fsa",
    topicName: "Financial Statement Analysis",
    question:
      "A company's net income has grown 15% a year for three years, but its cash flow from operations has been negative in each of those years. The best interpretation is:",
    options: [
      "The company is clearly healthy — earnings growth is what matters.",
      "Earnings quality should be questioned; the cash flow gap needs investigation.",
      "The company must be committing fraud.",
      "The gap is normal and always reverses the following year.",
    ],
    answer: 1,
    explanation:
      "Persistent divergence between earnings and operating cash flow is a classic earnings-quality warning sign — it can come from aggressive revenue recognition or growing receivables. It does not prove fraud, but it means the analyst should dig into receivables, revenue policy, and working capital before trusting the earnings.",
  },
  // ---- Corporate Finance (13–15) ----
  {
    id: 13,
    topic: "corporate",
    topicName: "Corporate Finance",
    question:
      "A project costs $100,000 today and returns $60,000 in one year and $60,000 in two years. At a 10% discount rate, what is the NPV, and should the project be accepted?",
    options: [
      "NPV $4,132 — accept.",
      "NPV −$4,132 — reject.",
      "NPV $20,000 — accept.",
      "NPV $0 — indifferent.",
    ],
    answer: 0,
    explanation:
      "NPV = 60,000 ÷ 1.10 + 60,000 ÷ 1.10² − 100,000 = 54,545 + 49,587 − 100,000 = $4,132. The NPV is positive, so the project creates value and should be accepted. Note the discounting: the second $60,000 is worth less than the first because it arrives a year later.",
  },
  {
    id: 14,
    topic: "corporate",
    topicName: "Corporate Finance",
    question:
      "A firm has a 40% debt weight and 60% equity weight (market values), an after-tax cost of debt of 4%, and a cost of equity of 12%. What is its WACC?",
    options: ["7.2%", "8.8%", "9.6%", "16.0%"],
    answer: 1,
    explanation:
      "WACC = w(d) × r(d) × (1 − t) is already after tax here, so WACC = 0.40 × 4% + 0.60 × 12% = 1.6% + 7.2% = 8.8%. The weights must be market values, and the debt cost must be after tax — both are given here.",
  },
  {
    id: 15,
    topic: "corporate",
    topicName: "Corporate Finance",
    question:
      "A company is choosing between two mutually exclusive projects. Project A has NPV $50,000 and IRR 25%; Project B has NPV $80,000 and IRR 18%. The cost of capital is 10%. Which project should it choose?",
    options: [
      "Project A, because its IRR is higher.",
      "Project B, because its NPV is higher.",
      "Project A, because its NPV is positive and its IRR is higher.",
      "Neither — both IRRs exceed the cost of capital, so both must be rejected.",
    ],
    answer: 1,
    explanation:
      "When NPV and IRR disagree, follow NPV. NPV measures the actual currency value created for shareholders; IRR can mislead when projects differ in scale — Project A is smaller and earns a higher percentage on less money, but Project B creates $30,000 more wealth.",
  },
  // ---- Equities (16–18) ----
  {
    id: 16,
    topic: "equities",
    topicName: "Equities",
    question:
      "A share will pay a dividend of $2.00 next year. Dividends are expected to grow at 4% a year forever, and the required return is 10%. What is the share's value under the Gordon growth model?",
    options: ["$20.00", "$33.33", "$50.00", "$25.00"],
    answer: 1,
    explanation:
      "V₀ = D₁ ÷ (r − g) = $2.00 ÷ (0.10 − 0.04) = $2.00 ÷ 0.06 = $33.33. The model needs constant growth and r > g — both hold here. If growth were 10% or more, the model would break, which is a favourite exam trap.",
  },
  {
    id: 17,
    topic: "equities",
    topicName: "Equities",
    question:
      "In a semi-strong-form efficient market, which strategy can consistently earn abnormal returns?",
    options: [
      "Technical analysis of past prices.",
      "Fundamental analysis of public financial statements.",
      "Trading on material nonpublic information.",
      "None of the above — all public information is already reflected in prices.",
    ],
    answer: 3,
    explanation:
      "Semi-strong efficiency means all public information is already in the price, so neither technical analysis (past prices) nor fundamental analysis (public information) can consistently beat the market. Only nonpublic information is not yet reflected — though trading on it is illegal and a violation of the Code and Standards.",
  },
  {
    id: 18,
    topic: "equities",
    topicName: "Equities",
    question:
      "A firm retains 60% of earnings and has an ROE of 15%. What is its sustainable growth rate?",
    options: ["6%", "9%", "15%", "25%"],
    answer: 1,
    explanation:
      "Sustainable growth g = retention rate × ROE = 0.60 × 0.15 = 0.09 = 9%. This is the fastest the firm can grow using only internally generated funds, without issuing new equity or changing its leverage.",
  },
  // ---- Fixed Income (19–21) ----
  {
    id: 19,
    topic: "fixed-income",
    topicName: "Fixed Income",
    question:
      "A bond has a coupon rate of 5% and a yield to maturity of 7%. Its price relative to par is:",
    options: [
      "Above par (premium).",
      "At par.",
      "Below par (discount).",
      "Impossible to determine from this information.",
    ],
    answer: 2,
    explanation:
      "Compare the coupon to the yield: coupon (5%) < yield (7%), so the bond must sell below par. Investors will only accept a 5% coupon when the market demands 7% if they pay less than face value up front — the discount makes up the difference.",
  },
  {
    id: 20,
    topic: "fixed-income",
    topicName: "Fixed Income",
    question:
      "A bond has a modified duration of 6.0. If yields rise by 0.5%, the bond's price will approximately:",
    options: ["Rise by 3.0%", "Fall by 3.0%", "Rise by 6.0%", "Fall by 0.5%"],
    answer: 1,
    explanation:
      "%ΔP ≈ −Modified duration × Δy = −6.0 × 0.005 = −0.03 = −3.0%. Price and yield always move in opposite directions, and modified duration is the sensitivity — this is the most-tested formula in Fixed Income.",
  },
  {
    id: 21,
    topic: "fixed-income",
    topicName: "Fixed Income",
    question:
      "Which bond has the highest duration, all else being equal?",
    options: [
      "A 2-year bond with a 10% coupon.",
      "A 10-year bond with a 2% coupon.",
      "A 10-year bond with a 10% coupon.",
      "A 2-year zero-coupon bond.",
    ],
    answer: 1,
    explanation:
      "Duration rises with maturity and falls with coupon. The 10-year, 2% coupon bond combines the longest maturity with the lowest coupon, so it has the highest duration. The 2-year zero has duration equal to its maturity (2 years) — far less than a 10-year bond.",
  },
  // ---- Derivatives (22–24) ----
  {
    id: 22,
    topic: "derivatives",
    topicName: "Derivatives",
    question:
      "You buy a call option with a strike price of $50, paying a premium of $3. At expiry the share price is $60. What is your profit per share?",
    options: ["$10", "$7", "$3", "$13"],
    answer: 1,
    explanation:
      "Payoff = max(0, S − X) = max(0, 60 − 50) = $10. Profit = payoff − premium = $10 − $3 = $7. The premium is a sunk cost paid up front — a common error is to forget to subtract it.",
  },
  {
    id: 23,
    topic: "derivatives",
    topicName: "Derivatives",
    question:
      "What is the main difference between a forward contract and a futures contract?",
    options: [
      "Forwards are exchange-traded; futures are private agreements.",
      "Futures are marked to market daily and traded on an exchange; forwards are private, customised, and settled at expiry.",
      "Forwards have no counterparty risk; futures do.",
      "Futures can only be used for commodities; forwards only for currencies.",
    ],
    answer: 1,
    explanation:
      "Futures are standardised, exchange-traded, and marked to market daily through a clearinghouse, which nearly eliminates counterparty risk. Forwards are private, customised over-the-counter agreements settled at expiry, so counterparty risk remains.",
  },
  {
    id: 24,
    topic: "derivatives",
    topicName: "Derivatives",
    question:
      "A put option has a strike of $40 and the underlying share is trading at $35. The option's intrinsic value is:",
    options: ["$0", "$5", "$35", "$40"],
    answer: 1,
    explanation:
      "Put intrinsic value = max(0, X − S) = max(0, 40 − 35) = $5. The put is in the money because the holder can sell at $40 something worth $35. Intrinsic value can never be negative — an out-of-the-money option has zero intrinsic value, not a negative one.",
  },
  // ---- Alternative Investments (25–27) ----
  {
    id: 25,
    topic: "alternatives",
    topicName: "Alternative Investments",
    question:
      "A hedge fund charges “2 and 20” with a high-water mark. Last year the fund fell 10% and no performance fee was paid. This year it gains 15%. The performance fee is charged on:",
    options: [
      "The full 15% gain this year.",
      "Only the gain above the previous high-water mark.",
      "The full 15% gain plus last year's loss.",
      "Nothing — a fund can only charge a performance fee once.",
    ],
    answer: 1,
    explanation:
      "The high-water mark is the highest value the fund has reached. The manager only earns the 20% performance fee on profits above that mark — so the fund must first recover last year's 10% loss before any performance fee is due on this year's gain.",
  },
  {
    id: 26,
    topic: "alternatives",
    topicName: "Alternative Investments",
    question:
      "The main reason a portfolio manager adds alternative investments is:",
    options: [
      "To guarantee higher returns than stocks.",
      "To improve diversification, since their returns are less correlated with stocks and bonds.",
      "To eliminate all portfolio risk.",
      "To avoid paying management fees.",
    ],
    answer: 1,
    explanation:
      "Alternatives are added mainly for diversification — their lower correlation with public markets can smooth portfolio returns. They do not guarantee higher returns, they cannot eliminate risk, and they typically charge higher fees, not lower ones.",
  },
  {
    id: 27,
    topic: "alternatives",
    topicName: "Alternative Investments",
    question:
      "A property generates net operating income of $120,000 a year and is valued at $1,500,000. What is its capitalisation (cap) rate?",
    options: ["12.5%", "8.0%", "6.7%", "10.0%"],
    answer: 1,
    explanation:
      "Cap rate = NOI ÷ property value = $120,000 ÷ $1,500,000 = 0.08 = 8.0%. The cap rate is the income return on a property — a higher cap rate means more income per dollar of value, which usually signals higher perceived risk.",
  },
  // ---- Portfolio Construction (28–30) ----
  {
    id: 28,
    topic: "portfolio",
    topicName: "Portfolio Construction",
    question:
      "An investor's Investment Policy Statement lists a 25-year time horizon, no need for cash withdrawals, a 25% tax rate, and a restriction against tobacco stocks. Which of these is an objective rather than a constraint?",
    options: [
      "The 25-year time horizon.",
      "The 25% tax rate.",
      "The restriction against tobacco stocks.",
      "None of these — objectives are only risk tolerance and return requirement.",
    ],
    answer: 3,
    explanation:
      "An IPS has two objectives — risk and return — and five constraints: liquidity, legal, time horizon, taxes, and unique circumstances (LLTTCU). Time horizon, taxes, and the tobacco restriction are all constraints; neither objective appears in the list.",
  },
  {
    id: 29,
    topic: "portfolio",
    topicName: "Portfolio Construction",
    question:
      "A portfolio has a return of 12%, a risk-free rate of 3%, and a standard deviation of 15%. What is its Sharpe ratio?",
    options: ["0.60", "0.80", "0.45", "1.20"],
    answer: 0,
    explanation:
      "Sharpe = (Rp − Rf) ÷ σp = (12% − 3%) ÷ 15% = 9% ÷ 15% = 0.60. The Sharpe ratio measures excess return per unit of total risk — a higher Sharpe means more return for each unit of risk taken.",
  },
  {
    id: 30,
    topic: "portfolio",
    topicName: "Portfolio Construction",
    question:
      "Diversification across many uncorrelated stocks reduces which type of risk?",
    options: [
      "Systematic (market) risk.",
      "Unsystematic (firm-specific) risk.",
      "Both systematic and unsystematic risk equally.",
      "Neither — diversification only increases return.",
    ],
    answer: 1,
    explanation:
      "Diversification eliminates unsystematic, firm-specific risk — one company's bad news is offset by another's good news. Systematic risk affects the whole market and cannot be diversified away; it is the risk investors are actually paid to bear, and beta measures it.",
  },
  // ---- Extra questions (31–50): two more per topic, so every topic has 5 for the drill rung ----
  {
    id: 31,
    topic: "ethics",
    topicName: "Ethics",
    question:
      "An analyst prepares a research report and copies several paragraphs from another firm's report without attribution. This is most likely a violation of:",
    options: [
      "Standard I(C) Misrepresentation — presenting others' work as your own.",
      "Standard II(A) Material Nonpublic Information.",
      "Standard IV(B) Additional Compensation Arrangements.",
      "No Standard — research reports are exempt.",
    ],
    answer: 0,
    explanation:
      "Standard I(C) Misrepresentation prohibits presenting someone else's work as your own, including copying without attribution. Citing the source fixes it — plagiarism does not become acceptable because the material is widely available.",
  },
  {
    id: 32,
    topic: "ethics",
    topicName: "Ethics",
    question:
      "A portfolio manager's firm offers a new bonus tied to the volume of client trades. The manager's clients are long-term investors. The best course of action is to:",
    options: [
      "Accept the bonus structure and increase trading to earn it.",
      "Decline to let the bonus influence trading decisions — the client's interests come first.",
      "Trade more, but only in the accounts of clients who would not notice.",
      "Ask the clients to approve the bonus structure.",
    ],
    answer: 1,
    explanation:
      "Standard III(A) Loyalty, Prudence, and Care: the manager must act solely in the clients' interests. A volume-based bonus that encourages unnecessary trading conflicts with that duty — the bonus must not drive the trading.",
  },
  {
    id: 33,
    topic: "quant",
    topicName: "Quantitative Methods",
    question:
      "A portfolio is worth $50,000 today. In one year it is expected to be worth $56,000, and a $1,000 dividend will be paid during the year. What is the expected holding-period return?",
    options: ["12.0%", "14.0%", "10.0%", "11.2%"],
    answer: 1,
    explanation:
      "HPR = (P₁ − P₀ + D₁) ÷ P₀ = ($56,000 − $50,000 + $1,000) ÷ $50,000 = $7,000 ÷ $50,000 = 14%. The dividend counts as part of the return — forgetting it is the classic error.",
  },
  {
    id: 34,
    topic: "quant",
    topicName: "Quantitative Methods",
    question:
      "Two assets have a correlation of −0.8. This means:",
    options: [
      "They always move in opposite directions by the same amount.",
      "They tend to move in opposite directions, strongly.",
      "One causes the other to fall.",
      "Their returns are unrelated.",
    ],
    answer: 1,
    explanation:
      "A correlation of −0.8 is a strong negative relationship: when one tends to rise, the other tends to fall. Correlation is not −1, so the moves are not perfectly opposite, and correlation says nothing about causation.",
  },
  {
    id: 35,
    topic: "economics",
    topicName: "Economics",
    question:
      "A central bank raises its policy rate. In the short run, the most likely effect is:",
    options: [
      "Higher investment and higher inflation.",
      "Lower investment, lower aggregate demand, and lower inflation.",
      "No effect on anything, because money is neutral.",
      "Higher unemployment and higher inflation at the same time.",
    ],
    answer: 1,
    explanation:
      "A higher policy rate raises borrowing costs, which reduces investment and consumption, lowers aggregate demand, and puts downward pressure on inflation. Money neutrality is a long-run idea — in the short run, monetary policy moves real activity.",
  },
  {
    id: 36,
    topic: "economics",
    topicName: "Economics",
    question:
      "A country imposes a tariff on imported steel. The most likely result is:",
    options: [
      "Lower domestic steel prices and higher consumer welfare.",
      "Higher domestic steel prices, gains for domestic producers, and a net welfare loss.",
      "No change in domestic prices.",
      "Higher exports of steel.",
    ],
    answer: 1,
    explanation:
      "A tariff raises the domestic price of the imported good. Domestic producers gain (higher price, more sales) and the government collects revenue, but consumers lose more than producers and the government gain combined — a net welfare loss, plus deadweight loss.",
  },
  {
    id: 37,
    topic: "fsa",
    topicName: "Financial Statement Analysis",
    question:
      "A company has current assets of $300,000 (including inventory of $120,000) and current liabilities of $150,000. What is its quick ratio?",
    options: ["2.0", "1.2", "0.8", "1.5"],
    answer: 1,
    explanation:
      "Quick ratio = (current assets − inventory) ÷ current liabilities = ($300,000 − $120,000) ÷ $150,000 = $180,000 ÷ $150,000 = 1.2. The quick ratio excludes inventory because inventory is the least liquid current asset.",
  },
  {
    id: 38,
    topic: "fsa",
    topicName: "Financial Statement Analysis",
    question:
      "A company's accounts receivable grew 30% while sales grew 5%. The most likely concern for an analyst is:",
    options: [
      "The company is collecting cash faster than before.",
      "Revenue may be recognised aggressively, or customers are paying more slowly.",
      "Inventory turnover has improved.",
      "The company has too little debt.",
    ],
    answer: 1,
    explanation:
      "Receivables growing far faster than sales means revenue is being booked without the cash arriving — either customers are paying slowly or revenue is recognised aggressively. It is an earnings-quality warning sign, not a sign of health.",
  },
  {
    id: 39,
    topic: "corporate",
    topicName: "Corporate Finance",
    question:
      "A company is evaluating a project that requires a $50,000 investment in working capital in year 0, recovered in full at the end of the project. How should the working capital be treated in the NPV calculation?",
    options: [
      "Ignore it — working capital is not a cash flow.",
      "Include a $50,000 outflow in year 0 and a $50,000 inflow at the end.",
      "Include a $50,000 outflow every year.",
      "Include it only as a cost in the first year, with no recovery.",
    ],
    answer: 1,
    explanation:
      "Working capital is a real cash flow: money tied up at the start (outflow) and released at the end (inflow). Ignoring either side misstates the NPV — the timing matters because the recovery is discounted.",
  },
  {
    id: 40,
    topic: "corporate",
    topicName: "Corporate Finance",
    question:
      "A firm with a high proportion of fixed costs has:",
    options: [
      "Low operating leverage and stable earnings.",
      "High operating leverage — small changes in sales cause large changes in operating income.",
      "No operating leverage at all.",
      "Lower risk than a firm with mostly variable costs.",
    ],
    answer: 1,
    explanation:
      "Degree of operating leverage = % change in operating income ÷ % change in sales. High fixed costs mean a small sales change produces a large earnings change — in both directions. That is why high-fixed-cost firms are riskier.",
  },
  {
    id: 41,
    topic: "equities",
    topicName: "Equities",
    question:
      "A company pays a dividend of $1.50 this year and is expected to grow dividends at 3% a year forever. The required return is 9%. Using the Gordon growth model, what is the share worth today?",
    options: ["$16.67", "$25.00", "$25.75", "$50.00"],
    answer: 2,
    explanation:
      "The model needs next year's dividend: D₁ = $1.50 × 1.03 = $1.545. Then V₀ = D₁ ÷ (r − g) = $1.545 ÷ (0.09 − 0.03) = $1.545 ÷ 0.06 = $25.75. Using this year's dividend instead of next year's is the classic error.",
  },
  {
    id: 42,
    topic: "equities",
    topicName: "Equities",
    question:
      "A stock has a beta of 1.5, the risk-free rate is 4%, and the expected market return is 10%. What is the stock's required return under CAPM?",
    options: ["10%", "13%", "14%", "9%"],
    answer: 1,
    explanation:
      "CAPM: E(R) = Rf + β × [E(Rm) − Rf] = 4% + 1.5 × (10% − 4%) = 4% + 9% = 13%. A beta above 1 means the stock is more volatile than the market, so investors demand a higher return.",
  },
  {
    id: 43,
    topic: "fixed-income",
    topicName: "Fixed Income",
    question:
      "Which bond has the lowest duration, all else being equal?",
    options: [
      "A 10-year bond with a 2% coupon.",
      "A 10-year bond with a 10% coupon.",
      "A 2-year bond with a 2% coupon.",
      "A 30-year zero-coupon bond.",
    ],
    answer: 2,
    explanation:
      "Duration falls with a shorter maturity and a higher coupon. The 2-year, 2% coupon bond has the shortest maturity of the group, so it has the lowest duration — even though its coupon is low. The 30-year zero has duration equal to its maturity (30 years), the highest here.",
  },
  {
    id: 44,
    topic: "fixed-income",
    topicName: "Fixed Income",
    question:
      "An investor buys a bond at par with a 6% coupon and holds it to maturity. The investor's realised return will be 6% only if:",
    options: [
      "Interest rates never change.",
      "All coupon payments are reinvested at 6%.",
      "The bond is sold before maturity.",
      "Inflation stays at zero.",
    ],
    answer: 1,
    explanation:
      "Yield to maturity assumes all coupons are reinvested at the yield. If the investor spends the coupons or reinvests them at a different rate, the realised return differs from 6% — this is reinvestment risk, and it is why YTM is a promised yield, not a guaranteed one.",
  },
  {
    id: 45,
    topic: "derivatives",
    topicName: "Derivatives",
    question:
      "You sell a call option with a strike of $80, receiving a premium of $4. At expiry the share price is $95. What is your profit or loss per share?",
    options: [
      "Profit of $4.",
      "Loss of $11.",
      "Profit of $11.",
      "Loss of $4.",
    ],
    answer: 1,
    explanation:
      "As the seller you must pay max(0, S − X) = $15 to the buyer, having received $4 in premium: $4 − $15 = −$11, a loss of $11. The seller's gain is capped at the premium; the loss is not — the mirror image of the buyer's position.",
  },
  {
    id: 46,
    topic: "derivatives",
    topicName: "Derivatives",
    question:
      "A company agrees to swap fixed-rate interest payments for floating-rate payments. This is most likely done to:",
    options: [
      "Eliminate all interest rate risk permanently.",
      "Change the nature of its interest rate exposure — for example, to benefit if rates fall.",
      "Increase its total borrowing.",
      "Avoid paying interest altogether.",
    ],
    answer: 1,
    explanation:
      "A swap exchanges one set of cash flows for another — it changes the exposure, it does not eliminate risk. A company paying fixed that swaps to floating benefits if rates fall (and loses if they rise). Swaps manage risk; they do not remove it.",
  },
  {
    id: 47,
    topic: "alternatives",
    topicName: "Alternative Investments",
    question:
      "A real estate fund reports very low volatility in its returns. The most likely explanation is:",
    options: [
      "Real estate is genuinely much less risky than stocks.",
      "The returns are appraisal-based, which smooths reported values and understates true risk.",
      "The fund uses no leverage at all.",
      "Real estate returns are guaranteed.",
    ],
    answer: 1,
    explanation:
      "Direct real estate is valued by appraisal, not by daily market prices, so reported returns look smoother than the underlying risk. The low reported volatility is largely a measurement artefact — the true risk is higher than the numbers suggest.",
  },
  {
    id: 48,
    topic: "alternatives",
    topicName: "Alternative Investments",
    question:
      "A private equity fund calls capital from investors over several years rather than all at once. This structure exists because:",
    options: [
      "Investors prefer to pay fees slowly.",
      "The fund invests as it finds opportunities, so it draws capital only when needed.",
      "Regulators require it.",
      "It increases the fund's reported return.",
    ],
    answer: 1,
    explanation:
      "Private equity uses committed capital: investors commit a total amount, and the fund calls it in tranches as it finds investments. Uncalled capital stays with the investor until needed — which is also why the reported IRR can look flattering, since it is measured only on called capital.",
  },
  {
    id: 49,
    topic: "portfolio",
    topicName: "Portfolio Construction",
    question:
      "Two portfolios have the same expected return. Portfolio A has a standard deviation of 10% and Portfolio B has a standard deviation of 15%. On the efficient frontier:",
    options: [
      "Both are efficient — they have the same return.",
      "Portfolio A is efficient and B is dominated, because A delivers the same return for less risk.",
      "Portfolio B is efficient because it takes more risk.",
      "Neither can be on the frontier.",
    ],
    answer: 1,
    explanation:
      "The efficient frontier holds the highest return for each level of risk. Two portfolios with the same return but different risk cannot both be efficient — the lower-risk one dominates, and the higher-risk one sits below the frontier.",
  },
  {
    id: 50,
    topic: "portfolio",
    topicName: "Portfolio Construction",
    question:
      "A portfolio returned 14% with a beta of 1.2. The risk-free rate is 3% and the market returned 10%. What is Jensen's alpha?",
    options: [
      "2.6%",
      "1.0%",
      "2.0%",
      "0.0%",
    ],
    answer: 0,
    explanation:
      "Jensen's alpha = Rp − [Rf + βp × (Rm − Rf)] = 14% − [3% + 1.2 × (10% − 3%)] = 14% − [3% + 8.4%] = 14% − 11.4% = 2.6%. Positive alpha means the portfolio beat what CAPM predicted for its risk — skill, or luck.",
  },
  // ---- Expansion (51–100): five more per topic, so every topic has 10 ----
  {
    id: 51,
    topic: "ethics",
    topicName: "Ethics",
    question:
      "A portfolio manager receives a favourable research report before it is published and shares the new recommendation with her largest client first, planning to tell her other clients later in the week. This is most likely a violation of:",
    options: [
      "Standard III(B) Fair Dealing — recommendations must be disseminated fairly and objectively to all clients.",
      "Standard I(B) Independence and Objectivity — the manager's judgement was compromised.",
      "Standard V(A) Diligence and Reasonable Basis — the research was not yet complete.",
      "No Standard — large clients may always receive information first.",
    ],
    answer: 0,
    explanation:
      "Standard III(B) Fair Dealing requires members to deal fairly and objectively with all clients when disseminating investment recommendations. Sharing a recommendation with one client before the others gives that client an unfair advantage — the information must go out to all clients at the same time, or at least on a fair, pre-disclosed basis.",
  },
  {
    id: 52,
    topic: "ethics",
    topicName: "Ethics",
    question:
      "An analyst publishes a buy recommendation based on a detailed model, then deletes all the working papers and data files behind it to save disk space. This is most likely a violation of:",
    options: [
      "Standard I(A) Knowledge of the Law — deleting files is illegal.",
      "Standard V(C) Record Retention — records supporting an analysis or recommendation must be kept.",
      "Standard III(E) Preservation of Confidentiality — the records were client property.",
      "No Standard — record keeping is a firm policy matter, not an ethical one.",
    ],
    answer: 1,
    explanation:
      "Standard V(C) Record Retention requires members to develop and maintain appropriate records to support their investment analyses, recommendations, and actions. Deleting the working papers behind a published recommendation destroys the evidence that the recommendation had a reasonable basis — the records must be kept.",
  },
  {
    id: 53,
    topic: "ethics",
    topicName: "Ethics",
    question:
      "An analyst is offered a paid consulting role by a company she covers, advising it on investor communications. Before accepting, she must:",
    options: [
      "Accept quietly — outside work is her private business.",
      "Disclose the arrangement to her employer and obtain written consent before accepting.",
      "Accept, but only if the pay is less than her salary.",
      "Decline all outside work, since any outside role is a violation.",
    ],
    answer: 1,
    explanation:
      "Standard IV(B) Additional Compensation Arrangements: a member must not accept compensation that competes with, or might reasonably be expected to create a conflict of interest with, the employer's interests unless the member obtains written consent from all parties involved. Disclosure to the employer and written consent must come before accepting.",
  },
  {
    id: 54,
    topic: "ethics",
    topicName: "Ethics",
    question:
      "An adviser recommends a leveraged, highly volatile sector fund to a 72-year-old retiree whose stated objective is capital preservation and steady income, without discussing the fund's risks or alternatives. This is most likely a violation of:",
    options: [
      "Standard III(C) Suitability — a recommendation must fit the client's objectives, constraints, and risk tolerance.",
      "Standard I(B) Independence and Objectivity — the adviser was influenced by the fund.",
      "Standard V(B) Communication with Clients — the fund's prospectus was not attached.",
      "No Standard — the client is free to accept or reject any recommendation.",
    ],
    answer: 0,
    explanation:
      "Standard III(C) Suitability requires members to judge the suitability of an investment in the context of the client's total portfolio, objectives, and constraints. A leveraged volatile fund does not fit a retiree seeking capital preservation — and suitability must be assessed before recommending, not after the client complains.",
  },
  {
    id: 55,
    topic: "ethics",
    topicName: "Ethics",
    question:
      "An analyst learns her firm will issue a buy recommendation on a small stock tomorrow. This afternoon she buys shares of the stock for her own account, planning to sell after the recommendation lifts the price. This is most likely a violation of:",
    options: [
      "Standard VI(B) Priority of Transactions — client transactions must take precedence over personal ones, and front-running is prohibited.",
      "Standard III(A) Loyalty, Prudence, and Care — but only if the trade loses money.",
      "Standard I(C) Misrepresentation — the analyst misled the firm.",
      "No Standard — employees may trade ahead of a recommendation if they use their own money.",
    ],
    answer: 0,
    explanation:
      "Standard VI(B) Priority of Transactions: investment transactions for clients and employers must have priority over transactions in which a member is the beneficial owner. Buying for yourself ahead of a recommendation you know is coming is front-running — it exploits client information for personal gain and is prohibited.",
  },
  {
    id: 56,
    topic: "quant",
    topicName: "Quantitative Methods",
    question:
      "You invest $500 at the end of each year for 4 years at 5% per year. What is the value of the investments at the end of year 4?",
    options: ["$2,000.00", "$2,155.06", "$2,200.00", "$2,431.01"],
    answer: 1,
    explanation:
      "Future value of an ordinary annuity = PMT × [(1 + r)ⁿ − 1] ÷ r = $500 × [(1.05⁴ − 1) ÷ 0.05] = $500 × 4.310125 = $2,155.06. The $2,000 figure ignores interest entirely, and the timing matters — payments at the end of each year earn less than payments at the start.",
  },
  {
    id: 57,
    topic: "quant",
    topicName: "Quantitative Methods",
    question:
      "A portfolio has an expected return of 10% and a standard deviation of 20%. Its coefficient of variation is:",
    options: ["0.5", "1.0", "2.0", "5.0"],
    answer: 2,
    explanation:
      "Coefficient of variation = standard deviation ÷ mean = 20% ÷ 10% = 2.0. It measures risk per unit of return, which lets you compare the riskiness of investments with very different expected returns — a higher CV means more risk for each unit of expected return.",
  },
  {
    id: 58,
    topic: "quant",
    topicName: "Quantitative Methods",
    question:
      "For a normally distributed variable with a mean of 100 and a standard deviation of 15, approximately what percentage of observations fall between 85 and 115?",
    options: ["50%", "68%", "95%", "99%"],
    answer: 1,
    explanation:
      "85 to 115 is one standard deviation either side of the mean (100 ± 15). For a normal distribution, about 68% of observations fall within one standard deviation of the mean, about 95% within two, and about 99% within three — the 68–95–99.7 rule.",
  },
  {
    id: 59,
    topic: "quant",
    topicName: "Quantitative Methods",
    question:
      "A researcher tests whether a fund manager has skill. The manager actually has no skill, but the test concludes that she does. This is:",
    options: [
      "A Type I error — rejecting a true null hypothesis.",
      "A Type II error — failing to reject a false null hypothesis.",
      "A correct decision, because the test is never wrong.",
      "A sampling error, which cannot be avoided by any test.",
    ],
    answer: 0,
    explanation:
      "A Type I error is rejecting the null hypothesis when it is true — a false positive. Here the null (no skill) is true, and the test wrongly rejected it. A Type II error is the opposite: failing to reject a false null, a false negative. The probability of a Type I error is the significance level, alpha.",
  },
  {
    id: 60,
    topic: "quant",
    topicName: "Quantitative Methods",
    question:
      "A fund's time-weighted return over a period is 8%, but its money-weighted return is only 5%. The most likely explanation is:",
    options: [
      "The fund manager traded too frequently.",
      "Large cash inflows arrived just before a period of poor performance.",
      "The fund's fees were unusually high.",
      "The time-weighted return was calculated incorrectly.",
    ],
    answer: 1,
    explanation:
      "Time-weighted return strips out the timing of cash flows, so it measures the manager's skill. Money-weighted return is the IRR — it is dragged down when large inflows arrive just before poor returns, because more money was invested during the bad period. A gap between the two usually tells you about the timing of flows, not about the manager.",
  },
  {
    id: 61,
    topic: "economics",
    topicName: "Economics",
    question:
      "Nominal GDP is $1,200 billion and real GDP is $1,000 billion. The GDP deflator is:",
    options: ["80", "100", "120", "200"],
    answer: 2,
    explanation:
      "GDP deflator = (nominal GDP ÷ real GDP) × 100 = ($1,200 ÷ $1,000) × 100 = 120. A deflator of 120 means the overall price level is 20% higher than in the base year — it is a broad measure of inflation across the whole economy, not just consumer goods.",
  },
  {
    id: 62,
    topic: "economics",
    topicName: "Economics",
    question:
      "A bank receives a new deposit of $1,000 and the required reserve ratio is 10%. Assuming banks lend out all excess reserves and no cash leaks out of the banking system, the maximum total increase in the money supply is:",
    options: ["$1,000", "$9,000", "$10,000", "$100,000"],
    answer: 2,
    explanation:
      "The money multiplier is 1 ÷ reserve ratio = 1 ÷ 0.10 = 10. The $1,000 deposit can ultimately support $1,000 × 10 = $10,000 of total deposits — the original $1,000 plus $9,000 created through repeated lending. The multiplier is a maximum: if banks hold excess reserves or people hold cash, the actual increase is smaller.",
  },
  {
    id: 63,
    topic: "economics",
    topicName: "Economics",
    question:
      "The US dollar appreciates against the euro. The most likely effect on the US economy is:",
    options: [
      "US exports become cheaper for Europeans, so exports rise.",
      "US imports become cheaper and US exports become more expensive for foreign buyers.",
      "Both imports and exports become cheaper.",
      "No effect on trade, because exchange rates only affect financial markets.",
    ],
    answer: 1,
    explanation:
      "When the dollar appreciates, each dollar buys more euros, so imported European goods cost fewer dollars — imports get cheaper. But US goods cost more euros for European buyers, so exports get more expensive and tend to fall. A stronger currency helps consumers and importers, and hurts exporters.",
  },
  {
    id: 64,
    topic: "economics",
    topicName: "Economics",
    question:
      "An industry has many firms selling differentiated products, with low barriers to entry and each firm having some power over its own price. This market structure is:",
    options: [
      "Perfect competition.",
      "Monopolistic competition.",
      "Oligopoly.",
      "Monopoly.",
    ],
    answer: 1,
    explanation:
      "Monopolistic competition combines many firms and easy entry (like perfect competition) with differentiated products that give each firm some pricing power (like monopoly). Restaurants and clothing brands are classic examples. In the long run, easy entry drives economic profit to zero — but firms keep a little pricing power because their products are not identical.",
  },
  {
    id: 65,
    topic: "economics",
    topicName: "Economics",
    question:
      "Which of the following is an automatic stabiliser?",
    options: [
      "A new government infrastructure bill passed during a recession.",
      "Unemployment benefits, which automatically rise in a recession and fall in a boom.",
      "A central bank cutting interest rates after a recession begins.",
      "A one-off tax rebate announced by the government.",
    ],
    answer: 1,
    explanation:
      "Automatic stabilisers are built into the fiscal system and work without any new decision: unemployment benefits rise automatically when people lose jobs, and tax revenues fall automatically as incomes drop, cushioning the downturn. Infrastructure bills, rate cuts, and one-off rebates are discretionary policy — they need someone to act.",
  },
  {
    id: 66,
    topic: "fsa",
    topicName: "Financial Statement Analysis",
    question:
      "A company has annual sales of $365,000, all on credit, and accounts receivable of $36,500. Its days sales outstanding (DSO) is:",
    options: ["10 days", "36.5 days", "100 days", "365 days"],
    answer: 1,
    explanation:
      "Receivables turnover = sales ÷ receivables = $365,000 ÷ $36,500 = 10 times a year. DSO = 365 ÷ turnover = 365 ÷ 10 = 36.5 days. That is how long, on average, the company waits to collect cash after a sale — a rising DSO is a warning that customers are paying more slowly.",
  },
  {
    id: 67,
    topic: "fsa",
    topicName: "Financial Statement Analysis",
    question:
      "A company has cost of goods sold of $400,000 and average inventory of $50,000. Its inventory turnover is:",
    options: ["4 times", "6 times", "8 times", "12 times"],
    answer: 2,
    explanation:
      "Inventory turnover = COGS ÷ average inventory = $400,000 ÷ $50,000 = 8 times a year. That means the company sells through its entire inventory about every 45 days (365 ÷ 8). Higher turnover usually means inventory is managed efficiently — but too high can mean stock-outs.",
  },
  {
    id: 68,
    topic: "fsa",
    topicName: "Financial Statement Analysis",
    question:
      "Under US GAAP, interest paid on borrowings is classified in the statement of cash flows as:",
    options: [
      "A financing activity.",
      "An operating activity.",
      "An investing activity.",
      "It is not shown in the statement of cash flows.",
    ],
    answer: 1,
    explanation:
      "Under US GAAP, interest paid is always an operating cash outflow, because interest is an expense on the income statement. Under IFRS a company has a choice: interest paid may be classified as operating or financing. Dividends paid are financing under US GAAP, and dividends received are operating under US GAAP but may be operating or investing under IFRS.",
  },
  {
    id: 69,
    topic: "fsa",
    topicName: "Financial Statement Analysis",
    question:
      "A machine costs $100,000, has an estimated salvage value of $10,000, and a useful life of 9 years. Annual depreciation under the straight-line method is:",
    options: ["$9,000", "$10,000", "$11,111", "$10,909"],
    answer: 1,
    explanation:
      "Straight-line depreciation = (cost − salvage value) ÷ useful life = ($100,000 − $10,000) ÷ 9 = $90,000 ÷ 9 = $10,000 a year. The $11,111 figure comes from forgetting to subtract salvage value — a common error. Depreciation is an allocation of cost, not a measure of the asset's market value.",
  },
  {
    id: 70,
    topic: "fsa",
    topicName: "Financial Statement Analysis",
    question:
      "A company delivers goods to a customer in December and receives payment in January. Under accrual accounting, the revenue is recognised in:",
    options: [
      "January, when the cash is received.",
      "December, when the goods are delivered and the revenue is earned.",
      "Whichever month the customer prefers.",
      "Both months, split equally.",
    ],
    answer: 1,
    explanation:
      "Under accrual accounting, revenue is recognised when it is earned — when goods are delivered or services performed — not when cash changes hands. The December sale creates December revenue and an accounts receivable; January's cash collection just converts the receivable into cash and is not revenue.",
  },
  {
    id: 71,
    topic: "corporate",
    topicName: "Corporate Finance",
    question:
      "A project costs $10,000 today and returns $4,000 at the end of each of the next three years. The cost of capital is 10%. What is the NPV, and should the project be accepted?",
    options: [
      "NPV approximately −$53 — reject.",
      "NPV approximately +$2,000 — accept.",
      "NPV $0 — indifferent.",
      "NPV approximately −$2,000 — reject.",
    ],
    answer: 0,
    explanation:
      "PV of the inflows = $4,000 × [1 ÷ 1.10 + 1 ÷ 1.10² + 1 ÷ 1.10³] = $4,000 × 2.4869 = $9,947. NPV = $9,947 − $10,000 = −$53. The project destroys a small amount of value, so it should be rejected — even though the undiscounted cash flows ($12,000) exceed the cost, discounting at 10% makes the project worth slightly less than its cost.",
  },
  {
    id: 72,
    topic: "corporate",
    topicName: "Corporate Finance",
    question:
      "A company's next dividend is $3.00, its share price is $50, and dividends are expected to grow at 5% a year forever. Its cost of equity under the dividend discount model is:",
    options: ["6%", "11%", "16%", "5%"],
    answer: 1,
    explanation:
      "Cost of equity = (D₁ ÷ P₀) + g = ($3.00 ÷ $50) + 5% = 6% + 5% = 11%. The dividend yield plus the growth rate is the return shareholders require — the same Gordon growth model rearranged to solve for the required return instead of the price.",
  },
  {
    id: 73,
    topic: "corporate",
    topicName: "Corporate Finance",
    question:
      "Under the Modigliani–Miller theory with corporate taxes, a firm's value:",
    options: [
      "Is unaffected by how much debt it uses.",
      "Increases as it uses more debt, because interest is tax-deductible.",
      "Decreases as it uses more debt, because debt is riskier than equity.",
      "Is maximised by using no debt at all.",
    ],
    answer: 1,
    explanation:
      "Without taxes, Modigliani–Miller says capital structure does not matter. With taxes, interest is tax-deductible while dividends are not, so each dollar of debt creates a tax shield worth the tax rate times the interest — and firm value rises with leverage. In reality the gain is limited by bankruptcy costs and financial distress, which is why firms do not borrow without limit.",
  },
  {
    id: 74,
    topic: "corporate",
    topicName: "Corporate Finance",
    question:
      "A company announces a 2-for-1 stock split. Its share price is $80 before the split. After the split, the most likely outcome is:",
    options: [
      "The share price is about $40, shares outstanding double, and total market value is unchanged.",
      "The share price stays at $80 and total market value doubles.",
      "The share price is about $160 and shares outstanding halve.",
      "The share price is about $40 and total market value halves.",
    ],
    answer: 0,
    explanation:
      "A stock split divides the same company into more, smaller pieces: each old share becomes two shares worth about $40 each, so the total market value is unchanged. A split is cosmetic — it changes the price and the share count, not the value of the firm or any shareholder's proportionate stake.",
  },
  {
    id: 75,
    topic: "corporate",
    topicName: "Corporate Finance",
    question:
      "A company has current assets of $200,000 and current liabilities of $100,000. It uses $50,000 of cash to pay off accounts payable. Its current ratio:",
    options: [
      "Falls from 2.0 to 1.0.",
      "Rises from 2.0 to 3.0.",
      "Stays at 2.0.",
      "Falls from 2.0 to 1.5.",
    ],
    answer: 1,
    explanation:
      "Before: current ratio = $200,000 ÷ $100,000 = 2.0. Paying $50,000 of payables reduces both cash (a current asset) and payables (a current liability) by $50,000: new ratio = $150,000 ÷ $50,000 = 3.0. When the current ratio is above 1, paying down current liabilities with current assets raises the ratio — both sides fall by the same amount, but the denominator falls proportionally more.",
  },
  {
    id: 76,
    topic: "equities",
    topicName: "Equities",
    question:
      "A share trades at $60 and the company's earnings per share are $4.00. Its price-to-earnings (P/E) ratio is:",
    options: ["10", "12", "15", "20"],
    answer: 2,
    explanation:
      "P/E = price ÷ EPS = $60 ÷ $4.00 = 15. The P/E tells you how many dollars investors pay for each dollar of annual earnings — 15 means they pay $15 for $1 of earnings. Compare it with peers and with the company's growth rate: a high P/E is only justified if earnings are expected to grow quickly.",
  },
  {
    id: 77,
    topic: "equities",
    topicName: "Equities",
    question:
      "A company earns $5.00 per share and pays a dividend of $2.00 per share. Its retention rate is:",
    options: ["40%", "60%", "250%", "150%"],
    answer: 1,
    explanation:
      "Retention rate = 1 − payout ratio = 1 − ($2.00 ÷ $5.00) = 1 − 0.40 = 0.60 = 60%. The firm pays out 40% of earnings as dividends and keeps 60% to reinvest. Retention times ROE is the sustainable growth rate — here, with a 15% ROE, the firm could grow at 9% without new equity.",
  },
  {
    id: 78,
    topic: "equities",
    topicName: "Equities",
    question:
      "A company has total shareholders' equity of $2,000,000 and 100,000 shares outstanding. Its book value per share is:",
    options: ["$10", "$20", "$50", "$200"],
    answer: 1,
    explanation:
      "Book value per share = total equity ÷ shares outstanding = $2,000,000 ÷ 100,000 = $20. It is the accounting value of each share's claim on the firm's net assets. Comparing market price to book value (the P/B ratio) shows whether investors value the firm above or below its accounting net worth.",
  },
  {
    id: 79,
    topic: "equities",
    topicName: "Equities",
    question:
      "A company issues cumulative preferred shares, then skips two years of preferred dividends because of poor earnings. When earnings recover, the company must:",
    options: [
      "Pay common dividends first, then preferred dividends if anything is left.",
      "Pay the missed preferred dividends in full before paying any common dividend.",
      "Never pay the missed dividends — skipped dividends are gone forever.",
      "Convert the preferred shares into common shares automatically.",
    ],
    answer: 1,
    explanation:
      "Cumulative preferred shares accumulate unpaid dividends: the arrears must be paid in full before the company can pay any dividend to common shareholders. That is the protection cumulative preference gives — non-cumulative preferred shares would lose the missed dividends permanently. Preferred dividends are not a legal obligation like bond interest, but the arrears block common dividends until cleared.",
  },
  {
    id: 80,
    topic: "equities",
    topicName: "Equities",
    question:
      "A share is trading at $48. An investor places a limit order to buy at $45. The order will:",
    options: [
      "Execute immediately at $48.",
      "Execute immediately at $45.",
      "Not execute unless the price falls to $45 or below.",
      "Execute at the end of the trading day at the closing price.",
    ],
    answer: 2,
    explanation:
      "A limit buy order sets the maximum price the investor will pay — it only executes at $45 or lower. At a market price of $48 the order sits unfilled until the price drops. That is the trade-off of limit orders: price control, but no guarantee of execution, unlike a market order which executes immediately at the best available price.",
  },
  {
    id: 81,
    topic: "fixed-income",
    topicName: "Fixed Income",
    question:
      "A bond with a $1,000 par value and a 6% coupon trades at $950. Its current yield is closest to:",
    options: ["6.00%", "6.32%", "5.70%", "6.67%"],
    answer: 1,
    explanation:
      "Current yield = annual coupon ÷ price = $60 ÷ $950 = 6.32%. Because the bond trades below par, the current yield is above the coupon rate — the investor gets the same $60 coupon on a smaller investment. Current yield ignores the capital gain at maturity, so it understates the yield to maturity for a discount bond.",
  },
  {
    id: 82,
    topic: "fixed-income",
    topicName: "Fixed Income",
    question:
      "What is the Macaulay duration of a 5-year zero-coupon bond?",
    options: ["0 years", "2.5 years", "5 years", "10 years"],
    answer: 2,
    explanation:
      "Macaulay duration is the weighted-average time to receipt of the bond's cash flows. A zero-coupon bond has only one cash flow — the principal at maturity in 5 years — so its Macaulay duration equals its maturity, 5 years. For a coupon bond, duration is always less than maturity because some cash arrives earlier.",
  },
  {
    id: 83,
    topic: "fixed-income",
    topicName: "Fixed Income",
    question:
      "Yields fall sharply. A bond's actual price increase will be larger than the increase predicted by modified duration alone, because:",
    options: [
      "Duration always overestimates price changes.",
      "Convexity adds a positive adjustment — the price–yield relationship is curved, not straight.",
      "The coupon payments increase when yields fall.",
      "The bond's maturity shortens when yields fall.",
    ],
    answer: 1,
    explanation:
      "Duration is a linear approximation to a curved relationship. Because the price–yield curve is convex, the actual price rise when yields fall is larger than duration predicts, and the actual price fall when yields rise is smaller than duration predicts. Convexity is always a benefit to the bondholder for a plain-vanilla bond — the adjustment is positive in both directions.",
  },
  {
    id: 84,
    topic: "fixed-income",
    topicName: "Fixed Income",
    question:
      "A corporate bond yields 8% and a Treasury bond of the same maturity yields 5%. The credit spread is:",
    options: ["3 basis points", "30 basis points", "300 basis points", "3,000 basis points"],
    answer: 2,
    explanation:
      "Credit spread = corporate yield − Treasury yield = 8% − 5% = 3% = 300 basis points (1% = 100 bps). The spread compensates investors for the corporate bond's default risk and lower liquidity. When the economy weakens, spreads typically widen as default risk rises.",
  },
  {
    id: 85,
    topic: "fixed-income",
    topicName: "Fixed Income",
    question:
      "An investor holds a callable bond. Interest rates fall sharply. The most likely outcome is:",
    options: [
      "The bond's price rises as much as a comparable non-callable bond.",
      "The issuer calls the bond to refinance at the lower rate, capping the investor's price gain.",
      "The investor can demand a higher coupon.",
      "The bond automatically converts into shares.",
    ],
    answer: 1,
    explanation:
      "A callable bond gives the issuer the right to redeem it early. When rates fall, the issuer can call the bond and reissue cheaper debt — so the investor gets the principal back just when reinvesting it would earn less, and the bond's price cannot rise much above the call price. That capped upside is why callable bonds yield more than otherwise identical non-callable bonds.",
  },
  {
    id: 86,
    topic: "derivatives",
    topicName: "Derivatives",
    question:
      "You buy a put option with a strike price of $30, paying a premium of $2. At expiry, the share price is $20. What is your profit per share, and what is the breakeven share price at expiry?",
    options: [
      "Profit $8, breakeven $28.",
      "Profit $10, breakeven $30.",
      "Profit $8, breakeven $32.",
      "Loss $2, breakeven $28.",
    ],
    answer: 0,
    explanation:
      "Put payoff = max(0, X − S) = $30 − $20 = $10. Profit = $10 − $2 premium = $8. Breakeven is where payoff equals premium: X − S = $2, so S = $28. Below $28 the put buyer profits; above $30 the option expires worthless and the loss is limited to the $2 premium.",
  },
  {
    id: 87,
    topic: "derivatives",
    topicName: "Derivatives",
    question:
      "You buy a call option and pay a premium of $5. What is the maximum loss you can suffer on this position?",
    options: ["$5 — the premium paid.", "Unlimited.", "The strike price.", "The share price at expiry."],
    answer: 0,
    explanation:
      "An option buyer's maximum loss is the premium paid — here $5. If the option expires out of the money, it is worth zero and the buyer loses only the premium. The upside is unlimited for a call buyer, which is the mirror image of the seller, whose gain is capped at the premium and whose loss is unlimited.",
  },
  {
    id: 88,
    topic: "derivatives",
    topicName: "Derivatives",
    question:
      "A futures contract is marked to market daily. If the futures price rises by $500 in one day, what happens to the long position's margin account that day?",
    options: [
      "Nothing — gains and losses are settled only at expiry.",
      "It is credited $500 that day, and the short position's account is debited $500.",
      "It is debited $500 that day.",
      "It is credited $500 only if the position is closed.",
    ],
    answer: 1,
    explanation:
      "Marking to market settles gains and losses in cash every day: the long's margin account is credited $500 and the short's is debited $500. That daily settlement is what keeps futures counterparty risk small — losses cannot build up unseen until expiry, unlike a forward, where the whole gain or loss settles at the end.",
  },
  {
    id: 89,
    topic: "derivatives",
    topicName: "Derivatives",
    question:
      "You enter a long forward contract to buy an asset at $100 in three months. At expiry the spot price is $110. Your gain or loss is:",
    options: [
      "A gain of $10.",
      "A loss of $10.",
      "A gain of $100.",
      "No gain or loss — forwards always settle at the agreed price with no profit.",
    ],
    answer: 0,
    explanation:
      "A long forward must buy at the agreed $100 something worth $110 at expiry, so the gain is $110 − $100 = $10. Forwards are zero-sum: the long's $10 gain is the short's $10 loss. The forward price was set so the contract had zero value at inception — the gain comes from the price moving in the long's favour afterwards.",
  },
  {
    id: 90,
    topic: "derivatives",
    topicName: "Derivatives",
    question:
      "An investor owns 100 shares trading at $50 and worries the price may fall before she can sell. She buys put options with a strike of $50. This strategy is best described as:",
    options: [
      "A naked call — it increases her risk.",
      "A protective put — it limits her downside while keeping the upside.",
      "A covered call — it generates income but caps the upside.",
      "Speculation — it only makes money if the shares rise.",
    ],
    answer: 1,
    explanation:
      "A protective put is insurance for a long stock position: if the shares fall below $50, the put gains value and offsets the loss, so the downside is limited to the premium paid plus any fall to the strike. If the shares rise, the investor keeps the gain, minus the premium. It costs money up front — the price of the insurance.",
  },
  {
    id: 91,
    topic: "alternatives",
    topicName: "Alternatives",
    question:
      "A commodity futures price is higher than the spot price. This market condition is called:",
    options: [
      "Backwardation.",
      "Contango.",
      "Arbitrage.",
      "Hedging.",
    ],
    answer: 1,
    explanation:
      "Contango is when futures prices are above the spot price. An investor who rolls a long futures position in contango sells the expiring contract cheaper than the new one costs, so the roll yield is negative — a drag on returns. The opposite, futures below spot, is backwardation, which gives a positive roll yield to a long position.",
  },
  {
    id: 92,
    topic: "alternatives",
    topicName: "Alternatives",
    question:
      "A private equity fund reports negative returns in its first two years, even though its portfolio companies are performing as expected. The most likely explanation is:",
    options: [
      "The fund's investments have all failed.",
      "The J-curve effect — management fees and early costs are incurred before investments are exited at a gain.",
      "The fund is using too little leverage.",
      "Private equity returns are always negative at first because of taxes.",
    ],
    answer: 1,
    explanation:
      "The J-curve describes private equity's typical return pattern: early years show negative returns because management fees are charged on committed capital while investments are still being made and have not yet been sold. Returns turn positive later as portfolio companies are exited. A J-curve is normal — it is not evidence that the investments are failing.",
  },
  {
    id: 93,
    topic: "alternatives",
    topicName: "Alternatives",
    question:
      "To keep its tax status, a real estate investment trust (REIT) in the United States is generally required to:",
    options: [
      "Distribute at least 90% of its taxable income to shareholders each year.",
      "Invest only in residential property.",
      "Hold every property for at least ten years.",
      "Pay no dividends at all.",
    ],
    answer: 0,
    explanation:
      "A US REIT must distribute at least 90% of its taxable income as dividends to keep its pass-through tax status — the REIT itself pays little or no corporate tax, and the income is taxed in shareholders' hands. That is why REITs are popular with income investors: the structure forces most of the rental income out as dividends.",
  },
  {
    id: 94,
    topic: "alternatives",
    topicName: "Alternatives",
    question:
      "A hedge fund has a one-year lock-up period. An investor who invested six months ago now wants her money back. The most likely outcome is:",
    options: [
      "She can redeem immediately, because lock-ups are only a guideline.",
      "She cannot redeem until the lock-up expires — the fund needs stable capital to execute its strategy.",
      "She can redeem, but only if she pays a 50% penalty.",
      "She can redeem only the profits, not the principal.",
    ],
    answer: 1,
    explanation:
      "A lock-up period bars redemptions for a set time after investment — the investor cannot get her money back until it expires. Lock-ups let the manager invest in illiquid positions without fear of sudden withdrawals, but they are a real cost to the investor: her capital is tied up even if her own circumstances change.",
  },
  {
    id: 95,
    topic: "alternatives",
    topicName: "Alternatives",
    question:
      "Which characteristic is most typical of infrastructure investments, such as toll roads and airports?",
    options: [
      "Short holding periods and highly liquid markets.",
      "Long-lived assets generating stable, often inflation-linked cash flows.",
      "Returns that are unrelated to inflation.",
      "No regulatory or political risk.",
    ],
    answer: 1,
    explanation:
      "Infrastructure assets are long-lived, essential, and often have regulated or contracted revenues that rise with inflation — tolls and airport charges commonly adjust with price levels. That stable, inflation-linked income is the main attraction. The trade-off is illiquidity, long holding periods, and material regulatory and political risk.",
  },
  {
    id: 96,
    topic: "portfolio",
    topicName: "Portfolio Construction",
    question:
      "A portfolio returned 14% with a beta of 1.25. The risk-free rate is 4%. What is its Treynor ratio?",
    options: ["8.0", "10.0", "0.08", "12.5"],
    answer: 0,
    explanation:
      "Treynor = (Rp − Rf) ÷ βp = (14% − 4%) ÷ 1.25 = 10% ÷ 1.25 = 8.0. Where the Sharpe ratio divides excess return by total risk (standard deviation), Treynor divides by systematic risk (beta) — so it is the right measure for a portfolio that is one part of a larger, diversified holding.",
  },
  {
    id: 97,
    topic: "portfolio",
    topicName: "Portfolio Construction",
    question:
      "Under Roy's safety-first criterion, an investor wants to minimise the chance of falling below a 4% threshold return. Portfolio A has an expected return of 10% and a standard deviation of 8%. Its safety-first ratio is:",
    options: ["0.75", "0.50", "1.25", "2.00"],
    answer: 0,
    explanation:
      "Safety-first ratio = (E(R) − threshold) ÷ σ = (10% − 4%) ÷ 8% = 6% ÷ 8% = 0.75. A higher ratio means a smaller probability of falling below the threshold — the investor picks the portfolio with the highest ratio. It is a shortfall-risk measure, not a total-risk measure like the Sharpe ratio.",
  },
  {
    id: 98,
    topic: "portfolio",
    topicName: "Portfolio Construction",
    question:
      "A client has a 30-year horizon and a stable, high income — so her ability to take risk is high — but she says she would panic and sell if her portfolio fell 10%. Her overall risk tolerance is best described as:",
    options: [
      "High, because her ability to take risk is high.",
      "Low — willingness to take risk governs when it is lower than ability.",
      "Moderate, because ability and willingness average out.",
      "High, because a 30-year horizon makes short-term falls irrelevant.",
    ],
    answer: 1,
    explanation:
      "Risk tolerance has two parts: ability (financial capacity — horizon, income, wealth) and willingness (psychological comfort with volatility). When they conflict, the lower one governs — a portfolio the client cannot stomach will be sold at the worst moment, whatever the horizon says. The adviser's job is to reconcile the two, usually by starting at the willingness level and educating the client.",
  },
  {
    id: 99,
    topic: "portfolio",
    topicName: "Portfolio Construction",
    question:
      "A pension fund's investment policy sets a long-term target of 60% equities and 40% bonds. For the next quarter the manager shifts to 65% equities because she expects equities to outperform. The 60/40 mix and the temporary shift are, respectively:",
    options: [
      "Tactical asset allocation, then strategic asset allocation.",
      "Strategic asset allocation, then tactical asset allocation.",
      "Both strategic asset allocation.",
      "Both tactical asset allocation.",
    ],
    answer: 1,
    explanation:
      "Strategic asset allocation is the long-term target mix set by the investment policy statement — here 60/40. Tactical asset allocation is a short-term deviation from that target to exploit a perceived opportunity — here the move to 65% equities. Tactical shifts are expected to be reversed; the strategic mix is the anchor the portfolio returns to.",
  },
  {
    id: 100,
    topic: "portfolio",
    topicName: "Portfolio Construction",
    question:
      "Two assets have a correlation of +1.0. Adding the second asset to a portfolio holding only the first asset will:",
    options: [
      "Eliminate the portfolio's unsystematic risk.",
      "Provide no diversification benefit — the assets always move together.",
      "Reduce portfolio risk to zero.",
      "Double the portfolio's expected return.",
    ],
    answer: 1,
    explanation:
      "Diversification works because assets do not move in lockstep — when one falls, another may rise. With a correlation of +1.0 the two assets always move together in the same direction, so combining them changes nothing about risk: there is no diversification benefit at all. The benefit grows as correlation falls, and is greatest when correlation is negative.",
  },
];

export interface Flashcard {
  id: number;
  topic: string;
  front: string;
  back: string;
}

export const FLASHCARDS: Flashcard[] = [
  { id: 1, topic: "Ethics", front: "Name the seven Standards of Professional Conduct, in order.", back: "I. Professionalism · II. Integrity of Capital Markets · III. Duties to Clients · IV. Duties to Employers · V. Investment Analysis, Recommendations & Actions · VI. Conflicts of Interest · VII. Responsibilities as a CFA Institute Member or Candidate." },
  { id: 2, topic: "Ethics", front: "You hold material nonpublic information. What must you do first?", back: "Encourage the source to disclose it publicly — and do not act, or cause others to act, on it meanwhile." },
  { id: 3, topic: "Quantitative Methods", front: "What is the difference between time-weighted and money-weighted return?", back: "Time-weighted return removes the effect of cash-flow timing (it is the standard for comparing managers). Money-weighted return is the IRR — it is distorted by the size and timing of cash flows." },
  { id: 4, topic: "Quantitative Methods", front: "When do you reject the null hypothesis?", back: "When the p-value is smaller than the significance level (alpha). If p > alpha, you fail to reject H₀ — never 'accept' it." },
  { id: 5, topic: "Quantitative Methods", front: "Geometric mean vs arithmetic mean — which one for multi-period returns?", back: "Geometric mean. It accounts for compounding; the arithmetic mean overstates multi-period returns." },
  { id: 6, topic: "Economics", front: "GDP = ?", back: "GDP = C + I + G + (X − M): consumption + investment + government spending + net exports. Only final goods and services count." },
  { id: 7, topic: "Economics", front: "What does a vertical long-run Phillips curve mean?", back: "There is no permanent trade-off between inflation and unemployment — unemployment returns to its natural rate in the long run." },
  { id: 8, topic: "Financial Statement Analysis", front: "DuPont: ROE = ?", back: "ROE = Net profit margin × Asset turnover × Financial leverage = (NI ÷ Sales) × (Sales ÷ Assets) × (Assets ÷ Equity)." },
  { id: 9, topic: "Financial Statement Analysis", front: "In rising prices, how does LIFO differ from FIFO?", back: "LIFO: higher COGS, lower net income, lower taxes, lower ending inventory. FIFO: the opposite — higher profit, higher taxes, higher inventory." },
  { id: 10, topic: "Financial Statement Analysis", front: "What is free cash flow?", back: "FCF = Cash flow from operations − Capital expenditures. The cash left after maintaining the asset base." },
  { id: 11, topic: "Corporate Finance", front: "When NPV and IRR disagree, which rule wins?", back: "NPV, always. IRR can mislead when cash flows change sign or projects differ in scale; NPV measures value created in currency terms." },
  { id: 12, topic: "Corporate Finance", front: "WACC = ?", back: "WACC = w(d)·r(d)·(1 − t) + w(e)·r(e), using market-value weights and the after-tax cost of debt." },
  { id: 13, topic: "Equities", front: "Gordon growth model: V₀ = ?", back: "V₀ = D₁ ÷ (r − g). Only valid with constant growth and r > g." },
  { id: 14, topic: "Equities", front: "What is priced in a semi-strong efficient market?", back: "All public information — past prices and public financial statements included. Only nonpublic information is not yet reflected." },
  { id: 15, topic: "Fixed Income", front: "A bond's coupon is 5% and its yield is 7%. Premium or discount?", back: "Discount — below par. Coupon < yield means the price must fall below face value to deliver the required yield." },
  { id: 16, topic: "Fixed Income", front: "Modified duration 6, yields rise 0.5% — price change?", back: "About −3.0%. %ΔP ≈ −ModDur × Δy = −6 × 0.5% = −3%. Price and yield always move in opposite directions." },
  { id: 17, topic: "Derivatives", front: "Call buyer vs put buyer — who gains when the price rises?", back: "The call buyer gains when the price rises above the strike; the put buyer gains when it falls below the strike. 'Call up, put down.' The buyer's maximum loss is the premium." },
  { id: 18, topic: "Derivatives", front: "Forward vs future — the key difference?", back: "Futures are standardised, exchange-traded, and marked to market daily. Forwards are private, customised, and settled at expiry, with counterparty risk." },
  { id: 19, topic: "Alternative Investments", front: "What is a high-water mark?", back: "The highest value a hedge fund has reached. The manager only earns the performance fee (typically 20%) on profits above that mark." },
  { id: 20, topic: "Portfolio Construction", front: "IPS constraints — what does LLTTCU stand for?", back: "Liquidity · Legal · Time horizon · Taxes · (unique) Constraints · Uniqueness. Objectives are Risk and Return (RR)." },
  { id: 21, topic: "Portfolio Construction", front: "Sharpe ratio = ?", back: "(Rp − Rf) ÷ σp — excess return per unit of total risk. Treynor uses beta instead of standard deviation." },
  { id: 22, topic: "Portfolio Construction", front: "What does diversification remove — and what can it never remove?", back: "It removes unsystematic (firm-specific) risk. It can never remove systematic (market) risk — that is what beta measures and what investors are paid for." },
];
