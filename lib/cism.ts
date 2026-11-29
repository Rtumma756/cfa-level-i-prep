// CISM (Certified Information Security Manager) — grounded content.
// Facts verified by web search Nov 28, 2026. Date-stamp: verify against
// ISACA (isaca.org) before registering. Do not invent figures. Fees and
// weights change — confirm with ISACA. Pass-rate and score-equivalence
// figures are prep-provider estimates, labelled as such.

import type { Topic } from "./data";

export interface SecurityFacts {
  structure: string;
  format: string;
  fees: string;
  scheduling: string;
  eligibility: string;
  endorsement: string;
  maintenance: string;
  passRates: string;
  outlineNote: string;
}

export const CISM_SECTIONS: Topic[] = [
  {
    id: "governance",
    name: "Information Security Governance",
    short: "Governance",
    weight: "18%",
    weightNote: "Outline effective Nov 3, 2026",
    questions: "27 of 150",
    hours: "~22 hrs of ~120",
    summary: [
      "Governance is where the CISM starts — and where most engineers-turned-candidates stumble. It is not about firewalls or encryption; it is about who decides, who is accountable, and how security serves the business. The exam wants you to think like a manager: your job is to make sure the right decisions are made, by the right people, with the right information.",
      "The core ideas are the security strategy, the governance framework, and the business case. A security strategy must be built from the organisation's business objectives, not from a list of threats. The governance framework — policies, roles, and accountability — is how that strategy is carried out, and the business case is how you get it funded: security spending must be justified in business terms, not technical ones.",
      "Expect scenario questions about the board, senior management, and the information security manager's role. Who owns the risk? Who approves the policy? Who reports to whom? The correct answer is usually the one that puts accountability at the top and keeps the security manager in an advisory, coordinating role — not the one that makes the manager do everything personally.",
    ],
    rememberThis:
      "The board and senior management own the risk and the accountability for security — the information security manager advises, coordinates, and reports. A manager who takes ownership of a business risk has already got the question wrong.",
    mnemonics: [
      {
        title: "Governance — “S.P.A.”",
        text: "Strategy → Policy → Accountability. The strategy comes from business objectives, the policy turns it into rules, and accountability assigns who owns each decision. If a scenario is missing one of the three, that is the gap.",
      },
      {
        title: "The business case — “R.O.I. in business words”",
        text: "Justify security spending with business outcomes — reduced risk, regulatory compliance, customer trust, avoided losses — never with technical features. A firewall's throughput is not a business case; the losses it prevents are.",
      },
      {
        title: "Who decides — “Top down”",
        text: "The board sets direction, senior management approves the strategy and owns the risk, the information security manager develops and coordinates the programme. Decisions flow down; reporting flows up.",
      },
    ],
    traps: [
      "Answering as an engineer — choosing the technically strongest control instead of the one that fits the business need and the governance decision.",
      "Letting the information security manager 'own' the risk. The manager advises and coordinates; the business owns the risk.",
      "Approving a policy at the wrong level — a policy needs senior management or board approval, not the security team's say-so.",
      "Writing a strategy from threats instead of business objectives — the exam wants the strategy to start with what the business needs.",
      "Confusing a policy (what must be done, approved at the top) with a procedure or standard (how it is done, set lower down).",
    ],
    formulas: [
      { name: "Governance chain", formula: "Business objectives → Security strategy → Policies → Standards & procedures", note: "Each level flows from the one above; a policy that does not trace back to a business objective is hard to defend." },
      { name: "Roles", formula: "Board: direction · Senior management: ownership · Security manager: coordination", note: "Know who decides, who owns, and who advises — the exam tests all three." },
    ],
  },
  {
    id: "risk",
    name: "Information Security Risk Management",
    short: "Risk",
    weight: "20%",
    weightNote: "Outline effective Nov 3, 2026",
    questions: "30 of 150",
    hours: "~24 hrs of ~120",
    summary: [
      "Risk management is the CISM's decision-making engine: identify the risk, analyse it, evaluate it against the organisation's risk appetite, and then treat it. The exam tests the process, not the maths — though one formula, ALE = SLE × ARO, does appear, and you should be able to use it.",
      "The four risk treatments are the heart of the domain: accept, mitigate, transfer, or avoid. Each has a place. Accepting is legitimate when the cost of fixing a risk is higher than the risk itself — but it must be a documented decision by the risk owner, not a shrug. Transferring (usually insurance or outsourcing) does not remove the risk; accountability stays with the organisation.",
      "Risk assessment follows a fixed order: establish the context, identify assets and threats, assess vulnerabilities, analyse likelihood and impact, and then evaluate. The exam loves to ask what comes first, what a risk register contains, and who owns the residual risk after treatment. The answer is almost always the business owner of the asset, not the security team.",
    ],
    rememberThis:
      "Risk treatment is a business decision by the risk owner, in the language of cost and appetite — and residual risk, whatever is left after treatment, is accepted by the business, not by the security team.",
    mnemonics: [
      {
        title: "The four treatments — “A.M.T.A.”",
        text: "Accept · Mitigate · Transfer · Avoid. Accept when the fix costs more than the risk; mitigate when a control is worth the cost; transfer when someone else can carry it (insurance, outsourcing); avoid by stopping the activity altogether.",
      },
      {
        title: "ALE — “S times A”",
        text: "Annualised Loss Expectancy = Single Loss Expectancy × Annualised Rate of Occurrence. SLE is the cost of one incident; ARO is how often it happens each year. If the control costs more than the ALE it saves, the control is not worth buying.",
      },
      {
        title: "Risk register — “What, who, how much”",
        text: "Every risk in the register needs a description, an owner, a likelihood and impact rating, a treatment, and the residual risk. A risk without an owner is not managed.",
      },
    ],
    traps: [
      "Treating risk transfer as risk removal — insurance or outsourcing moves the financial exposure, not the accountability. The organisation still owns the risk.",
      "Accepting a risk without a documented decision by the risk owner — silent acceptance is not acceptance, it is negligence.",
      "Mixing up a threat (something that could cause harm) with a vulnerability (a weakness that could be exploited) and with the risk itself (likelihood × impact).",
      "Forgetting risk appetite — a risk below appetite is accepted; a risk above it must be treated. The appetite is set by senior management, not by the security team.",
      "Using ALE to pick a control without comparing it to the control's cost — a control that costs more than the loss it prevents is a bad buy.",
    ],
    formulas: [
      { name: "Annualised loss expectancy", formula: "ALE = SLE × ARO", note: "SLE = single loss expectancy (cost of one incident); ARO = annualised rate of occurrence (incidents per year)." },
      { name: "Single loss expectancy", formula: "SLE = Asset value × Exposure factor", note: "Exposure factor is the share of the asset's value lost in one incident." },
      { name: "Risk", formula: "Risk = Likelihood × Impact", note: "Qualitative ratings (high/medium/low) are the usual exam form; the same logic drives the numbers." },
      { name: "Control value", formula: "Value of a control = ALE before − ALE after − cost of the control", note: "A control is worth buying only when this is positive." },
    ],
  },
  {
    id: "program",
    name: "Information Security Program",
    short: "Program",
    weight: "33%",
    weightNote: "Outline effective Nov 3, 2026",
    questions: "49 of 150",
    hours: "~40 hrs of ~120",
    summary: [
      "The Program domain is the biggest on the exam — a third of the questions — and it is the most practical: building, running, and improving the security programme itself. If Governance decides what the programme should do and Risk decides what it should protect against, the Program domain is the doing.",
      "The programme lifecycle runs through planning, implementation, and operation, then measurement and improvement. The exam tests each stage: designing controls that fit the risk, running awareness training that actually changes behaviour, managing third parties and suppliers, and using metrics to show whether the programme is working — metrics must measure outcomes (incidents reduced, risks closed), not activity (training sessions held).",
      "This outline adds new content on enterprise architecture and information security architecture — the programme must fit the organisation's overall architecture, not sit beside it. Expect questions about aligning security controls with the enterprise architecture, and about the security architecture's role in design decisions.",
    ],
    rememberThis:
      "A security programme is measured by outcomes, not activity — fewer incidents and closed risks matter; the number of training sessions held or policies written does not. And the programme must fit the enterprise architecture, not bolt on beside it.",
    mnemonics: [
      {
        title: "Programme lifecycle — “P.I.O.M.”",
        text: "Plan → Implement → Operate → Measure and improve. The programme is never finished — measurement feeds back into planning, and that loop is the improvement.",
      },
      {
        title: "Good metrics — “Outcomes, not activity”",
        text: "A good metric measures a result (incidents reduced, mean time to contain, risks closed on time). A bad metric counts activity (policies published, training sessions delivered). The exam will ask you to tell them apart.",
      },
      {
        title: "Controls — “P.D.C.”",
        text: "Preventive (stop the incident) · Detective (find it) · Corrective (fix it and recover). A control's type is decided by when it acts, not by how good it is.",
      },
    ],
    traps: [
      "Choosing a metric that counts activity — training sessions delivered or policies published — instead of one that measures an outcome.",
      "Treating the programme as a one-off project with an end date. It is ongoing: measure, improve, repeat.",
      "Ignoring third-party risk — a supplier's weak security is your risk, and the programme must cover contracts, assessments, and monitoring.",
      "Picking a control because it is technically strong instead of because it fits the risk, the architecture, and the budget.",
      "Forgetting the new outline content: enterprise architecture and information security architecture are now in scope, so alignment with the organisation's architecture matters.",
    ],
    formulas: [
      { name: "Control types", formula: "Preventive → Detective → Corrective", note: "Decided by when the control acts: before, during/after detection, or in recovery." },
      { name: "Metrics test", formula: "Good metric = outcome + target + trend", note: "A metric needs a measurable result, a target to compare against, and a trend over time — without all three it is just a number." },
      { name: "Programme alignment", formula: "Enterprise architecture → Security architecture → Controls", note: "Security architecture translates business and enterprise architecture into the controls the programme runs." },
    ],
  },
  {
    id: "incident",
    name: "Incident Management",
    short: "Incident",
    weight: "29%",
    weightNote: "Outline effective Nov 3, 2026",
    questions: "44 of 150",
    hours: "~35 hrs of ~120",
    summary: [
      "Incident Management is the second-biggest domain — nearly three in ten questions — and it is the one where the manager mindset matters most. The exam is not testing whether you can analyse malware; it is testing whether you can run the response: detect, contain, eradicate, recover, and learn — while keeping the business, legal, and communications tracks moving.",
      "The incident response lifecycle has a fixed order, and the exam will scramble it. Preparation comes first (plan, team, tools, tabletop exercises), then detection and analysis, then containment, eradication, and recovery — and finally post-incident review. The review is not optional: lessons learned must feed back into the programme, or the same incident will happen again.",
      "Communications and evidence are where candidates lose marks. Who is told, in what order, and what is said is a management decision — and legal and regulatory notification duties can have deadlines. Evidence must be preserved from the start, because once it is overwritten or handled carelessly it cannot be recovered for investigation or legal use.",
    ],
    rememberThis:
      "In an incident, containment comes before eradication, evidence is preserved from the start, and the post-incident review is not optional — the lesson that is not fed back into the programme is the next incident.",
    mnemonics: [
      {
        title: "Response lifecycle — “P.D.C.E.R.L.”",
        text: "Preparation → Detection & analysis → Containment → Eradication → Recovery → Lessons learned. Learn the order cold — the exam scrambles it and asks what comes next.",
      },
      {
        title: "Containment first",
        text: "Stop the bleeding before you cure the patient. Containment (isolate the affected system) comes before eradication (remove the cause). Eradicating first lets the incident spread while you work.",
      },
      {
        title: "Evidence — “Preserve, don't poke”",
        text: "Preserve evidence before investigating: image the system, record the chain of custody, and do not let well-meaning staff reboot or 'clean up' the affected machine. A reboot can destroy the evidence.",
      },
    ],
    traps: [
      "Eradicating before containing — removing the malware while the attacker is still active lets the incident spread and destroys evidence.",
      "Skipping the post-incident review because the system is back up. The review is part of the response, not a luxury.",
      "Letting technical staff decide what to tell the board, customers, or regulators — communications are a management decision, with legal and regulatory duties.",
      "Rebooting or 'cleaning' an affected system before evidence is preserved — the evidence is gone and the investigation is crippled.",
      "Confusing an event (something observed, possibly normal) with an incident (an event with a negative security consequence) — not every alert is an incident, and not every incident is a breach.",
    ],
    formulas: [
      { name: "Incident lifecycle", formula: "Prepare → Detect → Contain → Eradicate → Recover → Lessons learned", note: "Each phase depends on the one before it; skipping a phase is the classic exam trap." },
      { name: "Severity drivers", formula: "Severity = Impact × Scope × Urgency", note: "Affects how fast the response escalates and who is notified — know the factors, not a fixed scale." },
      { name: "Chain of custody", formula: "Collect → Label → Record → Store securely → Hand over with a signature", note: "Every transfer of evidence is logged; a gap in the chain can make evidence unusable." },
    ],
  },
];

export const CISM_FACTS: SecurityFacts = {
  structure:
    "150 multiple-choice questions in 4 hours, in a linear format — you can move back and change answers, so pace yourself at about 90 seconds per question and flag the hard ones to revisit. Delivered by PSI at test centres or by online remote proctoring, year-round.",
  format:
    "Passing score is 450 on a 200–800 scaled score — that is a scaled score, not a percentage, and ISACA does not publish a fixed percentage of correct answers needed to pass. Prep providers estimate that roughly 65–70% correct is around the passing level — that is a provider estimate, not an ISACA figure.",
  fees:
    "Exam fee US$575 for ISACA members / US$760 for non-members. After passing, a US$50 application fee applies when you apply for certification. Annual maintenance fee US$45 for members / US$85 for non-members.",
  scheduling:
    "Book through PSI at a test centre or by online remote proctoring; testing is available year-round. You may attempt the exam up to 4 times in a rolling 12-month period.",
  eligibility:
    "5 years of information security management experience, with at least 3 years in a management role across 3 or more of the 4 CISM domains. Waivers of up to 2 years are available for qualifying education and other certifications.",
  endorsement:
    "Apply for certification within 5 years of passing the exam; the US$50 application fee applies. ISACA verifies the claimed experience before awarding the certification.",
  maintenance:
    "120 CPE (continuing professional education) hours per 3-year cycle, with a minimum of 20 hours per year. From January 1, 2027, at least 90 of the 120 hours must be CISM-aligned. The annual maintenance fee is US$45 for members / US$85 for non-members.",
  passRates:
    "First-attempt pass rate is roughly 50–60% — a prep-provider estimate, not an official ISACA figure. ISACA does not publish official pass rates.",
  outlineNote:
    "The current exam outline is effective November 3, 2026. The previous outline weighted the domains 17% / 20% / 33% / 30%; the new outline is 18% / 20% / 33% / 29%. New content in this outline: enterprise architecture and information security architecture. Domains 3 (Information Security Program, 33%) and 4 (Incident Management, 29%) together make up 62% of the exam — study them first. Domain question counts are rounded from the published weights and add to 150 (33% of 150 is 49.5, shown as 49).",
};
