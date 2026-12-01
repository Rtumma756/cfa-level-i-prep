// 80 ORIGINAL CISSP multiple-choice questions (ids 101–180) + 40 ORIGINAL
// scenario-based free-text questions (ids 181–220, type: 'free', with a
// model answer and checkable key points for self-scoring) + 16 flashcards,
// written for this app. They are not ISC2 questions and are not
// copied from any source. All content is original, plain-language
// explanations of standard security concepts.
// Free-text items carry options: [] and answer: -1 (no MCQ answer);
// the mix drawing and self-scoring UI read type/modelAnswer/keyPoints.

import type { Question, Flashcard } from "./questions";

export const CISSP_QUESTIONS: Question[] = [
  // ---- Security and Risk Management (101–105) ----
  {
    id: 101,
    hint: "Start from SLE and work it through one step at a time — check what each number in the question is actually for.",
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
    hint: "Think about Risk acceptance — what does it tell you about the facts in this question?",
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
    hint: "Think about policy — what does it tell you about the facts in this question?",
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
    hint: "Think about ISC2 Code of Ethics canons — what does it tell you about the facts in this question?",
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
    hint: "Think about Insurance — what does it tell you about the facts in this question?",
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
    hint: "Ask which Asset Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Asset Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Asset Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Asset Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Asset Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Architecture idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Think about Biba — what does it tell you about the facts in this question?",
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
    hint: "Think about key distribution problem — what does it tell you about the facts in this question?",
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
    hint: "Ask which Architecture idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Architecture idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Re-read the question slowly and ask what idea it turns on, then pick.",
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
    hint: "Think about DMZ (demilitarised zone) — what does it tell you about the facts in this question?",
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
    hint: "Ask which Network Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Think about who sits between the user and the bank here — and what that position lets them do.",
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
    hint: "Think about TCP — what does it tell you about the facts in this question?",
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
    hint: "Ask which IAM idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Think about KDC — what does it tell you about the facts in this question?",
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
    hint: "Ask which IAM idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which IAM idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which IAM idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Assessment idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Assessment idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Assessment idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Assessment idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Assessment idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Think about incident response order — what does it tell you about the facts in this question?",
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
    hint: "Think about order of volatility — what does it tell you about the facts in this question?",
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
    hint: "Think about RTO — what does it tell you about the facts in this question?",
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
    hint: "Ask which Operations idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Ask which Operations idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Think about SQL — what does it tell you about the facts in this question?",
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
    hint: "Ask which Software Dev idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Think about the cost of fixing a flaw at each stage of the lifecycle — when is it cheapest, and why does it get more expensive later?",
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
    hint: "Ask which Software Dev idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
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
    hint: "Think about what a list of each third-party component lets you do when one of them turns out to be vulnerable.",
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
  // ---- Security and Risk Management (141–145) ----
  {
    id: 141,
    hint: "Ask which Risk Mgmt idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    question:
      "A small charity has no reliable figures for how often a ransomware attack might hit it or what one would cost. It still needs to rank its risks to decide what to fix first. Which approach fits?",
    options: [
      "Qualitative analysis — rank risks as high, medium, or low using judgement and scenarios.",
      "No analysis is possible without numbers, so it should skip risk assessment entirely.",
      "Accept every risk, since none of them can be measured.",
      "Quantitative analysis — it must collect exact loss figures before ranking anything."
    ],
    answer: 0,
    explanation:
      "Qualitative risk analysis ranks risks using judgement, scenarios, and categories such as high, medium, and low — it does not need exact numbers. Quantitative analysis (SLE, ALE) needs reliable figures for asset value, exposure, and frequency, which a small organisation often does not have. The exam tests this split: no data does not mean no assessment, it means a qualitative one.",
  },
  {
    id: 142,
    hint: "Think about what is left over after the firewall, the patches and the training — does the risk disappear, or just shrink?",
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    question:
      "A company installs a firewall, patches its servers, and trains its staff. A security review finds that a determined attacker could still get in through a zero-day vulnerability. What is this remaining risk called?",
    options: [
      "Inherent risk — the risk before any controls were applied.",
      "Residual risk — the risk that remains after controls are in place.",
      "Transferred risk — the risk has moved to the firewall vendor.",
      "Avoided risk — the risk no longer exists."
    ],
    answer: 1,
    explanation:
      "Residual risk is what remains after controls are applied — no control eliminates risk entirely. Inherent risk is the risk before controls. The firewall and patching reduced the risk but did not remove it: a zero-day is the classic example of residual risk. Management must accept residual risk knowingly, in writing, just as it accepts any risk.",
  },
  {
    id: 143,
    hint: "Ask which Risk Mgmt idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    question:
      "A piece of malware is spreading that only infects Windows servers. A company runs Linux servers exclusively and has no Windows systems at all. Which statement is correct?",
    options: [
      "The risk is transferred to the Linux vendor.",
      "There is a high risk, because the malware is a serious threat.",
      "There is no risk from this malware, because a threat without a matching vulnerability is not a risk.",
      "There is a risk, because every threat automatically creates a risk."
    ],
    answer: 2,
    explanation:
      "Risk = Threat × Vulnerability. A threat needs a vulnerability to exploit before it becomes a risk: this malware is a real threat, but the company's Linux-only estate has no matching vulnerability, so there is no risk from it. The exam tests this formula directly — a threat alone, or a vulnerability alone, is not a risk. That does not mean ignoring the threat; it means ranking it below risks that can actually materialise.",
  },
  {
    id: 144,
    hint: "Think about Due diligence — what does it tell you about the facts in this question?",
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    question:
      "Before signing a contract with a cloud provider, a company reviews the provider's audit reports, checks its security certifications, and interviews its security team. Afterwards, it monitors the provider's compliance for the life of the contract. Which two concepts are these, in order?",
    options: [
      "Risk acceptance, then risk transfer.",
      "Due diligence, then risk avoidance.",
      "Due care, then due diligence.",
      "Due diligence, then due care."
    ],
    answer: 3,
    explanation:
      "Due diligence is the investigation before acting — researching the provider, reading audit reports, checking certifications. Due care is doing what a prudent organisation would do once the relationship exists — monitoring compliance, enforcing the contract, acting on problems. The exam pairs them often: diligence is the homework, care is the ongoing behaviour. Both are expected of a security professional.",
  },
  {
    id: 145,
    hint: "Ask which Risk Mgmt idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    question:
      "A company has a search-ranking algorithm that gives it an edge over competitors. It has never published how the algorithm works, and every engineer who sees it signs a non-disclosure agreement. Which form of intellectual property protection is the company relying on?",
    options: [
      "A trade secret — the value comes from keeping the information secret, protected by agreements.",
      "A trademark — the algorithm's name is protected as a brand.",
      "A patent — the algorithm is publicly registered and protected for a fixed term.",
      "A copyright — the algorithm is protected because it is an original written work."
    ],
    answer: 0,
    explanation:
      "A trade secret is information whose value comes from being kept secret — protected by non-disclosure agreements and access controls, not by registration. A patent requires public disclosure in exchange for a fixed term of protection, which is the opposite of what this company wants. Copyright protects the expression of an idea, not the idea itself, and a trademark protects a brand name or logo. The risk with trade secrets: once the secret leaks, the protection is gone.",
  },
  // ---- Asset Security (146–150) ----
  {
    id: 146,
    hint: "Ask which Asset Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "asset",
    topicName: "Asset Sec.",
    question:
      "A regulator requires a bank to keep loan records for seven years. The bank moves records older than one year to cheaper, slower storage, where they stay until the seven years are up. Which statement is correct?",
    options: [
      "The seven-year rule is an archiving policy; the move to slower storage is the retention policy.",
      "The seven-year rule is the retention policy (how long to keep data); the move to slower storage is archiving (where rarely-needed data is stored).",
      "Retention and archiving are the same thing, so the distinction does not matter.",
      "The bank should delete the records after one year, since they are no longer needed daily."
    ],
    answer: 1,
    explanation:
      "Retention decides how long data must be kept — here, seven years, set by the regulator. Archiving decides where data that is rarely needed is stored — here, cheaper, slower storage. They are different decisions: retention is about time and legal obligation, archiving is about storage. Deleting the records after one year would break the retention rule, even though nobody needs them day to day.",
  },
  {
    id: 147,
    hint: "Ask which Asset Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "asset",
    topicName: "Asset Sec.",
    question:
      "An online retailer replaces customers' real card numbers with random tokens in its own systems, and keeps the mapping between tokens and real numbers in a separate, heavily guarded vault. What is this technique, and why use it?",
    options: [
      "Encryption — the tokens can be decrypted back into card numbers by anyone with the key.",
      "Hashing — the tokens are one-way fingerprints of the card numbers.",
      "Tokenization — the retailer's systems never hold real card numbers, so a breach of those systems exposes no payment data.",
      "Masking — the tokens are the card numbers with some digits hidden."
    ],
    answer: 2,
    explanation:
      "Tokenization replaces sensitive data with a random token that has no mathematical relationship to the original — only the token vault holds the mapping. Unlike encryption, there is no key that can turn a token back into a card number; unlike hashing, the token is random, not derived from the data. The benefit is scope reduction: systems holding only tokens do not hold payment data, so a breach of those systems exposes nothing usable.",
  },
  {
    id: 148,
    hint: "Ask which Asset Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "asset",
    topicName: "Asset Sec.",
    question:
      "A company based in Canada collects personal data from customers in the European Union. EU law requires that data to be stored and processed inside the EU. The company's cloud provider proposes storing it in a Canadian data centre instead. What is the problem?",
    options: [
      "Data classification: the data is classified incorrectly.",
      "Data retention: the data would be kept for too long.",
      "There is no problem — Canada and the EU have the same laws.",
      "Data residency: the data must remain in the jurisdiction the law specifies, so the Canadian data centre would break the rule."
    ],
    answer: 3,
    explanation:
      "Data residency (or data sovereignty) rules require data to stay in a specific jurisdiction — here, the EU. Where the data physically lives determines which laws apply to it, so storing EU customer data in Canada would breach the requirement even if the Canadian centre is well secured. This is a legal and compliance constraint, not a technical one: encryption and access controls do not fix a residency violation.",
  },
  {
    id: 149,
    hint: "Ask which Asset Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "asset",
    topicName: "Asset Sec.",
    question:
      "A company is selling old laptops that held confidential designs. Deleting the files is not enough, and the laptops are being sold on, so physical destruction is not an option. Which sanitization level is appropriate, and what does it mean?",
    options: [
      "Purging — using techniques such as degaussing or cryptographic erase so the data cannot be recovered even with laboratory methods.",
      "Clearing — simply deleting the files, which is sufficient for confidential data.",
      "Destroying — the laptops must be shredded, even though they are being sold.",
      "Clearing — overwriting the drives so the data cannot be recovered by ordinary means."
    ],
    answer: 0,
    explanation:
      "Sanitization has three levels: clearing (overwriting, enough for low-sensitivity data), purging (degaussing, cryptographic erase, or secure erase — data unrecoverable even in a laboratory), and destroying (shredding or incineration). Confidential data on devices leaving the organisation needs purging at minimum: clearing can leave data recoverable with forensic tools, and deleting files recovers nothing — it only removes the directory entry. The level follows the classification of the data.",
  },
  {
    id: 150,
    hint: "Ask which Asset Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "asset",
    topicName: "Asset Sec.",
    question:
      "An employee tries to upload a spreadsheet marked 'Confidential — Internal Only' to a personal cloud drive. The upload is blocked and the security team is alerted. Which control stopped it?",
    options: [
      "A firewall — it blocks all traffic to cloud services.",
      "Data loss prevention (DLP) — it inspects outgoing data, recognises the confidential content, and blocks the transfer.",
      "Antivirus software — it detected malware in the spreadsheet.",
      "A backup system — it copied the file before it could leave."
    ],
    answer: 1,
    explanation:
      "Data loss prevention (DLP) monitors data leaving the organisation — by email, upload, or removable media — and blocks transfers that break policy, such as confidential data going to a personal cloud drive. A firewall blocks traffic by address and port, not by content; antivirus looks for malware, not for confidential data; a backup copies data rather than stopping it. DLP is the egress control for data exfiltration, and the alert it raises is part of the control.",
  },
  // ---- Security Architecture and Engineering (151–155) ----
  {
    id: 151,
    hint: "Re-read the question slowly and ask what idea it turns on, then pick.",
    topic: "architecture",
    topicName: "Architecture",
    question:
      "A website stores user passwords. After a breach, the attackers find the stored passwords are salted hashes rather than encrypted passwords. Why is this the better design?",
    options: [
      "Salted hashes are a form of encryption, so the passwords are still secret.",
      "Hashes can be decrypted by the website when a user logs in, so login still works.",
      "A salted hash is one-way and unique per user, so attackers cannot reverse it or reuse one cracked password against every account.",
      "Hashing is faster than encryption, so the website runs more quickly."
    ],
    answer: 2,
    explanation:
      "Passwords should be stored as salted hashes, never encrypted and never in plain text. A hash is one-way — it cannot be decrypted — so a stolen database does not hand the attacker the passwords. The salt (a random value added per user) makes each hash unique, defeating rainbow tables that precompute hashes of common passwords. At login the site hashes the entered password with the same salt and compares the result; it never needs to reverse the hash.",
  },
  {
    id: 152,
    hint: "Ask which Architecture idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "architecture",
    topicName: "Architecture",
    question:
      "A browser connects to a bank's website and receives the site's digital certificate. What does the certificate actually prove?",
    options: [
      "That the bank's private key is stored safely on the web server.",
      "That the website has never been attacked.",
      "That the website's traffic is encrypted and the site is safe to trust in every way.",
      "That the public key in the certificate belongs to the identity named in it, because a trusted certificate authority signed that binding."
    ],
    answer: 3,
    explanation:
      "A digital certificate binds a public key to an identity (such as a domain name), and a trusted certificate authority signs that binding. The browser trusts the certificate because it trusts the CA's signature — that is the whole point of public key infrastructure. The certificate does not prove the site is honest or safe, only that the key belongs to the named identity; and it says nothing about how the private key is stored or whether the site has been attacked.",
  },
  {
    id: 153,
    hint: "Ask which Architecture idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "architecture",
    topicName: "Architecture",
    question:
      "A company's firewall is configured so that if it crashes, it blocks all traffic rather than letting traffic through uninspected. Which secure design principle is this?",
    options: [
      "Fail safe (fail closed) — when a control fails, the system defaults to the secure state.",
      "Least privilege — users get only the access they need.",
      "Defence in depth — several controls protect the same asset.",
      "Fail open — the system keeps working even when a control fails."
    ],
    answer: 0,
    explanation:
      "Fail safe (fail closed) means a control that fails defaults to denying access rather than allowing it: a crashed firewall blocks traffic instead of waving it through. Fail open is the opposite — the system keeps working, but unprotected — and is only acceptable where availability matters more than security, such as a fire alarm. The principle is that a failure should never silently remove protection.",
  },
  {
    id: 154,
    hint: "Re-read the question slowly and ask what idea it turns on, then pick.",
    topic: "architecture",
    topicName: "Architecture",
    question:
      "An attacker cannot break a system's encryption, but by measuring exactly how long the system takes to check each character of a password, they work out the password one character at a time. What kind of attack is this?",
    options: [
      "A brute-force attack — trying every possible password.",
      "A side-channel attack — information leaks through timing, power use, or another physical property rather than through the algorithm itself.",
      "A dictionary attack — trying passwords from a word list.",
      "A replay attack — capturing a valid login and sending it again."
    ],
    answer: 1,
    explanation:
      "A side-channel attack exploits information that leaks from how a system runs — timing, power consumption, electromagnetic emissions, sound — rather than from a weakness in the algorithm. Here the encryption is sound, but the password check leaks one character at a time through its timing. The fix is to make the operation take the same time regardless of the input (constant-time comparison), not to use a stronger cipher. Brute force and dictionary attacks guess passwords; a replay attack reuses a captured login.",
  },
  {
    id: 155,
    hint: "Think about Cloud security — what does it tell you about the facts in this question?",
    topic: "architecture",
    topicName: "Architecture",
    question:
      "A company rents virtual servers from a cloud provider (infrastructure as a service). An employee misconfigures a storage bucket and customer data becomes public. Who is responsible for that failure?",
    options: [
      "The customer only if it also wrote the provider's software.",
      "The cloud provider — it owns the infrastructure, so it owns every failure on it.",
      "The customer — under the shared responsibility model, the customer secures its own data, applications, and configurations; the provider secures the underlying infrastructure.",
      "Nobody — cloud services are the provider's problem by definition."
    ],
    answer: 2,
    explanation:
      "Cloud security is a shared responsibility: the provider secures the cloud itself (physical data centres, hypervisor, network), and the customer secures what it puts in the cloud (its data, applications, operating systems, and configurations). A misconfigured storage bucket is a customer configuration error — the provider delivered a working bucket, the customer set it to public. The split shifts with the service model (more provider responsibility in SaaS, less in IaaS), but the customer never hands over responsibility for its own data.",
  },
  // ---- Communication and Network Security (156–160) ----
  {
    id: 156,
    hint: "Ask which Network Sec. idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "network",
    topicName: "Network Sec.",
    question:
      "Users on a network suddenly find their traffic going through an attacker's laptop instead of the real gateway. The attacker sent fake messages linking their own hardware address to the gateway's IP address. Which attack is this?",
    options: [
      "A SYN flood — the gateway was overwhelmed with half-open connections.",
      "IP spoofing — the attacker forged the source address of packets.",
      "DNS spoofing — fake DNS answers redirected the users.",
      "ARP poisoning — fake Address Resolution Protocol replies corrupted the mapping between IP and hardware addresses."
    ],
    answer: 3,
    explanation:
      "ARP poisoning (ARP spoofing) corrupts the ARP cache: the attacker sends fake ARP replies claiming their own MAC address belongs to the gateway's IP address, so traffic meant for the gateway goes to the attacker instead. It is a layer 2 attack — ARP maps IP addresses to MAC addresses on the local network. DNS spoofing corrupts name resolution, a SYN flood exhausts connection tables, and IP spoofing forges packet source addresses. The defence is dynamic ARP inspection on managed switches, which only allows ARP replies that match the real bindings.",
  },
  {
    id: 157,
    hint: "Think about WEP — what does it tell you about the facts in this question?",
    topic: "network",
    topicName: "Network Sec.",
    question:
      "A company is setting up wireless networking in a new office. Which choice is correct, and why?",
    options: [
      "Use WPA2 with a strong passphrase at minimum, and WPA3 where the hardware supports it — WEP is broken and must never be used.",
      "Leave the network open — encryption only slows the network down.",
      "Use WPA2 with the default passphrase the access point shipped with.",
      "Use WEP — it is the oldest standard and therefore the most tested."
    ],
    answer: 0,
    explanation:
      "WEP is broken — its encryption can be cracked in minutes — and must never be used. WPA2 with a strong passphrase is the minimum acceptable standard, and WPA3 is better where the hardware supports it: it replaces the pre-shared key handshake with SAE (Simultaneous Authentication of Equals), which resists offline dictionary attacks. Default passphrases are public knowledge, and an open network exposes all traffic to anyone in range.",
  },
  {
    id: 158,
    hint: "Think about packet-filter — what does it tell you about the facts in this question?",
    topic: "network",
    topicName: "Network Sec.",
    question:
      "A company wants to block employees from using a file-sharing application that runs over ordinary web traffic (port 443), while still allowing normal web browsing. A packet-filter firewall cannot do this. What should it use instead?",
    options: [
      "A bigger packet-filter firewall — the problem is the size of the rule set.",
      "An application-layer (proxy) or next-generation firewall — it inspects the traffic's content and understands the application, not just the port.",
      "A router with no firewall at all — the application will stop working on its own.",
      "A VPN — it encrypts the traffic so the application cannot be identified."
    ],
    answer: 1,
    explanation:
      "A packet-filter firewall only sees addresses and ports — and this application uses port 443, the same as ordinary web browsing, so a port rule cannot separate them. An application-layer (proxy) or next-generation firewall inspects the content of the traffic and identifies the application itself, so it can block the file-sharing app while allowing the browser. The exam's rule: match the control to the layer — when the distinction is in the content, you need a control that understands the content.",
  },
  {
    id: 159,
    hint: "Think about DNS — what does it tell you about the facts in this question?",
    topic: "network",
    topicName: "Network Sec.",
    question:
      "Customers trying to reach their bank's website are being sent to a fake copy of the site, because an attacker poisoned the cached DNS answers at their internet provider. Which control would have stopped the fake answers from being accepted?",
    options: [
      "Antivirus software on the customers' computers.",
      "A stronger password on the bank's website.",
      "DNSSEC — it cryptographically signs DNS records so resolvers can verify the answers are genuine.",
      "A firewall at the bank — it blocks the attacker's traffic."
    ],
    answer: 2,
    explanation:
      "DNS cache poisoning injects fake answers into a resolver's cache, so users are sent to the attacker's site. DNSSEC (DNS Security Extensions) cryptographically signs DNS records, so a resolver can verify that an answer really came from the domain owner and has not been altered — a forged answer fails validation and is rejected. Passwords, firewalls, and antivirus do not validate DNS answers. DNSSEC does not encrypt DNS traffic; it authenticates it.",
  },
  {
    id: 160,
    hint: "Think about SYN — what does it tell you about the facts in this question?",
    topic: "network",
    topicName: "Network Sec.",
    question:
      "A web server stops responding to legitimate users. Its logs show thousands of connection requests that start a handshake but never complete it, filling the server's connection table. What is this attack, and what mitigates it?",
    options: [
      "A brute-force attack — mitigated by account lockout.",
      "DNS spoofing — mitigated by DNSSEC.",
      "A man-in-the-middle attack — mitigated by TLS.",
      "A SYN flood — mitigated by SYN cookies, which let the server handle the handshake without storing state for each half-open connection."
    ],
    answer: 3,
    explanation:
      "This is a SYN flood, a denial-of-service attack: the attacker sends SYN packets and never completes the handshake, so the server's connection table fills with half-open connections and legitimate users cannot connect. SYN cookies mitigate it — the server encodes the connection state in the sequence number it sends back, so it stores nothing until the handshake completes. Account lockout stops password guessing, DNSSEC validates DNS answers, and TLS stops eavesdropping — none of them help against a flood.",
  },
  // ---- Identity and Access Management (161–165) ----
  {
    id: 161,
    hint: "Ask which IAM idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "iam",
    topicName: "IAM",
    question:
      "A user wants a photo-printing app to access the photos in their cloud storage, without giving the app their cloud password. Which technology is designed for exactly this?",
    options: [
      "OAuth — it lets the user grant the app scoped, revocable access to act on their behalf, without sharing their password.",
      "Kerberos — it issues tickets for the app to use.",
      "OpenID Connect — it authenticates the app to the cloud service.",
      "SAML — it provides single sign-on across the two services."
    ],
    answer: 0,
    explanation:
      "OAuth is delegated authorisation: the user grants the app a token with a limited scope (read these photos) and the app never sees the user's password. The token can be revoked at any time without changing the password. SAML is for federated single sign-on (authentication), Kerberos is for network authentication with tickets, and OpenID Connect is the identity layer built on top of OAuth — it proves who the user is, rather than granting access to their data.",
  },
  {
    id: 162,
    hint: "Re-read the question slowly and ask what idea it turns on, then pick.",
    topic: "iam",
    topicName: "IAM",
    question:
      "A fingerprint reader at a high-security facility is tuned so that it almost never accepts an impostor — but it also rejects legitimate staff about one time in ten, who then need a guard to let them in. Which statement describes this trade-off?",
    options: [
      "The crossover error rate has been eliminated, so the system is perfect.",
      "The false acceptance rate (FAR) is very low and the false rejection rate (FRR) is high — tightening security against impostors always makes legitimate users fail more often.",
      "The false rejection rate is very low and the false acceptance rate is high — the system is too permissive.",
      "Biometric systems have no trade-off — accuracy is the same at every setting."
    ],
    answer: 1,
    explanation:
      "Biometric systems trade the false acceptance rate (FAR — an impostor is wrongly accepted) against the false rejection rate (FRR — a legitimate user is wrongly rejected). Tightening the match threshold lowers the FAR but raises the FRR, as here: almost no impostor gets in, but one in ten legitimate staff are rejected. The crossover error rate (CER) is the point where FAR and FRR are equal, and it is used to compare biometric systems — a lower CER means a more accurate system. A high-security facility accepts a high FRR to keep the FAR low.",
  },
  {
    id: 163,
    hint: "Ask which IAM idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "iam",
    topicName: "IAM",
    question:
      "Three system administrators each hold permanent domain administrator rights, and one of them has not logged in for six months. What is the BEST change, and why?",
    options: [
      "Share a single administrator account between the three of them, so only one account needs protecting.",
      "Give them more accounts, so the work is spread around.",
      "Replace permanent admin rights with just-in-time elevation: admin rights are granted for a specific task and a short window, then removed — standing privilege is the risk.",
      "Remove all admin rights permanently — administrators should never have them."
    ],
    answer: 2,
    explanation:
      "Standing privileged access is one of the biggest IAM risks: an account with permanent domain admin rights is a standing target, and an unused one is worse — nobody notices if it is compromised. Just-in-time elevation (privileged access management) grants admin rights only for a specific task and a short window, then removes them, shrinking the window of exposure. Administrators still need admin rights to do their jobs, so removing them entirely is not an option — and a shared account destroys accountability, since nobody can tell who did what.",
  },
  {
    id: 164,
    hint: "Think about sign-on — what does it tell you about the facts in this question?",
    topic: "iam",
    topicName: "IAM",
    question:
      "A company moves all of its cloud applications behind a single sign-on identity provider. What is the main security risk this creates, and how should it be managed?",
    options: [
      "Users will forget their passwords more often, because they only have one.",
      "The risk is that single sign-on is slower than logging in to each application separately.",
      "There is no risk — single sign-on removes all authentication risk.",
      "The identity provider becomes a single point of failure: if it is compromised, every connected application is exposed — so protect it with strong multi-factor authentication, monitoring, and a recovery plan."
    ],
    answer: 3,
    explanation:
      "Single sign-on concentrates risk: one set of credentials now opens every connected application, so the identity provider becomes the highest-value target in the environment and a single point of failure. That does not make SSO a bad idea — it removes password sprawl and gives the security team one place to enforce policy — but it means the provider must be protected harder than anything else: phishing-resistant multi-factor authentication, continuous monitoring, and a tested recovery plan for an outage or compromise.",
  },
  {
    id: 165,
    hint: "Ask which IAM idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "iam",
    topicName: "IAM",
    question:
      "In a government system, every file carries a classification label (such as Secret), every user carries a clearance, and access is decided by comparing the two. Users cannot grant access to anyone else, whatever their own clearance. Which access control model is this?",
    options: [
      "Mandatory access control — labels decide, and users cannot override the rules.",
      "Attribute-based access control — access follows any attribute of the user.",
      "Discretionary access control — the data owner decides who gets access.",
      "Role-based access control — access follows the user's job role."
    ],
    answer: 0,
    explanation:
      "Mandatory access control (MAC) decides access by comparing security labels: the file's classification against the user's clearance, enforced by the system. Users cannot grant or change access — the policy is mandatory, set by the organisation. Discretionary access control lets the data owner decide (typical in business file sharing); role-based access control grants access by job role; attribute-based access control evaluates many attributes against a policy. MAC is the model that pairs with Bell-LaPadula in classified environments.",
  },
  // ---- Security Assessment and Testing (166–170) ----
  {
    id: 166,
    hint: "Ask which Assessment idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "assessment",
    topicName: "Assessment",
    question:
      "A development team runs static analysis on its code and the tool reports no problems. In production, a logic flaw in the code lets users transfer money to themselves. Why did the tool miss it?",
    options: [
      "Static analysis tools are useless and should be abandoned.",
      "Static analysis finds known insecure patterns, but it cannot understand business logic — a manual code review by a peer is the control that catches logic flaws.",
      "The team should have run the tool after deployment instead of before.",
      "The flaw was in the database, not the code, so no code tool could find it."
    ],
    answer: 1,
    explanation:
      "Static application security testing (SAST) matches code against known insecure patterns — SQL injection, buffer overflows, hardcoded credentials. It cannot judge whether the business logic is correct: a transfer function that works exactly as written, but lets users pay themselves, is a logic flaw, not a pattern flaw. Manual peer code review is the control that catches it, because a human reviewer understands what the code is supposed to do. SAST and code review are complementary — neither replaces the other.",
  },
  {
    id: 167,
    hint: "Ask which Assessment idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "assessment",
    topicName: "Assessment",
    question:
      "A testing team feeds a program thousands of random, malformed, and oversized inputs, watching for crashes or hangs. What is this technique, and what is it best at finding?",
    options: [
      "Regression testing — it checks that old features still work after a change.",
      "Static testing — it finds flaws by reading the source code.",
      "Fuzz testing — it finds crashes, memory errors, and unhandled input by throwing unexpected data at a running program.",
      "Penetration testing — it proves a specific vulnerability can be exploited."
    ],
    answer: 2,
    explanation:
      "Fuzz testing (fuzzing) throws random, malformed, or oversized input at a running program and watches for crashes, hangs, or memory errors. It is best at finding the flaws that come from trusting input: buffer overflows, unhandled exceptions, and parsing errors. It is a dynamic technique — the program must be running — and it complements static analysis, which reads the code without running it. A crash found by fuzzing is a real defect; it still needs analysis to decide whether it is exploitable.",
  },
  {
    id: 168,
    hint: "Ask which Assessment idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "assessment",
    topicName: "Assessment",
    question:
      "A security manager reports to the board: 'We ran 500 vulnerability scans this year.' A board member asks whether the organisation is actually safer. Which metric would answer that question?",
    options: [
      "The number of security tools purchased — more tools means more coverage.",
      "The number of security staff employed — more staff means more security.",
      "The number of scans run — more scans means more security.",
      "Mean time to remediate critical vulnerabilities — it measures whether found weaknesses are actually fixed, and how fast."
    ],
    answer: 3,
    explanation:
      "A good security metric measures an outcome, not an activity. The number of scans run is an activity metric — it says nothing about whether anything was fixed. Mean time to remediate critical vulnerabilities measures the outcome the board cares about: weaknesses found are actually closed, and quickly. The same logic applies to tools and headcount: they are inputs, not evidence of security. The exam tests this distinction — a metric that can improve while security gets worse is a vanity metric.",
  },
  {
    id: 169,
    hint: "Think about what happens when the same person designs a control and then checks it — can that check be trusted?",
    topic: "assessment",
    topicName: "Assessment",
    question:
      "An internal auditor helped design a company's access control process last year. This year the company asks the same auditor to audit that process. What is the problem?",
    options: [
      "Independence: an auditor cannot objectively audit work they performed or designed themselves.",
      "The auditor is too senior to audit a process they designed.",
      "Internal auditors are never allowed to audit access controls.",
      "There is no problem — the auditor knows the process better than anyone."
    ],
    answer: 0,
    explanation:
      "An auditor must be independent of the activity being audited — auditing your own work is a conflict of interest, because you cannot objectively judge a design you created. Knowing the process well is useful, but it does not cure the independence problem; a different auditor must do this audit. This applies to internal and external audits alike, and the exam treats independence as a precondition for the audit to mean anything at all.",
  },
  {
    id: 170,
    hint: "Think about phishing — what does it tell you about the facts in this question?",
    topic: "assessment",
    topicName: "Assessment",
    question:
      "A company sends a fake phishing email to its own staff. 40% click the link. What is the correct response?",
    options: [
      "Punish the 40% who clicked — the test proves they are the problem.",
      "Treat the result as a measurement, not a verdict: run targeted training for the staff who clicked, repeat the simulation, and track whether the click rate falls.",
      "Stop all phishing simulations — a 40% click rate proves they do not work.",
      "Send the same email again the next day until nobody clicks."
    ],
    answer: 1,
    explanation:
      "A phishing simulation is an assessment: it measures susceptibility so the organisation can improve it. A 40% click rate is a baseline, not a reason to punish people — punishment teaches staff to hide mistakes instead of reporting them. The right response is targeted training for those who clicked, a repeat simulation to measure improvement, and a trend over time. The metric that matters is the click rate falling, and the reporting rate rising.",
  },
  // ---- Security Operations (171–175) ----
  {
    id: 171,
    hint: "Ask which Operations idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "operations",
    topicName: "Operations",
    question:
      "A storm knocks out power to a company's main office. The call centre must keep answering customer calls from a backup site while the office is down. Which plan covers this, and how does it differ from the disaster recovery plan?",
    options: [
      "No plan covers this — the call centre must simply wait for power to return.",
      "The disaster recovery plan — it covers keeping the business running, and there is no separate plan.",
      "The business continuity plan — it keeps the business operating during a disruption; the disaster recovery plan is the IT plan for restoring systems afterwards.",
      "The incident response plan — it covers all outages of any kind."
    ],
    answer: 2,
    explanation:
      "The business continuity plan (BCP) keeps the business running during a disruption — the call centre answering calls from a backup site is a business continuity measure. The disaster recovery plan (DRP) is the IT plan for restoring the systems themselves after the disruption. BCP is the business answer; DRP is the IT answer. The exam asks which plan fits the scenario: if the question is about keeping the business operating, it is BCP; if it is about restoring IT systems, it is DRP.",
  },
  {
    id: 172,
    hint: "Ask which Operations idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "operations",
    topicName: "Operations",
    question:
      "A company's backup strategy is described as '3-2-1'. What does that mean?",
    options: [
      "Three servers, two networks, one data centre.",
      "Three days of retention, two weeks of archives, one year of logs.",
      "Three backups a day, two staff members, one server.",
      "Three copies of the data, on two different types of media, with one copy offsite."
    ],
    answer: 3,
    explanation:
      "The 3-2-1 backup rule: keep three copies of the data, store them on two different types of media, and keep one copy offsite. The copies protect against accidental deletion and corruption, the different media protect against a single media failure, and the offsite copy protects against a disaster that destroys the primary site — a fire that takes the servers and the backup tapes stored next to them defeats the whole point. The rule is a minimum, not a maximum.",
  },
  {
    id: 173,
    hint: "Ask which Operations idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "operations",
    topicName: "Operations",
    question:
      "A security analyst notices failed login attempts against the email server, the VPN, and the file server — all from the same external IP address, within five minutes. No single system flagged it as an attack. What capability spotted the pattern?",
    options: [
      "A SIEM — it collects logs from many systems into one place and correlates events across them, so a pattern spread over several systems becomes visible.",
      "A firewall — it blocks the attacker's IP address automatically.",
      "A backup system — it restores the servers after the attack.",
      "Antivirus software on each server."
    ],
    answer: 0,
    explanation:
      "A SIEM (security information and event management) system centralises logs from many sources and correlates them: failed logins on three different systems from one IP in five minutes is a pattern no single system can see, but a SIEM can — it is a credential-stuffing or brute-force attack spread across the estate. Antivirus looks for malware on one machine; a firewall filters traffic by rule, it does not correlate events; a backup restores data after the fact. Correlation across sources is the SIEM's core value.",
  },
  {
    id: 174,
    hint: "Ask which Operations idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "operations",
    topicName: "Operations",
    question:
      "An attacker without a badge follows a legitimate employee through a secure door, walking close behind them before it closes. What is this called, and what control prevents it?",
    options: [
      "Shoulder surfing — prevented by privacy screens on monitors.",
      "Tailgating (piggybacking) — prevented by a mantrap, a turnstile, or a policy requiring each person to badge in individually.",
      "Social engineering — prevented by antivirus software.",
      "Dumpster diving — prevented by shredding documents."
    ],
    answer: 1,
    explanation:
      "Tailgating (piggybacking) is following an authorised person through a secure door without badging in. The controls are physical and procedural: a mantrap (two interlocking doors, where the second only opens after the first closes and the person authenticates), a turnstile, or a policy that every person badges in individually — plus staff trained to challenge strangers rather than hold doors open. Shoulder surfing is watching someone's screen; dumpster diving is searching discarded material for information.",
  },
  {
    id: 175,
    hint: "Ask which Operations idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "operations",
    topicName: "Operations",
    question:
      "A company's recovery target says its order system must be back within 4 hours of a disaster. Which type of alternate site can meet that target?",
    options: [
      "No alternate site is needed — the recovery target can be met from the primary site alone.",
      "A cold site — an empty building with power and space, ready to be equipped over days or weeks.",
      "A hot site — a fully equipped duplicate of the production environment, ready to take over in hours or less.",
      "A warm site — partially equipped, taking days to bring online."
    ],
    answer: 2,
    explanation:
      "Alternate sites trade cost against speed. A hot site is a fully equipped duplicate — hardware, software, and data kept current — and can take over in hours, so it is the only option that meets a 4-hour recovery time objective. A warm site is partially equipped and takes days; a cold site is an empty shell that takes days to weeks. The RTO decides the site: the shorter the RTO, the hotter (and more expensive) the site must be.",
  },
  // ---- Software Development Security (176–180) ----
  {
    id: 176,
    hint: "Ask which Software Dev idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "software",
    topicName: "Software Dev",
    question:
      "A program written in C crashes when a user enters a very long name. The input is written past the end of the memory buffer set aside for it, overwriting nearby data. What is this vulnerability, and what is the primary defence?",
    options: [
      "Cross-site scripting — defended with output encoding.",
      "A race condition — defended by locking the shared resource.",
      "SQL injection — defended with parameterised queries.",
      "A buffer overflow — defended by bounds checking, so input is never written past the end of a buffer."
    ],
    answer: 3,
    explanation:
      "A buffer overflow happens when a program writes more data into a buffer than it can hold, overwriting adjacent memory — which an attacker can exploit to run their own code. The primary defence is bounds checking: never write past the end of a buffer, using safe functions and safe languages. Address space layout randomisation (ASLR) and non-executable memory make exploitation harder, but they are mitigations, not the fix — the fix is not overflowing the buffer in the first place.",
  },
  {
    id: 177,
    hint: "Ask which Software Dev idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "software",
    topicName: "Software Dev",
    question:
      "A development team adds an automated step to its deployment pipeline: every code change is scanned for known vulnerabilities, and the build is blocked if a critical one is found. What is this practice called?",
    options: [
      "DevSecOps — security checks are built into the continuous integration and deployment pipeline, so insecure code cannot reach production.",
      "Penetration testing — the pipeline proves the application can be exploited.",
      "A tabletop exercise — the team walks through the deployment in a meeting.",
      "Change management — the pipeline replaces the need for approval."
    ],
    answer: 0,
    explanation:
      "DevSecOps means security is built into the development and deployment pipeline: automated scans (SAST, dependency checks) run on every change, and a security gate blocks the build when a critical issue is found. It is the secure SDLC applied to continuous delivery — security is a step in the pipeline, not a review after release. A penetration test is a separate, human-led activity; a tabletop exercise is a discussion, not a pipeline step; and change management still applies — the pipeline enforces it, it does not replace approval.",
  },
  {
    id: 178,
    hint: "Ask which Software Dev idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "software",
    topicName: "Software Dev",
    question:
      "Before installing a software update, a company checks that it is digitally signed by the vendor and that the signature is valid. What does this check prove?",
    options: [
      "That the update contains no vulnerabilities.",
      "That the update genuinely came from the vendor and has not been altered since it was signed — its authenticity and integrity.",
      "That the update is compatible with the company's systems.",
      "That the update was written by the vendor's most senior developers."
    ],
    answer: 1,
    explanation:
      "Code signing proves authenticity (the software really came from the named vendor) and integrity (it has not been altered since signing) — the same properties a digital signature gives a document. It does not prove the code is free of vulnerabilities, compatible with your systems, or well written: a signed update can still contain a bug. That is why code signing is a supply-chain control, not a substitute for testing the update before deployment.",
  },
  {
    id: 179,
    hint: "Ask which Software Dev idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "software",
    topicName: "Software Dev",
    question:
      "A backup service account in a company has domain administrator rights, even though it only needs to read files and write to a backup server. What is wrong, and what is the fix?",
    options: [
      "The problem is the backup server — it should be deleted.",
      "Nothing is wrong — service accounts should always have full administrator rights.",
      "The account violates least privilege: it has far more access than its job requires, so a compromise of the backup service would hand over the whole domain. Reduce it to only the rights the backup job needs.",
      "The account violates separation of duties: two people should share the account."
    ],
    answer: 2,
    explanation:
      "Least privilege applies to service accounts as much as to people: an account should have only the access its job requires, nothing more. A backup account with domain admin rights is a standing path to total compromise — if the backup service is breached, the attacker inherits domain admin. The fix is to reduce the account to exactly what the backup job needs: read access to the files it backs up and write access to the backup server. Sharing the account would make it worse, not better, by destroying accountability.",
  },
  {
    id: 180,
    hint: "Ask which Software Dev idea this question is really about, then judge each option against that idea rather than against what sounds familiar.",
    topic: "software",
    topicName: "Software Dev",
    question:
      "A user clicks a link in an email. The link points to a trusted website but carries a malicious script in the address, and the website reflects that script back in an error page — where it runs in the user's browser. What is this attack, and what is the fix?",
    options: [
      "SQL injection — the script is executed by the database.",
      "A buffer overflow — the script overwrites memory on the server.",
      "Stored cross-site scripting — the script is saved in the website's database.",
      "Reflected cross-site scripting — the script arrives in the request and is reflected back in the response; fix it with output encoding and input validation."
    ],
    answer: 3,
    explanation:
      "This is reflected cross-site scripting (XSS): the script is not stored anywhere — it arrives in the request (here, in the link's address) and the website reflects it back in the response, where the victim's browser runs it. It differs from stored XSS, where the script is saved in the application and served to later visitors. The fix is the same for both: output encoding, so the browser treats the data as text rather than code, plus input validation when the data arrives.",
  },
  // ---- Free-text (scenario) — Security and Risk Management (181–185) ----
  {
    id: 181,
    hint: "Start from the Risk Mgmt principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    type: "free",
    question:
      "Your company is about to move its payroll system to a cloud vendor. The vendor's sales team promises “bank-grade security”, but the draft contract says nothing about audits, breach notification, or what happens to your data if the contract ends. Write the three contract terms you would insist on before signing, and explain what risk remains even after they are in place.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Insist on a right to audit (or evidence such as a SOC 2 report), a breach-notification duty with a stated timeframe, and data return plus certified deletion when the contract ends. Even with those terms, the risk is only transferred, never eliminated: your company still owns the data, still faces the reputational and legal impact of a breach, and must keep monitoring the vendor for as long as the relationship lasts.",
    keyPoints: [
      "Right to audit, or audit evidence such as a SOC 2 report",
      "Breach notification duty with a stated timeframe",
      "Data return and certified deletion at contract end",
      "Residual risk stays with your company — transfer never eliminates risk",
      "Ongoing vendor monitoring, not a one-off check at signing",
    ],
  },
  {
    id: 182,
    hint: "Build your answer from the loss if the flood happens once: work out the one-incident loss first, then spread it over the years, then compare it with the barrier's cost.",
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    type: "free",
    question:
      "A warehouse holds stock worth $500,000. A flood would destroy 40% of the stock and happens about once every 10 years. A flood barrier costs $12,000 and would prevent the loss entirely. Work out the annualised loss expectancy, say whether the barrier is worth buying, and name the risk that remains afterwards.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "SLE = $500,000 × 0.40 = $200,000, and ARO = 1 ÷ 10 = 0.1 per year, so ALE = $200,000 × 0.1 = $20,000 a year. The $12,000 barrier costs less than the $20,000 a year it prevents, so it is worth buying. The risk does not disappear: the barrier could fail, a bigger flood could overtop it, and other threats to the warehouse remain, so the leftover risk is residual risk and must be accepted or treated on its own terms.",
    keyPoints: [
      "SLE = $500,000 × 0.40 = $200,000",
      "ARO = 1 ÷ 10 = 0.1 per year",
      "ALE = $200,000 × 0.1 = $20,000 per year",
      "Barrier ($12,000) costs less than the ALE it prevents, so it is justified",
      "Residual risk remains — the barrier can fail and other threats exist",
    ],
  },
  {
    id: 183,
    hint: "Start from the Risk Mgmt principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    type: "free",
    question:
      "Your manager asks you to delay telling customers about a breach “until we know the full picture”, even though the law requires notification within 72 hours and customers' passwords are already being sold online. What do you do, and which rule decides it?",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "You notify within the legal window and do not follow the manager's instruction to delay. The ISC2 Code of Ethics canons are in priority order, and the first — protect society, the common good, and the public trust — comes before serving a principal, so protecting affected customers outweighs obeying a manager. Document the instruction and your refusal, and escalate through proper channels.",
    keyPoints: [
      "Notify within the required 72-hour window — do not delay",
      "First canon (protect society and the public trust) outranks serving the principal",
      "A manager's instruction does not override a legal duty",
      "Document the instruction and the refusal",
      "Escalate through proper channels",
    ],
  },
  {
    id: 184,
    hint: "Start from the Risk Mgmt principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    type: "free",
    question:
      "Your team has no reliable numbers for two risks. Risk A is a phishing attack that will probably happen several times a year but cost little each time. Risk B is a data-centre fire that is very unlikely but would shut the company down for a week. Explain how to compare them without numbers, and which one should get attention first — and why the answer is not obvious.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Without numbers you use qualitative analysis: rate each risk on likelihood and impact scales and place them on a risk matrix. Risk B usually gets attention first because its impact is existential even though it is unlikely, while Risk A is handled with cheap, repeatable controls such as training and multi-factor authentication. The answer is not obvious because the organisation's risk appetite decides — a company that cannot survive a week offline treats B as the priority, and both decisions must be documented.",
    keyPoints: [
      "Use a qualitative likelihood × impact matrix when numbers are unavailable",
      "High impact can outrank high likelihood — Risk B first",
      "Risk A gets cheap repeatable controls (training, MFA)",
      "Risk appetite decides the priority",
      "Record both decisions, not just the one you act on",
    ],
  },
  {
    id: 185,
    hint: "Start from the Risk Mgmt principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "risk-mgmt",
    topicName: "Risk Mgmt",
    type: "free",
    question:
      "Your company is introducing working from home. Three things need writing down: (1) “Staff must use only company-approved devices for customer data”, (2) “Passwords must be at least 14 characters”, (3) the step-by-step guide for connecting to the VPN. Say which document each one belongs in — policy, standard, or procedure — and why the distinction matters.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "(1) belongs in a policy: it states management's intent — what must be done and why. (2) belongs in a standard: it sets a mandatory, measurable requirement. (3) belongs in a procedure: it gives the step-by-step how. The distinction matters because each level is enforced and changed differently — a policy is approved by management and rarely changes, a standard is measured against, and a procedure can be updated whenever the steps change without rewriting the policy.",
    keyPoints: [
      "(1) Policy — states intent, the what and the why",
      "(2) Standard — a mandatory, measurable requirement",
      "(3) Procedure — the step-by-step how",
      "Hierarchy is policy → standard → procedure → guideline",
      "The level decides who approves it and how it is enforced and changed",
    ],
  },
  // ---- Free-text (scenario) — Asset Security (186–190) ----
  {
    id: 186,
    hint: "Build your answer from Patient diagnoses: name the principle, explain how it works, then apply it to the facts here.",
    topic: "asset",
    topicName: "Asset Sec.",
    type: "free",
    question:
      "A hospital is merging two clinics' records into one system. The data includes patient diagnoses, staff salary details, appointment reminders, and the hospital's public opening hours. Say how you would classify each of the four, and what handling rule follows from each classification.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Patient diagnoses are the highest classification — restricted or confidential health data, accessible only to treating staff, encrypted, and tightly audited. Staff salaries are confidential, limited to HR and payroll. Appointment reminders are internal: they still contain personal data, so they go only to the patient concerned. Opening hours are public and need no protection. Classification drives every control that follows, from who can see the data to how it must be destroyed.",
    keyPoints: [
      "Diagnoses highest — restricted/confidential, treating staff only",
      "Salaries confidential — HR and payroll only",
      "Reminders internal — still personal data, to the patient only",
      "Opening hours public — no protection needed",
      "Classification drives the handling rules for each item",
    ],
  },
  {
    id: 187,
    hint: "Start from the Asset Sec. principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "asset",
    topicName: "Asset Sec.",
    type: "free",
    question:
      "An audit finds that a third of the company's cloud storage buckets have no named owner and no classification label, and nobody can say what is in them. What do you do first, and in what order do you fix the rest?",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "First, restrict access to the unknown buckets so nothing more can leak while you investigate — you cannot protect what you have not inventoried. Then inventory the contents, assign a business owner to each bucket, classify the data, and apply the controls that follow from the classification. Finally, put the inventory on a schedule so new buckets are owned and labelled from the day they are created.",
    keyPoints: [
      "Restrict access to the unknown buckets first",
      "Inventory what each bucket actually holds",
      "Assign a business owner to every bucket",
      "Classify, then apply controls that follow from the classification",
      "Repeat the inventory on a schedule so it does not drift again",
    ],
  },
  {
    id: 188,
    hint: "Start from the Asset Sec. principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "asset",
    topicName: "Asset Sec.",
    type: "free",
    question:
      "Your retention schedule says employee emails are deleted after three years. A court case starts, and the lawyers order a litigation hold on all emails of five named employees — including some already past three years. What happens to the deletion schedule, and what must you be able to prove later?",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "The litigation hold overrides the retention schedule: deletion is suspended for those five employees' emails, and everything still held must be preserved. You must be able to prove the hold was issued, communicated to the people who run the mail system, and actually followed — that deletion stopped on time. Emails already deleted before the hold under the normal schedule are defensible, but anything deleted after the hold is destruction of evidence.",
    keyPoints: [
      "A litigation hold overrides the retention schedule",
      "Suspend deletion for the five named employees",
      "Preserve everything still held",
      "Prove the hold was issued, communicated, and followed",
      "Routine deletion before the hold is defensible; deletion after it is not",
    ],
  },
  {
    id: 189,
    hint: "Start from the Asset Sec. principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "asset",
    topicName: "Asset Sec.",
    type: "free",
    question:
      "Marketing wants a new sign-up form that collects a customer's full name, date of birth, home address, phone number, and income bracket — to send a monthly newsletter. Explain what is wrong with this form and what you would collect instead.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "The form violates data minimisation and purpose limitation: a newsletter needs a name and an email address, and nothing else. Date of birth, home address, phone number, and income are unnecessary for the stated purpose, and every extra field increases the damage if the data is breached and the legal exposure if it is misused. Consent must also match the purpose — collecting data for one reason and using it for another breaks the deal with the customer.",
    keyPoints: [
      "A newsletter needs only a name and an email address",
      "Date of birth, address, phone, and income are unnecessary for the purpose",
      "Extra data increases breach impact and legal exposure",
      "Collect only what the stated purpose requires (data minimisation)",
      "Consent must match the purpose the data was collected for",
    ],
  },
  {
    id: 190,
    hint: "Think about every place the design could now live — and what has to happen to each copy before the employee walks out.",
    topic: "asset",
    topicName: "Asset Sec.",
    type: "free",
    question:
      "An employee leaves after working on a secret product design. Their laptop, a USB stick, and files in their personal cloud drive all hold copies of the design. Walk through what must happen to each copy, and explain why deleting the files is not enough.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "The laptop is returned and its drive wiped or destroyed to the standard the classification requires; the USB stick is collected and physically destroyed; cloud access is revoked, the copies deleted, and the deletion confirmed with the provider. Deleting a file is not destroying data — it only removes the pointer, and the contents can be recovered — so each copy needs sanitisation or destruction matched to its classification, and every step logged.",
    keyPoints: [
      "Laptop returned and drive wiped or destroyed per classification",
      "USB stick collected and physically destroyed",
      "Cloud access revoked and copies deleted and confirmed",
      "Deleting a file only removes the pointer — data stays recoverable",
      "Log each step so the destruction can be proven",
    ],
  },
  // ---- Free-text (scenario) — Security Architecture and Engineering (191–195) ----
  {
    id: 191,
    hint: "Start from the Architecture principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "architecture",
    topicName: "Architecture",
    type: "free",
    question:
      "You are designing security for a new customer portal that will hold payment details and be reachable from the internet. Name one control at each of four layers — network, host, application, and data — and explain what each layer catches that the others miss.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "At the network layer, a firewall and web application firewall filter traffic before it reaches the servers. At the host layer, hardened, patched servers with endpoint detection catch a compromise of the server itself. At the application layer, input validation and strong authentication stop injection and credential abuse. At the data layer, encryption and tokenisation protect payment details even if an attacker gets through — this is defence in depth, so one layer failing does not expose everything.",
    keyPoints: [
      "A control at all four layers: network, host, application, data",
      "Network layer filters traffic before it reaches the servers",
      "Host layer catches a compromised server",
      "Application layer stops injection and credential abuse",
      "Data layer protects payment details even if the other layers fail",
    ],
  },
  {
    id: 192,
    hint: "Start from the Architecture principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "architecture",
    topicName: "Architecture",
    type: "free",
    question:
      "The company stores encrypted backups with a cloud provider. The encryption keys are stored in the same cloud account, in the same folder as the backups. Explain the flaw, and describe where the keys should live and how they should be managed.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Keys stored beside the data they protect are no protection at all: anyone who breaches the cloud account gets both the locked backups and the keys that open them. Keys belong in a separate key management system or hardware security module, with access limited to the backup process, every use logged, and keys rotated on a schedule. Keep a secure backup of the keys themselves — lose the keys and the backups are unrecoverable.",
    keyPoints: [
      "Keys beside the data defeat the encryption",
      "Keys live in a separate KMS or HSM, not with the backups",
      "Access limited to the backup process and logged",
      "Keys rotated on a schedule",
      "Keep a secure backup of the keys — losing them loses the data",
    ],
  },
  {
    id: 193,
    hint: "Build your answer from VPN: name the principle, explain how it works, then apply it to the facts here.",
    topic: "architecture",
    topicName: "Architecture",
    type: "free",
    question:
      "A company with 400 remote workers still relies on the office VPN as its security boundary: once connected, a laptop can reach every internal system. Explain what is wrong with this model and name three changes a zero-trust approach would make.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "The model assumes that being inside the network means being trusted, so one compromised laptop — or one stolen VPN credential — can reach every system. Zero trust removes that assumption: verify identity and device health on every request, grant least-privilege access per application rather than to the whole network, and segment systems so a breach in one place cannot move sideways. The design assumes breach and checks continuously instead of checking once at the door.",
    keyPoints: [
      "Inside the network does not mean trusted",
      "One VPN credential gives access to every system",
      "Verify identity and device health on every request",
      "Least-privilege access per application, not to the whole network",
      "Segmentation limits sideways movement after a breach",
    ],
  },
  {
    id: 194,
    hint: "Build your answer from Diagnoses: name the principle, explain how it works, then apply it to the facts here.",
    topic: "architecture",
    topicName: "Architecture",
    type: "free",
    question:
      "A hospital system holds patient diagnoses (which must stay private) and lab results (which must not be altered, or patients get the wrong treatment). Explain which security model governs each requirement, state its rule, and say why one model alone is not enough.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Diagnoses are a confidentiality problem, governed by Bell-LaPadula: no read up, no write down — nobody reads data above their clearance and nothing is written down to a lower level. Lab results are an integrity problem, governed by Biba: no read down, no write up — low-integrity data cannot contaminate high-integrity decisions. One model alone is not enough because secrecy and trustworthiness are different properties: a system can keep a lab result secret and still let it be altered.",
    keyPoints: [
      "Bell-LaPadula governs confidentiality (diagnoses)",
      "Bell-LaPadula rule: no read up, no write down",
      "Biba governs integrity (lab results)",
      "Biba rule: no read down, no write up",
      "One model covers only one property — the system needs both",
    ],
  },
  {
    id: 195,
    hint: "Build your answer from how the screen gives itself away without any network connection: name the threat, explain how it works, then give one physical and one technical control.",
    topic: "architecture",
    topicName: "Architecture",
    type: "free",
    question:
      "A security review finds that an attacker in the car park can reconstruct what is on a manager's screen from the electromagnetic signals the monitor gives off. Name the threat, and describe two controls that would stop it — one physical and one technical.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "This is a compromising-emanations (TEMPEST) attack: equipment leaks electromagnetic signals that carry the information it processes, and the right receiver can reconstruct it from a distance. A physical control is shielding or zoning — a screened room, distance from publicly accessible areas, and keeping sensitive screens away from exterior walls and windows. A technical control is TEMPEST-rated or filtered equipment and shielded cabling that suppresses the emissions at source. It is a risk-based control: it is justified where the information is valuable enough to attract that kind of attacker.",
    keyPoints: [
      "Compromising emanations (TEMPEST) — signals leak the information being processed",
      "Physical control: shielding, screened room, distance and zoning",
      "Technical control: TEMPEST-rated equipment and shielded cabling",
      "Attack works at a distance with no network access needed",
      "Justified by risk — for high-value targets, not every desk",
    ],
  },
  // ---- Free-text (scenario) — Communication and Network Security (196–200) ----
  {
    id: 196,
    hint: "Start from the Network Sec. principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "network",
    topicName: "Network Sec.",
    type: "free",
    question:
      "A company's network is flat: every workstation, printer, and server can talk to every other device. Ransomware on one workstation encrypted the file server within an hour. Design the segmentation that would have slowed or stopped it, and explain how each part helps.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Split the network into segments — user workstations, servers, printers, and administration each on their own VLAN — with a firewall between segments that allows only the traffic each segment genuinely needs. Put the file server in a server segment that workstations can reach only on the file-sharing ports, and give administrators a separate network reached only through a jump host. Segmentation does not stop the first infection, but it contains it: the ransomware cannot walk from a workstation to the file server because the path is closed.",
    keyPoints: [
      "Separate segments for workstations, servers, printers, and administration",
      "Firewall between segments allowing only needed traffic",
      "File server reachable only on the ports its job requires",
      "Admin access only through a jump host",
      "Goal is containment — the first infection cannot spread sideways",
    ],
  },
  {
    id: 197,
    hint: "Start from the Network Sec. principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "network",
    topicName: "Network Sec.",
    type: "free",
    question:
      "An executive works from cafés on public Wi-Fi and accesses the company's finance system from a laptop. List the protections that should be in place for this to be acceptable, and explain what each one protects against.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Traffic should travel through a VPN in tunnel mode so nobody on the café network can read or alter it, and the finance system itself should use TLS with certificate validation so the laptop knows it is talking to the real server. Multi-factor authentication protects the account if the password is stolen or observed, full-disk encryption protects the data if the laptop is lost or stolen, and a patched system with endpoint detection limits what malware can do if something slips through.",
    keyPoints: [
      "VPN tunnel mode encrypts traffic on the untrusted network",
      "TLS with certificate validation authenticates the real server",
      "MFA protects the account if the password is stolen",
      "Full-disk encryption protects data if the laptop is lost",
      "Patching and endpoint detection limit malware on the device",
    ],
  },
  {
    id: 198,
    hint: "Build your answer from rogue access point: name the principle, explain how it works, then apply it to the facts here.",
    topic: "network",
    topicName: "Network Sec.",
    type: "free",
    question:
      "Staff report a Wi-Fi network with the same name as the company's, but it is not on the company's access-point list. A few laptops have already connected to it. What has happened, and what are your first three actions?",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "This is a rogue access point, most likely an evil twin: an attacker copied the company's network name so devices connect to it instead, letting the attacker capture traffic and credentials. First, tell the affected users to disconnect and forget the network. Second, locate the access point — a wireless survey or the building's physical search — and remove it. Third, assume credentials may have been captured: force password resets and re-authentication, and monitor for unusual logins.",
    keyPoints: [
      "Rogue / evil-twin access point impersonating the company network",
      "Disconnect affected devices and tell them to forget the network",
      "Find and remove the rogue access point",
      "Assume credentials may be captured — reset and re-authenticate",
      "Monitor for unusual logins afterwards",
    ],
  },
  {
    id: 199,
    hint: "Start from the Network Sec. principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "network",
    topicName: "Network Sec.",
    type: "free",
    question:
      "An online retailer's website is being flooded with traffic from thousands of addresses and real customers cannot get through. It is the biggest sales day of the year. What do you do in the first hour, and what should you NOT do?",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Push filtering upstream: engage the ISP or content-delivery network's DDoS scrubbing, rate-limit aggressive sources, and block the attacking addresses at the edge rather than on the web server itself. Keep the service up if at all possible — do not switch the site off, do not pay anyone claiming they can stop it, and do not block whole countries or address ranges blindly and lock out real customers. Notify the provider, keep customers informed, and record everything for the lessons-learned review.",
    keyPoints: [
      "Filter upstream — ISP or CDN scrubbing, not the web server",
      "Rate-limit and block attacking sources at the edge",
      "Do not switch the site off and do not pay the attackers",
      "Do not block blindly and lock out real customers",
      "Notify the provider, communicate with customers, record the incident",
    ],
  },
  {
    id: 200,
    hint: "Build your answer from Plain HTTP: name the principle, explain how it works, then apply it to the facts here.",
    topic: "network",
    topicName: "Network Sec.",
    type: "free",
    question:
      "A factory is installing 200 sensors that send temperature readings to a cloud dashboard over the internet. The vendor's default is plain HTTP with a single shared password for all sensors. Explain the risks and the minimum secure design you would require.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Plain HTTP means readings can be intercepted and altered in transit, so the dashboard cannot be trusted — and a single shared password means one leak compromises all 200 sensors, with no way to tell which one was abused. The minimum design is TLS so traffic is encrypted and the server is authenticated, a unique credential or certificate per sensor so each can be revoked on its own, and the sensors isolated on their own network segment so a compromised sensor cannot reach the rest of the factory network.",
    keyPoints: [
      "Plain HTTP exposes readings to interception and tampering",
      "One shared password compromises all 200 sensors at once",
      "TLS encrypts traffic and authenticates the server",
      "Unique credential or certificate per sensor, revocable individually",
      "Isolate sensors on their own network segment",
    ],
  },
  // ---- Free-text (scenario) — Identity and Access Management (201–205) ----
  {
    id: 201,
    hint: "Think about what has to happen before a contractor's first day — and what has to happen on their last.",
    topic: "iam",
    topicName: "IAM",
    type: "free",
    question:
      "Design the access process for a company that hires 20 contractors a month for 3-month projects. Cover the three events — joining, changing teams, and leaving — and say what must happen at each one and who is responsible.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Access is tied to the role, not the person: on joining, the hiring manager approves the role and IT provisions only what that role needs. On changing teams, the old access is revoked at the same time as the new access is granted, so privileges never accumulate. On leaving, HR triggers deprovisioning and the account is disabled on the last day, with equipment and tokens reclaimed. HR owns the trigger, the manager owns the approval, IT owns the execution, and regular recertification catches anything the process misses.",
    keyPoints: [
      "Access tied to the role, approved by the hiring manager",
      "Changing teams revokes old access as well as granting new access",
      "Leaving disables the account on the last day",
      "HR triggers, manager approves, IT executes",
      "Regular recertification catches drift the process misses",
    ],
  },
  {
    id: 202,
    hint: "Start from the IAM principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "iam",
    topicName: "IAM",
    type: "free",
    question:
      "The company's only domain administrator account is used daily by three engineers, and its password is written on a whiteboard in the server room. Design a break-glass arrangement: how the emergency account is stored, when it may be used, and how you would know if it was misused.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Create a dedicated emergency-only account and keep its credentials sealed — in a password vault or a physical safe — so nobody knows them day to day. It may be used only when the normal administrative path is unavailable, and every use must raise an alert and be recorded. The password is changed after each use. Daily administration moves to named accounts for each engineer, so ordinary work is always attributable to a person.",
    keyPoints: [
      "Separate emergency-only account, never used for daily work",
      "Credentials sealed in a vault or safe",
      "Use only when the normal admin path is unavailable",
      "Every use raises an alert and is audited",
      "Password rotated after each use; daily work on named accounts",
    ],
  },
  {
    id: 203,
    hint: "Start from the IAM principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "iam",
    topicName: "IAM",
    type: "free",
    question:
      "All cloud apps sit behind a single sign-on identity provider. One morning the provider is down and nobody can log in to email, files, or the VPN. What should have been designed in advance, and what are the risks of the quick workaround — turning SSO off?",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Resilience should have been designed in: cached sessions, a backup identity provider or federation path, break-glass local accounts for critical systems, and a communication plan. Turning SSO off is dangerous because it removes central authentication and multi-factor authentication at once, leaving unmanaged logins that are hard to track and harder to revoke — any bypass must be time-boxed, limited to named people, fully logged, and reviewed the moment the provider returns.",
    keyPoints: [
      "Plan for identity-provider failure in advance",
      "Break-glass accounts and cached sessions as fallbacks",
      "Disabling SSO removes MFA and central control",
      "Any bypass must be time-boxed, limited, and logged",
      "Restore SSO and review all bypass activity afterwards",
    ],
  },
  {
    id: 204,
    hint: "Start from the IAM principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "iam",
    topicName: "IAM",
    type: "free",
    question:
      "A travel-expense app asks to connect to employees' email accounts with permission to “read and send mail on your behalf” so it can find receipts. Explain the risk, and what the least-privilege version of this permission would look like.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "The requested scope far exceeds the need: an app that can read and send all mail can impersonate the employee, harvest sensitive messages, and send mail as them. Least privilege would be read-only access, scoped to receipts — for example, only messages with receipts or in a dedicated folder — or better still, no mailbox access at all, with users uploading receipts themselves. Third-party apps should need administrator approval before anyone can grant them access.",
    keyPoints: [
      "Requested scope far exceeds the need (read + send all mail)",
      "Read-and-send enables impersonation and data harvesting",
      "Least privilege: read-only, scoped to receipts only",
      "Better still: users upload receipts instead of granting mailbox access",
      "Administrator approval required before third-party apps are connected",
    ],
  },
  {
    id: 205,
    hint: "Start from the IAM principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "iam",
    topicName: "IAM",
    type: "free",
    question:
      "An attacker phones the helpdesk, claims to be the finance director, and asks for a password reset, knowing the director's birthday and employee number from social media. Design a reset process that stops this attack, and explain why each step matters.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Public facts such as a birthday or employee number are not proof of identity, so the helpdesk must verify the caller through a separate trusted channel — calling back on the number on file, or requiring approval from the person's manager or a second authorised person, especially for privileged accounts. The reset issues a temporary credential that forces a change at first login, and the event is logged and the real user notified so a fraudulent reset is spotted quickly.",
    keyPoints: [
      "Public facts (birthday, employee number) are not proof of identity",
      "Verify through a separate trusted channel, such as a callback to the number on file",
      "Second approval for privileged accounts",
      "Temporary credential with a forced change at first login",
      "Log the reset and notify the real user",
    ],
  },
  // ---- Free-text (scenario) — Security Assessment and Testing (206–210) ----
  {
    id: 206,
    hint: "Start from the Assessment principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "assessment",
    topicName: "Assessment",
    type: "free",
    question:
      "Your company hires testers to attack its new payment system. The testers want to include the live production database and social-engineering staff. Write the three conditions that must be settled in writing before testing starts, and explain why each one protects the company.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "First, written authorisation naming exactly what is in scope and what is off limits — without it, the testers' actions could be unlawful and the company has no defence. Second, rules for production systems and data: what may be touched, how customer data is handled, and what happens if a system breaks. Third, stop conditions and emergency contacts, so testing halts immediately if production is harmed. The written agreement protects both sides: the company from damage and liability, and the testers from prosecution.",
    keyPoints: [
      "Written authorisation naming the scope and the off-limits targets",
      "Rules for production systems and handling of real data",
      "Stop conditions and emergency contacts",
      "Testing without written permission can be unlawful",
      "The agreement protects the company and the testers alike",
    ],
  },
  {
    id: 207,
    hint: "Start from the Assessment principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "assessment",
    topicName: "Assessment",
    type: "free",
    question:
      "A vendor's report says “zero critical vulnerabilities found” after scanning the company's external website. Explain three reasons this result does not prove the company is secure.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "The scan covered one surface only — the external website — and says nothing about internal systems, cloud storage, or the applications behind the login page. Scanners also miss logic flaws, such as an authorisation check that is simply absent, and they produce false negatives, especially when run without credentials. Finally, the result is a snapshot: it describes the website on the day of the scan, not the state after the next code change.",
    keyPoints: [
      "Scope was one surface only — the external website",
      "Scans miss logic flaws and produce false negatives",
      "An unauthenticated scan sees less than an authenticated one",
      "The result is a point-in-time snapshot, not a guarantee",
      "Other testing types are needed to cover what a scan cannot",
    ],
  },
  {
    id: 208,
    hint: "Start from the Assessment principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "assessment",
    topicName: "Assessment",
    type: "free",
    question:
      "A company's firewall logs fill a disk every week and nobody reads them. Design a workable log-review routine: what to collect, what to look at first, and how often — and what happens when something is found.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Centralise the logs in one place so they can be searched, and keep only what the business needs — authentication events, administrator actions, blocked traffic, and changes to security settings. Review alerts, not raw logs: look at the highest-risk events daily and summarise the rest weekly. Anything suspicious feeds the incident response process, and the logs themselves are retained under the retention policy so they are available as evidence.",
    keyPoints: [
      "Centralise logs so they can be searched in one place",
      "Prioritise authentication, admin activity, and blocked traffic",
      "Review alerts daily, summarise weekly — not raw logs",
      "Findings feed the incident response process",
      "Retain logs under the retention policy as evidence",
    ],
  },
  {
    id: 209,
    hint: "Start from the Assessment principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "assessment",
    topicName: "Assessment",
    type: "free",
    question:
      "A team must test a legacy application whose source code was lost years ago. Static analysis is impossible. Explain which testing methods still work, what each one can find, and what none of them can prove.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Dynamic testing still works: run the application and probe it — dynamic application security testing finds injection and cross-site scripting, and fuzzing with malformed inputs finds crashes and memory errors. Manual penetration testing adds what tools miss, especially logic flaws in the business workflow. But no method can prove the absence of flaws: testing shows the presence of vulnerabilities, never that none exist, and without the source code some weaknesses simply cannot be seen.",
    keyPoints: [
      "Dynamic testing against the running application still works",
      "Fuzzing finds crashes and memory errors from malformed input",
      "Manual testing finds logic flaws tools cannot see",
      "No method proves zero flaws — testing shows presence, not absence",
      "Lost source code limits what can ever be checked",
    ],
  },
  {
    id: 210,
    hint: "Start from the Assessment principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "assessment",
    topicName: "Assessment",
    type: "free",
    question:
      "Your company must assess two new vendors: a catering firm with no system access, and a payroll provider that will hold every employee's bank details. Explain how the assessment should differ for the two, and what evidence you would require from the payroll provider.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "The depth of the assessment follows the risk: the catering firm gets a light check — a short questionnaire and basic contract terms — because it touches no systems or sensitive data. The payroll provider gets a full assessment: an audit report such as SOC 2 Type II, evidence of penetration testing, contract clauses on security, breach notification, and data return, and a right to audit. The assessment is repeated on a schedule, because a vendor's security on the day of signing is not a guarantee for the years that follow.",
    keyPoints: [
      "Assessment depth follows risk, not a one-size checklist",
      "Catering firm gets a light check — no systems or sensitive data",
      "Payroll provider gets a full assessment",
      "Require an audit report, pen-test evidence, and contract clauses",
      "Repeat the assessment on a schedule",
    ],
  },
  // ---- Free-text (scenario) — Security Operations (211–215) ----
  {
    id: 211,
    hint: "Start from the Operations principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "operations",
    topicName: "Operations",
    type: "free",
    question:
      "At 2 a.m. the night operator reports that files on the file server are being renamed with a strange extension and a ransom note has appeared. List your first four actions in order, and explain why the order matters.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "First, isolate the affected systems — disconnect them from the network so the ransomware cannot spread to backups and other servers. Second, preserve evidence: do not wipe, reboot, or run cleanup tools before the state is recorded. Third, escalate to the incident response team and management, and start the communications plan. Fourth, assess whether clean, offline backups exist before any recovery decision — and do not pay as a first reflex, since payment does not guarantee decryption and marks the company as a payer. The order matters because containment comes before eradication: cleaning a still-connected system just lets it be re-infected.",
    keyPoints: [
      "Isolate affected systems first to stop the spread",
      "Preserve evidence before wiping or rebooting",
      "Escalate to the incident response team and management",
      "Check for clean offline backups before deciding on recovery",
      "Containment before eradication; do not pay as a first reflex",
    ],
  },
  {
    id: 212,
    hint: "Build your answer from Chain of custody: name the principle, explain how it works, then apply it to the facts here.",
    topic: "operations",
    topicName: "Operations",
    type: "free",
    question:
      "Police ask for a laptop seized during an internal investigation. Explain what chain of custody means, what your records must show for the laptop, and what happens if the chain is broken.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Chain of custody is the documented record of who held a piece of evidence, when, and what was done to it, from seizure to the courtroom. For the laptop the records must show when and where it was seized, who took it, where it was stored, everyone who accessed it, and a hash value proving its contents were not altered. If the chain is broken — a gap, an undocumented handover, or a changed hash — the defence can argue the evidence was tampered with, and a court may refuse to admit it.",
    keyPoints: [
      "Chain of custody is the documented history of who held the evidence and when",
      "Records must show seizure time and place, handlers, and storage",
      "A hash proves the contents were not altered",
      "Every access and hand-over must be recorded",
      "A broken chain lets the defence challenge the evidence and can make it inadmissible",
    ],
  },
  {
    id: 213,
    hint: "Start from the Operations principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "operations",
    topicName: "Operations",
    type: "free",
    question:
      "Two systems: the order system must be back within 1 hour and lose no more than 15 minutes of data; the staff newsletter can be down for a week. Explain the different recovery approach each one justifies, and why giving both the same treatment wastes money.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "The order system has a 1-hour RTO and a 15-minute RPO, which justifies a hot standby — a second site or cluster with near-real-time replication and regular failover tests. The newsletter, with a week to recover, needs only a cold site or a restore from backup. Giving both the hot-standby treatment wastes money on a system nobody needs urgently, and giving both the cold treatment would breach the order system's objectives and cost the business far more in lost orders than the standby ever cost.",
    keyPoints: [
      "Order system: hot standby with near-real-time replication",
      "Newsletter: cold site or restore from backup is enough",
      "The recovery strategy follows the RTO and RPO of each system",
      "Over-protecting wastes money; under-protecting costs the business more",
      "Test failover for the critical system",
    ],
  },
  {
    id: 214,
    hint: "Build your answer from emergency change: name the principle, explain how it works, then apply it to the facts here.",
    topic: "operations",
    topicName: "Operations",
    type: "free",
    question:
      "A production database is down and the fix needs a configuration change right now, with no time for the normal change board. Describe the emergency-change process that still keeps control, and what must happen after the fix.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "An emergency change is still a change: get approval from an authorised approver, even if it is verbal, implement the fix, and log what was changed, by whom, and why, immediately. After the service is restored, the change goes to the change board for retrospective review, the records are completed, and the change is tested to confirm it did what was intended. Emergency is not the same as undocumented — and if emergencies keep happening, that is a sign the normal process is too slow or the system is unstable.",
    keyPoints: [
      "Approval is still required, even if verbal",
      "Implement and log the change immediately",
      "Retrospective review by the change board afterwards",
      "Complete the change records and test the result",
      "Repeated emergencies signal a process or stability problem",
    ],
  },
  {
    id: 215,
    hint: "Start from the Operations principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "operations",
    topicName: "Operations",
    type: "free",
    question:
      "A company is fitting out a new office that will hold a server room with customer data. Design the physical security in layers from the street to the server rack, and explain what each layer is meant to do — deter, detect, delay, or respond.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "Start outside: lighting, fencing, and visible cameras deter an attacker from trying. At the entrance, reception and badge-controlled doors detect unauthorised entry and delay it. The server room adds a locked door, ideally a mantrap, so only authorised staff get in. Inside, CCTV and alarms detect intrusion, rack locks delay access to the hardware itself, and guards or a response procedure turn detection into action. No single layer is enough — the layers overlap so that one failure does not expose the servers.",
    keyPoints: [
      "Layers run from the street to the server rack",
      "Outside: lighting and cameras deter",
      "Doors and a mantrap delay unauthorised entry",
      "CCTV and alarms detect intrusion",
      "Guards or a response procedure turn detection into action; rack locks protect the hardware",
    ],
  },
  // ---- Free-text (scenario) — Software Development Security (216–220) ----
  {
    id: 216,
    hint: "Work it one step at a time from the definition, showing each step — then state the result.",
    topic: "software",
    topicName: "Software Dev",
    type: "free",
    question:
      "A team is adding a “pay by link” feature: a customer gets an emailed link, clicks it, and pays without logging in. Use threat modelling to find the risks: name the threats against this feature and one mitigation for each.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "An attacker could guess the link, so the token must be long and unguessable. The link could be intercepted, so it must travel over TLS and expire quickly. A captured link could be replayed, so it must be single-use. And the payment amount could be tampered with, so the amount must be set server-side and the link signed, never taken from the request. Threat modelling is done before the feature is built, when each fix is still cheap.",
    keyPoints: [
      "Guessing the link — long, unguessable token",
      "Interception — TLS and a short expiry",
      "Replay — single-use link",
      "Tampering with the amount — amount set server-side, link signed",
      "Threat modelling happens before building, when fixes are cheap",
    ],
  },
  {
    id: 217,
    hint: "Start from the Software Dev principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "software",
    topicName: "Software Dev",
    type: "free",
    question:
      "A customer changes the order number in a web address from /orders/1042 to /orders/1043 and sees another customer's order, including their address. Name the flaw, explain why it happened, and describe the fix.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "This is broken object-level authorisation — also called insecure direct object reference. The customer was authenticated, but the application never checked whether that customer was entitled to order 1043; it trusted the number in the address. The fix is a server-side authorisation check on every request: verify the logged-in user owns the object before returning it. Unpredictable identifiers help, but they are not a fix — the check must happen regardless of how the identifier is guessed.",
    keyPoints: [
      "Broken object-level authorisation (insecure direct object reference)",
      "The user was authenticated but not authorised for that order",
      "The app trusted the identifier in the address without checking ownership",
      "Fix: server-side authorisation check on every request",
      "Unpredictable IDs alone are not a fix",
    ],
  },
  {
    id: 218,
    hint: "Start from the Software Dev principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "software",
    topicName: "Software Dev",
    type: "free",
    question:
      "A developer accidentally pushes a cloud API key to a public code repository. The key has been visible for three hours. List the actions in order, and explain what must change so it cannot happen again.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "First, revoke and rotate the key immediately — deleting the file does not un-leak it, because the key has already been copied. Second, check the usage logs to see whether the key was abused. Third, remove the key from the repository history. Then prevent recurrence: store secrets in a vault rather than in code, scan commits for secrets before they are pushed, and give keys the least privilege so a leaked one can do as little damage as possible.",
    keyPoints: [
      "Revoke and rotate the key first — deleting the file does not un-leak it",
      "Check usage logs for abuse",
      "Remove the key from the repository history",
      "Store secrets in a vault, never in code",
      "Scan commits for secrets and give keys least privilege",
    ],
  },
  {
    id: 219,
    hint: "Start from the Software Dev principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "software",
    topicName: "Software Dev",
    type: "free",
    question:
      "A five-person startup has no security process and ships code daily. With almost no budget, name the first three security practices you would add to their development process, in order, and justify each one.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "First, code review: a second pair of eyes on every change catches the most defects for the least money, and it fits daily shipping. Second, dependency scanning: a small team cannot know what is inside its third-party libraries, so an automated scan that flags known vulnerabilities in them is the cheapest way to close the biggest unknown. Third, automated security checks in the pipeline — input validation standards and a basic scan on every build — so the first two practices hold even when the team is in a hurry. Each practice is chosen because it is cheap, repeatable, and fits the way the team already works.",
    keyPoints: [
      "First: code review — cheapest defect catch, fits daily shipping",
      "Second: dependency scanning — closes the biggest unknown",
      "Third: automated checks in the pipeline so standards hold under pressure",
      "Each practice is cheap and repeatable",
      "Each fits the team's existing way of working",
    ],
  },
  {
    id: 220,
    hint: "Start from the Software Dev principle this scenario turns on, then work from the principle to the facts — name it, explain it, then apply it.",
    topic: "software",
    topicName: "Software Dev",
    type: "free",
    question:
      "A login page shows “Database error: users table, column password_hash, connection failed at db-internal-03” when the database is down, and it shows “No such user” for one input but “Wrong password” for another. Explain the two problems, and say what the page should show and log instead.",
    options: [],
    answer: -1,
    explanation:
      "Free-text item — write your answer, then compare it with the model answer and key points.",
    modelAnswer:
      "The verbose error leaks internal details — the table and column names and the internal server name — which help an attacker map the system. The two different login messages enable user enumeration: an attacker can test which usernames exist. The page should show one generic message to the user in both cases, such as “Login failed”, and record the full detail only in the server logs, where the support team can see it and an attacker cannot.",
    keyPoints: [
      "Verbose errors leak internal details (table, column, server name)",
      "Different messages let an attacker enumerate valid usernames",
      "Show one generic message to users in both cases",
      "Log the full detail server-side only",
      "Same response for a bad username and a bad password",
    ],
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
