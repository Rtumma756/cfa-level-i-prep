// Databricks training providers and study method.
// Prices verified by web search Nov 30, 2026 (Databricks Academy catalog).
// Date-stamp: prices change — confirm at checkout.

import type { Provider, MethodPhase } from "./training";

export const DATABRICKS_PROVIDERS: Provider[] = [
  {
    name: "Databricks Academy — self-paced courses (free)",
    bestFor: "The official source — the courses the exam guide itself recommends",
    price: "Free for Databricks customers via Databricks Academy",
    questions: "Hands-on labs, not a question bank",
    mocks: "No mocks — pair with this app's timed mocks",
    access: "Self-paced, yours to work through",
  },
  {
    name: "Advanced Data Engineering with Databricks (instructor-led)",
    bestFor: "The official professional-level course — the exam guide's recommended training",
    price: "US$1,500 per seat, 16 hours",
    questions: "Labs and exercises, not a question bank",
    mocks: "No mocks — pair with this app's timed mocks",
    access: "Live instructor-led sessions; a blended-learning version is listed at US$500",
  },
  {
    name: "Databricks documentation (free)",
    bestFor: "The authoritative reference — the exam guide calls it the most current source",
    price: "Free",
    questions: "Reference material, not a question bank",
    mocks: "No mocks",
    access: "Always available at docs.databricks.com",
  },
  {
    name: "Databricks Free Edition — hands-on practice",
    bestFor: "Doing the work: build the pipelines, break them, fix them",
    price: "Free",
    questions: "Your own pipelines, not a question bank",
    mocks: "No mocks",
    access: "Free tier workspace — the exam guide's prep material points here for hands-on tasks",
  },
];

export const DATABRICKS_PROVIDER_NOTE =
  "The exam guide's recommended preparation is the Advanced Data Engineering with Databricks course (instructor-led or self-paced in Databricks Academy) plus the four self-paced courses below it: Advanced Techniques with Apache Spark Declarative Pipeline, Databricks Data Privacy, Databricks Performance Optimization, and Automated Deployment with Declarative Automation Bundles. Databricks Academy also runs learning pathways that can earn exam vouchers — check the Academy for current offers.";

export const DATABRICKS_METHOD: MethodPhase[] = [
  {
    title: "Phase 1 — Learn the platform",
    timing: "Weeks 1–3",
    points: [
      "Work through the exam guide's recommended courses in Databricks Academy, in exam-weight order: Developing Code first (23%), then Cost & Performance (15%), then Ingestion and Manipulation (12% each).",
      "Learn the decision rules, not the feature lists: streaming table vs materialized view, Structured Streaming vs Lakeflow Pipelines, SCD Type 1 vs Type 2, Liquid Clustering vs ZORDER vs partitioning.",
      "Read the Databricks documentation for every feature you meet — the exam guide calls it the most current, authoritative source, and the exam tests current behaviour, not deprecated features.",
    ],
  },
  {
    title: "Phase 2 — Build",
    timing: "Weeks 4–6",
    points: [
      "Build a real medallion pipeline in Databricks Free Edition: Auto Loader into bronze, Lakeflow Pipelines into silver and gold, AUTO CDC with SCD Type 2, expectations that quarantine bad records.",
      "Deploy it with a Declarative Automation Bundle and Git folders — the exam tests bundles and CI/CD, and you cannot learn them by reading.",
      "Write unit tests with assertDataFrameEqual and assertSchemaEqual for your transformations. Testing is in scope, and it is the part candidates skip.",
    ],
  },
  {
    title: "Phase 3 — Optimise & secure",
    timing: "Weeks 7–8",
    points: [
      "Take your pipeline and make it cheap and fast: Liquid Clustering on the big tables, Predictive Optimization on, deletion vectors for deletes, and the query profile to find the real bottleneck before you change anything.",
      "Lock it down: least-privilege ACLs, an ABAC policy with a governed tag, a column mask on the PII, and a right-to-erasure purge that covers Delta history and downstream copies.",
      "Set up monitoring the way the exam expects: system tables for cost and usage, pipeline event logs for health, and a Lakehouse alert on a data-quality metric.",
    ],
  },
  {
    title: "Phase 4 — Practise & sit",
    timing: "Weeks 9–10",
    points: [
      "Drill every section in this app until each passes 80%, then take timed mocks at the real 2-minute pace — 60 questions in 120 minutes is a stamina test as well as a knowledge test.",
      "Sit the full-bank simulation in one go. Review every wrong answer — that is where the score improves.",
      "Book the exam through Databricks certification (Webassessor), online proctored or at a test centre. Check the exam guide again two weeks before your date — Databricks advises it, and the outline has changed before.",
    ],
  },
];

export const DATABRICKS_METHOD_INTRO =
  "Ten weeks at about 10 hours a week. The exam rewards hands-on production experience over reading — half of this method is building, breaking, and fixing real pipelines in Databricks Free Edition.";

// Official + community resources, verified live Dec 1, 2026.
// Databricks does NOT publish past exam questions, and there is no
// separate official practice exam — the official sample questions are
// the 8 in the exam guide. Dump sites selling "real" exam questions
// (ExamTopics, ExamCollection, CertsHero, CertLand, Actual4dump) are
// deliberately NOT linked: unauthorized copies, often wrong or outdated,
// and against the exam agreement.
export interface ResourceLink {
  label: string;
  url: string;
  note: string;
  kind: "official" | "community";
}

export const DATABRICKS_RESOURCES: ResourceLink[] = [
  {
    label: "Official exam guide (PDF, Oct 9, 2026)",
    url: "https://www.databricks.com/sites/default/files/2026-10/Databricks-Certified-Data-Engineer-Professional-Exam-Guide-9-Oct-2026.pdf",
    note: "The official syllabus, exam format, and the 8 official sample questions with answer key. Check it again two weeks before your exam date.",
    kind: "official",
  },
  {
    label: "Databricks certification page",
    url: "https://www.databricks.com/learn/certification/data-engineer-professional",
    note: "Register and schedule, the US$200 fee, and the current exam outline.",
    kind: "official",
  },
  {
    label: "Databricks documentation",
    url: "https://docs.databricks.com/",
    note: "The authoritative reference — the exam guide calls it the most current source for every feature the exam tests.",
    kind: "official",
  },
  {
    label: "Databricks Academy",
    url: "https://customer-academy.databricks.com/",
    note: "Free self-paced courses, including the exam guide's recommended preparation, plus learning pathways that can earn exam vouchers.",
    kind: "official",
  },
  {
    label: "Databricks Community",
    url: "https://community.databricks.com/",
    note: "Ask questions and read exam experiences from people who passed — useful for patterns and emphasis, never for past questions.",
    kind: "community",
  },
];
