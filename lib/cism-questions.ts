// 20 ORIGINAL CISM practice questions and 12 flashcards written for this app.
// They are not ISACA questions and are not copied from any source.
// Facts grounded Nov 28, 2026; pass-rate and score-equivalence figures are
// prep-provider estimates, labelled as such in lib/cism.ts.

import type { Question, Flashcard } from "./questions";

export const CISM_QUESTIONS: Question[] = [
  // ---- Information Security Governance (1–5) ----
  {
    id: 1,
    topic: "governance",
    topicName: "Governance",
    question:
      "A company's information security strategy has just been drafted by the security team. Before it is implemented, whose approval does it need?",
    options: [
      "The security team itself, since it wrote the strategy.",
      "Senior management — the strategy must be approved at the top and aligned with business objectives.",
      "The external auditors, who certify all security documents.",
      "No approval is needed; a strategy is an internal working document.",
    ],
    answer: 1,
    explanation:
      "Governance starts at the top: the board sets direction and senior management approves the strategy and owns the risk. A strategy written and approved only by the security team has no authority — and the exam will punish any answer that keeps decisions at the security team's level.",
  },
  {
    id: 2,
    topic: "governance",
    topicName: "Governance",
    question:
      "The information security manager is asked to present the business case for a new security monitoring tool. The strongest argument is:",
    options: [
      "The tool inspects 10 gigabits per second and supports the latest protocols.",
      "The tool reduces the expected annual loss from undetected intrusions by more than its cost, and supports a compliance obligation.",
      "The tool is the market leader and the vendor offers a discount this quarter.",
      "The tool's dashboard is the most modern of the options reviewed.",
    ],
    answer: 1,
    explanation:
      "A business case is argued in business terms — risk reduced, losses avoided, obligations met — never in technical features. Throughput, market position, and a modern dashboard are not business outcomes; expected loss avoided against cost is.",
  },
  {
    id: 3,
    topic: "governance",
    topicName: "Governance",
    question:
      "A data breach exposes customer records. Who is accountable for the risk that materialised?",
    options: [
      "The information security manager, who runs the security programme.",
      "The business owner of the data and senior management, who own the risk; the security manager advises and coordinates.",
      "The IT helpdesk, which first received the alert.",
      "The external auditor, who should have found the weakness.",
    ],
    answer: 1,
    explanation:
      "Accountability for risk sits with the business — the data owner and senior management. The information security manager advises, coordinates, and reports, but does not own the business risk. Letting the manager 'own' the risk is the classic CISM trap.",
  },
  {
    id: 4,
    topic: "governance",
    topicName: "Governance",
    question:
      "Which of the following is a policy, rather than a standard or a procedure?",
    options: [
      "Passwords must be at least 12 characters and changed every 90 days.",
      "Step-by-step instructions for resetting a user's password in the directory.",
      "All access to customer data must be authorised and limited to the minimum necessary.",
      "The approved encryption algorithm for data at rest is AES-256.",
    ],
    answer: 2,
    explanation:
      "A policy states what must be done, in business terms, and is approved at senior level. Password lengths and AES-256 are standards (specific settings); reset instructions are a procedure (step-by-step how). The policy is the high-level rule the others implement.",
  },
  {
    id: 5,
    topic: "governance",
    topicName: "Governance",
    question:
      "A security strategy is most effective when it is built from:",
    options: [
      "The latest list of threats published by security vendors.",
      "The organisation's business objectives and risk appetite.",
      "The controls the security team is most familiar with.",
      "The security framework the organisation used last year.",
    ],
    answer: 1,
    explanation:
      "Strategy flows from business objectives, not from threats or from the team's favourite tools. Threats inform the risk assessment, but the strategy answers a different question: what does the business need security to achieve? A strategy built from a threat list is a shopping list, not a strategy.",
  },
  // ---- Information Security Risk Management (6–10) ----
  {
    id: 6,
    topic: "risk",
    topicName: "Risk",
    question:
      "A single incident of a certain type would cost US$200,000, and it is expected to happen 0.5 times per year. What is the annualised loss expectancy (ALE)?",
    options: ["US$400,000", "US$100,000", "US$200,000", "US$50,000"],
    answer: 1,
    explanation:
      "ALE = SLE × ARO = US$200,000 × 0.5 = US$100,000. An ARO of 0.5 means the incident is expected once every two years — the annualised loss is half the single-incident cost.",
  },
  {
    id: 7,
    topic: "risk",
    topicName: "Risk",
    question:
      "A risk has an ALE of US$40,000 a year. A control would cut the ALE to US$10,000 and costs US$20,000 a year to run. Should the organisation buy the control?",
    options: [
      "Yes — any control that reduces risk is worth buying.",
      "No — a control is only worth buying when it eliminates the risk entirely, and this one does not.",
      "Yes — the control saves US$30,000 a year in expected loss against a US$20,000 cost, a net benefit of US$10,000.",
      "No — controls should only be bought when they eliminate the risk entirely.",
    ],
    answer: 2,
    explanation:
      "Value of a control = ALE before − ALE after − cost = US$40,000 − US$10,000 − US$20,000 = US$10,000 net benefit. The control is worth buying because the saving exceeds the cost — not because it eliminates the risk, which no control does.",
  },
  {
    id: 8,
    topic: "risk",
    topicName: "Risk",
    question:
      "A company buys cyber-insurance covering the financial cost of a data breach. Which risk treatment has it chosen, and what remains true?",
    options: [
      "Avoidance — the risk is gone.",
      "Transfer — the financial exposure is shared, but accountability for the risk stays with the company.",
      "Mitigation — the insurance reduces the likelihood of a breach.",
      "Acceptance — the company has decided to live with the risk.",
    ],
    answer: 1,
    explanation:
      "Insurance is risk transfer: the financial exposure moves to the insurer. But transfer does not remove the risk — the likelihood is unchanged, and accountability for the breach stays with the organisation. Treating transfer as removal is a favourite exam trap.",
  },
  {
    id: 9,
    topic: "risk",
    topicName: "Risk",
    question:
      "During a risk assessment, a team finds a server with an unpatched vulnerability that could be exploited over the internet. The vulnerability is the:",
    options: [
      "Threat — it is the thing that could cause harm.",
      "Risk — likelihood multiplied by impact.",
      "Vulnerability — a weakness that a threat could exploit.",
      "Risk appetite — the level of risk the organisation accepts.",
    ],
    answer: 2,
    explanation:
      "A vulnerability is a weakness in a system; the threat is the actor or event that could exploit it; the risk is the combination of likelihood and impact. The exam tests these three words precisely — keep them separate.",
  },
  {
    id: 10,
    topic: "risk",
    topicName: "Risk",
    question:
      "A risk is assessed as below the organisation's risk appetite. The appropriate treatment is to:",
    options: [
      "Mitigate it immediately — every risk must be reduced.",
      "Transfer it to an insurer regardless of cost.",
      "Accept it, with a documented decision by the risk owner.",
      "Avoid it by stopping the business activity involved.",
    ],
    answer: 2,
    explanation:
      "A risk below appetite is accepted — but acceptance must be a documented decision by the risk owner, not silence. Mitigating below-appetite risk spends money for no business benefit, and avoiding the activity is the most expensive treatment of all.",
  },
  // ---- Information Security Program (11–15) ----
  {
    id: 11,
    topic: "program",
    topicName: "Program",
    question:
      "Which of the following is the best metric for judging whether a security awareness programme is working?",
    options: [
      "The number of training sessions delivered this year.",
      "The number of policies published on the intranet.",
      "The percentage of staff who report phishing emails, and the fall in successful phishing incidents.",
      "The number of slides in the awareness training deck.",
    ],
    answer: 2,
    explanation:
      "Good metrics measure outcomes, not activity. Sessions delivered, policies published, and slides written count effort; reporting rates and falling incident numbers show behaviour actually changed. The exam will offer activity metrics as distractors.",
  },
  {
    id: 12,
    topic: "program",
    topicName: "Program",
    question:
      "A control reviews system logs after the fact and raises an alert when it finds unauthorised access. What type of control is it?",
    options: [
      "Preventive — it stops unauthorised access.",
      "Detective — it finds the access after it happened.",
      "Corrective — it repairs the damage.",
      "Compensating — it replaces a missing preventive control.",
    ],
    answer: 1,
    explanation:
      "A control's type is decided by when it acts. Log review finds an event after it happened, so it is detective — however good it is. A preventive control would have blocked the access in the first place.",
  },
  {
    id: 13,
    topic: "program",
    topicName: "Program",
    question:
      "A key supplier processes customer data on the organisation's behalf. What is the most important step in managing that third-party risk?",
    options: [
      "Trust the supplier's reputation and do nothing.",
      "Include security requirements in the contract, assess the supplier, and monitor compliance over time.",
      "Ask the supplier to sign a non-disclosure agreement and nothing more.",
      "Move all the data back in-house immediately, whatever the cost.",
    ],
    answer: 1,
    explanation:
      "Third-party risk is managed through the contract (requirements), assessment (before and during the relationship), and monitoring (ongoing). An NDA alone is not a security control, and reputation is not evidence. The supplier's weak security is your risk.",
  },
  {
    id: 14,
    topic: "program",
    topicName: "Program",
    question:
      "Under the outline effective November 3, 2026, what is new in the CISM content?",
    options: [
      "Incident response, which was not previously tested.",
      "Enterprise architecture and information security architecture.",
      "The requirement for 5 years of experience.",
      "The 200–800 scaled scoring system.",
    ],
    answer: 1,
    explanation:
      "The November 3, 2026 outline adds enterprise architecture and information security architecture — the programme must fit the organisation's overall architecture. Incident response, the experience requirement, and the scoring system are all long-standing parts of the CISM.",
  },
  {
    id: 15,
    topic: "program",
    topicName: "Program",
    question:
      "A security programme has been running for two years with no formal review. The most appropriate next step is to:",
    options: [
      "Buy more security tools to strengthen the programme.",
      "Measure the programme against its objectives, report the results, and improve the weakest areas.",
      "Rewrite all policies from scratch.",
      "Disband the programme and start over with a new framework.",
    ],
    answer: 1,
    explanation:
      "A programme is a loop: plan, implement, operate, measure, and improve. Without measurement there is no evidence it is working, and buying more tools without knowing what is weak is spending blind. Measurement feeds the improvement that keeps the programme alive.",
  },
  // ---- Incident Management (16–20) ----
  {
    id: 16,
    topic: "incident",
    topicName: "Incident",
    question:
      "An analyst confirms malware is active on a server and the attacker still has access. What is the correct first response step?",
    options: [
      "Remove the malware immediately so the server is clean.",
      "Contain the incident — isolate the server so the attack cannot spread — before eradicating the malware.",
      "Reboot the server to clear the malware from memory.",
      "Delete the server's logs to remove the attacker's traces.",
    ],
    answer: 1,
    explanation:
      "Containment comes before eradication: stop the bleeding before you cure the patient. Eradicating while the attacker is still active lets the incident spread, and rebooting or deleting logs destroys the evidence the investigation needs.",
  },
  {
    id: 17,
    topic: "incident",
    topicName: "Incident",
    question:
      "What is the correct order of the incident response lifecycle?",
    options: [
      "Detection → Preparation → Recovery → Containment → Lessons learned.",
      "Preparation → Detection and analysis → Containment → Eradication → Recovery → Lessons learned.",
      "Eradication → Containment → Detection → Recovery → Preparation.",
      "Recovery → Containment → Detection → Eradication → Lessons learned.",
    ],
    answer: 1,
    explanation:
      "Preparation first (plan, team, tools, exercises), then detection and analysis, containment, eradication, recovery, and finally lessons learned. The exam scrambles this order — learn it cold.",
  },
  {
    id: 18,
    topic: "incident",
    topicName: "Incident",
    question:
      "During an incident, a well-meaning employee reboots an affected workstation to 'fix' it. The main problem this creates is:",
    options: [
      "The workstation will be offline for a few minutes.",
      "Volatile evidence in memory is destroyed, and the chain of custody is broken.",
      "The malware will be permanently removed.",
      "The incident response team will have to work faster.",
    ],
    answer: 1,
    explanation:
      "Evidence must be preserved from the start: image the system, record the chain of custody, and do not let anyone reboot or 'clean up' the affected machine. Volatile evidence in memory is lost on reboot, and the investigation — and any legal use of the evidence — is crippled.",
  },
  {
    id: 19,
    topic: "incident",
    topicName: "Incident",
    question:
      "A monitoring system flags an unusual login at 3 a.m. The login turns out to be a scheduled backup job. The flag was an:",
    options: [
      "Incident — any unusual login is an incident.",
      "Event — something observed, which on investigation had no negative security consequence.",
      "Breach — data must have been accessed.",
      "Vulnerability — the backup job is a weakness.",
    ],
    answer: 1,
    explanation:
      "An event is something observed; an incident is an event with a negative security consequence. Not every alert is an incident, and not every incident is a breach. Classifying correctly matters because it decides whether the response process starts.",
  },
  {
    id: 20,
    topic: "incident",
    topicName: "Incident",
    question:
      "After a major incident is resolved and systems are restored, the response team closes the ticket and moves on. What has been missed?",
    options: [
      "Nothing — the systems are restored, so the response is complete.",
      "The post-incident review and lessons learned, which must feed back into the security programme.",
      "A press release announcing the incident to the public.",
      "A decision to replace the entire incident response team.",
    ],
    answer: 1,
    explanation:
      "Lessons learned is the final phase of the response, not an optional extra. Without a review, the root cause is not fixed, the programme is not improved, and the same incident will happen again. Restoration is recovery — the response is not complete until the lesson is captured.",
  },
];

export const CISM_FLASHCARDS: Flashcard[] = [
  { id: 1, topic: "Governance", front: "Who owns information security risk — the board, senior management, or the information security manager?", back: "The board and senior management own the risk. The information security manager advises, coordinates, and reports — the manager never owns the business risk." },
  { id: 2, topic: "Governance", front: "Policy vs standard vs procedure — what is the difference?", back: "Policy: what must be done, approved at senior level. Standard: the specific setting or rule (e.g. AES-256). Procedure: the step-by-step instructions for doing it." },
  { id: 3, topic: "Governance", front: "What must a security strategy be built from?", back: "The organisation's business objectives and risk appetite — not from a threat list or from the security team's favourite tools." },
  { id: 4, topic: "Risk", front: "ALE = ?", back: "ALE = SLE × ARO. Single loss expectancy (cost of one incident) × annualised rate of occurrence (incidents per year)." },
  { id: 5, topic: "Risk", front: "Name the four risk treatments.", back: "Accept · Mitigate · Transfer · Avoid. Transfer (insurance, outsourcing) moves the financial exposure, not the accountability." },
  { id: 6, topic: "Risk", front: "Threat vs vulnerability vs risk — what is each?", back: "Threat: something that could cause harm. Vulnerability: a weakness a threat could exploit. Risk: likelihood × impact of the threat exploiting the vulnerability." },
  { id: 7, topic: "Program", front: "What makes a security metric a good one?", back: "It measures an outcome — incidents reduced, risks closed on time — not activity like training sessions delivered or policies published." },
  { id: 8, topic: "Program", front: "Preventive vs detective vs corrective control?", back: "Preventive stops the incident, detective finds it after it happens, corrective fixes it and recovers. The type is decided by when the control acts." },
  { id: 9, topic: "Program", front: "What is new in the CISM outline effective November 3, 2026?", back: "Enterprise architecture and information security architecture — the security programme must align with the organisation's overall architecture." },
  { id: 10, topic: "Incident", front: "Incident response lifecycle — in order?", back: "Preparation → Detection & analysis → Containment → Eradication → Recovery → Lessons learned." },
  { id: 11, topic: "Incident", front: "Why must evidence be preserved before investigating an incident?", back: "Because rebooting or 'cleaning' a system destroys volatile evidence, and a gap in the chain of custody can make evidence unusable for investigation or legal purposes." },
  { id: 12, topic: "Incident", front: "Event vs incident vs breach — what is the difference?", back: "Event: something observed. Incident: an event with a negative security consequence. Breach: an incident where data was actually accessed or disclosed. Not every alert is an incident." },
];
