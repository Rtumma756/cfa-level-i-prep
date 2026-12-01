// Databricks Certified Data Engineer Professional — bite-size lessons.
// 18 ORIGINAL lessons written for this app, 2 per section.
// Each bite: Learn → Recall (flashcard) → Drill → Review.
// Review schedule: revisit at 1 day, 3 days, 7 days, 14 days.
// Grounded only in lib/databricks.ts (section guides) and
// lib/databricks-questions.ts (question style). Exam facts as stated there:
// 60 scored MCQs, 120 minutes, US$200 + taxes, valid 2 years; Databricks
// does not publish a passing score — this app's 70% is a practice yardstick.

import type { Bite } from "./bites";

export const DATABRICKS_BITES: Bite[] = [
  // ================= Code (db-code) =================
  {
    id: "databricks-db-code-1", exam: "databricks", sectionId: "db-code", sectionName: "Code",
    title: "Streaming table vs materialized view — fresh vs full", minutes: 8,
    learn: [
      "Code is the biggest section on the exam — 23% of it, about 14 of the 60 questions — and its favourite forced choice is the streaming table against the materialized view. A streaming table processes each row once as it arrives: append-only, exactly-once, low latency. A materialized view incrementally maintains the full result and refreshes on a schedule.",
      "The decision rule is one sentence: if the result must reflect late-arriving changes to history, it is a materialized view. A streaming table cannot re-state history — a corrected reading that arrives hours late never reaches an aggregate it already wrote. When the question mentions late data or a full history, the answer is the materialized view.",
    ],
    keyPoints: ["Streaming table: fresh rows as they arrive, exactly once, append-only.", "Materialized view: the full result, maintained incrementally, refreshed on a schedule.", "Late-arriving changes to history decide it — materialized view, every time."],
    recallFront: "A dashboard's hourly average must include corrected readings that arrive hours late. Streaming table or materialized view?",
    recallBack: "Materialized view — it maintains the full result incrementally and reflects late-arriving changes; a streaming table processes each row once and cannot re-state history.",
  },
  {
    id: "databricks-db-code-2", exam: "databricks", sectionId: "db-code", sectionName: "Code",
    title: "AUTO CDC — Type 1 overwrites, Type 2 keeps history", minutes: 7,
    learn: [
      "AUTO CDC loads changes from a source into a Delta table, and the SCD type decides what happens to the old value. SCD Type 1 (stored_as_scd_type = 1) overwrites the old value in place — the previous address, the previous plan, is gone. SCD Type 2 writes a new row for each change, with valid-from and valid-to dates, so the full history survives.",
      "The exam asks which one a slowly changing dimension needs, and the deciding requirement is whether anyone must reconstruct a past state. An audit trail or point-in-time reporting — a customer's plan as it was at the end of last quarter — needs Type 2. A dimension that only ever needs its current state can use Type 1.",
    ],
    keyPoints: ["Type 1 = overwrite (history lost). Type 2 = new row per change (history kept).", "Audit or point-in-time reporting always means Type 2.", "Type 1 is fine only when the current state is all anyone will ever need."],
    recallFront: "Compliance audits must reconstruct any customer's address as it was on any past date. SCD Type 1 or Type 2?",
    recallBack: "SCD Type 2 — it keeps a new row per change, so any past state can be reconstructed. Type 1 overwrites the old value and destroys the history.",
  },

  // ================= Ingestion (db-ingestion) =================
  {
    id: "databricks-db-ingestion-1", exam: "databricks", sectionId: "db-ingestion", sectionName: "Ingestion",
    title: "Match the tool to the source: files, databases, pipelines", minutes: 7,
    learn: [
      "Ingestion has three tools and the exam tests which one fits the source, not the file format. Files landing in cloud storage go through Auto Loader: it discovers new files incrementally and tracks what it has already processed, so each file is ingested once and a re-run does not re-ingest. Relational database changes go through Lakeflow Connect: it reads the database log (CDC) for SQL Server, MySQL, and PostgreSQL, so only changed rows move.",
      "Lakeflow Pipelines is where the incremental CDC lands — into Delta or Iceberg as the target table format. A nightly full extract from a database that supports CDC wastes the feature and the load window; pointing Auto Loader at a live database misunderstands what it reads, because Auto Loader reads files, not databases.",
    ],
    keyPoints: ["Cloud files → Auto Loader (incremental, exactly-once file discovery).", "Relational database changes → Lakeflow Connect (CDC from the transaction log).", "Landing + transform → Lakeflow Pipelines, into Delta or Iceberg."],
    recallFront: "New JSON files land in cloud storage every hour and must be picked up exactly once, without re-reading the folder. Which tool?",
    recallBack: "Auto Loader — it discovers new files incrementally and tracks what it has processed, so each file is ingested once.",
  },
  {
    id: "databricks-db-ingestion-2", exam: "databricks", sectionId: "db-ingestion", sectionName: "Ingestion",
    title: "Sharing: share the table, not the data", minutes: 7,
    learn: [
      "OpenSharing (Delta Sharing) shares a table without copying the data — the recipient reads it live, and access can be revoked in one place. Databricks-to-Databricks is for recipients on the platform; Databricks-to-Open is for recipients outside it, like a partner company that does not use Databricks. Copying data to share it is the answer the exam is testing against.",
      "A Clean Room goes further: two parties contribute data and run agreed queries over the combination, but neither side sees the other's raw rows — only the query results leave the room. That is the pattern for joint analysis between organisations that will not expose their customer data. Lakehouse Federation is the third option: query an external system in place, through Unity Catalog, with UC permissions and connection-level credentials — no copy, no pipeline.",
    ],
    keyPoints: ["Live table access → OpenSharing (Databricks-to-Databricks or Databricks-to-Open).", "Joint analysis, raw data hidden → Clean Room.", "Query an external system in place → Lakehouse Federation, governed by Unity Catalog."],
    recallFront: "Two retailers want combined purchase insights, but neither will expose its raw customer data. OpenSharing or a Clean Room?",
    recallBack: "A Clean Room — both sides run agreed queries on the combined data and neither sees the other's raw rows. OpenSharing would expose the raw table.",
  },

  // ================= Manipulation (db-manipulation) =================
  {
    id: "databricks-db-manipulation-1", exam: "databricks", sectionId: "db-manipulation", sectionName: "Manipulation",
    title: "Expectations — quarantine, drop, or fail", minutes: 7,
    learn: [
      "Data quality expectations in Lakeflow Pipelines decide what happens to bad records, and the action follows the data's fate. Fail is for data the downstream cannot live without — settlement records, without which nothing can proceed. Quarantine is for data someone needs to look at — transactions with a missing account number, valuable but never to reach gold unreviewed.",
      "Drop is for data nobody will miss — impossible sensor readings that only corrupt the averages. Warn is not a control: an expectation that only warns lets the bad rows through, so if the gold layer must be clean, the expectation must drop, quarantine, or fail. Bad records need a decision, not a hope.",
    ],
    keyPoints: ["Fail = downstream cannot proceed without the data.", "Quarantine = a human must inspect it; kept out of gold.", "Drop = safe to lose. Warn = not a control."],
    recallFront: "Transactions with missing account numbers are valuable and a human must review them, but they must never reach gold unreviewed. Which expectation action?",
    recallBack: "Quarantine — the rows are held aside for review and kept out of gold. Warn would let them through; drop would destroy data someone needs.",
  },
  {
    id: "databricks-db-manipulation-2", exam: "databricks", sectionId: "db-manipulation", sectionName: "Manipulation",
    title: "VARIANT and windows — store JSON, partition first", minutes: 8,
    learn: [
      "VARIANT is the modern answer to semi-structured data: store the JSON document natively instead of shredding it into fixed columns, and extract fields lazily. parse_json turns a JSON string into a VARIANT value; variant_get pulls a field out by path, casting only what the query actually needs. When the schema evolves — new fields appear, old ones disappear — the pipeline does not change, because the document is stored as-is.",
      "Window functions are the exam's favourite way to test scale thinking. A window without PARTITION BY puts all rows on one partition, so one task does the whole ranking and the job crawls. Partition by the group you are actually ranking within — per region, per day, per category — and the work spreads across the cluster. And remember ROWS vs RANGE: ROWS counts physical rows, so with a tie-breaker in ORDER BY it is deterministic; RANGE groups tied values together.",
    ],
    keyPoints: ["parse_json(string) → VARIANT · variant_get(variant, 'path') → value.", "A window without PARTITION BY is a single-task bottleneck at scale.", "ROWS counts physical rows (deterministic with a tie-breaker); RANGE groups peers."],
    recallFront: "A ranking window with no PARTITION BY runs for hours on a large table. What is wrong, and what is the fix?",
    recallBack: "No PARTITION BY puts all rows on one partition, so one task does the whole ranking. Fix: partition by the group the ranking needs — region, day, or category.",
  },

  // ================= Monitoring (db-monitoring) =================
  {
    id: "databricks-db-monitoring-1", exam: "databricks", sectionId: "db-monitoring", sectionName: "Monitoring",
    title: "System tables — billing, compute, access, Lakeflow", minutes: 7,
    learn: [
      "System tables are the first place to look, and the exam tests which family answers which question. Billing tables answer cost and spend — who spent the most, by user, workspace, cluster, and job. Compute tables answer usage — which clusters and warehouses ran, and for how long. Access tables answer who-did-what — who queried a table containing PII last week.",
      "Lakeflow tables answer pipeline and job runs. The tables are governed Unity Catalog objects, not free-for-all logs, and they are queryable SQL tables — querying raw logs when a system table already answers the question is the slow way. Match the family to the question: cost, usage, audit, or pipeline runs.",
    ],
    keyPoints: ["Billing → cost · Compute → usage · Access → audit · Lakeflow → pipeline/job runs.", "Cost questions go to billing tables — break spend down by user, job, and cluster.", "System tables are governed Unity Catalog objects, not raw logs."],
    recallFront: "Which system table family answers 'which team spent the most on compute last month, by user and job'?",
    recallBack: "The billing system tables — they record cost and spend by user, workspace, cluster, and job.",
  },
  {
    id: "databricks-db-monitoring-2", exam: "databricks", sectionId: "db-monitoring", sectionName: "Monitoring",
    title: "Alerts — metric first, alert second", minutes: 6,
    learn: [
      "A Lakehouse alert watches a governed metric or a query result and fires when a condition is met — a validation-failure rate above 2% in an hour, a cost threshold crossed, a SQL warehouse unhealthy, a Lakeflow Job taking an unexpected branch. A dashboard is a view someone must open and read; an alert fires automatically, so it catches problems without anyone watching.",
      "The alert is only as good as the metric it watches. An alert on a raw count is weak, because a count without a definition drifts — what counts as a failure can change silently. A governed metric has a fixed definition, an owner, and auditability, so the alert fires on the same meaning every time. Define what 'bad' means before you define the alert.",
    ],
    keyPoints: ["Dashboard must be watched; an alert fires automatically on a condition.", "Alert targets: cost, quality, anomalies, warehouse health, audit events, job branching.", "Govern the metric first — a raw count drifts, a governed metric is stable and auditable."],
    recallFront: "Why is an alert on a raw count weaker than an alert on a governed metric?",
    recallBack: "A raw count drifts — its meaning can change silently. A governed metric has a fixed definition, an owner, and auditability, so the alert fires on the same meaning every time.",
  },

  // ================= Cost & perf (db-cost) =================
  {
    id: "databricks-db-cost-1", exam: "databricks", sectionId: "db-cost", sectionName: "Cost & perf",
    title: "Partition, ZORDER, Liquid Clustering — pick by pattern", minutes: 8,
    learn: [
      "Partitioning, ZORDER, and Liquid Clustering all aim at the same thing — skipping data you do not need — but they differ in maintenance cost and flexibility. Partitioning is physical folders by column: powerful for low-cardinality filters, but partitioning by a high-cardinality column like user_id creates millions of tiny files and metadata operations dominate every query. ZORDER co-locates related columns in a one-time sort — and new data arrives unsorted, so the benefit decays until you re-run it.",
      "Liquid Clustering adapts as query patterns change and needs no manual re-tuning — the right choice when the filter mix shifts every quarter or the patterns cannot be predicted. CLUSTER BY AUTO lets the system choose and maintain the clustering. The deciding factor is changing access patterns: when the question mentions them, the answer is Liquid Clustering.",
    ],
    keyPoints: ["Low-cardinality filter → partition · Stable sort order → ZORDER · Changing patterns → Liquid Clustering (or CLUSTER BY AUTO).", "High-cardinality partition columns create the small-files problem.", "ZORDER is a point-in-time sort that goes stale; Liquid Clustering re-clusters adaptively."],
    recallFront: "A table is filtered by country in some reports and by device type in others, and the mix changes every quarter. Which organisation?",
    recallBack: "Liquid Clustering — it adapts to changing query patterns without manual re-tuning. ZORDER would go stale and partitioning by one column helps only its own queries.",
  },
  {
    id: "databricks-db-cost-2", exam: "databricks", sectionId: "db-cost", sectionName: "Cost & perf",
    title: "The Delta optimisation set — four tools, four problems", minutes: 8,
    learn: [
      "Predictive Optimization is the autopilot: on Unity Catalog managed tables it automatically runs OPTIMIZE and VACUUM where they pay off, based on observed usage — removing the manual maintenance jobs teams used to schedule by hand. Deletion vectors make deletes and updates cheap by marking rows as deleted in a sidecar file instead of rewriting whole data files. Change Data Feed exposes row-level changes — inserts, updates, deletes — so a downstream job processes only what changed instead of rebuilding from the full table.",
      "Delta cache is the fourth tool and the easiest to misuse: it speeds repeated reads of the same data from fast local storage, so a dashboard that re-reads the same table every hour gets faster — but it does nothing for a query that scans new data every time. And when a query is slow, do not guess: read the query profile. It shows whether the bottleneck is poor data skipping, the wrong join strategy, or a shuffle — each with a different fix.",
    ],
    keyPoints: ["Predictive Optimization → auto OPTIMIZE + VACUUM on managed tables.", "Deletion vectors → cheap deletes · CDF → incremental downstream reads · Delta cache → repeated reads only.", "Slow query? Read the profile: skipping, join strategy, or shuffle — fix the bottleneck it shows."],
    recallFront: "A compliance workflow deletes individual records several times a day and each delete rewrites whole files. Which feature makes the deletes cheap?",
    recallBack: "Deletion vectors — they mark rows as deleted in a sidecar file instead of rewriting the data files, so a single-row delete becomes a small metadata write.",
  },

  // ================= Security (db-security) =================
  {
    id: "databricks-db-security-1", exam: "databricks", sectionId: "db-security", sectionName: "Security",
    title: "ABAC — tag once, enforce everywhere", minutes: 7,
    learn: [
      "Least privilege is per-object: grant only the minimum access needed, on the specific securable objects involved. But granting table by table does not scale — across 400 tables the rules drift out of sync, a new table is missed, and nobody can prove the rule holds everywhere. Attribute-based access control with governed tags is the scaling mechanism.",
      "Tag the columns that contain account numbers once, and write one ABAC policy that attaches a column mask to that tag — every table carrying the tag inherits the rule, so marketing analysts see masked values everywhere. The same pattern carries row filters: junior analysts see only their own region's rows because the filter follows the tag. Grants answer 'who can see this table'; ABAC answers 'who can see this kind of data, everywhere'.",
    ],
    keyPoints: ["Tag once, enforce everywhere — one policy, hundreds of tables.", "Column masks hide values; row filters hide rows.", "Masking must be enforced in the pipeline, across batch and streaming — a late check means raw PII already sat in bronze."],
    recallFront: "400 tables contain customer PII and marketing must never see full account numbers, on any table. What is the scalable enforcement?",
    recallBack: "ABAC with governed tags — tag the PII columns once and attach a column mask to the tag; every tagged table inherits the rule.",
  },
  {
    id: "databricks-db-security-2", exam: "databricks", sectionId: "db-security", sectionName: "Security",
    title: "Pseudonymised is still personal data — and erasure means every copy", minutes: 8,
    learn: [
      "Four masking methods, and the exam tests which one preserves the analysis while hiding the person. Hashing replaces a value with a fixed digest; tokenization swaps it for a reversible stand-in held under access control; suppression removes it; generalization coarsens it — an exact age becomes the band 30–39. A keyed hash is pseudonymisation: the original can be recovered with the key, so the data can still be traced back to a person and remains personal data under GDPR.",
      "True anonymisation is irreversible — the link to the person must be gone, not merely hidden behind a key. The same 'every copy' logic applies to the right to erasure: a DELETE removes the row from the current view, but Delta keeps history and downstream gold tables keep copies. A compliant purge must cover the current rows, the Delta history, and the downstream copies, using Delta Lake and Unity Catalog features.",
    ],
    keyPoints: ["Hashing · Tokenization · Suppression · Generalization — pick the method that preserves the analysis.", "Pseudonymised data is still personal data under GDPR; only irreversible anonymisation escapes it.", "Compliant purge: DELETE current row + purge Delta history + purge downstream copies."],
    recallFront: "A customer exercises their GDPR right to erasure. The team runs DELETE on the customer's rows in the silver table. Why is that not enough?",
    recallBack: "The data also remains in Delta history and in downstream gold tables — the erasure must cover those too. A DELETE only removes the row from the current view.",
  },

  // ================= Governance (db-governance) =================
  {
    id: "databricks-db-governance-1", exam: "databricks", sectionId: "db-governance", sectionName: "Governance",
    title: "Permission inheritance — down the tree", minutes: 6,
    learn: [
      "Unity Catalog permissions inherit down the tree: a grant on a catalog flows to its schemas, and from schemas to tables and views beneath them — including objects created after the grant was made. A team granted SELECT on a catalog can read a schema added a week later, with its ten tables, without any new grants. Table-level grants are for exceptions, not the default.",
      "To find someone's effective permission on a table, walk up the tree and collect every grant on the way — table, then schema, then catalog. The effective permission is the union of all of them. Inheritance flows down, not up: a grant on one table gives nothing to its siblings, so if two tables in the same schema differ in access, the difference must come from something at the table level.",
    ],
    keyPoints: ["Catalog → Schema → Table / View — grants flow down.", "Effective permission = the union of grants on the object and everything above it.", "Inheritance covers objects created after the grant; table grants are for exceptions."],
    recallFront: "A team is granted SELECT on a catalog. A new schema with ten tables is added a week later. Do they need new grants?",
    recallBack: "No — the catalog grant inherits down to the new schema and its tables, including objects created after the grant was made.",
  },
  {
    id: "databricks-db-governance-2", exam: "databricks", sectionId: "db-governance", sectionName: "Governance",
    title: "Tags vs comments — machine vs human", minutes: 6,
    learn: [
      "Tags are structured, machine-readable metadata: a 'pii' tag on a column can drive ABAC policies, discovery, and compliance reporting automatically. Comments are human-readable explanations attached to an object — what a column means, how it is calculated, what not to use it for. Both improve discoverability; only tags feed automation.",
      "Together they make data discoverable before anyone queries: what is this data (tags and comments), who owns it (ownership tags), and may I use it (permissions). An untagged column of phone numbers is a governance gap even when masking rules exist — the ABAC policy attaches to the tag, so it cannot see the column, discovery tools do not flag it, and audits miss it.",
    ],
    keyPoints: ["Tags = structured, machine-readable · Comments = human-readable explanation.", "Tags drive policies and discovery; comments drive understanding.", "An untagged PII column is invisible to the governance machinery — a gap, not a default."],
    recallFront: "What is the difference between a tag and a comment in Unity Catalog?",
    recallBack: "Tags are structured metadata machines can act on (policies, discovery, ABAC). Comments are human explanations of what the data means. Only tags feed automation.",
  },

  // ================= Debugging (db-debugging) =================
  {
    id: "databricks-db-debugging-1", exam: "databricks", sectionId: "db-debugging", sectionName: "Debugging",
    title: "Repair, don't rerun", minutes: 6,
    learn: [
      "A Lakeflow Job with five tasks fails on the fourth; the first three completed and wrote their results. The recovery is a repair run: it re-runs only the failed tasks, and the successful tasks keep their results. Re-running the whole job repeats successful work and can double-write downstream tables.",
      "If the failure was caused by a bad parameter — the wrong date, the wrong input path — fix it with a parameter override on the repair run. The override changes the parameter for that run only, the job definition stays clean, and the fix is visible in the run history. Editing the definition back and forth leaves no audit trail of what actually ran.",
    ],
    keyPoints: ["Repair run = failed tasks only; successful work is kept.", "Parameter override = fix for that run only, definition untouched.", "Full re-run repeats successful work and risks double-writes."],
    recallFront: "A five-task job fails on the fourth task; the first three completed and wrote results. What is the most efficient recovery?",
    recallBack: "A repair run that re-runs only the failed task, with a parameter override if a bad parameter caused the failure — never re-run the whole job.",
  },
  {
    id: "databricks-db-debugging-2", exam: "databricks", sectionId: "db-debugging", sectionName: "Debugging",
    title: "Diagnosis order — UI, logs, tables, profile", minutes: 7,
    learn: [
      "Diagnosis has an order, and each source answers a different question. The Spark UI shows which stage is slow or skewed — 199 tasks finishing in seconds and one running for 40 minutes is data skew, one hot key holding far more data, and the fix is in the data or the partitioning, not the code. Cluster logs show what errored behind the summary. System tables show whether the slowness is new or has been building up — history answers that.",
      "The query profile shows what the plan actually did — skipping, join strategy, shuffle. Debugging from the error message alone is guessing: the message says what failed, the UI, logs, and tables say why. And once the fix is known, ship it properly: Git folders sync the workspace with a repository so changes go through branches, review, and CI/CD, and a Declarative Automation Bundle declares the jobs and pipelines as code, validates them, and deploys them identically to every environment.",
    ],
    keyPoints: ["Spark UI → which stage · Cluster logs → what errored · System tables → is it new · Query profile → what the plan did.", "One long task among fast ones = data skew, not slow code.", "Git folders own the source of truth and review; bundles own the validated, repeatable deployment."],
    recallFront: "A job is suddenly slow and nobody changed the code. What is the diagnosis order, and what does each source answer?",
    recallBack: "Spark UI (which stage is slow or skewed) → cluster logs (what errored) → system tables (is this new or a trend) → query profile (what the plan did).",
  },

  // ================= Modeling (db-modeling) =================
  {
    id: "databricks-db-modeling-1", exam: "databricks", sectionId: "db-modeling", sectionName: "Modeling",
    title: "Layout — grain, access, size", minutes: 7,
    learn: [
      "Table layout is three decisions, in order. Partition by the grain — what one row represents — and by the low-cardinality columns queries actually filter on. Partitioning only helps queries that filter on the partition column: an orders table filtered by order_date one day at a time should partition by date, not by the high-cardinality order_id that nobody filters on.",
      "Cluster by the access pattern — the columns filtered or joined together should be co-located, so a fact table joined on customer_id and filtered by region clusters on both. Then balance file sizes through compaction: streaming and CDC write many small files, and without OPTIMIZE the metadata cost of listing and opening them dominates every query. Too many small files and metadata dominates; too few huge files and skipping stops working.",
    ],
    keyPoints: ["Partition by grain + low-cardinality filters queries use.", "Cluster by the columns filtered or joined together.", "Compact (OPTIMIZE) regularly — writes keep creating small files, so this is maintenance, not a one-time fix."],
    recallFront: "An orders table is queried mostly by order_date, one day at a time. Which partitioning choice fits?",
    recallBack: "Partition by order_date — it matches the grain and the filter queries actually use. High-cardinality columns like order_id would create a small-files problem with no skipping benefit.",
  },
  {
    id: "databricks-db-modeling-2", exam: "databricks", sectionId: "db-modeling", sectionName: "Modeling",
    title: "Materialized view vs metric view — results vs definition", minutes: 6,
    learn: [
      "A materialized view stores pre-computed results — the numbers themselves, maintained incrementally. It is the right choice when a dashboard needs a daily aggregation refreshed hourly without scanning billions of rows. A metric view stores a governed definition — the formula for a metric, not the numbers.",
      "Five dashboards each defining 'monthly revenue' slightly differently is a metric view problem: one governed, reusable definition of the metric, used everywhere, so every dashboard computes the same number the same way. Results versus definition is the deciding distinction — one holds the answer, the other holds how the answer is defined. And gold is the consumption layer: dimensional models and pre-computed aggregations shaped for a purpose, not a copy of silver.",
    ],
    keyPoints: ["Pre-computed results → materialized view.", "Governed reusable definition → metric view.", "Gold is dimensional and aggregated for a purpose; a copy of silver adds cost without value."],
    recallFront: "Five dashboards each define 'monthly revenue' slightly differently. Materialized view or metric view?",
    recallBack: "A metric view — it holds one governed, reusable definition of the metric, so every dashboard computes the same number the same way. A materialized view stores results, not definitions.",
  },
];
