// CISSP bite-size lessons: 5–10 minute single-concept lessons.
// Each bite: Learn → Recall (flashcard) → Drill (5 questions) → Review.
// Review schedule: revisit at 1 day, 3 days, 7 days, 14 days.
// All content is original, written for this app.

import type { Bite } from "./bites";

export const CISSP_BITES: Bite[] = [
  // ================= Security and Risk Management =================
  {
    id: "cissp-risk-mgmt-1", exam: "cissp", sectionId: "risk-mgmt", sectionName: "Risk Mgmt",
    title: "ALE — the number that decides whether a control is worth it", minutes: 7,
    learn: [
      "Quantitative risk analysis gives you a number: the annualised loss expectancy. First find the single loss expectancy — SLE = Asset Value × Exposure Factor, the loss from one occurrence. Then multiply by the annualised rate of occurrence — ALE = SLE × ARO.",
      "The ALE is a decision tool, not a prediction. Compare it with the cost of a control: if a control costs $15,000 a year and only prevents $10,000 of expected loss, it is not worth buying — unless the risk is one the organisation cannot accept for other reasons.",
    ],
    keyPoints: ["SLE = Asset Value × Exposure Factor.", "ALE = SLE × Annualised Rate of Occurrence.", "A control is justified only if it reduces ALE by more than it costs."],
    recallFront: "Asset $200,000, exposure factor 25%, flood once every 5 years. What is the ALE?",
    recallBack: "$10,000 — SLE = $200,000 × 0.25 = $50,000; ARO = 0.2; ALE = $50,000 × 0.2 = $10,000.",
  },
  {
    id: "cissp-risk-mgmt-2", exam: "cissp", sectionId: "risk-mgmt", sectionName: "Risk Mgmt",
    title: "The four risk treatments", minutes: 6,
    learn: [
      "Every risk ends in one of four treatments: mitigate it (reduce likelihood or impact), transfer it (insurance or outsourcing), avoid it (stop the risky activity), or accept it (live with it, documented and approved).",
      "The exam tests whether you pick the treatment that fits the scenario — and whether you know what each one cannot do. Transferring a risk never eliminates it: the company still suffers the reputational and operational impact of a breach, even if the insurer pays the bill.",
    ],
    keyPoints: ["M.T.A.A. — Mitigate, Transfer, Avoid, Accept.", "Acceptance is a legitimate, documented decision — not a failure to act.", "Risk can never be eliminated — residual risk always remains."],
    recallFront: "Name the four risk treatments.",
    recallBack: "Mitigate · Transfer · Avoid · Accept. Transfer moves the cost, it never eliminates the risk.",
  },
  // ================= Asset Security =================
  {
    id: "cissp-asset-1", exam: "cissp", sectionId: "asset", sectionName: "Asset Sec.",
    title: "Who classifies data — and why it matters", minutes: 6,
    learn: [
      "Classification is a business decision, not an IT one. The data owner — the business role accountable for the data, such as the head of HR for employee records — decides the classification level, based on the data's value and sensitivity.",
      "Everything else follows from that decision: the classification drives who can access the data, how strongly it must be encrypted, how long it is retained, and how it must be destroyed. IT implements the controls; the custodian stores and protects the data according to the owner's classification.",
    ],
    keyPoints: ["The data owner classifies; IT implements; the custodian stores.", "Classification drives access, encryption, retention, and destruction.", "Public · Internal · Confidential · Restricted — higher means tighter handling."],
    recallFront: "Who is responsible for deciding the classification level of a piece of company data?",
    recallBack: "The data owner — a business role accountable for the data. IT implements the controls; the custodian stores it.",
  },
  {
    id: "cissp-asset-2", exam: "cissp", sectionId: "asset", sectionName: "Asset Sec.",
    title: "Data in use — the state encryption cannot protect", minutes: 6,
    learn: [
      "Data has three states: at rest (stored), in transit (moving), and in use (being processed). Encryption protects data at rest and in transit — but data in use must be decrypted to be processed, so encryption cannot protect it in that state.",
      "For data in use, the controls are access controls, memory protection, and least privilege: who may open the data, and what they may do with it. The exam tests whether you match the control to the state — reaching for encryption when the data is in use is the classic wrong answer.",
    ],
    keyPoints: ["At rest → encryption. In transit → encryption (TLS/VPN). In use → access controls.", "Deleting a file is not destroying data — wipe, degauss, or physically destroy it.", "Retention decides 'how long'; destruction is the final lifecycle stage."],
    recallFront: "Which data state is protected by access controls rather than encryption?",
    recallBack: "Data in use — it must be decrypted to be processed, so access controls and memory protection guard it.",
  },
  // ================= Security Architecture and Engineering =================
  {
    id: "cissp-architecture-1", exam: "cissp", sectionId: "architecture", sectionName: "Architecture",
    title: "Bell-LaPadula vs Biba — the most-tested distinction", minutes: 8,
    learn: [
      "Bell-LaPadula protects confidentiality: 'no read up, no write down'. A user cannot read data above their clearance, and cannot write data down to a lower level — so classified information cannot leak downward. It is the model for military and government systems.",
      "Biba is the mirror image and protects integrity: 'no read down, no write up'. Low-integrity data must not contaminate high-integrity work. One guards secrecy, the other guards trustworthiness — mix them up and you lose marks on the most-tested distinction in this domain.",
    ],
    keyPoints: ["Bell-LaPadula = confidentiality: no read up, no write down.", "Biba = integrity: no read down, no write up.", "Clark-Wilson = commercial integrity: well-formed transactions and separation of duties."],
    recallFront: "Bell-LaPadula vs Biba — which protects what?",
    recallBack: "Bell-LaPadula = confidentiality (no read up, no write down). Biba = integrity (no read down, no write up).",
  },
  {
    id: "cissp-architecture-2", exam: "cissp", sectionId: "architecture", sectionName: "Architecture",
    title: "Symmetric, asymmetric, and hashing — three different tools", minutes: 7,
    learn: [
      "Symmetric encryption uses one shared key and is fast — good for bulk data (AES). Asymmetric encryption uses a key pair and is slow — good for key exchange and digital signatures (RSA). Hashing is neither: it produces a one-way fingerprint (SHA-256) that cannot be reversed.",
      "The key distribution problem is why asymmetric cryptography exists: you cannot send a symmetric key over an insecure network in plain text, so you encrypt the symmetric key with the recipient's public key. And a hash is not encryption — if the question needs reversibility, the answer is encryption, not hashing.",
    ],
    keyPoints: ["AES (symmetric): fast, bulk data. RSA (asymmetric): key exchange, signatures.", "SHA-256 (hash): one-way fingerprint — not encryption, cannot be decrypted.", "Digital signature = hash the message, encrypt the hash with the sender's private key."],
    recallFront: "What does a digital signature provide — and what does it NOT provide?",
    recallBack: "Authentication, integrity, and non-repudiation. It does NOT provide confidentiality.",
  },
  // ================= Communication and Network Security =================
  {
    id: "cissp-network-1", exam: "cissp", sectionId: "network", sectionName: "Network Sec.",
    title: "The OSI model — learn the layers, win the questions", minutes: 7,
    learn: [
      "The OSI model has seven layers: Physical, Data Link, Network, Transport, Session, Presentation, Application — 'Please Do Not Throw Sausage Pizza Away'. The exam asks which layer a protocol or attack lives at more than any other network question, because the layer decides the defence.",
      "The mapping to learn: IP is layer 3 (Network), TCP and UDP are layer 4 (Transport), TLS is layer 6 (Presentation), and HTTP, DNS, and SMTP are layer 7 (Application). A firewall that works at layer 3 cannot inspect HTTP — that needs a layer 7 device.",
    ],
    keyPoints: ["OSI 1–7: Physical · Data Link · Network · Transport · Session · Presentation · Application.", "IP = layer 3. TCP/UDP = layer 4. TLS = layer 6. HTTP/DNS = layer 7.", "The layer decides the defence — a packet filter cannot stop an application attack."],
    recallFront: "OSI model, layers 1–7, in order.",
    recallBack: "Physical · Data Link · Network · Transport · Session · Presentation · Application.",
  },
  {
    id: "cissp-network-2", exam: "cissp", sectionId: "network", sectionName: "Network Sec.",
    title: "The DMZ — where internet-facing servers belong", minutes: 6,
    learn: [
      "A DMZ is a network segment between the internet and the internal network, separated by firewalls on both sides. Public-facing servers — web servers, mail relays — live there, never on the internal network.",
      "The point is containment: if a server in the DMZ is compromised, the attacker is still behind a firewall from the internal network. A DMZ does not encrypt traffic and does not replace the firewall — it works with the firewall, in depth.",
    ],
    keyPoints: ["Public-facing servers live in the DMZ, never on the inside.", "Two firewalls: one between the internet and the DMZ, one between the DMZ and the internal network.", "A compromised DMZ server should not expose internal systems."],
    recallFront: "A company places its public web server in a DMZ. What is the purpose?",
    recallBack: "To isolate internet-facing servers from the internal network, so a compromised server does not expose internal systems.",
  },
  // ================= Identity and Access Management =================
  {
    id: "cissp-iam-1", exam: "cissp", sectionId: "iam", sectionName: "IAM",
    title: "Multi-factor authentication — two passwords are one factor", minutes: 6,
    learn: [
      "Authentication factors come in three categories: something you know (a password), something you have (a token or phone), and something you are (a fingerprint or face). Multi-factor authentication needs factors from different categories.",
      "Two passwords are both 'something you know' — one factor, used twice. A password plus a one-time code from an authenticator app combines 'know' and 'have', and that is genuine MFA. The exam tests this distinction directly.",
    ],
    keyPoints: ["Know (password) · Have (token) · Are (biometric).", "MFA = two or more factors from DIFFERENT categories.", "Two passwords are one factor used twice — not MFA."],
    recallFront: "What counts as multi-factor authentication — and what does not?",
    recallBack: "Two or more factors from different categories: know, have, are. Two passwords are one factor used twice — not MFA.",
  },
  {
    id: "cissp-iam-2", exam: "cissp", sectionId: "iam", sectionName: "IAM",
    title: "SAML, OAuth, and OpenID Connect — three different jobs", minutes: 7,
    learn: [
      "SAML is for federated single sign-on: the identity provider authenticates the user once and passes signed assertions to each service provider, so one login opens several cloud applications.",
      "OAuth is different — it is delegated authorisation: 'let this app act on my behalf', without sharing your password. OpenID Connect is an identity layer built on top of OAuth: it answers 'who is this user?' while OAuth answers 'what may this app do?' Three different jobs, three different names — the exam deliberately mixes them.",
    ],
    keyPoints: ["SAML: federated single sign-on.", "OAuth: delegated authorisation — the app acts on your behalf.", "OpenID Connect: identity on top of OAuth."],
    recallFront: "SAML vs OAuth vs OpenID Connect — what is each one for?",
    recallBack: "SAML: federated single sign-on. OAuth: delegated authorisation. OpenID Connect: identity on top of OAuth.",
  },
  // ================= Security Assessment and Testing =================
  {
    id: "cissp-assessment-1", exam: "cissp", sectionId: "assessment", sectionName: "Assessment",
    title: "Vulnerability assessment vs penetration test", minutes: 6,
    learn: [
      "A vulnerability assessment scans and lists weaknesses, usually with automated tools, without exploiting them. A penetration test goes further: with permission, the tester exploits the weaknesses to prove they can be used and to show the real impact.",
      "An assessment tells you what could go wrong; a pen test shows you what does go wrong. And a pen test always starts with written authorisation and agreed rules of engagement — without them, the test is indistinguishable from an attack.",
    ],
    keyPoints: ["Assessment: find and list, no exploitation. Pen test: exploit, with permission, to prove impact.", "Rules of engagement come first — scope, techniques, time window, contacts.", "Scanning finds; pen testing proves."],
    recallFront: "Vulnerability assessment vs penetration test — the difference?",
    recallBack: "Assessment: scan and list weaknesses, no exploitation. Pen test: exploit them, with written permission, to prove impact.",
  },
  {
    id: "cissp-assessment-2", exam: "cissp", sectionId: "assessment", sectionName: "Assessment",
    title: "Black box, white box, grey box", minutes: 5,
    learn: [
      "The box colour describes what the tester knows, not how good the test is. Black box: no prior knowledge — like an outside attacker. White box: full knowledge, including source code and architecture — like a developer testing their own system.",
      "Grey box is partial knowledge — like a malicious insider who knows some of the system but not all of it. The exam asks you to match the box to the scenario, so learn the knowledge level, not just the name.",
    ],
    keyPoints: ["Black box: no prior knowledge. White box: full knowledge. Grey box: partial knowledge.", "The box colour describes the tester's knowledge.", "SAST reads source code without running it; DAST probes the running application."],
    recallFront: "Black box vs white box vs grey box testing?",
    recallBack: "Black box: no prior knowledge (outside attacker). White box: full knowledge (developer). Grey box: partial knowledge (malicious insider).",
  },
  // ================= Security Operations =================
  {
    id: "cissp-operations-1", exam: "cissp", sectionId: "operations", sectionName: "Operations",
    title: "Incident response — the order matters", minutes: 7,
    learn: [
      "Incident response has six steps, in order: preparation, detection and analysis, containment, eradication, recovery, and lessons learned. 'P.D.C.E.R.L.' — prepare, detect, contain, eradicate, recover, learn.",
      "The two order traps are the ones the exam tests: containment before eradication (stop the bleeding before you clean the wound — if you clean the malware before isolating the system, it spreads or the attacker returns), and lessons learned last, after recovery, so the next incident goes better.",
    ],
    keyPoints: ["Preparation · Detection · Containment · Eradication · Recovery · Lessons learned.", "Containment before eradication — always.", "Lessons learned comes last, not instead of recovery."],
    recallFront: "Incident response order — all six steps.",
    recallBack: "Preparation · Detection and analysis · Containment · Eradication · Recovery · Lessons learned.",
  },
  {
    id: "cissp-operations-2", exam: "cissp", sectionId: "operations", sectionName: "Operations",
    title: "RTO vs RPO — time vs data", minutes: 6,
    learn: [
      "RTO (Recovery Time Objective) is a time target: how fast systems must be restored after a disruption. RPO (Recovery Point Objective) is a data target: how much data loss is acceptable.",
      "If the RPO is one hour of data, backups must run at least hourly — the backup schedule must meet the RPO, or the objective is just a wish. The exam tests the distinction constantly, so anchor it: RTO is time, RPO is data.",
    ],
    keyPoints: ["RTO = how fast systems must be back (time).", "RPO = how much data loss is acceptable (data).", "Backups must run often enough to meet the RPO."],
    recallFront: "RTO vs RPO — which is time and which is data?",
    recallBack: "RTO = how fast systems must be back. RPO = how much data loss is acceptable.",
  },
  // ================= Software Development Security =================
  {
    id: "cissp-software-1", exam: "cissp", sectionId: "software", sectionName: "Software Dev",
    title: "SQL injection — and the only fix that counts", minutes: 6,
    learn: [
      "SQL injection happens when user input is inserted directly into a database query, so the input is treated as code. An attacker types SQL into a login field and the database runs it — the application's own query becomes the attacker's tool.",
      "The correct fix is parameterised queries (prepared statements), which separate code from data: the input can never be executed as SQL. Input filtering alone is a deny-list and can be bypassed — it is not a substitute for parameterised queries.",
    ],
    keyPoints: ["SQL injection: user input treated as code.", "Fix: parameterised queries (prepared statements).", "Input filtering alone can be bypassed — it is not the fix."],
    recallFront: "What is the correct fix for SQL injection?",
    recallBack: "Parameterised queries (prepared statements) — they separate code from data.",
  },
  {
    id: "cissp-software-2", exam: "cissp", sectionId: "software", sectionName: "Software Dev",
    title: "Security in every phase — the secure SDLC", minutes: 6,
    learn: [
      "The secure software development lifecycle puts security in every phase: requirements (threat modelling), design (secure architecture), code (safe coding), test (SAST and DAST), deploy (hardened configuration), and maintain (patching).",
      "The reason is cost: a flaw caught in requirements costs almost nothing to change, while the same flaw found in production needs rework, retesting, redeployment, and possibly incident response. Security added late costs far more than security built in early.",
    ],
    keyPoints: ["Security belongs in every phase — requirements to maintenance.", "The earlier a flaw is found, the cheaper it is to fix.", "Testing in every phase: SAST on the code, DAST on the running application."],
    recallFront: "At which stage of the software development lifecycle is a security flaw cheapest to fix?",
    recallBack: "During requirements and design — the earlier, the cheaper. A flaw found in production costs the most.",
  },
];
