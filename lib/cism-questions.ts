// 40 ORIGINAL CISM practice questions and 12 flashcards written for this app.
// They are not ISACA questions and are not copied from any source.
// Facts grounded Nov 28, 2026; pass-rate and score-equivalence figures are
// prep-provider estimates, labelled as such in lib/cism.ts.
// Expanded Nov 29, 2026 (ids 21–40): 10 questions per domain so every
// domain clears the 5-question drill threshold with room to spare.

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
  // ---- Information Security Governance (21–25) ----
  {
    id: 21,
    topic: "governance",
    topicName: "Governance",
    question:
      "The information security manager reports to the board each quarter. The most useful content for that report is:",
    options: [
      "The number of firewall rules changed and patches applied this quarter.",
      "The organisation's risk posture against its risk appetite, the status of key risks, and progress on the security strategy.",
      "A list of every security alert the monitoring tools generated.",
      "The technical specifications of the security tools in use.",
    ],
    answer: 1,
    explanation:
      "The board governs, so it needs governance information: where risk stands against appetite, which key risks are open, and whether the strategy is on track. Operational detail — firewall rules, alert counts, tool specifications — belongs in management reporting, not the board pack.",
  },
  {
    id: 22,
    topic: "governance",
    topicName: "Governance",
    question:
      "A new customer database is about to go live. Who should decide how sensitive its data is and who may access it?",
    options: [
      "The database administrator, who manages the system.",
      "The business owner of the data, who understands its value and the harm if it is disclosed.",
      "The information security manager, who writes all access rules.",
      "The external auditor, who reviews access after the fact.",
    ],
    answer: 1,
    explanation:
      "Data classification and access decisions belong to the business owner of the data — only the business knows the data's value and the impact of disclosure. IT administers the access, and the security manager advises on the controls, but neither decides the classification.",
  },
  {
    id: 23,
    topic: "governance",
    topicName: "Governance",
    question:
      "An organisation decides to adopt a recognised security governance framework, such as ISO 27001 or COBIT. What should happen first?",
    options: [
      "Buy the framework's certification audit.",
      "Align the framework with the organisation's business objectives, legal obligations, and risk appetite.",
      "Rewrite every existing policy to use the framework's wording.",
      "Appoint a vendor to run the framework for the organisation.",
    ],
    answer: 1,
    explanation:
      "A framework is a means, not an end: it must be fitted to the organisation's objectives, obligations, and appetite first. Starting with certification, a rewrite, or outsourcing skips the decision that gives the framework its purpose — and produces controls that do not match the business.",
  },
  {
    id: 24,
    topic: "governance",
    topicName: "Governance",
    question:
      "A business unit asks for an exception to the multi-factor authentication policy for a legacy system that cannot support it. The correct handling is:",
    options: [
      "The security team grants the exception permanently, since the system cannot comply.",
      "The request is denied outright — policies admit no exceptions.",
      "The risk owner documents the risk, senior management approves the exception for a fixed period with compensating controls, and it is reviewed before expiry.",
      "The business unit decides for itself and informs security afterwards.",
    ],
    answer: 2,
    explanation:
      "Exceptions are a governance decision, not a technical one: the risk owner documents the risk, senior management approves it, the exception is time-limited, and compensating controls cover the gap. A permanent, unreviewed exception is silent acceptance; a blanket refusal ignores that some systems genuinely cannot comply.",
  },
  {
    id: 25,
    topic: "governance",
    topicName: "Governance",
    question:
      "Senior management wants one key metric that shows whether information security governance is working. The best choice is:",
    options: [
      "The number of security tools installed this year.",
      "The percentage of high risks that are within the agreed risk appetite, and the trend of overdue remediation of high risks.",
      "The number of logins blocked by the firewall each month.",
      "The total hours of security training delivered to staff.",
    ],
    answer: 1,
    explanation:
      "Governance is judged by whether risk is managed within appetite: the share of high risks inside appetite and whether high-risk fixes are overdue. Tool counts, blocked logins, and training hours are activity measures — they show effort, not whether the organisation's risk is under control.",
  },
  // ---- Information Security Risk Management (26–30) ----
  {
    id: 26,
    topic: "risk",
    topicName: "Risk",
    question:
      "A customer database is valued at US$500,000. If a single breach is expected to destroy 40% of that value, what is the single loss expectancy (SLE)?",
    options: ["US$500,000", "US$200,000", "US$125,000", "US$40,000"],
    answer: 1,
    explanation:
      "SLE = asset value × exposure factor = US$500,000 × 0.40 = US$200,000. The exposure factor is the share of the asset's value lost in one incident; the full asset value is the loss only if the factor is 100%.",
  },
  {
    id: 27,
    topic: "risk",
    topicName: "Risk",
    question:
      "A control has reduced a risk, but some risk remains. Who accepts that residual risk, and how?",
    options: [
      "The information security manager, by noting it in the project plan.",
      "Nobody — residual risk disappears once a control is in place.",
      "The business risk owner, through a documented acceptance decision.",
      "The external auditor, at the next annual audit.",
    ],
    answer: 2,
    explanation:
      "No control removes all risk, so residual risk always remains — and it is accepted by the business risk owner in a documented decision, exactly like any other acceptance. The security manager can recommend, but cannot accept a business risk on the business's behalf.",
  },
  {
    id: 28,
    topic: "risk",
    topicName: "Risk",
    question:
      "What is the first step of a risk assessment?",
    options: [
      "Choose the controls that will reduce the risk.",
      "Buy cyber-insurance to transfer the risk.",
      "Establish the context — the scope, objectives, assets, and criteria against which risk will be judged.",
      "Calculate the annualised loss expectancy for every asset.",
    ],
    answer: 2,
    explanation:
      "Assessment starts by establishing context: what is in scope, which assets matter, and what criteria (such as risk appetite) will judge the results. Controls, transfer, and calculations all come later — without context, the assessment has no boundaries and its ratings mean nothing.",
  },
  {
    id: 29,
    topic: "risk",
    topicName: "Risk",
    question:
      "A legacy system holds sensitive data, cannot be patched, and the cost of protecting it exceeds the value of the business process it supports. The organisation shuts the system down. Which risk treatment is this?",
    options: [
      "Mitigation — the risk has been reduced.",
      "Transfer — the risk has been passed to someone else.",
      "Acceptance — the organisation is living with the risk.",
      "Avoidance — the activity that created the risk has been stopped.",
    ],
    answer: 3,
    explanation:
      "Avoidance removes the risk by stopping the activity that creates it — here, shutting down the system. Mitigation would reduce the risk while keeping the system; transfer would move the exposure elsewhere; acceptance would keep the system running and live with the risk.",
  },
  {
    id: 30,
    topic: "risk",
    topicName: "Risk",
    question:
      "A company completes a merger and inherits a second data centre, new suppliers, and unfamiliar systems. What should happen to its risk assessment?",
    options: [
      "Nothing — the assessment is reviewed once a year and the merger does not change that.",
      "It should be repeated, because a significant change in the environment invalidates the previous assessment's assumptions.",
      "Only the new data centre needs assessing; the rest of the assessment still stands.",
      "It should be replaced by a penetration test of the new systems.",
    ],
    answer: 1,
    explanation:
      "A risk assessment rests on assumptions about assets, threats, and the environment. A merger changes all three, so the assessment must be repeated — waiting for the annual cycle leaves the new risks unassessed for months, and a penetration test is a single control test, not an assessment.",
  },
  // ---- Information Security Program (31–35) ----
  {
    id: 31,
    topic: "program",
    topicName: "Program",
    question:
      "A company is migrating its core systems to the cloud. When should the security architecture be involved?",
    options: [
      "After migration, to check what was built.",
      "At the design stage, so security controls are built into the architecture rather than bolted on afterwards.",
      "Only if a security incident occurs during migration.",
      "At the next annual security review.",
    ],
    answer: 1,
    explanation:
      "Security architecture belongs in design: controls fitted into the enterprise architecture from the start are cheaper and more effective than controls retrofitted after deployment. The November 3, 2026 outline makes this explicit — the programme must align with the organisation's architecture, not sit beside it.",
  },
  {
    id: 32,
    topic: "program",
    topicName: "Program",
    question:
      "Two controls address the same risk. Control A is the strongest available but costs three times the expected annual loss; Control B is weaker but costs a tenth of the loss and reduces it by 80%. Which should the programme choose?",
    options: [
      "Control A — the strongest control is always the right choice.",
      "Control B — a control is chosen on risk reduction against cost, not on maximum strength.",
      "Neither — a risk should be eliminated entirely or left alone.",
      "Both — layering controls is always worth the cost.",
    ],
    answer: 1,
    explanation:
      "Controls are chosen on value: risk reduced against cost. Control A spends more than the loss it prevents, so it destroys value even though it is stronger. The programme's job is cost-effective risk reduction, not collecting the strongest controls.",
  },
  {
    id: 33,
    topic: "program",
    topicName: "Program",
    question:
      "After a ransomware attack encrypts a file server, the team restores the data from a clean backup and returns the server to service. What type of control is the restore?",
    options: [
      "Preventive — it stops the attack happening again.",
      "Detective — it finds the attack after it happened.",
      "Corrective — it repairs the damage and recovers the service.",
      "Compensating — it replaces a missing preventive control.",
    ],
    answer: 2,
    explanation:
      "A corrective control fixes the damage and recovers after an incident — restoring from backup is the textbook case. It did not prevent the attack (preventive) or find it (detective); it put the organisation back to a working state, which is what corrective controls do.",
  },
  {
    id: 34,
    topic: "program",
    topicName: "Program",
    question:
      "A supplier contract ends and the supplier has held customer data for three years. What is the most important step the programme must take?",
    options: [
      "Wait for the supplier to confirm it has deleted the data when it is convenient.",
      "Immediately revoke the supplier's access and require the return or certified destruction of the organisation's data, as the contract requires.",
      "Delete the supplier from the vendor register and close the file.",
      "Ask the supplier to keep a copy in case the data is needed later.",
    ],
    answer: 1,
    explanation:
      "Third-party risk does not end when the contract does: access must be revoked at once, and the contract's return-or-destroy clause must be enforced with evidence, such as a certificate of destruction. Leaving access open or data in a former supplier's hands keeps the organisation's risk alive after the relationship is over.",
  },
  {
    id: 35,
    topic: "program",
    topicName: "Program",
    question:
      "Developers in a software team keep introducing the same injection flaw into new code, despite completing the company's annual generic security video. The most effective next step is:",
    options: [
      "Make the same video longer and require it twice a year.",
      "Give the developers role-based secure-coding training with hands-on practice in their own language and framework, and check the flaw rate afterwards.",
      "Ban the developers from writing database code.",
      "Add more slides about injection flaws to the company intranet.",
    ],
    answer: 1,
    explanation:
      "Awareness training works when it is role-based and practical: developers need secure-coding practice in the tools they actually use, with the flaw rate measured afterwards to show behaviour changed. Repeating a generic video that already failed, or banning the work, does not fix the skill gap.",
  },
  // ---- Incident Management (36–40) ----
  {
    id: 36,
    topic: "incident",
    topicName: "Incident",
    question:
      "Two incidents are reported at the same time: a phishing email that one employee deleted without clicking, and ransomware encrypting the finance system. How should their severity be classified?",
    options: [
      "Both are the same severity — both involve malware.",
      "Severity is set by the number of systems involved, so they are equal until more systems are affected.",
      "By business impact and scope: the ransomware is high severity, the deleted phishing email is low or not an incident at all.",
      "By who reported them first — the first report is the higher severity.",
    ],
    answer: 2,
    explanation:
      "Incident severity is classified by business impact and scope, not by the technology involved or the order of reporting. Ransomware encrypting a business system has a major impact; a phishing email deleted without a click caused no harm and may not even qualify as an incident.",
  },
  {
    id: 37,
    topic: "incident",
    topicName: "Incident",
    question:
      "During a breach involving customer data, several employees post their own updates about the incident on social media. What has gone wrong?",
    options: [
      "Nothing — fast public updates build trust.",
      "Communications were not controlled: incident updates must go through the designated spokesperson, coordinated with legal and senior management, and follow notification obligations.",
      "The employees should have posted sooner, before the response team was ready.",
      "Social media is the correct channel, but the posts should have included technical details.",
    ],
    answer: 1,
    explanation:
      "Incident communications are a controlled activity: one designated spokesperson, messages agreed with legal and senior management, and notifications made as regulations require. Uncoordinated posts can misstate facts, create legal exposure, and contradict the official notification.",
  },
  {
    id: 38,
    topic: "incident",
    topicName: "Incident",
    question:
      "Before analysing a compromised server, the response team makes a forensic image — a bit-for-bit copy — and works from the copy. The main reason is:",
    options: [
      "To make the server run faster during the investigation.",
      "To preserve the original evidence unchanged, so the investigation and any legal use of the evidence are not undermined.",
      "To save disk space on the server.",
      "To avoid paying for a second server.",
    ],
    answer: 1,
    explanation:
      "Working from a forensic image preserves the original in its exact state: the analysis cannot alter the evidence, and the chain of custody stays intact. Analysing the live system would change timestamps and files, and could destroy the evidence's value for investigation or legal proceedings.",
  },
  {
    id: 39,
    topic: "incident",
    topicName: "Incident",
    question:
      "A post-incident review finds that a phishing attack succeeded because multi-factor authentication was never enforced on the remote-access gateway, even though the policy required it. The review's most valuable output is:",
    options: [
      "A note that the gateway was at fault, filed with the incident ticket.",
      "A corrective action — enforce multi-factor authentication on the gateway, with an owner and a deadline — fed back into the security programme.",
      "A decision to stop using remote access altogether.",
      "A press statement saying the incident is closed.",
    ],
    answer: 1,
    explanation:
      "A post-incident review earns its keep when it produces a tracked corrective action: fix the root cause, assign an owner, set a deadline, and feed it into the programme so the same gap does not cause the next incident. Filing a note, or abandoning remote access, leaves the gap open.",
  },
  {
    id: 40,
    topic: "incident",
    topicName: "Incident",
    question:
      "A critical ordering system must be back within 4 hours of a disruption, and at most 1 hour of transaction data may be lost. Which statement is correct?",
    options: [
      "The recovery time objective (RTO) is 1 hour and the recovery point objective (RPO) is 4 hours.",
      "The recovery time objective (RTO) is 4 hours and the recovery point objective (RPO) is 1 hour.",
      "RTO and RPO are the same thing, so both are 4 hours.",
      "Neither applies — RTO and RPO only cover cyber incidents, not outages.",
    ],
    answer: 1,
    explanation:
      "RTO is how quickly the system must be restored — 4 hours here. RPO is how much data loss is tolerable — 1 hour of transactions here. They measure different things: time to recover versus data to recover, and the exam tests the distinction directly.",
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
