// CISM bite-size lessons: 5–10 minute single-concept lessons.
// Each bite: Learn → Recall (flashcard) → Drill (5 questions) → Review.
// Review schedule: revisit at 1 day, 3 days, 7 days, 14 days.

import type { Bite } from "./bites";

export const CISM_BITES: Bite[] = [
  // ================= Governance =================
  {
    id: "cism-governance-1", exam: "cism", sectionId: "governance", sectionName: "Governance",
    title: "Who owns the risk?", minutes: 7,
    learn: [
      "The CISM's first lesson is also its most-tested trap: the board and senior management own information security risk. The information security manager advises, coordinates, and reports — but the manager never owns the business risk.",
      "Think of it like a ship: the captain owns the voyage, the navigator advises on the course. When a scenario asks who is accountable for a risk, look for the business owner or senior management — never the security team.",
    ],
    keyPoints: ["Board: direction. Senior management: ownership. Security manager: coordination.", "A manager who 'owns' the risk has already got the question wrong.", "Accountability cannot be delegated to a vendor or a tool."],
    recallFront: "Who owns information security risk — the board, senior management, or the information security manager?",
    recallBack: "The board and senior management own the risk. The information security manager advises, coordinates, and reports.",
  },
  {
    id: "cism-governance-2", exam: "cism", sectionId: "governance", sectionName: "Governance",
    title: "Policy, standard, procedure — in order", minutes: 6,
    learn: [
      "A policy states what must be done, in business terms, and is approved at senior level — for example, 'access to customer data must be authorised and limited to the minimum necessary'.",
      "A standard is the specific rule that implements the policy — a 12-character minimum password, AES-256 for data at rest. A procedure is the step-by-step instructions for doing it. The exam tests whether you can tell the three apart.",
    ],
    keyPoints: ["Policy: what, approved at the top. Standard: the specific setting. Procedure: the steps.", "A policy that reads like a settings list is a standard in disguise.", "Standards and procedures change often; policies change rarely."],
    recallFront: "All access to customer data must be authorised and limited to the minimum necessary. Policy, standard, or procedure?",
    recallBack: "Policy — it states what must be done, in business terms, approved at senior level.",
  },
  {
    id: "cism-governance-3", exam: "cism", sectionId: "governance", sectionName: "Governance",
    title: "The business case — argue in business words", minutes: 7,
    learn: [
      "Security spending is justified in business terms: risk reduced, losses avoided, obligations met, trust kept. A firewall's throughput or a vendor's market position is not a business case.",
      "The test is simple: would a non-technical executive understand why this money should be spent? If the argument needs a technical dictionary, it is the wrong argument.",
    ],
    keyPoints: ["Justify with outcomes — expected loss avoided, compliance met — never with features.", "Compare the cost against the loss it prevents, not against other tools.", "The business case is what gets the programme funded."],
    recallFront: "What is the strongest argument in a business case for a security tool?",
    recallBack: "The expected loss it avoids against its cost, in business terms — never technical features.",
  },
  // ================= Risk =================
  {
    id: "cism-risk-1", exam: "cism", sectionId: "risk", sectionName: "Risk",
    title: "ALE = SLE × ARO", minutes: 8,
    learn: [
      "Annualised loss expectancy turns a scary scenario into a number: ALE = SLE × ARO. SLE is the cost of one incident; ARO is how often it happens each year. An incident costing US$200,000 that happens once every two years (ARO 0.5) has an ALE of US$100,000.",
      "The ALE is what you compare a control against. A control is worth buying only when the loss it prevents is bigger than its cost — ALE before minus ALE after, minus the cost of the control.",
    ],
    keyPoints: ["ALE = SLE × ARO — single loss × how often per year.", "ARO 0.5 means once every two years.", "A control is worth it only when the saving exceeds its cost."],
    recallFront: "One incident costs US$200,000 and happens 0.5 times a year. What is the ALE?",
    recallBack: "US$100,000 — ALE = SLE × ARO = US$200,000 × 0.5.",
  },
  {
    id: "cism-risk-2", exam: "cism", sectionId: "risk", sectionName: "Risk",
    title: "Accept, mitigate, transfer, avoid", minutes: 7,
    learn: [
      "Every risk gets one of four treatments. Accept when the fix costs more than the risk; mitigate when a control is worth the cost; transfer when someone else can carry the financial exposure; avoid by stopping the activity altogether.",
      "The trap is transfer: buying insurance or outsourcing moves the financial exposure, not the accountability. The organisation still owns the risk, and the likelihood of the incident has not changed at all.",
    ],
    keyPoints: ["A.M.T.A. — Accept, Mitigate, Transfer, Avoid.", "Transfer moves money, not accountability.", "Acceptance must be a documented decision by the risk owner — silence is not acceptance."],
    recallFront: "A company buys cyber-insurance for a breach. Which treatment — and what stays true?",
    recallBack: "Transfer. The financial exposure moves to the insurer, but accountability and likelihood stay with the company.",
  },
  {
    id: "cism-risk-3", exam: "cism", sectionId: "risk", sectionName: "Risk",
    title: "Threat, vulnerability, risk — three different words", minutes: 6,
    learn: [
      "A threat is something that could cause harm — an attacker, a flood, a mistake. A vulnerability is a weakness that a threat could exploit — an unpatched server, an unlocked door.",
      "Risk is the combination: the likelihood that a threat exploits a vulnerability, times the impact if it does. The exam tests these three words precisely, so keep them separate.",
    ],
    keyPoints: ["Threat: the actor or event. Vulnerability: the weakness. Risk: likelihood × impact.", "A vulnerability with no threat is not a risk — yet.", "Risk appetite decides which risks are accepted and which must be treated."],
    recallFront: "An unpatched server exposed to the internet is a threat, a vulnerability, or a risk?",
    recallBack: "A vulnerability — a weakness a threat could exploit. The risk is the likelihood × impact of that happening.",
  },
  // ================= Program =================
  {
    id: "cism-program-1", exam: "cism", sectionId: "program", sectionName: "Program",
    title: "Metrics that measure outcomes, not activity", minutes: 7,
    learn: [
      "A security programme is judged by outcomes, not by effort. 'Training sessions delivered' counts activity; 'the fall in successful phishing incidents' shows behaviour actually changed.",
      "A good metric needs three things: a measurable outcome, a target to compare against, and a trend over time. Without all three it is just a number on a slide.",
    ],
    keyPoints: ["Outcomes, not activity — incidents reduced, risks closed on time.", "A metric needs a result, a target, and a trend.", "If the number goes up when the programme gets better, it is the wrong metric."],
    recallFront: "Which is the better metric: training sessions delivered, or the fall in successful phishing incidents?",
    recallBack: "The fall in incidents — it measures an outcome. Sessions delivered only counts activity.",
  },
  {
    id: "cism-program-2", exam: "cism", sectionId: "program", sectionName: "Program",
    title: "Preventive, detective, corrective", minutes: 6,
    learn: [
      "A control's type is decided by when it acts. Preventive controls stop the incident — an access rule that blocks an unauthorised login. Detective controls find it after it happened — a log review that raises an alert.",
      "Corrective controls fix the damage and recover — restoring from backup after ransomware. The exam's trap is a good detective control dressed up as preventive: finding an error fast is still detective.",
    ],
    keyPoints: ["Preventive → stop. Detective → find. Corrective → fix and recover.", "The type is decided by timing, not by quality.", "Most programmes need all three types — prevention alone is never enough."],
    recallFront: "A control reviews system logs and raises an alert on unauthorised access. Which type?",
    recallBack: "Detective — it finds the access after it happened. A preventive control would have blocked it.",
  },
  {
    id: "cism-program-3", exam: "cism", sectionId: "program", sectionName: "Program",
    title: "The programme lifecycle — never finished", minutes: 7,
    learn: [
      "A security programme runs in a loop: plan, implement, operate, measure, and improve. Measurement feeds back into planning, and that loop is the improvement.",
      "The new outline content fits here: enterprise architecture and information security architecture are now in scope, so the programme must align with the organisation's overall architecture rather than bolt on beside it.",
    ],
    keyPoints: ["P.I.O.M. — Plan, Implement, Operate, Measure and improve.", "No measurement, no evidence the programme works.", "New in this outline: enterprise architecture and information security architecture."],
    recallFront: "What is the programme lifecycle — and what is new in this outline?",
    recallBack: "Plan → Implement → Operate → Measure and improve. New: enterprise architecture and information security architecture.",
  },
  // ================= Incident =================
  {
    id: "cism-incident-1", exam: "cism", sectionId: "incident", sectionName: "Incident",
    title: "Contain before you eradicate", minutes: 7,
    learn: [
      "The incident response lifecycle runs: preparation, detection and analysis, containment, eradication, recovery, and lessons learned. The order matters — and the exam scrambles it.",
      "Containment comes before eradication for a simple reason: stop the bleeding before you cure the patient. Removing malware while the attacker still has access lets the incident spread while you work.",
    ],
    keyPoints: ["P.D.C.E.R.L. — Prepare, Detect, Contain, Eradicate, Recover, Lessons learned.", "Containment first: isolate the affected system, then remove the cause.", "Eradicating first is the classic exam trap."],
    recallFront: "Malware is active and the attacker still has access. Contain or eradicate first?",
    recallBack: "Contain first — isolate the system so the attack cannot spread, then eradicate the malware.",
  },
  {
    id: "cism-incident-2", exam: "cism", sectionId: "incident", sectionName: "Incident",
    title: "Preserve the evidence first", minutes: 6,
    learn: [
      "Evidence must be preserved from the start of an incident: image the system, record the chain of custody, and stop well-meaning staff from rebooting or 'cleaning up' the affected machine.",
      "A reboot destroys volatile evidence in memory, and a gap in the chain of custody can make evidence unusable for investigation or legal purposes. Once the evidence is gone, it cannot be recovered.",
    ],
    keyPoints: ["Preserve, don't poke — image first, investigate second.", "Every transfer of evidence is logged; a gap breaks the chain.", "Communications about the incident are a management decision, not a technical one."],
    recallFront: "A colleague reboots an affected workstation to 'fix' it. What is lost?",
    recallBack: "Volatile evidence in memory is destroyed, and the chain of custody is broken — the investigation is crippled.",
  },
  {
    id: "cism-incident-3", exam: "cism", sectionId: "incident", sectionName: "Incident",
    title: "Event, incident, breach — not the same thing", minutes: 6,
    learn: [
      "An event is something observed — an alert, an unusual login, a failed connection. An incident is an event with a negative security consequence. A breach is an incident where data was actually accessed or disclosed.",
      "Classifying correctly matters because it decides whether the response process starts, who is notified, and what is reported. Not every alert is an incident, and not every incident is a breach.",
    ],
    keyPoints: ["Event: observed. Incident: negative consequence. Breach: data accessed or disclosed.", "A 3 a.m. login that turns out to be a backup job is an event, not an incident.", "Lessons learned is the final phase — the response is not complete without it."],
    recallFront: "A monitoring alert turns out to be a scheduled backup job. Event, incident, or breach?",
    recallBack: "An event — something observed, with no negative security consequence on investigation.",
  },
];
