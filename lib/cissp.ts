// CISSP (ISC2) — grounded content.
// Facts verified by web search Nov 28, 2026. Date-stamp: verify against
// ISC2 (isc2.org) before registering. Do not invent figures.
// This track follows the current outline effective Apr 15, 2024
// (current until Apr 14, 2027). A new outline takes effect Apr 15, 2027
// — see CISSP_FACTS.outlineNote.

import type { Topic } from "./data";
import type { SecurityFacts } from "./cism";

export const CISSP_SECTIONS: Topic[] = [
  {
    id: "risk-mgmt",
    name: "Security and Risk Management",
    short: "Risk Mgmt",
    weight: "16%",
    weightNote: "Outline effective Apr 15, 2024 — current until Apr 14, 2027",
    questions: "~16–24 of 100–150",
    hours: "~19 hrs of ~120",
    summary: [
      "This is the biggest domain and the one that sets the tone for the whole exam. It covers how an organisation decides what to protect, what to accept, and who is accountable: security governance, risk management, compliance, and the legal and ethical rules that surround security work. The CISSP is a management exam as much as a technical one, and this domain is where that shows most clearly.",
      "The core idea is risk: identify assets and threats, assess likelihood and impact, then choose a treatment — mitigate, transfer, avoid, or accept. The exam expects you to know the difference between qualitative and quantitative risk analysis, and to recognise the standard formulas for asset value, exposure factor, and annualised loss expectancy. It also tests the governance layer above risk: policies, standards, procedures, security roles, and the frameworks (such as NIST and ISO 27001) that organisations use to organise all of it.",
      "Finally, the domain covers the legal side — privacy laws, intellectual property, computer crime, and the ethics of the profession. The ISC2 Code of Ethics appears here, and the exam likes scenarios where the technically clever answer is not the ethically correct one. When in doubt, the answer that protects the public, acts honourably, and serves the principal is usually right.",
    ],
    rememberThis:
      "Risk is the whole domain in one word: identify it, measure it, treat it — and remember that accepting a risk is a legitimate, documented business decision, not a failure to act.",
    mnemonics: [
      {
        title: "Risk treatments — “M.T.A.A.”",
        text: "Mitigate (reduce it) · Transfer (insure or outsource it) · Avoid (stop doing the risky thing) · Accept (live with it, documented). The exam asks which treatment fits the scenario — transferring a risk never eliminates it, it only moves the cost.",
      },
      {
        title: "Quantitative risk — “A.L.E.”",
        text: "Single Loss Expectancy = Asset Value × Exposure Factor. Annualised Loss Expectancy = SLE × Annualised Rate of Occurrence. ALE is the number you compare against the cost of a control — if the control costs more than the ALE it prevents, it is not worth buying.",
      },
      {
        title: "The ISC2 Code of Ethics — “P.H.P.P.”",
        text: "Protect society, the common good, and the public trust · Act honourably, honestly, justly, responsibly, and legally · Provide diligent and competent service to principals · Advance and protect the profession. The canons are in order — a lower canon never overrides a higher one.",
      },
    ],
    traps: [
      "Choosing 'mitigate' when the scenario clearly calls for accepting or transferring the risk — the cheapest correct answer is often to accept a small, well-understood risk.",
      "Confusing a policy (the 'what' and 'why') with a standard (the mandatory 'how much') and a procedure (the step-by-step 'how').",
      "Forgetting that the CAT exam gives no going back: a careless early answer on a risk question cannot be revisited, so read the scenario fully before committing.",
      "Treating the 25 unscored pretest questions as if they count — they do not affect your score, so do not panic over a question that feels odd or off-topic.",
      "Saying risk can be eliminated. It cannot — it can only be reduced, transferred, avoided, or accepted. Residual risk always remains.",
    ],
    formulas: [
      { name: "Single Loss Expectancy", formula: "SLE = Asset Value × Exposure Factor", note: "The expected loss from one occurrence of a threat." },
      { name: "Annualised Loss Expectancy", formula: "ALE = SLE × Annualised Rate of Occurrence", note: "Compare ALE with the cost of a control to decide whether the control is worth buying." },
      { name: "Risk", formula: "Risk = Threat × Vulnerability", note: "A threat without a vulnerability is not a risk — and a vulnerability with no threat is not one either." },
      { name: "Total cost of a control", formula: "Compare control cost against ALE before and after the control", note: "A control is justified only if it reduces ALE by more than it costs." },
    ],
  },
  {
    id: "asset",
    name: "Asset Security",
    short: "Asset Sec.",
    weight: "10%",
    weightNote: "Outline effective Apr 15, 2024 — current until Apr 14, 2027",
    questions: "~10–15 of 100–150",
    hours: "~12 hrs of ~120",
    summary: [
      "Asset Security is about knowing what you have, how valuable it is, and how it should be handled. It starts with inventory and classification: an organisation cannot protect assets it has not identified, and it cannot apply the right controls until it knows whether a piece of data is public, internal, confidential, or restricted.",
      "The domain follows data through its lifecycle — creation, storage, use, sharing, archiving, and destruction. Each stage has its own controls: encryption and access controls while data is in use, secure backup and retention rules while it is stored, and proper destruction (wiping, degaussing, physical destruction) at the end. The exam tests whether you can pick the control that fits the lifecycle stage.",
      "Data handling also covers privacy: personally identifiable information, data retention policies, and the rules for who may collect, use, and share data. The technical half is data states (at rest, in transit, in use) and the right protection for each — encryption for data at rest and in transit, and access controls and memory protection for data in use.",
    ],
    rememberThis:
      "You cannot protect what you have not inventoried and classified — classification drives every control that follows, from who can see the data to how it must be destroyed.",
    mnemonics: [
      {
        title: "Data lifecycle — “C.S.U.S.A.D.”",
        text: "Create · Store · Use · Share · Archive · Destroy. Each stage has its own controls — the exam often asks which control fits a given stage, and destruction is the one candidates most often forget.",
      },
      {
        title: "Data states — “R.T.U.”",
        text: "At Rest (stored — encrypt it) · In Transit (moving — encrypt it, TLS/VPN) · In Use (being processed — access controls and memory protection). Same data, different state, different control.",
      },
      {
        title: "Classification levels",
        text: "Public · Internal · Confidential · Restricted (sometimes Top Secret in government). Higher classification means tighter handling, stronger encryption, and fewer people with access — and the data owner, not IT, decides the classification.",
      },
    ],
    traps: [
      "Saying IT classifies data — the data owner (a business role) classifies it; IT implements the controls.",
      "Choosing encryption for data in use when the scenario needs access controls — encryption protects data at rest and in transit; in use, it must be decrypted to be processed.",
      "Forgetting the destruction stage: deleting a file is not destroying data — wiping, degaussing, or physical destruction is.",
      "Confusing retention (how long you must keep data) with archiving (how you store data you rarely need) — a retention policy decides the 'how long', not the 'where'.",
    ],
    formulas: [
      { name: "Data classification rule", formula: "Classification is set by the data owner, based on value and sensitivity", note: "Higher classification = stronger controls, fewer people with access." },
      { name: "Retention vs destruction", formula: "Keep data for the retention period, then destroy it securely", note: "Keeping data past retention increases breach exposure and legal risk." },
      { name: "Data states", formula: "At rest → encryption · In transit → encryption (TLS/VPN) · In use → access controls", note: "Match the control to the state the data is in." },
    ],
  },
  {
    id: "architecture",
    name: "Security Architecture and Engineering",
    short: "Architecture",
    weight: "13%",
    weightNote: "Outline effective Apr 15, 2024 — current until Apr 14, 2027",
    questions: "~13–20 of 100–150",
    hours: "~16 hrs of ~120",
    summary: [
      "This domain is the engineering core of the CISSP: how systems are designed to be secure from the start, rather than patched afterwards. It covers security models, the principles behind them, and the hardware and cryptography that make them real.",
      "The security models are the heart of it. Bell-LaPadula protects confidentiality (no read up, no write down); Biba protects integrity (no read down, no write up); Clark-Wilson protects integrity in commercial systems through well-formed transactions and separation of duties. The exam tests whether you can apply the right model to the scenario — a military system needs Bell-LaPadula, a financial system needs Clark-Wilson.",
      "Cryptography is the other half: symmetric vs asymmetric encryption, hashing, digital signatures, and public key infrastructure. You do not need to do the maths, but you do need to know what each algorithm is for, how key exchange works, and why a hash is not encryption. The domain also covers secure design principles — defence in depth, least privilege, fail-safe defaults — and the vulnerabilities that appear when they are ignored, from side-channel attacks to the hardware and firmware layer.",
    ],
    rememberThis:
      "Bell-LaPadula is confidentiality (no read up, no write down); Biba is integrity (no read down, no write up) — mix them up and you will lose marks on the most-tested distinction in this domain.",
    mnemonics: [
      {
        title: "Bell-LaPadula vs Biba",
        text: "Bell-LaPadula = confidentiality: 'No read up, no write down' — a secret cannot leak to a lower level. Biba = integrity: 'No read down, no write up' — low-integrity data cannot contaminate high-integrity data. One guards secrecy, the other guards trustworthiness.",
      },
      {
        title: "Clark-Wilson",
        text: "Commercial integrity: well-formed transactions, separation of duties, and auditing. Think of a bank — no single person can both create and approve a payment. It is the model for systems where money moves.",
      },
      {
        title: "Symmetric vs asymmetric",
        text: "Symmetric: one shared key, fast, good for bulk data (AES). Asymmetric: a key pair, slow, good for key exchange and signatures (RSA). Hashing is neither — it is a one-way fingerprint (SHA-256), not encryption.",
      },
    ],
    traps: [
      "Mixing up Bell-LaPadula and Biba — the exam asks this constantly. Confidentiality = Bell-LaPadula; integrity = Biba.",
      "Saying a hash encrypts data — a hash is one-way and cannot be decrypted. If the question needs reversibility, it is encryption, not hashing.",
      "Choosing a symmetric algorithm for key exchange — symmetric keys must be shared securely first, which is exactly the problem asymmetric cryptography solves.",
      "Forgetting that a digital signature provides authentication, integrity, and non-repudiation — but not confidentiality.",
      "Answering a design question with a detective control when the scenario needs prevention built in at design time — secure design means preventing the flaw, not detecting it later.",
    ],
    formulas: [
      { name: "Bell-LaPadula", formula: "No read up, no write down", note: "Protects confidentiality. Simple security property (no read up) + star property (no write down)." },
      { name: "Biba", formula: "No read down, no write up", note: "Protects integrity. The mirror image of Bell-LaPadula." },
      { name: "Clark-Wilson", formula: "Well-formed transactions + separation of duties + audit", note: "Protects integrity in commercial systems." },
      { name: "Digital signature", formula: "Hash the message, then encrypt the hash with the sender's private key", note: "Gives authentication, integrity, and non-repudiation — not confidentiality." },
      { name: "Symmetric vs asymmetric", formula: "AES (symmetric, fast, bulk data) · RSA (asymmetric, key exchange, signatures) · SHA-256 (hash, one-way)", note: "Match the tool to the job: bulk data, key exchange, or fingerprint." },
    ],
  },
  {
    id: "network",
    name: "Communication and Network Security",
    short: "Network Sec.",
    weight: "13%",
    weightNote: "Outline effective Apr 15, 2024 — current until Apr 14, 2027",
    questions: "~13–20 of 100–150",
    hours: "~16 hrs of ~120",
    summary: [
      "This domain covers how data moves between systems and how to keep it safe in transit. It starts with the models that describe networking — OSI and TCP/IP — and the protocols that run on them, from the physical layer up to the application layer. The exam expects you to know which layer a protocol or attack lives at, because the layer decides the defence.",
      "The second half is network design: segmentation, firewalls, intrusion detection and prevention, VPNs, and wireless security. The design principle running through all of it is defence in depth — no single control carries the whole network, and the failure of one layer should not expose everything behind it.",
      "Secure protocols are the practical core: TLS for web traffic, IPsec for network-layer VPNs, SSH for remote administration, and the difference between transport mode and tunnel mode. The exam also tests the classic attacks — man-in-the-middle, DNS spoofing, ARP poisoning, denial of service — and which control stops each one.",
    ],
    rememberThis:
      "Know which layer each protocol and attack lives at — the OSI layer decides the defence, and the exam asks 'which layer' more than any other network question.",
    mnemonics: [
      {
        title: "OSI model — “Please Do Not Throw Sausage Pizza Away”",
        text: "Physical · Data Link · Network · Transport · Session · Presentation · Application (layers 1–7, bottom to top). 'Please Do Not Throw Sausage Pizza Away' — learn it in order, because the exam asks which layer a protocol or attack belongs to.",
      },
      {
        title: "TCP/IP model",
        text: "Link · Internet · Transport · Application. Four layers instead of seven — the Internet layer is where IP lives, the Transport layer is where TCP and UDP live. TCP is reliable and ordered; UDP is fast and connectionless.",
      },
      {
        title: "Firewalls and zones",
        text: "Packet filter (layer 3) · Stateful (tracks connections) · Application/proxy (layer 7, understands the protocol). A DMZ sits between the internet and the internal network — public-facing servers live there, never on the inside.",
      },
    ],
    traps: [
      "Placing a protocol at the wrong OSI layer — IP is layer 3, TCP/UDP are layer 4, TLS is layer 6, HTTP is layer 7. The layer is the answer.",
      "Putting a public web server on the internal network instead of in a DMZ — internet-facing services belong in the DMZ, separated from internal systems by a firewall.",
      "Choosing a packet-filter firewall when the scenario needs application-layer inspection — a packet filter cannot understand HTTP, so it cannot stop an application attack.",
      "Confusing IPsec transport mode (protects the payload, host to host) with tunnel mode (protects the whole packet, gateway to gateway) — VPNs use tunnel mode.",
      "Forgetting that a VPN encrypts the tunnel, not the endpoints — data is still exposed once it leaves the VPN at the far end.",
    ],
    formulas: [
      { name: "OSI model (1–7)", formula: "Physical · Data Link · Network · Transport · Session · Presentation · Application", note: "Learn it in order — the layer is often the answer." },
      { name: "TCP vs UDP", formula: "TCP: reliable, ordered, connection-oriented · UDP: fast, connectionless, no guarantee", note: "TCP for files and email; UDP for streaming and DNS." },
      { name: "IPsec modes", formula: "Transport mode: host to host, payload only · Tunnel mode: gateway to gateway, whole packet", note: "VPNs use tunnel mode." },
      { name: "TLS", formula: "Encrypts application traffic (HTTPS) — authentication, confidentiality, integrity", note: "TLS lives at the presentation layer (layer 6) in the OSI model." },
    ],
  },
  {
    id: "iam",
    name: "Identity and Access Management",
    short: "IAM",
    weight: "13%",
    weightNote: "Outline effective Apr 15, 2024 — current until Apr 14, 2027",
    questions: "~13–20 of 100–150",
    hours: "~16 hrs of ~120",
    summary: [
      "Identity and Access Management answers two questions: who are you, and what are you allowed to do? It covers the full lifecycle of an identity — provisioning, authentication, authorisation, and deprovisioning — and the exam treats the lifecycle as a process, not a set of tools.",
      "Authentication is the 'who are you' part: something you know, something you have, something you are — and the exam's favourite point is that two factors must come from different categories to count as multi-factor authentication. Two passwords are not MFA; a password plus a fingerprint is. Kerberos, SAML, OAuth, and OpenID Connect are the protocols the exam tests, and each has a distinct job: Kerberos for network authentication with tickets, SAML for federated single sign-on, OAuth for delegated authorisation, OpenID Connect for identity on top of OAuth.",
      "Authorisation is the 'what can you do' part: access control models (discretionary, mandatory, role-based, attribute-based), least privilege, and separation of duties. The provisioning side is just as testable — accounts must be created on a documented request, reviewed regularly, and removed promptly when someone leaves. An orphaned account is one of the most common findings in a real audit, and the exam knows it.",
    ],
    rememberThis:
      "Multi-factor authentication needs factors from different categories — two passwords are still one factor. And the most common real-world failure is an account that should have been removed and was not.",
    mnemonics: [
      {
        title: "Authentication factors",
        text: "Something you know (password) · Something you have (token, phone) · Something you are (fingerprint, face). MFA needs two different categories. A password plus a PIN is still one factor — both are 'something you know'.",
      },
      {
        title: "Kerberos — the ticket system",
        text: "The client gets a ticket-granting ticket from the Key Distribution Center, then uses it to request service tickets — no password crosses the network after the first login. Tickets expire, which is why clock synchronisation matters.",
      },
      {
        title: "Access control models — “D.M.R.A.”",
        text: "Discretionary (owner decides) · Mandatory (labels decide — used with Bell-LaPadula) · Role-Based (job role decides) · Attribute-Based (attributes and policy decide). RBAC is the most common in business; MAC is the most common in government.",
      },
    ],
    traps: [
      "Calling two passwords multi-factor authentication — MFA needs factors from different categories.",
      "Confusing authentication (who you are) with authorisation (what you may do) — the exam deliberately mixes them in scenarios.",
      "Confusing OAuth (authorisation — 'let this app act on my behalf') with OpenID Connect (authentication — 'who is this user'), and SAML (federated single sign-on).",
      "Forgetting deprovisioning: the exam's favourite IAM scenario is the employee who left and whose account is still active.",
      "Granting access by individual user instead of by role — role-based access is easier to review, and the exam prefers it.",
    ],
    formulas: [
      { name: "Authentication factors", formula: "Know (password) · Have (token) · Are (biometric)", note: "MFA = two or more factors from different categories." },
      { name: "Kerberos flow", formula: "Authenticate to KDC → ticket-granting ticket → service ticket → access", note: "Passwords do not cross the network after the first login; tickets expire." },
      { name: "SAML vs OAuth vs OpenID Connect", formula: "SAML: federated SSO · OAuth: delegated authorisation · OpenID Connect: identity on top of OAuth", note: "Three different jobs — do not use one name for another's job." },
      { name: "Least privilege", formula: "Give each user only the access the job requires, nothing more", note: "Review access regularly; remove it promptly when the job changes or the person leaves." },
    ],
  },
  {
    id: "assessment",
    name: "Security Assessment and Testing",
    short: "Assessment",
    weight: "12%",
    weightNote: "Outline effective Apr 15, 2024 — current until Apr 14, 2027",
    questions: "~12–18 of 100–150",
    hours: "~14 hrs of ~120",
    summary: [
      "This domain is about proving that the controls from the other domains actually work. It covers the whole testing toolkit: vulnerability assessments, penetration tests, security audits, code review, and the difference between testing a control's design and testing whether it operates effectively over time.",
      "The exam draws a sharp line between a vulnerability assessment (finding weaknesses, usually automated, no exploitation) and a penetration test (exploiting weaknesses, with permission, to prove impact). It also tests the test types: black box (no knowledge), white box (full knowledge), and grey box (partial knowledge) — and the rules of engagement that must be agreed before any test begins.",
      "The second half is about measuring security: audits, log review, and the metrics that tell management whether the programme is working. The exam also covers the tools — static and dynamic application testing, fuzzing, and interface testing — and the reporting that follows: findings, risk ratings, and remediation tracking. A finding that is never remediated is just a report, not security.",
    ],
    rememberThis:
      "A vulnerability assessment finds weaknesses; a penetration test proves they can be exploited — and neither counts without written permission and agreed rules of engagement first.",
    mnemonics: [
      {
        title: "Vulnerability assessment vs penetration test",
        text: "Assessment: scan and list the weaknesses (no exploitation). Penetration test: exploit them, with permission, to prove impact. An assessment tells you what could go wrong; a pen test shows you what does go wrong.",
      },
      {
        title: "Test types — “B.W.G.”",
        text: "Black box: no prior knowledge (like an outside attacker) · White box: full knowledge (like a developer) · Grey box: partial knowledge (like a malicious insider). The box colour describes what the tester knows, not how good the test is.",
      },
      {
        title: "SAST vs DAST",
        text: "Static testing (SAST) reads the source code without running it — finds flaws early. Dynamic testing (DAST) runs the application and probes it from outside — finds flaws in the running system. Use both; neither alone is enough.",
      },
    ],
    traps: [
      "Starting a penetration test without written authorisation and rules of engagement — without them, the test is indistinguishable from an attack.",
      "Calling a vulnerability scan a penetration test — scanning finds; pen testing exploits. The exam treats them as different activities.",
      "Confusing a Type 1 report (design at a point in time) with a Type 2 report (operating effectiveness over a period) — Type 2 is the stronger evidence.",
      "Testing only at the end of a project — the earlier a flaw is found, the cheaper it is to fix, so testing belongs in every phase.",
      "Reporting findings without tracking remediation — an unremediated finding is a known vulnerability, and the exam expects a follow-up process.",
    ],
    formulas: [
      { name: "Vulnerability assessment", formula: "Scan → identify weaknesses → report (no exploitation)", note: "Usually automated; finds what could be wrong." },
      { name: "Penetration test", formula: "Authorisation → rules of engagement → exploit → prove impact → report", note: "Proves what is wrong; always needs written permission first." },
      { name: "SAST vs DAST", formula: "SAST: source code, not running · DAST: running application, from outside", note: "SAST finds flaws early; DAST finds flaws in the live system." },
      { name: "Audit reports", formula: "Type 1: design at a point in time · Type 2: effectiveness over a period", note: "Type 2 is the stronger evidence." },
    ],
  },
  {
    id: "operations",
    name: "Security Operations",
    short: "Operations",
    weight: "13%",
    weightNote: "Outline effective Apr 15, 2024 — current until Apr 14, 2027",
    questions: "~13–20 of 100–150",
    hours: "~16 hrs of ~120",
    summary: [
      "Security Operations is the day-to-day running of security: keeping systems patched and monitored, responding when something goes wrong, and keeping the business running when it does. It is the most practical domain, and the exam scenarios often read like a day in a security operations centre.",
      "Incident response is the centrepiece: preparation, detection and analysis, containment, eradication, recovery, and lessons learned. The order matters, and the exam tests it — containment before eradication, and lessons learned after recovery, not instead of it. Forensics runs alongside it: preserve the evidence first, work on a copy, and keep a chain of custody, because an investigation that destroys its own evidence is worthless.",
      "The domain also covers business continuity and disaster recovery — the plans that keep the organisation running through a disruption, and the tests (tabletop, walkthrough, simulation, full interruption) that prove the plans work. Backups, patch management, change management, and logging all live here too, and the exam tests the discipline behind them: changes go through approval, logs are reviewed, and patches are tested before they are deployed.",
    ],
    rememberThis:
      "Incident response has an order: prepare, detect, contain, eradicate, recover, learn — and forensics comes first in practice, because evidence preserved badly is evidence lost.",
    mnemonics: [
      {
        title: "Incident response — “P.D.C.E.R.L.”",
        text: "Preparation · Detection and analysis · Containment · Eradication · Recovery · Lessons learned. Containment before eradication — stop the bleeding before you clean the wound — and lessons learned last, so the next incident goes better.",
      },
      {
        title: "Forensics order",
        text: "Preserve the evidence, work on a copy, keep a chain of custody. Volatile data (memory, running processes) is collected first because it disappears when the machine is switched off — the order of volatility decides the order of collection.",
      },
      {
        title: "BCP vs DRP",
        text: "Business Continuity Plan: keep the business running during a disruption. Disaster Recovery Plan: restore the IT systems after one. BCP is the business answer; DRP is the IT answer — and the exam asks which plan fits the scenario.",
      },
    ],
    traps: [
      "Eradicating before containing — if you clean the malware before isolating the system, it spreads or the attacker returns.",
      "Switching off a compromised machine before collecting volatile evidence — memory and running processes are lost the moment the power goes.",
      "Confusing RTO (how fast you must recover) with RPO (how much data you can afford to lose) — RTO is time, RPO is data.",
      "Skipping the tabletop test because the plan 'looks fine on paper' — an untested plan is an assumption, not a plan.",
      "Applying a patch to production without testing it first — the change management process exists because untested changes cause outages.",
    ],
    formulas: [
      { name: "Incident response order", formula: "Prepare → Detect → Contain → Eradicate → Recover → Lessons learned", note: "Containment before eradication; lessons learned after recovery." },
      { name: "RTO vs RPO", formula: "RTO = how fast systems must be back · RPO = how much data loss is acceptable", note: "RTO is a time target; RPO is a data target — and backups must meet the RPO." },
      { name: "Order of volatility", formula: "Memory and running processes first, then disk, then archives", note: "Collect the most volatile evidence first — it disappears fastest." },
      { name: "Change management", formula: "Request → approve → test → implement → review", note: "No unapproved change goes to production." },
    ],
  },
  {
    id: "software",
    name: "Software Development Security",
    short: "Software Dev",
    weight: "10%",
    weightNote: "Outline effective Apr 15, 2024 — current until Apr 14, 2027",
    questions: "~10–15 of 100–150",
    hours: "~12 hrs of ~120",
    summary: [
      "This domain is about building software that is secure by design, not by accident. It covers the secure software development lifecycle — security in every phase from requirements to deployment and maintenance — and the exam's central point is that security added late costs far more than security built in early.",
      "The domain tests the vulnerabilities that appear when security is skipped: injection (SQL and cross-site scripting), broken authentication, insecure direct object references, and the classic buffer overflow. The defence is input validation, output encoding, and the principle of least privilege applied to code — and the exam expects you to match each vulnerability to its fix.",
      "The second half covers the environment around the code: source code control, change management, code review, and the maturity models (such as CMMI) that describe how disciplined a development organisation is. It also covers the newer landscape the exam is moving toward — DevSecOps, software supply-chain risk, and the software bill of materials (SBOM), which the new 2027 outline makes explicit.",
    ],
    rememberThis:
      "Security built in early is cheap; security bolted on late is expensive — the cheapest place to fix a vulnerability is in the requirements, not in production.",
    mnemonics: [
      {
        title: "The OWASP Top 10 habit",
        text: "Injection, broken authentication, sensitive data exposure, broken access control, security misconfiguration — learn the list as a set, and for each one know the fix: parameterised queries stop SQL injection, output encoding stops cross-site scripting.",
      },
      {
        title: "Secure SDLC",
        text: "Security belongs in every phase: requirements (threat modelling) → design (secure architecture) → code (safe coding) → test (SAST and DAST) → deploy (hardened config) → maintain (patch). A phase skipped is a vulnerability shipped.",
      },
      {
        title: "Input validation",
        text: "Never trust user input — validate it on the server, not only in the browser, and use allow-lists (what is permitted) rather than deny-lists (what is forbidden). Client-side validation is a convenience, not a control.",
      },
    ],
    traps: [
      "Validating input only in the browser — an attacker can bypass client-side checks entirely, so validation must happen on the server.",
      "Fixing SQL injection with input filtering instead of parameterised queries — filtering is a deny-list and can be bypassed; parameterised queries separate code from data.",
      "Leaving security testing until after deployment — the secure SDLC tests in every phase, and a flaw found in production costs the most to fix.",
      "Treating a code review as optional — peer review catches the logic errors that automated tools miss, and the exam counts it as a control.",
      "Forgetting the supply chain: third-party libraries and components carry vulnerabilities too, which is why the SBOM and dependency scanning matter.",
    ],
    formulas: [
      { name: "SQL injection fix", formula: "Parameterised queries (prepared statements)", note: "Separates code from data — filtering alone can be bypassed." },
      { name: "Cross-site scripting fix", formula: "Output encoding + input validation", note: "Encode data when it is displayed; validate it when it arrives." },
      { name: "Secure SDLC", formula: "Security in every phase: requirements → design → code → test → deploy → maintain", note: "The earlier a flaw is found, the cheaper it is to fix." },
      { name: "Buffer overflow defence", formula: "Bounds checking + safe languages + address space layout randomisation", note: "Prevent writing past the end of a buffer — or make the exploit unreliable." },
    ],
  },
];

export const CISSP_FACTS: SecurityFacts = {
  structure:
    "Computerized Adaptive Testing (CAT): 100–150 items, up to 3 hours. The exam adapts to your answers — as you answer correctly, the questions get harder. There is NO back-navigation: once an answer is final, you cannot return to it. Question types are multiple choice plus advanced item types (drag-and-drop, hotspot, scenario-based). 25 unscored pretest items are inside every exam — they do not count toward your score.",
  format:
    "Pass is 700 out of 1,000 on a scaled score — that is NOT a percentage, and it does not mean 70% correct. The CAT ends when the system has enough confidence in your ability (or you run out of questions or time).",
  fees:
    "Exam fee US$749 in the Americas, Asia Pacific, Middle East, and Africa; €719.04 in EMEA; £606.69 in the UK. Rescheduling costs US$50; cancelling costs US$100. Once certified, the annual maintenance fee is US$135. Prices verified Nov 28, 2026 — confirm at checkout, as fees change.",
  scheduling:
    "Delivered at Pearson VUE test centers, with year-round scheduling — book when you are ready, not in a fixed exam window. Plan to arrive early with the ID that matches your registration exactly.",
  eligibility:
    "Five years of cumulative paid security work experience across two or more of the eight CISSP domains. A four-year college degree or an approved credential earns a one-year waiver, reducing the requirement to four years. If your experience is short, the Associate of ISC2 route lets you pass the exam first and earn the experience afterwards.",
  endorsement:
    "After passing, you have a 9-month endorsement window: an endorser (a certified CISSP in good standing, or ISC2 itself) verifies your experience. Once certified, the annual maintenance fee is US$135.",
  maintenance:
    "120 Continuing Professional Education (CPE) credits per 3-year certification cycle, plus the annual maintenance fee of US$135. CPEs must be earned and reported across the cycle — do not leave them to the final months.",
  passRates:
    "First-attempt pass rate is about 50–60% (Training Camp 2026 analysis — an estimate, not an official ISC2 figure). Do NOT use the widely repeated 20% figure — it has no traceable source. The CAT format means a well-prepared candidate can pass in fewer than 150 questions.",
  outlineNote:
    "This track follows the current CISSP outline, effective Apr 15, 2024 (current until Apr 14, 2027). A NEW outline takes effect Apr 15, 2027: Domain 1 is renamed 'Security Governance and Risk Management'; domain weights change to 13.6 / 12 / 12.8 / 12.8 / 13.6 / 11.2 / 12.8 / 11.2 for domains 1–8; and new topics are added — AI ethics and AI threats, post-quantum cryptography, Zero Trust, SBOM, and CNAPP. If you are booking your exam for after Apr 15, 2027, check the new outline before you study.",
};
