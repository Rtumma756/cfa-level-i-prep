// Databricks Certified Data Engineer Professional — grounded content.
// Facts verified by web search Nov 30, 2026, from the official Databricks
// exam guide (published Oct 9, 2026) and the Databricks certification pages.
// Date-stamp: verify against databricks.com before registering. Do not invent
// figures. Databricks does not publish a passing score or pass rates; the
// 70% practice target in this app is a study yardstick only, not an official
// figure. Fees and weights change — confirm with Databricks.
// All practice questions in lib/databricks-questions.ts are ORIGINAL —
// written for this app, never copied from real Databricks exams.

import type { Topic } from "./data";
import type { SecurityFacts } from "./cism";

export const DATABRICKS_SECTIONS: Topic[] = [
  {
    id: "db-code",
    name: "Developing Code for Data Processing using Python and SQL",
    short: "Code",
    weight: "23%",
    weightNote: "Exam guide, Oct 9, 2026",
    questions: "14 of 60",
    hours: "~23 hrs of ~100",
    summary: [
      "Code is the biggest section on the exam — nearly a quarter of the questions — and it tests production Python and SQL on Databricks, not textbook Spark. The through-line is building pipelines that survive real life: code packaged for bundles, libraries that install cleanly on serverless, streaming that recovers from failure, and changes that flow through CDC without silent data loss.",
      "The exam loves forced choices between two things that look similar. Streaming table or materialized view? Structured Streaming or Lakeflow Declarative Pipelines? SCD Type 1 or Type 2? Each pair has a decision rule grounded in latency, cost, refresh, and history — learn the rule, not the feature list. A streaming table processes each row once as it arrives; a materialized view incrementally maintains the full result and can reflect late-arriving changes.",
      "Two topics catch candidates out. First, testing: unit and integration tests with assertDataFrameEqual and assertSchemaEqual are in scope, and the exam expects you to know what to test, not just how. Second, stateful streaming: watermarks bound state growth from late events, checkpoints plus the right output mode give exactly-once recovery after a driver failure — and a watermark that is too tight silently drops late data instead of failing loudly.",
    ],
    rememberThis:
      "A streaming table is for append-only, exactly-once ingestion; a materialized view is for a full result that must reflect late-arriving changes. If the question mentions late data or a full history, the answer is the materialized view.",
    mnemonics: [
      {
        title: "Streaming table vs materialized view — “Fresh vs full”",
        text: "Streaming table = fresh rows as they arrive, exactly once, append-only. Materialized view = the full result, incrementally maintained, refreshed on a schedule, late data included. If the aggregate must always reflect the full history, it is a materialized view.",
      },
      {
        title: "AUTO CDC — “Type 1 overwrites, Type 2 keeps history”",
        text: "SCD Type 1 (stored_as_scd_type = 1) overwrites the old value — history is lost. SCD Type 2 keeps a new row per change with valid-from/valid-to — history is kept. The exam asks which one a slowly changing dimension needs; audit and history requirements point to Type 2.",
      },
      {
        title: "Watermarks — “The late-data line”",
        text: "A watermark is the line in event time before which data is considered late. State older than the watermark is dropped, which bounds state growth — but data arriving after the watermark is silently ignored. Too tight a watermark loses real data; too loose a watermark grows state forever.",
      },
    ],
    traps: [
      "Choosing a streaming table for an aggregate that must reflect late-arriving updates to prior days — streaming tables process each row once and cannot re-state history; that is a materialized view.",
      "Picking Structured Streaming when the requirement is declarative, managed pipelines with expectations and CDC — that is Lakeflow Pipelines; Structured Streaming is the lower-level API you reach for when you need foreachBatch or custom sinks.",
      "Forgetting that SCD Type 1 overwrites history. If the scenario needs an audit trail or point-in-time reporting, Type 1 is wrong.",
      "Treating a watermark as a correctness guarantee — it is a trade-off. It bounds state, but late data past the watermark is dropped, not held.",
      "Assuming a library install failure is a code bug. On serverless and bundle-deployed environments the usual causes are dependency conflicts, PyPI reachability, and wheel compatibility — check the environment before rewriting the code.",
    ],
    formulas: [
      { name: "Streaming table vs materialized view", formula: "Streaming table: append-only, exactly-once, low latency · Materialized view: full result, incremental, scheduled, late data included", note: "Late-arriving changes to history decide it: materialized view." },
      { name: "AUTO CDC SCD types", formula: "stored_as_scd_type = 1 → overwrite (history lost) · = 2 → new row per change (history kept)", note: "Audit or point-in-time needs Type 2; a current-state-only dimension can use Type 1." },
      { name: "Exactly-once streaming", formula: "Checkpoint + watermark + output mode (append / complete / update)", note: "Checkpoints let the query resume after driver failure without double-counting; the output mode decides which rows are written." },
    ],
    concepts: [
      { level: "easy", title: "Streaming table — fresh rows, exactly once", text: "A streaming table processes each row once as it arrives, append-only, with low latency. It is the object for ingestion and per-row work such as real-time alerts. It cannot re-state history, so it is the wrong choice when late corrections must change past results." },
      { level: "medium", title: "Materialized view — the full result, maintained", text: "A materialized view incrementally maintains the full result of a query and refreshes on a schedule, so it reflects late-arriving changes to history. Use it for aggregates and dashboards that must always show the complete picture, including corrections. The deciding question is whether the result must be re-stated when history changes." },
      { level: "hard", title: "Watermarks — the trade-off, not a guarantee", text: "A watermark bounds state by dropping state older than the line in event time, which stops a streaming query's state growing forever. But data arriving after the watermark is silently ignored, not held or retried. A watermark set too tight loses real data; too loose, and state grows without bound — it is a trade-off to tune against actual lateness, not a correctness guarantee." },
    ],
  },
  {
    id: "db-ingestion",
    name: "Data Ingestion & Acquisition",
    short: "Ingestion",
    weight: "12%",
    weightNote: "Exam guide, Oct 9, 2026",
    questions: "7 of 60",
    hours: "~12 hrs of ~100",
    summary: [
      "Ingestion is about getting data into the lakehouse reliably, from wherever it lives: message buses like Kafka, Kinesis, and Pub/Sub, cloud storage, and relational databases. The exam tests the ingestion mechanism for the source — Auto Loader for cloud storage, Lakeflow Connect for CDC from SQL Server, MySQL, and PostgreSQL, Lakeflow Pipelines for incremental CDC into Delta or Iceberg.",
      "Format matters less than behaviour. Auto Loader discovers new files incrementally and tracks what it has already processed, so a re-run does not re-ingest. Lakeflow Connect captures row-level changes from a database log rather than re-reading whole tables. Knowing which tool fits which source is the core skill — the exam rarely asks for syntax, and often asks for the design.",
      "The second half of the section is sharing and federation: OpenSharing for Delta Sharing (Databricks-to-Databricks and Databricks-to-Open), Clean Rooms for privacy-preserving collaboration where neither side sees the other's raw data, and Lakehouse Federation for querying external systems through Unity Catalog with governed permissions and connection-level credentials.",
    ],
    rememberThis:
      "Auto Loader is for files landing in cloud storage; Lakeflow Connect is for CDC out of a relational database; Lakeflow Pipelines is where the incremental CDC lands. Match the tool to the source, not to the format.",
    mnemonics: [
      {
        title: "The three ingestion tools — “Files, databases, pipelines”",
        text: "Files in cloud storage → Auto Loader (incremental, exactly-once file discovery). Relational database changes → Lakeflow Connect (CDC from the transaction log). The pipeline that lands and transforms them → Lakeflow Pipelines into Delta or Iceberg.",
      },
      {
        title: "Sharing — “Share the table, not the data”",
        text: "OpenSharing (Delta Sharing) shares a table without copying the data — the recipient reads it live. Clean Rooms go further: both sides run queries on combined data without either seeing the other's raw rows.",
      },
      {
        title: "Federation — “Query it where it lives”",
        text: "Lakehouse Federation lets you query an external system (PostgreSQL, MySQL, SQL Server, and others) from Databricks through Unity Catalog, with UC permissions and connection-level credentials — no copy, no pipeline, governed access.",
      },
    ],
    traps: [
      "Reaching for a full reload when the source supports CDC — Lakeflow Connect reads the database log, so only changed rows move; a nightly full extract wastes the feature and the window.",
      "Confusing Auto Loader with a batch file reader. Auto Loader tracks processed files and discovers new ones incrementally — that is what makes it streaming-capable, not the file format.",
      "Sharing data by copying it to the partner. OpenSharing exists precisely so you do not copy — the recipient reads the live table, and you can revoke access in one place.",
      "Treating a Clean Room like a shared table. In a Clean Room neither party sees the other's raw data — only the agreed query results leave the room.",
      "Forgetting governance on federated sources. Lakehouse Federation still goes through Unity Catalog — permissions and connection credentials apply, and an ungoverned connection is a security finding, not a shortcut.",
    ],
    formulas: [
      { name: "Ingestion tool choice", formula: "Cloud files → Auto Loader · Relational CDC → Lakeflow Connect · Landing + transform → Lakeflow Pipelines (Delta / Iceberg target)", note: "Match the tool to the source system, not the file format." },
      { name: "Sharing choice", formula: "Live table access → OpenSharing (Delta Sharing) · Joint analysis, raw data hidden → Clean Room · Query external system in place → Lakehouse Federation", note: "Copying data to share it is the answer the exam is testing against." },
      { name: "CDC targets", formula: "Lakeflow Pipelines CDC → Delta or Iceberg target tables", note: "Incremental CDC lands into Delta or Iceberg — the target format is part of the design." },
    ],
    concepts: [
      { level: "easy", title: "Auto Loader — files, incrementally", text: "Auto Loader discovers new files in cloud storage incrementally and tracks what it has already processed, so each file is ingested once and re-runs do not re-ingest. It is the tool for files landing in storage, in formats from Delta and Parquet to JSON, CSV, and binary. The source is files — not a live database." },
      { level: "medium", title: "Lakeflow Connect — CDC from the database log", text: "Lakeflow Connect captures row-level changes from a relational database's log — SQL Server, MySQL, and PostgreSQL — so only changed rows move, continuously, instead of nightly full extracts. Use it when the source is a live database and the goal is incremental freshness. The pipeline that lands those changes is Lakeflow Pipelines, into Delta or Iceberg." },
      { level: "hard", title: "Clean Room vs OpenSharing — who sees the raw rows", text: "OpenSharing shares a live table the recipient reads, with no copy made and access revocable in one place — the recipient sees the data. A Clean Room runs agreed queries over combined data with neither side seeing the other's raw rows; only the results leave. The trap is treating them as interchangeable: sharing a table exposes it, while a Clean Room is the pattern for joint analysis without exposure." },
    ],
  },
  {
    id: "db-manipulation",
    name: "Data Manipulation",
    short: "Manipulation",
    weight: "12%",
    weightNote: "Exam guide, Oct 9, 2026",
    questions: "7 of 60",
    hours: "~12 hrs of ~100",
    summary: [
      "Manipulation is the transformation layer: window functions, joins, and aggregations at scale in Spark SQL and PySpark, semi-structured data with the VARIANT type, AI functions inside pipelines, and data quality expectations that decide what happens to bad records.",
      "Window functions are the exam's favourite way to test scale thinking — a ROW_NUMBER or running total that works on a laptop can shuffle terabytes if the partitioning is wrong. The correct answer usually respects the partition: rank within the group you actually need, and avoid a window with no PARTITION BY on a large table.",
      "VARIANT is the modern answer to semi-structured data: store JSON natively, query it with parse_json and variant_get, and cast only the fields you need. AI functions like ai_query bring model inference into the pipeline itself — enrichment and classification without leaving SQL — and expectations in Lakeflow Pipelines let you quarantine, drop, or fail on bad records instead of letting them poison the gold layer.",
    ],
    rememberThis:
      "Bad records need a decision, not a hope: expectations in Lakeflow Pipelines quarantine, drop, or fail — and the choice depends on whether the downstream can tolerate the loss or the delay.",
    mnemonics: [
      {
        title: "Expectations — “Quarantine, drop, or fail”",
        text: "On violation, an expectation can warn, drop the bad rows, quarantine them for inspection, or fail the pipeline. Fail is for data the downstream cannot live without; quarantine is for data someone needs to look at; drop is for data nobody will miss.",
      },
      {
        title: "VARIANT — “Store JSON, query fields”",
        text: "VARIANT stores semi-structured data natively — no shredding into columns up front. parse_json turns a string into VARIANT; variant_get pulls a field out, casting only what you need.",
      },
      {
        title: "Window functions — “Partition first”",
        text: "A window without PARTITION BY puts all rows on one partition — a shuffle bottleneck at scale. Partition by the group you are ranking within, and the work spreads out.",
      },
    ],
    traps: [
      "Writing a window function with no PARTITION BY on a large table — everything lands on one partition and the job crawls. Partition by the grouping the question actually needs.",
      "Shredding JSON into columns before you know which fields matter. VARIANT lets you store the document and extract fields lazily — parse_json and variant_get are the tools.",
      "Letting bad records through silently. An expectation that only warns is not a control — if the gold layer must be clean, the expectation must drop, quarantine, or fail.",
      "Calling an external model API from a notebook when the pipeline needs inference at scale — ai_query runs inference inside the pipeline, in SQL, without a separate service.",
      "Joining two large tables without thinking about the join strategy. A broadcast join is only for a small side; a shuffle join on skewed keys is the classic performance trap.",
    ],
    formulas: [
      { name: "Expectation actions", formula: "Warn · Drop · Quarantine · Fail", note: "Fail = downstream cannot proceed without the data; quarantine = a human must inspect it; drop = safe to lose." },
      { name: "VARIANT access", formula: "parse_json(string) → VARIANT · variant_get(variant, 'path') → value", note: "Cast only the fields you query — do not shred the whole document." },
      { name: "Window shape", formula: "OVER (PARTITION BY <group> ORDER BY <key> ROWS/RANGE ...)", note: "PARTITION BY spreads the work; without it, one partition does everything." },
    ],
    concepts: [
      { level: "easy", title: "Expectation actions — warn, drop, quarantine, fail", text: "An expectation in Lakeflow Pipelines can warn, drop the bad rows, quarantine them for inspection, or fail the pipeline. Fail is for data the downstream cannot live without; quarantine is for data a human must look at; drop is for data nobody will miss. Warn on its own is not a control — if gold must be clean, the expectation must act." },
      { level: "medium", title: "VARIANT — store JSON, query fields lazily", text: "VARIANT stores semi-structured data natively, so a document's schema can evolve without a pipeline rewrite. parse_json turns a JSON string into a VARIANT value, and variant_get pulls a field out by path, casting only what a query needs. Use it when the incoming JSON changes often; shredding into fixed columns bakes the current schema into the pipeline." },
      { level: "hard", title: "Window without PARTITION BY — the single-task trap", text: "A window function with no PARTITION BY puts all rows on one partition, so one task does the whole ranking no matter how big the cluster is. The fix is to partition by the group the ranking actually needs — region, day, or category — so the work spreads out. The bottleneck is the partitioning, not the window function, and it only shows up at scale." },
    ],
  },
  {
    id: "db-monitoring",
    name: "Monitoring and Alerting",
    short: "Monitoring",
    weight: "10%",
    weightNote: "Exam guide, Oct 9, 2026",
    questions: "6 of 60",
    hours: "~10 hrs of ~100",
    summary: [
      "Monitoring is observability for pipelines: system tables for billing, compute, access, and Lakeflow; pipeline event logs for health and data quality; the Jobs UI and Jobs API for run status and performance; and Lakehouse alerts for the things that need a human — cost, quality, anomalies, and audit events.",
      "System tables are the first place to look. The billing tables answer 'what is this costing and who is spending it'; the compute tables answer 'which clusters and warehouses are running and for how long'; the access tables answer 'who touched what'. The exam tests which table answers which question — and that the tables themselves are governed Unity Catalog objects, not free-for-all logs.",
      "Alerts close the loop: a Lakehouse alert watches a governed metric or a query result and fires when a condition is met — a data quality check failing, a cost threshold crossed, a SQL warehouse unhealthy, a Lakeflow Job branching unexpectedly. The alert is only as good as the metric it watches, so the exam asks what to monitor, not just how to set the alert up.",
    ],
    rememberThis:
      "Billing tables answer cost, compute tables answer usage, access tables answer who-did-what — and an alert watches a metric, so pick the metric first and the alert second.",
    mnemonics: [
      {
        title: "System tables — “Billing, compute, access, Lakeflow”",
        text: "Billing = cost and spend by user and workspace. Compute = clusters, warehouses, runtimes. Access = who touched which object. Lakeflow = pipeline and job runs. Four families, four questions — match the table to the question.",
      },
      {
        title: "Event logs — “The pipeline's diary”",
        text: "Pipeline event logs record every run, expectation result, and error in order. When a pipeline is unhealthy or data quality drops, the event log is where you find out why — before you touch the code.",
      },
      {
        title: "Alerts — “Metric first, alert second”",
        text: "A Lakehouse alert fires on a condition over a governed metric or query result. If the metric is wrong, the alert is wrong — define what 'bad' means before you define the alert.",
      },
    ],
    traps: [
      "Querying raw logs when a system table already answers the question — billing, compute, and access tables are queryable SQL tables, and the exam expects you to use them.",
      "Setting an alert on a raw count instead of a governed metric. A count without a definition drifts; a governed business metric is stable and auditable.",
      "Checking the Jobs UI for pipeline health when the pipeline event log is the source — the Jobs UI shows runs, the event log shows why a run behaved the way it did, including expectation failures.",
      "Monitoring cost only at the workspace level. Billing system tables break cost down by user, cluster, and job — the exam asks who is spending, not just how much.",
      "Treating an alert as monitoring. An alert is a notification; monitoring is the ongoing view of cost, health, and quality that the alert draws on.",
    ],
    formulas: [
      { name: "System table families", formula: "Billing → cost · Compute → usage · Access → audit · Lakeflow → pipeline/job runs", note: "Match the family to the question being asked." },
      { name: "Pipeline health sources", formula: "Event logs → why it behaved that way · Jobs UI/API → run status and performance · Lakehouse alerts → fire on conditions", note: "The event log is the diagnostic source; the Jobs UI is the status source." },
      { name: "Alert targets", formula: "Cost · Data quality · Anomalies · SQL warehouse health · Audit/security events · Job branching", note: "Lakehouse alerts cover governed metrics, quality signals, and operational health — not just failures." },
    ],
    concepts: [
      { level: "easy", title: "System tables — four families, four questions", text: "Billing tables answer cost and spend by user and workspace; compute tables answer which clusters and warehouses ran and for how long; access tables answer who touched which object; Lakeflow tables answer pipeline and job runs. Each family answers one kind of question — match the table to the question being asked." },
      { level: "medium", title: "Pipeline event logs — the diagnostic source", text: "Pipeline event logs record every run, expectation result, and error in order — the pipeline's diary. When quality drops or row counts change silently, the event log shows why, while the Jobs UI only shows that the run completed. Status and behaviour are different questions answered by different sources." },
      { level: "hard", title: "Lakehouse alerts — metric first, alert second", text: "A Lakehouse alert fires on a condition over a governed metric or query result — cost, quality, anomalies, warehouse health, job branching, audit events. An alert on a raw count is weak because a count without a definition drifts; a governed metric has a fixed definition, an owner, and auditability. If the metric is wrong, the alert is wrong — define what 'bad' means before defining the alert." },
    ],
  },
  {
    id: "db-cost",
    name: "Cost & Performance Optimization",
    short: "Cost & perf",
    weight: "15%",
    weightNote: "Exam guide, Oct 9, 2026",
    questions: "9 of 60",
    hours: "~15 hrs of ~100",
    summary: [
      "Cost and performance is the second-biggest section, and it is where the exam separates people who have run pipelines in production from people who have only read about them. The ideas are concrete: managed tables and Predictive Optimization remove maintenance work, Liquid Clustering replaces manual tuning, deletion vectors change how deletes behave, caching helps repeated reads, and the query profile shows where the time actually goes.",
      "The central choice is how a table is physically organised. Partitioning, ZORDER, and Liquid Clustering all aim at the same thing — skipping data you do not need — but they differ in maintenance cost and flexibility. Liquid Clustering adapts as query patterns change and needs no manual re-tuning; ZORDER is a one-time sort that goes stale; partitioning is powerful but punishes you with small files if the cardinality is wrong. CLUSTER BY AUTO lets the system decide.",
      "When a query is slow, the query profile is the diagnostic tool, not a guess. It shows whether the bottleneck is data skipping, a join strategy, or a shuffle — and each has a different fix. Caching (Delta cache) helps only when the same data is read repeatedly; it does nothing for a query that scans new data every time.",
    ],
    rememberThis:
      "Liquid Clustering adapts to changing query patterns with no manual re-tuning; ZORDER is a fixed sort that goes stale. If the question mentions changing access patterns, the answer is Liquid Clustering.",
    mnemonics: [
      {
        title: "Organisation options — “Partition, ZORDER, Liquid”",
        text: "Partitioning = physical folders by column, great for low-cardinality filters, terrible for high-cardinality (small files). ZORDER = co-locate related columns, one-time sort, goes stale. Liquid Clustering = adaptive, re-clusters as patterns change, no manual tuning.",
      },
      {
        title: "Predictive Optimization — “The autopilot”",
        text: "Predictive Optimization (with Liquid Clustering) automatically runs OPTIMIZE and VACUUM where they pay off, on Unity Catalog managed tables. It removes the maintenance jobs you used to schedule by hand.",
      },
      {
        title: "Query profile — “Skipping, joins, shuffle”",
        text: "Slow query? Read the profile: poor data skipping (too much scanned), wrong join strategy (broadcast vs shuffle), or a shuffle (skew or a bad key). Each bottleneck has a different fix — the profile tells you which.",
      },
    ],
    traps: [
      "Partitioning a table by a high-cardinality column like user_id or timestamp — thousands of tiny files, slow metadata operations, and no skipping benefit. Partition on low-cardinality columns; cluster the rest.",
      "Running ZORDER once and assuming the table stays optimised. ZORDER is a point-in-time sort; new data arrives unsorted, so the benefit decays until you re-run it — Liquid Clustering does not have this problem.",
      "Enabling caching for a query that reads new data every time. Delta cache helps repeated reads of the same data; it cannot speed up a scan of data that has never been read.",
      "Choosing deletion vectors vs Liquid Clustering as if they were alternatives — they solve different problems. Deletion vectors make deletes and updates cheap by marking rows instead of rewriting files; Liquid Clustering organises data for skipping.",
      "Guessing at the bottleneck instead of reading the query profile. A shuffle problem and a skipping problem look the same from the outside (slow query) and have opposite fixes.",
    ],
    formulas: [
      { name: "Table organisation choice", formula: "Low-cardinality filter → partition · Stable sort order → ZORDER · Changing patterns / no tuning → Liquid Clustering (or CLUSTER BY AUTO)", note: "High-cardinality partition columns create the small-files problem." },
      { name: "Delta optimisation set", formula: "Predictive Optimization → auto OPTIMIZE + VACUUM · Liquid Clustering → adaptive layout · Deletion vectors → cheap deletes/updates", note: "Each solves a different problem — do not present one as the fix for another." },
      { name: "Performance diagnosis", formula: "Query profile → skipping efficiency · join strategy · shuffle size/skew", note: "Fix the bottleneck the profile shows, not the one you assume." },
    ],
    concepts: [
      { level: "easy", title: "Liquid Clustering vs ZORDER — fixed sort vs adaptive", text: "ZORDER is a one-time sort that co-locates related columns but goes stale as new data arrives unsorted. Liquid Clustering adapts as query patterns change and needs no manual re-tuning. When the question mentions changing access patterns, the answer is Liquid Clustering — or CLUSTER BY AUTO, which lets the system decide." },
      { level: "medium", title: "Predictive Optimization — the maintenance autopilot", text: "Predictive Optimization automatically runs OPTIMIZE and VACUUM on Unity Catalog managed tables where they pay off, based on observed usage. It removes the manual maintenance jobs teams used to schedule by hand. Combined with Liquid Clustering it also removes manual layout tuning — but it applies to managed tables, and it removes toil, not the need for SQL, quality checks, or access control." },
      { level: "hard", title: "Deletion vectors vs Liquid Clustering — different problems", text: "Deletion vectors make deletes and updates cheap by marking rows as deleted instead of rewriting whole files; Liquid Clustering organises data so queries skip what they do not need. They are not alternatives — a table can need both. The trap is presenting one as the fix for the other's problem, or assuming either one removes the need for compaction when deletes accumulate." },
    ],
  },
  {
    id: "db-security",
    name: "Ensuring Data Security and Compliance",
    short: "Security",
    weight: "8%",
    weightNote: "Exam guide, Oct 9, 2026",
    questions: "5 of 60",
    hours: "~8 hrs of ~100",
    summary: [
      "Security and compliance is the least-privilege section: Unity Catalog ACLs on securable objects, attribute-based access control with governed tags, column masks and row filters, anonymisation and pseudonymisation for confidential data, and a data purging strategy that satisfies retention and deletion law.",
      "ABAC is the scaling idea. Instead of granting access object by object, you tag data with governed attributes and write policies once — a row filter or column mask that follows the tag everywhere. When the question is about enforcing the same rule across hundreds of tables, the answer is ABAC with governed tags, not individual grants.",
      "The compliance half is about the data lifecycle: PII detection and masking enforced in the pipeline itself, across batch and streaming, and right-to-erasure deletes — GDPR's right to be forgotten — implemented with Delta Lake and Unity Catalog features. A delete that only removes the current row but leaves it in history or in a downstream copy is not a compliant delete.",
    ],
    rememberThis:
      "Least privilege is per-object; ABAC is the policy that scales it. When the rule must hold across hundreds of tables, govern the tag — do not write hundreds of grants.",
    mnemonics: [
      {
        title: "ABAC — “Tag once, enforce everywhere”",
        text: "Governed tags carry the attribute (e.g. 'contains PII'); ABAC policies attach row filters and column masks to the tag. Every table with the tag inherits the rule — one policy, hundreds of tables.",
      },
      {
        title: "Masking methods — “Hash, tokenize, suppress, generalize”",
        text: "Hashing replaces a value with a fixed digest; tokenization swaps it for a reversible stand-in; suppression removes it; generalization coarsens it (exact age → age band). Pick the method that preserves the analysis while hiding the person.",
      },
      {
        title: "Right to erasure — “Every copy, not just the row”",
        text: "A GDPR erasure must remove the person's data from the table, its history, and downstream copies. A DELETE on the current row alone leaves the data in Delta history and in gold tables — that is not compliant.",
      },
    ],
    traps: [
      "Granting access table by table when the requirement spans the estate — that is what ABAC and governed tags are for; individual grants do not scale and drift out of sync.",
      "Masking a column in one table and forgetting the same PII in the silver and gold layers — masking must be enforced in the pipeline, across batch and streaming, or the data leaks downstream.",
      "Treating a DELETE as an erasure. Delta keeps history, and downstream tables keep copies — a compliant purge must cover history and derived tables, or the data is still there.",
      "Confusing anonymisation with pseudonymisation. Pseudonymised data (tokenized, hashed with a key) can be re-identified and is still personal data under GDPR; truly anonymised data cannot be traced back to a person.",
      "Putting the PII check at the end of the pipeline. Detection and masking belong where the data enters — a late check means the raw PII already sat in bronze and silver.",
    ],
    formulas: [
      { name: "Access control ladder", formula: "Least-privilege ACLs (per object) → ABAC with governed tags (policy at scale) → Row filters + column masks (enforcement)", note: "Grants answer 'who can see this table'; ABAC answers 'who can see this kind of data, everywhere'." },
      { name: "Anonymisation methods", formula: "Hashing · Tokenization · Suppression · Generalization", note: "Tokenized/hashed data is pseudonymised (still personal data); only irreversible anonymisation escapes GDPR." },
      { name: "Compliant purge", formula: "DELETE current row + purge Delta history + purge downstream copies", note: "A row deleted from the current view but present in history is not erased." },
    ],
    concepts: [
      { level: "easy", title: "Least privilege — the minimum for the work", text: "Least privilege means granting only the minimum access needed for the work, on the specific securable objects involved — no more, no less. Full admin 'for now', copying a senior engineer's access, or granting at the catalog when only three tables are needed all violate it. Extra permissions are silent, growing risk, not convenience." },
      { level: "medium", title: "ABAC — tag once, enforce everywhere", text: "Governed tags carry an attribute such as 'contains PII'; ABAC policies attach row filters and column masks to the tag, and every table with the tag inherits the rule. When a rule must hold across hundreds of tables, govern the tag — individual grants do not scale and drift out of sync. One policy, hundreds of tables." },
      { level: "hard", title: "Right to erasure — every copy, not just the row", text: "A GDPR erasure must remove the person's data from the current rows, from Delta history, and from downstream copies such as gold tables. A DELETE on the current row alone leaves the data in history and in derived tables — that is not compliant. Pseudonymised data is still personal data under GDPR, because a keyed hash or token can be reversed; only truly anonymised data, with the link irreversibly destroyed, escapes that." },
    ],
  },
  {
    id: "db-governance",
    name: "Data Governance",
    short: "Governance",
    weight: "5%",
    weightNote: "Exam guide, Oct 9, 2026",
    questions: "3 of 60",
    hours: "~5 hrs of ~100",
    summary: [
      "Governance is the smallest section — one question in twenty — but it underpins the security section: Unity Catalog tags and comments as metadata, and the permission inheritance model that decides who can do what, where.",
      "Tags and comments are how data becomes discoverable. A tag like 'pii' or 'finance-owned' on a table or column tells the next engineer what the data is and who owns it, without opening the table. Comments carry the human explanation — what the column means, how it is calculated, what not to use it for. The exam treats both as governance mechanisms, not decoration.",
      "Permission inheritance is the model to learn cold: permissions granted on a catalog flow down to its schemas, and from schemas to tables and views, unless overridden lower down. If you know the inheritance chain, you can predict the effective permission on any object — and spot why someone can see a table they were never granted directly.",
    ],
    rememberThis:
      "Permissions flow down: catalog → schema → table. A grant at the top reaches everything below it unless something lower down overrides it.",
    mnemonics: [
      {
        title: "Inheritance — “Down the tree”",
        text: "Catalog → schema → table → view. A permission granted at any level flows to everything below it. To find someone's effective access on a table, walk up the tree and collect every grant.",
      },
      {
        title: "Tags vs comments — “Machine vs human”",
        text: "Tags are structured metadata machines can act on (policies, discovery, ABAC). Comments are human explanations of what the data means. Both improve discoverability; only tags drive automation.",
      },
      {
        title: "Discoverability — “Find it before you use it”",
        text: "A governed catalog answers three questions before anyone queries: what is this data, who owns it, and may I use it? Tags and comments are how the catalog answers them.",
      },
    ],
    traps: [
      "Granting access at the table level when the requirement is estate-wide — inheritance means a catalog or schema grant covers everything below it; table-level grants are for exceptions.",
      "Treating tags as decoration. Tags are governed metadata: ABAC policies, discovery, and compliance reporting all read them. An untagged PII column is a governance gap.",
      "Forgetting that inheritance flows down, not up. A grant on a schema gives access to its tables, but a grant on one table gives nothing to its siblings.",
      "Writing a comment and calling it documentation. Comments help humans; only tags and formal metadata feed discovery, lineage, and policy.",
      "Assuming a deny at a lower level overrides a grant above it without checking. Unity Catalog resolves effective permissions through the inheritance chain — work the chain, do not guess.",
    ],
    formulas: [
      { name: "Permission inheritance", formula: "Catalog → Schema → Table / View", note: "Grants flow down the tree; effective access on an object is the union of grants on it and everything above it." },
      { name: "Metadata types", formula: "Tags = structured, machine-readable · Comments = human-readable explanation", note: "Tags drive policies and discovery; comments drive understanding." },
      { name: "Discoverability check", formula: "What is it? (tag) · Who owns it? (tag/owner) · May I use it? (permissions)", note: "If the catalog cannot answer all three, the data is not governed." },
    ],
    concepts: [
      { level: "easy", title: "Permission inheritance — down the tree", text: "Catalog → schema → table → view. A permission granted at any level flows to everything below it, including objects created after the grant was made. To find someone's effective access on a table, walk up the tree and collect every grant — the effective permission is the union of all of them." },
      { level: "medium", title: "Tags vs comments — machine vs human", text: "Tags are structured, machine-readable metadata: ABAC policies, discovery, and compliance reporting all read them. Comments are human explanations of what data means or how it is calculated. Both improve discoverability, but only tags drive automation — a comment is not a policy." },
      { level: "hard", title: "The untagged column — a governance gap", text: "An untagged PII column is invisible to the governance machinery: ABAC policies keyed on tags do not apply to it, discovery tools do not flag it, and audits miss it. The masking rules exist but do not reach the data, so the column is effectively ungoverned. The trap is assuming a rule written for a tag protects data that was never tagged — governance only works when the metadata that drives it is complete." },
    ],
  },
  {
    id: "db-debugging",
    name: "Debugging and Deploying",
    short: "Debugging",
    weight: "10%",
    weightNote: "Exam guide, Oct 9, 2026",
    questions: "6 of 60",
    hours: "~10 hrs of ~100",
    summary: [
      "Debugging and deploying is the production-operations section: find the failure with the Spark UI, cluster logs, system tables, and query profiles; fix the run with job repairs and parameter overrides; and ship changes with Declarative Automation Bundles and Git folders.",
      "Diagnosis has an order. The Spark UI shows the stages and tasks — a skewed stage or a single long task points at the data, not the code. Cluster logs show the errors the UI summarises. System tables show the history — was this run slower than the last ten, or has it always been this way? The query profile shows the plan. The exam asks which source answers which question.",
      "Deployment is bundles and Git. A Declarative Automation Bundle packages notebooks, jobs, and pipelines as code and deploys them the same way every time; Git folders connect a workspace to a repository so notebooks and code move through branches and CI/CD instead of by hand. A repair run re-runs only the failed tasks — never the whole job — and a parameter override fixes the run without editing the definition.",
    ],
    rememberThis:
      "Repair, don't rerun: a failed job is fixed with a repair run of the failed tasks and a parameter override — re-running the whole job wastes the work that already succeeded.",
    mnemonics: [
      {
        title: "Diagnosis order — “UI, logs, tables, profile”",
        text: "Spark UI = which stage is slow or skewed. Cluster logs = what errored. System tables = is this new or normal. Query profile = what the plan did. Four sources, four different answers — use them in order.",
      },
      {
        title: "Bundles — “Deploy the definition, not the notebook”",
        text: "A Declarative Automation Bundle is the deployment unit: jobs, pipelines, and notebooks declared as code, validated, and deployed identically to every environment. Editing a job by hand in the UI is the thing bundles replace.",
      },
      {
        title: "Repair runs — “Failed tasks only”",
        text: "A repair run re-runs only the tasks that failed, with the option to override parameters. The successful tasks keep their results — re-running the whole job throws that work away.",
      },
    ],
    traps: [
      "Re-running an entire failed job instead of repairing it. Repair runs re-run only the failed tasks — a full re-run repeats successful work and can double-write downstream tables.",
      "Reading the Spark UI's total time and blaming the code. A single long task in an otherwise fast stage is data skew, not slow code — the fix is in the data or the partitioning, not the logic.",
      "Editing a job in the UI to fix a bad parameter. Parameter overrides exist for exactly this — the definition stays clean and the fix is visible in the run history.",
      "Deploying notebooks by copying them between workspaces. Git folders sync workspace content with a repository, so deployments go through branches, review, and CI/CD — copy-paste has no history and no rollback.",
      "Debugging from the error message alone. The message says what failed; the Spark UI, logs, and system tables say why — and the exam asks for the why.",
    ],
    formulas: [
      { name: "Diagnosis order", formula: "Spark UI → Cluster logs → System tables → Query profile", note: "Each source answers a different question; the UI shows where, the logs show what, the tables show whether it is new, the profile shows how." },
      { name: "Failed run fix", formula: "Repair run (failed tasks only) + parameter override", note: "Never re-run the whole job when a repair run will do." },
      { name: "Deployment path", formula: "Git folders (source) → Bundle validate → Bundle deploy (per environment)", note: "The bundle is the deployment unit; the Git folder is the source of truth." },
    ],
    concepts: [
      { level: "easy", title: "Repair runs — failed tasks only", text: "A repair run re-runs only the tasks that failed, with the option to override parameters for that run. The successful tasks keep their results. Re-running the whole job repeats successful work and can double-write downstream tables — repair, don't rerun." },
      { level: "medium", title: "Diagnosis order — UI, logs, tables, profile", text: "Spark UI shows which stage is slow or skewed; cluster logs show what errored; system tables show whether the slowness is new or a trend; the query profile shows what the plan did — skipping, join strategy, shuffle. Each source answers a different question, and the order matters: where, what, whether it is new, and how." },
      { level: "hard", title: "Bundles vs Git folders — what each owns", text: "Git folders sync the workspace with a repository, so code moves through branches, review, and CI/CD — they own the source of truth and the history. A Declarative Automation Bundle declares jobs, pipelines, and notebooks as code, validates the definition, and deploys it identically to each environment — it owns the repeatable deployment. The trap is deploying by copying notebooks between workspaces: no history, no review, no rollback, and no way to say which version is live." },
    ],
  },
  {
    id: "db-modeling",
    name: "Data Modeling",
    short: "Modeling",
    weight: "5%",
    weightNote: "Exam guide, Oct 9, 2026",
    questions: "3 of 60",
    hours: "~5 hrs of ~100",
    summary: [
      "Modeling is the smallest section alongside governance — one question in twenty — and it asks how to lay out tables for analytical workloads: partition by grain, cluster by access pattern, keep file sizes balanced through compaction, and choose the right object for pre-computed results.",
      "Table layout is a physical design decision. Partitioning maps to the data's grain — the level each row represents — and to the filters queries actually use. Clustering aligns with relationship access patterns: columns that are filtered or joined together should be co-located. File sizes need balancing through compaction: too many small files and metadata operations dominate; too few huge files and skipping stops working.",
      "The dimensional half is about pre-computation. A materialized view holds pre-computed aggregations that refresh incrementally; a Unity Catalog metric view holds a governed, reusable metric definition — one definition of revenue, used everywhere, instead of five slightly different ones in five dashboards. The exam tests which object fits which need.",
    ],
    rememberThis:
      "Partition by grain and by the filters queries use; cluster by the columns that are filtered or joined together; and one governed metric definition beats five dashboards that disagree.",
    mnemonics: [
      {
        title: "Layout — “Grain, access, size”",
        text: "Partition by the grain (what one row is) and the filters used. Cluster by access patterns (what is filtered and joined together). Compact to balance file sizes. Three decisions, in that order.",
      },
      {
        title: "Materialized vs metric view — “Results vs definition”",
        text: "A materialized view stores pre-computed results (the numbers). A metric view stores a governed definition (the formula) — every dashboard that uses it computes the same number the same way.",
      },
      {
        title: "File sizes — “Not too small, not too big”",
        text: "Too many small files: metadata overhead dominates every query. Too few huge files: data skipping cannot help. Compaction (OPTIMIZE) rebalances toward the middle.",
      },
    ],
    traps: [
      "Partitioning by a column nobody filters on. Partitioning only helps queries that filter on the partition column — partition by grain and by real filter patterns.",
      "Using a materialized view where a metric view belongs. If the need is one consistent definition of a metric across dashboards, that is a metric view; a materialized view stores results, not definitions.",
      "Ignoring file sizes after heavy ingestion. Streaming and CDC write many small files; without compaction, query performance degrades even though the data is correct.",
      "Modelling the gold layer as a copy of silver. Gold is dimensional and aggregated for a purpose — a gold table that mirrors silver adds cost without adding value.",
      "Clustering by a column used in one report. Clustering should follow the dominant access pattern across the workload, not a single query.",
    ],
    formulas: [
      { name: "Table layout", formula: "Partition by grain + filters · Cluster by access pattern · Compact for balanced files", note: "Three decisions in order; each answers a different question." },
      { name: "Pre-computation choice", formula: "Pre-computed results → Materialized view · Governed reusable definition → Metric view", note: "Results vs definition — the need decides the object." },
      { name: "File balance", formula: "Too small → metadata overhead · Too large → no skipping · OPTIMIZE compacts toward the middle", note: "Compaction is maintenance, not a one-time fix." },
    ],
    concepts: [
      { level: "easy", title: "Layout — grain, access, size", text: "Partition by the grain (what one row is) and by the low-cardinality columns queries actually filter on. Cluster by the access pattern — the columns filtered or joined together. Compact with OPTIMIZE to balance file sizes. Three decisions, in that order." },
      { level: "medium", title: "Materialized view vs metric view — results vs definition", text: "A materialized view stores pre-computed results — the numbers, maintained incrementally — for dashboards that must avoid scanning billions of rows. A metric view stores a governed, reusable definition — the formula — so every dashboard computes the same number the same way. If five dashboards disagree on a metric, the fix is a metric view, not more pre-computed results." },
      { level: "hard", title: "The small-files trap — maintenance, not a one-time fix", text: "Streaming and CDC writes create many small files, and every query then pays the metadata cost of listing and opening them — performance degrades even though the data is correct. OPTIMIZE compaction rewrites small files into balanced ones, but it is maintenance, not a one-off: writes keep creating small files, so the imbalance returns unless compaction runs regularly. Clustering does not compact, and partitioning by a high-cardinality column makes the problem worse." },
    ],
  },
];

export const DATABRICKS_FACTS: SecurityFacts = {
  structure:
    "60 scored multiple-choice questions in 2 hours, in a linear format — you can move back and change answers, so pace yourself at about 2 minutes per question. Databricks may include unscored questions that do not affect your score; the time limit already allows for them. Delivered online proctored or at a test centre, year-round.",
  format:
    "Databricks does not publish a passing score — it is set statistically and can change when questions change, so there is no fixed percentage of correct answers to aim at. This app's 70% practice target is a study yardstick only, not an official figure.",
  fees:
    "Exam fee US$200, plus applicable taxes. The previous version of this exam cost US$300 — the fee dropped when the new version launched on October 9, 2026.",
  scheduling:
    "Register and schedule through Databricks certification (Webassessor); online proctored or at a test centre, year-round. No prerequisite — but Databricks highly recommends the related training and about one year of hands-on data engineering on Databricks.",
  eligibility:
    "No prerequisites and no experience requirement to sit the exam. Databricks highly recommends about one year of hands-on experience in the data engineering tasks in the exam outline, plus the related training (Advanced Data Engineering with Databricks).",
  endorsement:
    "No separate endorsement or application step — the certification is awarded when you pass the exam.",
  maintenance:
    "Valid for 2 years. To recertify, take the current live exam again. Databricks does not publish a CPE-hours requirement for this certification.",
  passRates:
    "Databricks does not publish pass rates or a passing score for this exam.",
  outlineNote:
    "The current exam was published October 9, 2026, replacing the five-domain version (pipeline design, incremental processing, governance, performance, monitoring). The exam guide lists 9 sections; the Databricks exam page lists the same content as 10 sections, splitting Data Sharing and Federation out of Data Ingestion & Acquisition, with slightly different weights. The objectives are the same either way. Section question counts are the weight applied to 60 questions and add to 60.",
};

