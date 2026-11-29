// 40 ORIGINAL CISSP practice questions + 16 flashcards,
// written for this app. They are not ISC2 questions and are not
// copied from any source. All content is original, plain-language
// explanations of standard security concepts.

import type { Question, Flashcard } from "./questions";

export const CISSP_QUESTIONS: Question[] = [
  // ---- Security and Risk Management (101–105) ----
  {
    id: 101,
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    question:
      "An asset is worth $200,000. A flood is expected to destroy 25% of its value if it happens, and floods happen about once every 5 years at this site. What is the annualised loss expectancy (ALE)?",
    options: [
      "$50,000",
      "$10,000",
      "$40,000",
      "$2,500",
    ],
    answer: 1,
    explanation:
      "SLE = Asset Value × Exposure Factor = $200,000 × 0.25 = $50,000. ARO = 1 ÷ 5 = 0.2 per year. ALE = SLE × ARO = $50,000 × 0.2 = $10,000. The ALE is the number you compare against the cost of a control — a $15,000 flood barrier is not justified by a $10,000 ALE.",
  },
  {
    id: 102,
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    question:
      "A company identifies a risk with a small impact and a very low likelihood. The cheapest sensible response, properly documented, is most likely to be:",
    options: [
      "Mitigate it with an expensive new control.",
      "Transfer it to an insurer at high cost.",
      "Accept it and record the decision.",
      "Avoid it by shutting down the business unit.",
    ],
    answer: 2,
    explanation:
      "Risk acceptance is a legitimate, documented business decision — not a failure to act. For a small, unlikely risk, spending more on mitigation or insurance than the risk is worth makes no sense, and shutting down a business unit is wildly disproportionate. The key is that the acceptance is documented and approved.",
  },
  {
    id: 103,
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    question:
      "Which of the following best describes the difference between a policy and a procedure?",
    options: [
      "A policy is the step-by-step 'how'; a procedure is the high-level 'what'.",
      "A policy states management's intent and the 'what' and 'why'; a procedure gives the step-by-step 'how'.",
      "A policy applies only to employees; a procedure applies only to contractors.",
      "There is no difference — the terms are interchangeable.",
    ],
    answer: 1,
    explanation:
      "A policy is the high-level statement of intent — what must be done and why. A standard sets the mandatory measurement or requirement. A procedure is the step-by-step instructions for how to do it. The hierarchy is policy → standard → procedure → guideline, and the exam tests that order.",
  },
  {
    id: 104,
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    question:
      "A security professional discovers that a client's system is storing unencrypted credit card numbers in a log file. The professional's FIRST obligation under the ISC2 Code of Ethics is to:",
    options: [
      "Protect society and the public trust by reporting the issue through proper channels.",
      "Protect the profession's reputation by saying nothing publicly.",
      "Serve the principal by fixing the log file quietly without telling anyone.",
      "Wait until the next scheduled audit to mention it.",
    ],
    answer: 0,
    explanation:
      "The ISC2 Code of Ethics canons are in priority order, and the first is to protect society, the common good, and the public trust. Unencrypted card data in a log file puts the public at risk, so the professional must raise it through proper channels. Serving the principal comes after protecting the public — and quietly fixing it without telling anyone leaves the underlying problem unaddressed.",
  },
  {
    id: 105,
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    question:
      "A company buys cyber insurance to cover the cost of a data breach. Which risk treatment has it chosen?",
    options: [
      "Mitigate — the insurance reduces the likelihood of a breach.",
      "Transfer — the financial impact is moved to the insurer.",
      "Avoid — the insurance removes the risk entirely.",
      "Accept — the insurance means the risk is ignored.",
    ],
    answer: 1,
    explanation:
      "Insurance is risk transfer: the financial consequence of the risk moves to the insurer. It does not reduce the likelihood of a breach (that would be mitigation), it does not remove the risk (avoidance), and it is not acceptance. And transfer never eliminates the risk — the company still suffers the reputational and operational impact of a breach.",
  },
  // ---- Asset Security (106–110) ----
  {
    id: 106,
    topic: "asset",
    topicName: "Asset Sec.",
    question:
      "Who is responsible for deciding the classification level of a piece of company data?",
    options: [
      "The IT department, because it manages the systems.",
      "The data owner — the business role accountable for the data.",
      "The security team, because it writes the policies.",
      "The data custodian, because it stores the data.",
    ],
    answer: 1,
    explanation:
      "The data owner — a business role, such as the head of HR for employee records — decides the classification, based on the data's value and sensitivity. IT and the security team implement the controls; the custodian (often IT) stores and protects the data according to the owner's classification. The exam tests this split of responsibility often.",
  },
  {
    id: 107,
    topic: "asset",
    topicName: "Asset Sec.",
    question:
      "A company retires a batch of hard drives that held confidential customer data. Which destruction method is appropriate?",
    options: [
      "Delete the files from each drive.",
      "Format each drive once.",
      "Degauss or physically destroy the drives.",
      "Move the drives to a locked cupboard and forget them.",
    ],
    answer: 2,
    explanation:
      "Deleting files only removes the directory entry — the data remains recoverable. Formatting does not reliably destroy data either. For confidential data at the end of its lifecycle, the drive must be wiped to a recognised standard, degaussed (for magnetic media), or physically destroyed. Secure destruction is a lifecycle stage, not an afterthought.",
  },
  {
    id: 108,
    topic: "asset",
    topicName: "Asset Sec.",
    question:
      "Customer payment data is encrypted while stored in the database and while sent over the network, but it must be decrypted in memory while a transaction is processed. Which data state is protected by access controls rather than encryption?",
    options: [
      "Data at rest.",
      "Data in transit.",
      "Data in use.",
      "Data in archive.",
    ],
    answer: 2,
    explanation:
      "Data in use must be decrypted to be processed, so encryption cannot protect it in that state — access controls, memory protection, and least privilege do. Data at rest (stored) and data in transit (moving) are protected by encryption; archived data is a form of data at rest.",
  },
  {
    id: 109,
    topic: "asset",
    topicName: "Asset Sec.",
    question:
      "A company's retention policy says customer contracts must be kept for seven years and then destroyed. A contract is now eight years old. What should happen to it?",
    options: [
      "Keep it indefinitely — it is safer to keep everything.",
      "Archive it for another seven years.",
      "Destroy it securely, following the retention schedule.",
      "Move it to a public-facing server so it is easy to find.",
    ],
    answer: 2,
    explanation:
      "A retention schedule is a rule, not a suggestion: keep data for the required period, then destroy it securely. Keeping data past retention increases breach exposure, storage cost, and legal risk — in a lawsuit, data you still hold can be discovered. The retention policy decides the 'how long'; destruction is the final lifecycle stage.",
  },
  {
    id: 110,
    topic: "asset",
    topicName: "Asset Sec.",
    question:
      "Which of the following is the BEST example of data labelling in practice?",
    options: [
      "Encrypting every file on the server with the same key.",
      "Marking a document 'Confidential — Internal Only' in its header and setting access accordingly.",
      "Backing up the document to a second server.",
      "Deleting the document after it is read.",
    ],
    answer: 1,
    explanation:
      "Labelling marks data with its classification so that people and systems handle it correctly — the label drives the handling rules. Encryption, backup, and deletion are controls that follow from the label, but they are not labelling itself. A document marked 'Confidential' should only be accessible to authorised people, which is the point of the label.",
  },
  // ---- Security Architecture and Engineering (111–115) ----
  {
    id: 111,
    topic: "architecture",
    topicName: "Architecture",
    question:
      "A military system must prevent classified information from leaking to users with a lower clearance. Which security model is designed for this?",
    options: [
      "Biba.",
      "Clark-Wilson.",
      "Bell-LaPadula.",
      "Take-Grant.",
    ],
    answer: 2,
    explanation:
      "Bell-LaPadula protects confidentiality: 'no read up, no write down'. A user cannot read data above their clearance (no read up) and cannot write data down to a lower level (no write down), so classified information cannot leak downward. Biba protects integrity, not confidentiality; Clark-Wilson protects integrity in commercial systems.",
  },
  {
    id: 112,
    topic: "architecture",
    topicName: "Architecture",
    question:
      "Under the Biba integrity model, a user with high integrity clearance wants to read a document written at a low integrity level. What does the model say?",
    options: [
      "Allowed — reading down is safe in Biba.",
      "Not allowed — Biba forbids reading down, because low-integrity data could contaminate high-integrity work.",
      "Allowed only if the user also has a high confidentiality clearance.",
      "Not allowed — Biba forbids all reading across levels.",
    ],
    answer: 1,
    explanation:
      "Biba protects integrity: 'no read down, no write up'. Reading low-integrity data could contaminate high-integrity decisions, so the model forbids it. The mirror image of Bell-LaPadula: Bell-LaPadula guards secrecy (no read up, no write down); Biba guards trustworthiness (no read down, no write up).",
  },
  {
    id: 113,
    topic: "architecture",
    topicName: "Architecture",
    question:
      "A company needs to exchange a symmetric encryption key with a partner over an insecure network. Which approach solves this problem?",
    options: [
      "Send the symmetric key by email in plain text.",
      "Use asymmetric encryption to exchange the symmetric key securely.",
      "Hash the symmetric key and send the hash.",
      "Use the same symmetric key for every partner, forever.",
    ],
    answer: 1,
    explanation:
      "The key distribution problem is exactly what asymmetric cryptography solves: the sender encrypts the symmetric (session) key with the recipient's public key, and only the recipient's private key can decrypt it. Sending the key in plain text defeats the purpose, a hash is one-way and cannot recover the key, and reusing one key for everyone is a serious design flaw.",
  },
  {
    id: 114,
    topic: "architecture",
    topicName: "Architecture",
    question:
      "A digital signature on a contract provides all of the following EXCEPT:",
    options: [
      "Authentication — the signer is who they claim to be.",
      "Integrity — the contract has not been altered.",
      "Non-repudiation — the signer cannot later deny signing.",
      "Confidentiality — nobody else can read the contract.",
    ],
    answer: 3,
    explanation:
      "A digital signature (hash the message, encrypt the hash with the sender's private key) provides authentication, integrity, and non-repudiation — but not confidentiality. Anyone can read a signed document; the signature only proves who signed it and that it has not changed. For confidentiality, the document itself must be encrypted.",
  },
  {
    id: 115,
    topic: "architecture",
    topicName: "Architecture",
    question:
      "A bank wants a system where no single employee can both create a payment and approve it. Which model and principle apply?",
    options: [
      "Bell-LaPadula and least privilege.",
      "Clark-Wilson and separation of duties.",
      "Biba and defence in depth.",
      "Take-Grant and fail-safe defaults.",
    ],
    answer: 1,
    explanation:
      "Clark-Wilson is the integrity model for commercial systems, built on well-formed transactions, separation of duties, and auditing. Separation of duties — splitting a sensitive task so no one person can complete it alone — is the principle that stops one employee creating and approving the same payment. Bell-LaPadula and Biba are about confidentiality and integrity levels, not about splitting tasks.",
  },
  // ---- Communication and Network Security (116–120) ----
  {
    id: 116,
    topic: "network",
    topicName: "Network Sec.",
    question:
      "At which OSI layer does the IP protocol operate?",
    options: [
      "Layer 2 — Data Link.",
      "Layer 3 — Network.",
      "Layer 4 — Transport.",
      "Layer 7 — Application.",
    ],
    answer: 1,
    explanation:
      "IP (Internet Protocol) is a layer 3 — Network layer — protocol: it handles addressing and routing between networks. Layer 2 is the Data Link layer (Ethernet, MAC addresses); layer 4 is Transport (TCP and UDP); layer 7 is Application (HTTP, DNS, SMTP). The exam asks 'which layer' constantly — learn the protocol-to-layer mapping cold.",
  },
  {
    id: 117,
    topic: "network",
    topicName: "Network Sec.",
    question:
      "A company places its public web server in a DMZ. What is the purpose of the DMZ?",
    options: [
      "To make the web server faster by giving it a direct internet connection.",
      "To isolate internet-facing servers from the internal network, so a compromised server does not expose internal systems.",
      "To encrypt all traffic between the web server and users.",
      "To replace the firewall entirely.",
    ],
    answer: 1,
    explanation:
      "A DMZ (demilitarised zone) is a network segment between the internet and the internal network, separated by firewalls on both sides. Public-facing servers live there — if one is compromised, the attacker is still behind a firewall from the internal network. A DMZ does not speed anything up, does not encrypt traffic, and does not replace the firewall; it works with the firewall.",
  },
  {
    id: 118,
    topic: "network",
    topicName: "Network Sec.",
    question:
      "A branch office needs a secure connection to headquarters over the public internet. Which IPsec mode should the VPN use?",
    options: [
      "Transport mode, because it protects the whole packet.",
      "Tunnel mode, because it protects the whole packet between gateways.",
      "Transport mode, because it is used for gateway-to-gateway VPNs.",
      "Neither — IPsec cannot be used for VPNs.",
    ],
    answer: 1,
    explanation:
      "Tunnel mode encrypts the entire original packet (header and payload) and adds a new header — it is the mode for gateway-to-gateway VPNs, such as a branch office connecting to headquarters. Transport mode only protects the payload and is used host-to-host. The distinction is a classic exam question.",
  },
  {
    id: 119,
    topic: "network",
    topicName: "Network Sec.",
    question:
      "An attacker intercepts traffic between a user and a bank's website and alters the data in transit. Which attack is this, and what would have prevented it?",
    options: [
      "Denial of service — prevented by a firewall.",
      "Man-in-the-middle — prevented by TLS with proper certificate validation.",
      "DNS spoofing — prevented by a stronger password.",
      "ARP poisoning — prevented by antivirus software.",
    ],
    answer: 1,
    explanation:
      "This is a man-in-the-middle attack: the attacker sits between the two parties and reads or alters the traffic. TLS with proper certificate validation prevents it, because the attacker cannot present a valid certificate for the bank's domain — the browser would warn the user. A firewall does not stop this, and neither do passwords or antivirus software.",
  },
  {
    id: 120,
    topic: "network",
    topicName: "Network Sec.",
    question:
      "Which statement about TCP and UDP is correct?",
    options: [
      "TCP is connectionless and fast; UDP is reliable and ordered.",
      "TCP is reliable, ordered, and connection-oriented; UDP is fast, connectionless, and offers no delivery guarantee.",
      "TCP is used for DNS lookups; UDP is used for file transfers.",
      "TCP and UDP both guarantee delivery, but TCP is slower.",
    ],
    answer: 1,
    explanation:
      "TCP is connection-oriented: it establishes a connection, numbers the packets, retransmits lost ones, and delivers them in order — reliable, but with overhead. UDP sends packets without a connection and without any guarantee of delivery — fast, but unreliable. That is why file transfers and email use TCP, while DNS and streaming often use UDP.",
  },
  // ---- Identity and Access Management (121–125) ----
  {
    id: 121,
    topic: "iam",
    topicName: "IAM",
    question:
      "A system requires a password and a one-time code from an authenticator app. A second system requires two different passwords. Which statement is correct?",
    options: [
      "Both systems use multi-factor authentication.",
      "Only the first system uses multi-factor authentication — the second uses two factors from the same category.",
      "Only the second system uses multi-factor authentication — two passwords are stronger than a code.",
      "Neither system uses multi-factor authentication.",
    ],
    answer: 1,
    explanation:
      "Multi-factor authentication needs factors from different categories: something you know (password), something you have (authenticator app / phone), something you are (biometric). The first system combines 'know' and 'have' — genuine MFA. Two passwords are both 'something you know' — one factor, used twice.",
  },
  {
    id: 122,
    topic: "iam",
    topicName: "IAM",
    question:
      "In Kerberos, what is the role of the Key Distribution Center (KDC)?",
    options: [
      "It stores users' passwords in plain text for any server to read.",
      "It issues ticket-granting tickets and service tickets, so passwords do not cross the network after the first login.",
      "It encrypts all files on the network with a single shared key.",
      "It replaces the need for any authentication at all.",
    ],
    answer: 1,
    explanation:
      "The KDC is the trusted third party in Kerberos. The client authenticates once to the KDC and receives a ticket-granting ticket, then uses it to request service tickets for each service — no password crosses the network again. Tickets expire, which is why clock synchronisation between clients and the KDC matters.",
  },
  {
    id: 123,
    topic: "iam",
    topicName: "IAM",
    question:
      "An employee leaves the company on Friday. On Monday, their account is still active and is used to access the finance system. What failed?",
    options: [
      "Authentication — the account should never have had a password.",
      "Authorisation — the employee was given too much access.",
      "Deprovisioning — the account should have been disabled promptly when the employee left.",
      "Provisioning — the account should never have been created.",
    ],
    answer: 2,
    explanation:
      "Deprovisioning is the removal of access when it is no longer needed — and it must be prompt. An account left active after someone leaves is an orphaned account, one of the most common findings in real audits and a favourite exam scenario. Provisioning (creating the account) was fine; the failure was in removing it.",
  },
  {
    id: 124,
    topic: "iam",
    topicName: "IAM",
    question:
      "A company wants employees to log in once and access several different cloud applications without logging in again. Which technology is designed for this?",
    options: [
      "OAuth — it provides federated single sign-on.",
      "SAML — it provides federated single sign-on.",
      "Kerberos — it provides single sign-on only inside one network.",
      "RADIUS — it provides single sign-on for cloud apps.",
    ],
    answer: 1,
    explanation:
      "SAML (Security Assertion Markup Language) is the standard for federated single sign-on: the identity provider authenticates the user once and passes signed assertions to each service provider. OAuth is for delegated authorisation ('let this app act on my behalf'), not for sign-on; Kerberos is for single sign-on inside a network, not across federated cloud apps.",
  },
  {
    id: 125,
    topic: "iam",
    topicName: "IAM",
    question:
      "A hospital gives nurses access to patient records based on their job role, and reviews that access every quarter. Which access model and principle are these?",
    options: [
      "Mandatory access control and separation of duties.",
      "Discretionary access control and least privilege.",
      "Role-based access control and least privilege.",
      "Attribute-based access control and defence in depth.",
    ],
    answer: 2,
    explanation:
      "Access granted by job role is role-based access control (RBAC) — the most common model in business. Giving each role only the access the job needs is least privilege, and the quarterly review is the access recertification that keeps it honest. Mandatory access control uses labels (government); discretionary access control lets the data owner decide per user.",
  },
  // ---- Security Assessment and Testing (126–130) ----
  {
    id: 126,
    topic: "assessment",
    topicName: "Assessment",
    question:
      "A consultant is hired to test a company's defences. Before any testing begins, what must be in place?",
    options: [
      "A vulnerability scanner and a list of targets.",
      "Written authorisation and agreed rules of engagement.",
      "A backup of every system, but no written agreement.",
      "Nothing — testing can start immediately if the consultant is skilled.",
    ],
    answer: 1,
    explanation:
      "A penetration test without written authorisation and rules of engagement is indistinguishable from an attack — and potentially illegal. The rules of engagement define the scope, the permitted techniques, the time window, and the contacts. The scanner and the targets come after the paperwork, never before it.",
  },
  {
    id: 127,
    topic: "assessment",
    topicName: "Assessment",
    question:
      "What is the key difference between a vulnerability assessment and a penetration test?",
    options: [
      "A vulnerability assessment exploits weaknesses; a penetration test only lists them.",
      "A vulnerability assessment finds and lists weaknesses without exploiting them; a penetration test exploits them, with permission, to prove impact.",
      "A vulnerability assessment is always manual; a penetration test is always automated.",
      "There is no difference — the terms mean the same thing.",
    ],
    answer: 1,
    explanation:
      "A vulnerability assessment scans and lists weaknesses, usually with automated tools, without exploiting them. A penetration test goes further: with permission, the tester exploits the weaknesses to prove they can be used and to show the real impact. An assessment tells you what could go wrong; a pen test shows you what does go wrong.",
  },
  {
    id: 128,
    topic: "assessment",
    topicName: "Assessment",
    question:
      "A tester is given no information about a target system in advance and must discover everything from the outside. What type of test is this?",
    options: [
      "White box — full knowledge.",
      "Grey box — partial knowledge.",
      "Black box — no prior knowledge.",
      "Clear box — the tester can see the source code.",
    ],
    answer: 2,
    explanation:
      "Black box testing means the tester starts with no prior knowledge — like an outside attacker. White box means full knowledge (source code, architecture, credentials), like a developer testing their own system. Grey box is partial knowledge, like a malicious insider. The box colour describes what the tester knows, not how good the test is.",
  },
  {
    id: 129,
    topic: "assessment",
    topicName: "Assessment",
    question:
      "A service organisation's customers' auditors need evidence that its controls operated effectively over a six-month period. Which report should they ask for?",
    options: [
      "A Type 1 report — it covers design at a point in time.",
      "A Type 2 report — it covers operating effectiveness over a period.",
      "A Type 1 report — it is always stronger than Type 2.",
      "No report exists for this — auditors must test the controls themselves.",
    ],
    answer: 1,
    explanation:
      "A Type 1 report describes the design of controls at a point in time — it says the controls are designed well. A Type 2 report tests whether the controls actually operated effectively over a period (here, six months) — which is the stronger evidence and exactly what the user auditors need.",
  },
  {
    id: 130,
    topic: "assessment",
    topicName: "Assessment",
    question:
      "A development team runs a tool that reads its source code and flags insecure functions — without ever running the program. What kind of testing is this?",
    options: [
      "Dynamic application security testing (DAST).",
      "Static application security testing (SAST).",
      "Fuzz testing.",
      "Penetration testing.",
    ],
    answer: 1,
    explanation:
      "Static application security testing (SAST) analyses source code without running it — it finds flaws early, while the code is still being written. Dynamic testing (DAST) runs the application and probes it from outside. Fuzzing feeds random input to a running program. SAST and DAST are complementary: neither alone is enough.",
  },
  // ---- Security Operations (131–135) ----
  {
    id: 131,
    topic: "operations",
    topicName: "Operations",
    question:
      "During incident response, the team has confirmed a server is infected with malware. What is the correct NEXT step?",
    options: [
      "Immediately delete the malware and reboot the server.",
      "Contain the incident — isolate the server so the malware cannot spread — before eradicating it.",
      "Write the lessons-learned report.",
      "Restore the server from backup and close the incident.",
    ],
    answer: 1,
    explanation:
      "The incident response order is: preparation, detection and analysis, containment, eradication, recovery, lessons learned. Containment comes before eradication — if you clean the malware before isolating the system, it can spread or the attacker can return. Lessons learned comes last, after recovery.",
  },
  {
    id: 132,
    topic: "operations",
    topicName: "Operations",
    question:
      "A forensic investigator arrives at a compromised server that is still running. What should they collect FIRST?",
    options: [
      "The hard drive, because it holds the most data.",
      "Volatile data — memory and running processes — because it disappears when the machine is switched off.",
      "The backup tapes, because they are the cleanest copy.",
      "The network cables, because they show the connections.",
    ],
    answer: 1,
    explanation:
      "The order of volatility decides the order of collection: the most volatile evidence is collected first. Memory, running processes, and network connections disappear the moment the machine loses power, so they are captured before the disk. The investigator works on a copy and preserves a chain of custody throughout.",
  },
  {
    id: 133,
    topic: "operations",
    topicName: "Operations",
    question:
      "A company's recovery target says systems must be back within 4 hours, and no more than 1 hour of data may be lost. Which is the RTO and which is the RPO?",
    options: [
      "RTO is 1 hour; RPO is 4 hours.",
      "RTO is 4 hours (how fast to recover); RPO is 1 hour (how much data loss is acceptable).",
      "RTO and RPO are the same thing — both are 4 hours.",
      "RTO is 1 hour (how much data loss is acceptable); RPO is 4 hours.",
    ],
    answer: 1,
    explanation:
      "RTO (Recovery Time Objective) is a time target: how fast systems must be restored — here, 4 hours. RPO (Recovery Point Objective) is a data target: how much data loss is acceptable — here, 1 hour of data, which means backups must run at least hourly. Mixing them up is one of the most-tested distinctions in this domain.",
  },
  {
    id: 134,
    topic: "operations",
    topicName: "Operations",
    question:
      "A company has a detailed disaster recovery plan but has never tested it. What is the BEST next step?",
    options: [
      "Wait for a real disaster — a test would disrupt operations.",
      "Run a tabletop exercise: walk through the plan with the team in a meeting, no systems involved.",
      "Immediately run a full interruption test and shut down production.",
      "Rewrite the plan from scratch — an untested plan is useless.",
    ],
    answer: 1,
    explanation:
      "Testing should start with the least disruptive method — a tabletop exercise, where the team walks through the scenario in a meeting and talks through each step. Then progress to walkthroughs, simulations, and finally a full interruption test. Jumping straight to a full interruption test risks causing the very outage the plan is meant to handle. An untested plan is an assumption, not a plan — but the fix is to test it, starting gently.",
  },
  {
    id: 135,
    topic: "operations",
    topicName: "Operations",
    question:
      "A database administrator wants to apply an urgent security patch to a production database. What should happen first?",
    options: [
      "Apply it immediately — security patches should never wait.",
      "Follow the change management process: request, approve, test the patch, then implement and review.",
      "Apply it, then ask for approval afterwards.",
      "Skip the patch — production systems should never be changed.",
    ],
    answer: 1,
    explanation:
      "Change management exists because untested changes cause outages: request, approve, test, implement, review. Even an urgent patch is tested first — in a test environment — before it touches production. The urgency may speed up the approvals, but it does not skip them. Applying first and asking later is exactly the failure the process prevents.",
  },
  // ---- Software Development Security (136–140) ----
  {
    id: 136,
    topic: "software",
    topicName: "Software Dev",
    question:
      "A web application builds a database query by inserting user input directly into the SQL statement. An attacker types SQL code into a login field and gains access. What is this vulnerability, and what is the correct fix?",
    options: [
      "Cross-site scripting — fix it with output encoding.",
      "SQL injection — fix it with parameterised queries.",
      "Buffer overflow — fix it with bounds checking.",
      "Broken authentication — fix it with stronger passwords.",
    ],
    answer: 1,
    explanation:
      "This is SQL injection: user input is treated as code, so the attacker's SQL runs as part of the query. The correct fix is parameterised queries (prepared statements), which separate code from data — the input can never be executed as SQL. Input filtering alone is a deny-list and can be bypassed; it is not a substitute.",
  },
  {
    id: 137,
    topic: "software",
    topicName: "Software Dev",
    question:
      "A web form validates user input in the browser with JavaScript, but the server accepts whatever it receives without checking. What is the problem?",
    options: [
      "There is no problem — browser validation is enough.",
      "Client-side validation can be bypassed entirely, so input must also be validated on the server.",
      "The problem is the JavaScript — it should be removed.",
      "The problem is the server — it should reject all input.",
    ],
    answer: 1,
    explanation:
      "Client-side validation is a convenience for the user, not a security control — an attacker can bypass the browser entirely and send requests directly to the server. Input must be validated on the server, using allow-lists (what is permitted) rather than deny-lists (what is forbidden). Server-side validation is the control; browser validation is the courtesy.",
  },
  {
    id: 138,
    topic: "software",
    topicName: "Software Dev",
    question:
      "At which stage of the software development lifecycle is a security flaw CHEAPEST to fix?",
    options: [
      "In production, after users report it.",
      "During testing, just before release.",
      "During coding, when the flaw is written.",
      "During requirements and design — the earlier, the cheaper.",
    ],
    answer: 3,
    explanation:
      "The earlier a flaw is found, the cheaper it is to fix: a design flaw caught in requirements costs almost nothing to change, while the same flaw found in production can require rework, retesting, redeployment, and incident response. That is the whole argument for the secure SDLC — security in every phase, starting with threat modelling in requirements.",
  },
  {
    id: 139,
    topic: "software",
    topicName: "Software Dev",
    question:
      "An attacker stores a malicious script in a comment field; when other users view the comments page, the script runs in their browsers. What is this attack, and what is the fix?",
    options: [
      "SQL injection — fix with parameterised queries.",
      "Cross-site scripting (XSS) — fix with output encoding and input validation.",
      "Buffer overflow — fix with bounds checking.",
      "Denial of service — fix with rate limiting.",
    ],
    answer: 1,
    explanation:
      "This is stored cross-site scripting (XSS): the attacker's script is saved in the application and later served to other users, where it runs in their browsers. The fix is output encoding — escaping the data when it is displayed, so the browser treats it as text, not code — plus input validation when the data arrives. Parameterised queries fix SQL injection, a different vulnerability.",
  },
  {
    id: 140,
    topic: "software",
    topicName: "Software Dev",
    question:
      "A company's application depends on twenty third-party libraries. One library is found to have a critical vulnerability. What is the FIRST thing the team should be able to do?",
    options: [
      "Rewrite the entire application from scratch.",
      "Check the software bill of materials (SBOM) to see exactly where the library is used, then patch or replace it.",
      "Ignore it — third-party code is the vendor's problem.",
      "Delete all third-party libraries immediately.",
    ],
    answer: 1,
    explanation:
      "A software bill of materials (SBOM) is an inventory of every component in an application — it tells the team exactly where a vulnerable library is used, so the patch can be targeted. Without an SBOM, the team does not even know whether it is affected. Supply-chain risk is a growing part of this domain, and the new 2027 CISSP outline makes SBOM explicit.",
  },
];

export const CISSP_FLASHCARDS: Flashcard[] = [
  { id: 101, topic: "Risk Mgmt", front: "SLE = ? And ALE = ?", back: "SLE = Asset Value × Exposure Factor. ALE = SLE × Annualised Rate of Occurrence. Compare ALE with the cost of a control to decide whether the control is worth buying." },
  { id: 102, topic: "Risk Mgmt", front: "Name the four risk treatments.", back: "Mitigate (reduce it) · Transfer (insure or outsource it) · Avoid (stop doing the risky thing) · Accept (live with it, documented). Transfer never eliminates the risk — it only moves the cost." },
  { id: 103, topic: "Asset Sec.", front: "Who classifies data — IT, the data owner, or the custodian?", back: "The data owner (a business role) classifies it. IT implements the controls; the custodian stores and protects the data according to the classification." },
  { id: 104, topic: "Asset Sec.", front: "Name the six stages of the data lifecycle, in order.", back: "Create · Store · Use · Share · Archive · Destroy. Destruction is a stage, not an afterthought — deleting a file is not destroying data." },
  { id: 105, topic: "Architecture", front: "Bell-LaPadula vs Biba — which protects what, and what is the rule?", back: "Bell-LaPadula = confidentiality: no read up, no write down. Biba = integrity: no read down, no write up. One guards secrecy, the other guards trustworthiness." },
  { id: 106, topic: "Architecture", front: "What does a digital signature provide — and what does it NOT provide?", back: "Authentication, integrity, and non-repudiation. It does NOT provide confidentiality — anyone can read a signed document." },
  { id: 107, topic: "Network Sec.", front: "OSI model, layers 1–7, in order.", back: "Physical · Data Link · Network · Transport · Session · Presentation · Application. 'Please Do Not Throw Sausage Pizza Away'." },
  { id: 108, topic: "Network Sec.", front: "IPsec transport mode vs tunnel mode — which is used for a VPN?", back: "Tunnel mode — it encrypts the whole packet between gateways. Transport mode only protects the payload, host to host." },
  { id: 109, topic: "IAM", front: "What counts as multi-factor authentication — and what does not?", back: "Two or more factors from DIFFERENT categories: know, have, are. Two passwords are one factor used twice — not MFA." },
  { id: 110, topic: "IAM", front: "SAML vs OAuth vs OpenID Connect — what is each one for?", back: "SAML: federated single sign-on. OAuth: delegated authorisation ('let this app act on my behalf'). OpenID Connect: identity on top of OAuth." },
  { id: 111, topic: "Assessment", front: "Vulnerability assessment vs penetration test — the difference?", back: "Assessment: scan and list weaknesses, no exploitation. Pen test: exploit them, with written permission, to prove impact. An assessment tells you what could go wrong; a pen test shows what does." },
  { id: 112, topic: "Assessment", front: "Black box vs white box vs grey box testing?", back: "Black box: no prior knowledge (outside attacker). White box: full knowledge (developer). Grey box: partial knowledge (malicious insider). The box colour describes what the tester knows." },
  { id: 113, topic: "Operations", front: "Incident response order — all six steps.", back: "Preparation · Detection and analysis · Containment · Eradication · Recovery · Lessons learned. Containment before eradication; lessons learned last." },
  { id: 114, topic: "Operations", front: "RTO vs RPO — which is time and which is data?", back: "RTO (Recovery Time Objective) = how fast systems must be back. RPO (Recovery Point Objective) = how much data loss is acceptable. Backups must meet the RPO." },
  { id: 115, topic: "Software Dev", front: "What is the correct fix for SQL injection?", back: "Parameterised queries (prepared statements) — they separate code from data. Input filtering alone is a deny-list and can be bypassed." },
  { id: 116, topic: "Software Dev", front: "Why must input be validated on the server, not only in the browser?", back: "Client-side validation can be bypassed entirely — an attacker can send requests directly to the server. Browser validation is a convenience, not a control." },
];
