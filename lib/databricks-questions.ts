// 135 ORIGINAL practice questions written for this app.
// They are not Databricks questions and are not copied from any source.
// The official exam guide (Oct 9, 2026) is a topic guide only.

import type { Question } from "./questions";

export const DATABRICKS_QUESTIONS: Question[] = [
  // ---- Developing Code for Data Processing (1–15) ----
  {
    id: 1,
    topic: "db-code",
    topicName: "Code",
    question:
      "A factory streams temperature readings from 2,000 sensors into a Lakeflow Pipeline. A dashboard shows hourly average temperature per production line, and corrected readings sometimes arrive hours late — the hourly average must include them. Which object should hold the dashboard's aggregate?",
    options: [
      "A streaming table, because it processes each reading exactly once and is the lowest-cost option.",
      "A temporary view, because it always reflects the latest data at query time.",
      "A materialized view, because it incrementally maintains the full aggregate and reflects late-arriving changes.",
      "A streaming table with a foreachBatch merge, because materialized views cannot aggregate.",
    ],
    answer: 2,
    explanation:
      "A streaming table processes each row once and cannot re-state history, so late corrections would never reach the average. A materialized view incrementally maintains the full result and can be refreshed on a schedule, so corrected readings flow into the aggregate. The deciding factor is late-arriving changes to history — whenever the question mentions them, the answer is the materialized view.",
  },
  {
    id: 2,
    topic: "db-code",
    topicName: "Code",
    question:
      "A retailer syncs customer records from its CRM into a Delta table with AUTO CDC. Compliance audits require the team to reconstruct any customer's address as it was on any past date. Which SCD type should the pipeline use?",
    options: [
      "SCD Type 2, because it keeps a new row per change and preserves history.",
      "SCD Type 1, because it overwrites the old address and keeps the table small.",
      "SCD Type 1, because AUTO CDC only supports Type 1 for CRM sources.",
      "Neither — AUTO CDC cannot track changes to a customer dimension.",
    ],
    answer: 0,
    explanation:
      "SCD Type 2 (stored_as_scd_type = 2) writes a new row for each change, so the full history is preserved and any past state can be reconstructed. SCD Type 1 overwrites the old value, destroying the history the audit needs. Whenever the scenario requires an audit trail or point-in-time reporting, the answer is Type 2.",
  },
  {
    id: 3,
    topic: "db-code",
    topicName: "Code",
    question:
      "A notebook installs a PyPI package cleanly on a classic cluster, but the same install fails on serverless compute with a dependency error. What is the most likely cause?",
    options: [
      "Serverless compute cannot install any external libraries.",
      "The package is not compatible with Python at all.",
      "A dependency conflict or installation failure specific to the serverless environment.",
      "The notebook's code has a syntax error that only appears on serverless.",
    ],
    answer: 2,
    explanation:
      "Library installs behave differently across environments — serverless, pipeline, and bundle-deployed environments each resolve dependencies their own way. A package that works on a classic cluster but fails on serverless points at a dependency conflict or an installation failure in that environment, not at the code. Check the environment and the dependency tree before rewriting anything.",
  },
  {
    id: 4,
    topic: "db-code",
    topicName: "Code",
    question:
      "A pipeline must read clickstream events and write each batch to a legacy fraud API that only accepts HTTP calls — a sink Lakeflow Pipelines does not offer. Which approach should the engineer choose?",
    options: [
      "A Lakeflow Pipeline with a streaming table, because it handles any sink.",
      "A materialized view, because it refreshes on a schedule.",
      "Spark Structured Streaming with foreachBatch, because it allows custom per-batch write logic.",
      "A Lakeflow Job with an If/Else condition, because control flow replaces custom sinks.",
    ],
    answer: 2,
    explanation:
      "Structured Streaming is the lower-level API, and foreachBatch lets you run arbitrary code — including an HTTP call — on each micro-batch. Lakeflow Pipelines is declarative and only supports its built-in sinks, so a custom sink is the reason to drop down to Structured Streaming. The exam tests this boundary: declarative pipelines for standard flows, Structured Streaming when you need custom logic.",
  },
  {
    id: 5,
    topic: "db-code",
    topicName: "Code",
    question:
      "A Structured Streaming query aggregates events by event-time hour. Events can arrive up to 2 hours late, and the team wants to bound how much state the query keeps. Which setting does that?",
    options: [
      "Setting the output mode to complete, which rewrites the whole result each time.",
      "Disabling checkpoints, which stops the query from storing state.",
      "Setting a watermark of 2 hours, which drops state older than the watermark.",
      "Setting a trigger interval of 2 hours, which delays processing until events arrive.",
    ],
    answer: 2,
    explanation:
      "A watermark is the line in event time before which data is considered late: state older than the watermark is dropped, which bounds state growth. Two hours matches the lateness the business tolerates. The trade-off is real — data arriving after the watermark is silently ignored — so the watermark must match the actual lateness, not an arbitrary value.",
  },
  {
    id: 6,
    topic: "db-code",
    topicName: "Code",
    question:
      "A Lakeflow Job should run a notification task only when the previous task found new fraud alerts, and run a cleanup task for each affected region. Which control-flow operators does the job need?",
    options: [
      "A For Each loop only — conditions are not supported in Lakeflow Jobs.",
      "An If/Else condition for the notification and a For Each loop for the per-region cleanup.",
      "An If/Else condition only — loops are not supported in Lakeflow Jobs.",
      "Neither — control flow must be implemented in a separate notebook.",
    ],
    answer: 1,
    explanation:
      "Lakeflow Jobs support both operators: If/Else conditions branch on a value (such as whether new alerts were found) and For Each loops repeat a task over a list (such as the affected regions). The two operators answer different needs — a condition decides whether to run, a loop decides how many times — and this job needs both.",
  },
  {
    id: 7,
    topic: "db-code",
    topicName: "Code",
    question:
      "A team needs a string-cleaning function usable from SQL in notebooks, from Databricks SQL warehouses, and from other workspaces — with access governed by Unity Catalog. What should they build?",
    options: [
      "A temporary view with the cleaning logic inlined.",
      "A Python function defined inside one notebook.",
      "A Pandas UDF defined inside one notebook.",
      "A SQL user-defined function registered in Unity Catalog.",
    ],
    answer: 3,
    explanation:
      "A SQL UDF registered in Unity Catalog is a governed, reusable object: it can be called from SQL anywhere the caller has permission, including warehouses and other workspaces. A function defined inside a notebook only exists in that notebook's session. Unity Catalog functions are the answer whenever the question asks for reuse plus governance.",
  },
  {
    id: 8,
    topic: "db-code",
    topicName: "Code",
    question:
      "A team is moving a pipeline into a Declarative Automation Bundle. Their Python code is a single large notebook with shared helpers copied into each cell. What is the best first step?",
    options: [
      "Split the helpers into a modular Python package (src layout) the bundle can install and import.",
      "Deploy the notebook as it is — bundles accept any notebook unchanged.",
      "Convert the notebook to SQL, because bundles only deploy SQL.",
      "Remove the helpers entirely, because bundles cannot include shared code.",
    ],
    answer: 0,
    explanation:
      "Bundles are built for modular Python project structures: shared code lives in a package (typically src/) that the bundle installs, so notebooks and jobs import it instead of copying it. A single notebook with pasted helpers cannot be tested, reused, or deployed cleanly. The exam tests this as a design principle — modular structure first, deployment second.",
  },
  {
    id: 9,
    topic: "db-code",
    topicName: "Code",
    question:
      "An engineer writes a unit test for a transformation that renames columns and filters out test orders. Which assertion checks that the transformation produced exactly the expected rows and schema?",
    options: [
      "assertSchemaEqual, because it compares the rows as well as the schema.",
      "A row count check, because the schema never changes in a transformation.",
      "assertDataFrameEqual, because it compares both the data and the schema.",
      "A visual inspection of the output, because automated assertions cannot check DataFrames.",
    ],
    answer: 2,
    explanation:
      "assertDataFrameEqual compares the full DataFrame — rows and schema — against an expected DataFrame, so it catches both a wrong filter and a wrong column. assertSchemaEqual only checks the schema, and a row count only checks the size. For a transformation test, the full comparison is the right assertion.",
  },
  {
    id: 10,
    topic: "db-code",
    topicName: "Code",
    question:
      "A Structured Streaming query failed when its driver node was lost, and the team restarted it. What combination guarantees the restarted query does not double-count results?",
    options: [
      "A watermark alone, because it drops late data.",
      "An output mode of complete, because it rewrites the whole result.",
      "A For Each loop, because it processes each batch exactly once by itself.",
      "A checkpoint location plus the correct output mode, so the query resumes from its last committed offset with exactly-once semantics.",
    ],
    answer: 3,
    explanation:
      "Checkpoints record the query's progress (offsets and state), so a restart resumes where it left off instead of reprocessing. Combined with the right output mode, that gives fault-tolerant exactly-once recovery. A watermark bounds state but does not record progress; output mode alone cannot resume a failed query.",
  },
  // ---- Developing Code, free-text (11–15) ----
  {
    id: 11,
    topic: "db-code",
    topicName: "Code",
    type: "free",
    question:
      "A payments team needs two things from one pipeline: real-time alerts on each individual transaction as it arrives, and a daily total per merchant that must include corrected transactions arriving days late. Explain which Lakeflow object serves each need and why.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "The real-time alerts need a streaming table: it processes each transaction exactly once as it arrives, with low latency, and alerts are append-only — a transaction is either alerted on or not. The daily merchant total needs a materialized view: it incrementally maintains the full aggregate, refreshes on a schedule, and reflects late-arriving corrections to prior days, which a streaming table cannot do because it processes each row once and cannot re-state history.",
    keyPoints: [
      "Streaming table for the alerts: exactly-once, low latency, append-only per-row processing",
      "Materialized view for the daily total: full result maintained incrementally, refreshed on schedule",
      "Late corrections decide it: only the materialized view reflects changes to history",
    ],
  },
  {
    id: 12,
    topic: "db-code",
    topicName: "Code",
    type: "free",
    question:
      "A customer dimension is loaded with AUTO CDC. The business wants to know each customer's plan as it was at the end of each quarter, for revenue reporting. Explain why SCD Type 1 is wrong here and what to use instead.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "SCD Type 1 overwrites the old value in place, so the previous plan is gone — there is no way to reconstruct what the customer's plan was at the end of last quarter. The reporting need is a point-in-time reconstruction, which requires SCD Type 2 (stored_as_scd_type = 2): each change writes a new row, the history is preserved, and the plan in force on any date can be read from the valid-from and valid-to dates.",
    keyPoints: [
      "Type 1 overwrites history, so past states cannot be reconstructed",
      "Type 2 keeps a new row per change with validity dates",
      "Point-in-time / audit reporting is the deciding requirement",
    ],
  },
  {
    id: 13,
    topic: "db-code",
    topicName: "Code",
    type: "free",
    question:
      "A streaming aggregation must survive a driver failure without double-counting and without keeping unbounded state. Explain the two mechanisms that together achieve this, and the trade-off in one of them.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Checkpoints record the query's offsets and state, so after a driver failure the query resumes from its last committed point instead of reprocessing — combined with the right output mode this gives exactly-once recovery. Watermarks bound the state: state older than the watermark is dropped, so memory does not grow forever. The trade-off is in the watermark — data arriving later than the watermark is silently dropped, so a watermark set too tight loses real data.",
    keyPoints: [
      "Checkpoints record offsets and state for resume after failure",
      "Checkpoint + output mode gives exactly-once recovery",
      "Watermarks bound state growth, but late data past the watermark is dropped",
    ],
  },
  {
    id: 14,
    topic: "db-code",
    topicName: "Code",
    type: "free",
    question:
      "A team is choosing between Lakeflow Pipelines and Spark Structured Streaming for a new ETL workload. Give two situations where Structured Streaming is the right choice despite Lakeflow Pipelines being the default.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Structured Streaming is the right choice when the workload needs custom logic the declarative pipeline cannot express — the classic case is foreachBatch, for example writing each micro-batch to a legacy API or a custom sink. It is also the choice when the team needs fine control over the streaming execution itself, such as custom state handling or a non-standard output path. Lakeflow Pipelines is the default for standard declarative ETL with expectations and CDC; Structured Streaming is the lower-level API you drop to when the declarative model cannot express what you need.",
    keyPoints: [
      "Custom sinks or per-batch logic via foreachBatch",
      "Fine control over streaming execution or state handling",
      "Lakeflow Pipelines is the default for standard declarative ETL",
    ],
  },
  {
    id: 15,
    topic: "db-code",
    topicName: "Code",
    type: "free",
    question:
      "A job that installs three PyPI packages runs fine on a classic cluster but fails on serverless compute. Describe the troubleshooting steps you would take, in order.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "First, read the actual install error — it usually names the conflicting package or the missing wheel. Second, check the dependency tree for version conflicts between the three packages and the serverless environment's pre-installed libraries. Third, verify the packages are reachable and compatible: PyPI access, wheel availability for the environment, and whether a pinned version or a local wheel resolves it. Only after the environment is ruled out should the code itself be suspected — an install failure is an environment problem until proven otherwise.",
    keyPoints: [
      "Read the install error first — it usually names the conflict",
      "Check dependency conflicts against the serverless environment's libraries",
      "Verify reachability and wheel compatibility, or pin versions / use a local wheel",
    ],
  },
  // ---- Data Ingestion & Acquisition (16–30) ----
  {
    id: 16,
    topic: "db-ingestion",
    topicName: "Ingestion",
    question:
      "New JSON files land in cloud storage every hour. The pipeline must pick up only the new files, exactly once, without re-reading the whole folder. Which tool should ingest them?",
    options: [
      "Lakeflow Connect, because it is the only incremental ingestion tool.",
      "A batch read of the whole folder on a schedule, because JSON has no streaming support.",
      "Auto Loader, because it discovers new files incrementally and tracks what it has processed.",
      "A Lakehouse Federation query, because the files live in cloud storage.",
    ],
    answer: 2,
    explanation:
      "Auto Loader is built for exactly this: it incrementally discovers new files in cloud storage and tracks processed files, so each file is ingested once and re-runs do not re-ingest. A batch read of the whole folder re-reads everything every time. Lakeflow Connect is for CDC from relational databases, not files, and Federation queries live systems rather than ingesting files.",
  },
  {
    id: 17,
    topic: "db-ingestion",
    topicName: "Ingestion",
    question:
      "A team must capture row-level changes from a PostgreSQL orders database into Delta, continuously, without nightly full extracts. Which capability should they use?",
    options: [
      "Auto Loader with a JSON source, because it handles database tables.",
      "Lakehouse Federation, because it queries PostgreSQL directly.",
      "OpenSharing, because it shares the PostgreSQL tables with Databricks.",
      "Lakeflow Connect, because it performs CDC ingestion from relational databases including PostgreSQL.",
    ],
    answer: 3,
    explanation:
      "Lakeflow Connect is the CDC ingestion capability for relational sources — SQL Server, MySQL, and PostgreSQL — reading changes from the database log so only changed rows move. Auto Loader ingests files, Federation queries the source in place without ingesting, and OpenSharing shares Delta tables rather than capturing database changes.",
  },
  {
    id: 18,
    topic: "db-ingestion",
    topicName: "Ingestion",
    question:
      "An incremental CDC pipeline built in Lakeflow Pipelines must land changed rows into the team's existing Iceberg tables. Is that supported?",
    options: [
      "No — Lakeflow Pipelines CDC only targets Delta tables.",
      "No — Iceberg tables can only be written by batch jobs.",
      "Yes — Lakeflow Pipelines supports CDC into Delta or Iceberg as the target table format.",
      "Yes — but only if the source is also Iceberg.",
    ],
    answer: 2,
    explanation:
      "Lakeflow Pipelines supports incremental CDC with either Delta or Iceberg as the target table format. The target format is a design choice in the pipeline, not a limitation — the same CDC flow lands into whichever format the team already uses.",
  },
  {
    id: 19,
    topic: "db-ingestion",
    topicName: "Ingestion",
    question:
      "A Databricks customer wants to share a live customer-segment table with a partner company that does not use Databricks. Which sharing approach fits?",
    options: [
      "OpenSharing Databricks-to-Databricks, because sharing requires both sides on Databricks.",
      "A nightly CSV export by email, because partners without Databricks cannot read shared tables.",
      "Lakehouse Federation, because it shares tables with non-Databricks systems.",
      "OpenSharing Databricks-to-Open, because it shares with recipients outside Databricks.",
    ],
    answer: 3,
    explanation:
      "OpenSharing (Delta Sharing) has two modes: Databricks-to-Databricks for recipients on the platform, and Databricks-to-Open for recipients outside it. A partner without Databricks needs Databricks-to-Open. The key benefit in both modes is that the recipient reads the live table — no copy is made, and access can be revoked in one place.",
  },
  {
    id: 20,
    topic: "db-ingestion",
    topicName: "Ingestion",
    question:
      "Two retailers want to analyse combined purchase behaviour to plan a joint promotion, but neither will expose its raw customer data to the other. Which capability fits?",
    options: [
      "OpenSharing, because both sides can read each other's tables directly.",
      "A Clean Room, because both sides can run agreed queries on combined data without seeing each other's raw rows.",
      "Lakehouse Federation, because it copies both datasets into one workspace.",
      "Auto Loader, because it ingests both retailers' files into one table.",
    ],
    answer: 1,
    explanation:
      "A Clean Room is the privacy-preserving collaboration pattern: both parties contribute data, agreed queries run over the combined data, and neither side sees the other's raw rows — only the query results leave the room. OpenSharing would expose the raw table, Federation queries data in place without that privacy boundary, and Auto Loader is an ingestion tool, not a collaboration pattern.",
  },
  {
    id: 21,
    topic: "db-ingestion",
    topicName: "Ingestion",
    question:
      "Analysts need to query a MySQL inventory system from Databricks without copying its data into the lakehouse, and access must be governed by Unity Catalog. What should the team configure?",
    options: [
      "Lakehouse Federation, with Unity Catalog permissions and connection-level credentials on the MySQL source.",
      "Auto Loader, because it can read MySQL tables as files.",
      "Lakeflow Connect, because it copies MySQL data continuously.",
      "A Clean Room, because MySQL data must stay private.",
    ],
    answer: 0,
    explanation:
      "Lakehouse Federation lets Databricks query an external system in place — no copy, no pipeline — and it is governed through Unity Catalog: UC permissions decide who can query, and connection-level credentials secure the connection. Lakeflow Connect would copy the data (CDC ingestion), Auto Loader reads files rather than databases, and a Clean Room is for joint analysis, not for querying a source system.",
  },
  {
    id: 22,
    topic: "db-ingestion",
    topicName: "Ingestion",
    question:
      "A Kafka topic carries order events that must land in a Delta bronze table within seconds, with exactly-once handling. Which ingestion design fits?",
    options: [
      "A batch job that reads the topic once a night, because Kafka has no streaming connector.",
      "Auto Loader pointed at the Kafka topic, because it discovers new events incrementally.",
      "A Lakeflow Pipeline streaming from Kafka into the bronze Delta table.",
      "A Lakehouse Federation query over the topic, because it avoids copying the events.",
    ],
    answer: 2,
    explanation:
      "A streaming Lakeflow Pipeline reading from Kafka lands events continuously into Delta with exactly-once semantics. Auto Loader ingests files from cloud storage, not message buses; Federation queries databases in place; and a nightly batch misses the seconds-level latency requirement entirely.",
  },
  {
    id: 23,
    topic: "db-ingestion",
    topicName: "Ingestion",
    question:
      "Product photos arrive as binary image files in cloud storage and must be catalogued with their metadata. Which ingestion statement is true?",
    options: [
      "Binary files cannot be ingested — only text formats are supported.",
      "Binary files must first be converted to Parquet by an external tool.",
      "Auto Loader can ingest binary files alongside Delta, Parquet, JSON, Iceberg, and CSV.",
      "Only Lakeflow Connect can ingest binary data, because it reads from storage logs.",
    ],
    answer: 2,
    explanation:
      "Ingestion pipelines in Databricks handle a range of formats including Delta Lake, Parquet, JSON, Iceberg, CSV, and Binary. Auto Loader can ingest binary files from cloud storage just as it ingests text formats — the format is not a barrier, and no external conversion step is needed.",
  },
  {
    id: 24,
    topic: "db-ingestion",
    topicName: "Ingestion",
    question:
      "A team is replacing nightly full extracts from its order database with incremental CDC. What is the main advantage of the CDC approach?",
    options: [
      "It copies more data, so downstream tables are always complete.",
      "It moves only changed rows, so the pipeline is faster, cheaper, and closer to real time.",
      "It removes the need for a bronze layer entirely.",
      "It works without any change-tracking on the source database.",
    ],
    answer: 1,
    explanation:
      "CDC reads the source's change log and moves only the rows that changed, instead of re-reading whole tables every night. That is faster, cheaper, and keeps the lakehouse much closer to the source — the whole point of incremental ingestion. It still needs the bronze layer for raw history, and it depends on the source exposing its changes.",
  },
  {
    id: 25,
    topic: "db-ingestion",
    topicName: "Ingestion",
    question:
      "A federated connection to a SQL Server source must be restricted so only the finance team can query it. Where is that access controlled?",
    options: [
      "Nowhere — federated connections are open to every workspace user by design.",
      "In the SQL Server firewall only — Databricks cannot govern federated access.",
      "In the notebook code, by checking the current user's name before querying.",
      "In Unity Catalog, through permissions on the federated connection and its objects, with connection-level credentials.",
    ],
    answer: 3,
    explanation:
      "Lakehouse Federation is governed: Unity Catalog permissions control who can use the connection and query its objects, and connection-level credentials secure the link to the source. Governing access in notebook code is fragile and unaudited, and the idea that federated connections are open by design is false — governance is the point of routing them through Unity Catalog.",
  },
  // ---- Data Ingestion, free-text (26–30) ----
  {
    id: 26,
    topic: "db-ingestion",
    topicName: "Ingestion",
    type: "free",
    question:
      "A company receives orders from two sources: a Kafka topic carrying live order events, and nightly CSV files dropped into cloud storage by a legacy system. Sketch the ingestion design that lands both into a bronze Delta layer.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "The Kafka topic is a message bus, so it is ingested by a streaming Lakeflow Pipeline reading from Kafka into the bronze Delta table, giving continuous exactly-once landing. The CSV files are cloud-storage files, so Auto Loader discovers them incrementally and lands them into the same bronze layer without re-reading old files. Both land raw into bronze first — no transformation at ingestion — so the two sources share one landing pattern even though the tools differ.",
    keyPoints: [
      "Kafka (message bus) → streaming Lakeflow Pipeline into bronze Delta",
      "CSV files in cloud storage → Auto Loader, incremental discovery, no re-reads",
      "Both land raw into bronze; the tool matches the source, not the format",
    ],
  },
  {
    id: 27,
    topic: "db-ingestion",
    topicName: "Ingestion",
    type: "free",
    question:
      "A team debates whether to use Lakeflow Connect or Auto Loader to bring in data from a MySQL database. Explain which one fits and why the other does not.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Lakeflow Connect fits: it performs CDC ingestion from relational databases including MySQL, reading row-level changes from the database log so only changed rows move. Auto Loader does not fit: it ingests files from cloud storage, and a MySQL database is not a file landing zone — pointing Auto Loader at it misunderstands what the tool reads. The deciding factor is the source system: a live relational database means Connect, files in storage mean Auto Loader.",
    keyPoints: [
      "Lakeflow Connect: CDC from relational databases (MySQL, PostgreSQL, SQL Server)",
      "Auto Loader: files in cloud storage only — not a database reader",
      "Match the tool to the source system",
    ],
  },
  {
    id: 28,
    topic: "db-ingestion",
    topicName: "Ingestion",
    type: "free",
    question:
      "Explain the difference between OpenSharing and a Clean Room, and give one scenario where each is the right choice.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "OpenSharing (Delta Sharing) shares a live table with a recipient — Databricks-to-Databricks or Databricks-to-Open — and the recipient reads the table's data; it is the right choice when one party wants another to read its data, such as sharing a customer-segment table with a partner. A Clean Room is for joint analysis where neither side exposes raw data: both contribute data, agreed queries run over the combination, and only the results leave — the right choice when two retailers want combined purchase insights without sharing customer rows.",
    keyPoints: [
      "OpenSharing: recipient reads the shared live table (one party shares, the other reads)",
      "Clean Room: joint queries over combined data, raw rows hidden from both sides",
      "Scenario for each: partner table access vs joint analysis without exposure",
    ],
  },
  {
    id: 29,
    topic: "db-ingestion",
    topicName: "Ingestion",
    type: "free",
    question:
      "A team sets up Lakehouse Federation to a PostgreSQL database. Explain how access to that data is governed, naming the two governance mechanisms involved.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Federated access is governed through Unity Catalog in two ways: UC permissions decide which users and groups can see and query the federated connection and its objects, and connection-level credentials secure the connection to PostgreSQL itself. Governance is not an afterthought — routing the external system through Unity Catalog is what makes federation safe, because access is granted, audited, and revocable in one place instead of being managed per user or in code.",
    keyPoints: [
      "Unity Catalog permissions on the federated connection and objects",
      "Connection-level credentials for the PostgreSQL link",
      "Governance in one place: granted, audited, revocable centrally",
    ],
  },
  {
    id: 30,
    topic: "db-ingestion",
    topicName: "Ingestion",
    type: "free",
    question:
      "A table of 50 million product rows is reloaded in full every night, and the load window is about to be missed. Explain why incremental CDC into Delta or Iceberg fixes this, and what changes in the pipeline.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "A full reload re-reads and re-writes all 50 million rows every night, so its cost and duration grow with the table; incremental CDC moves only the rows that changed, so the nightly work stays proportional to the day's changes instead of the table's size. The pipeline changes from a batch full extract to a Lakeflow Pipelines CDC flow with Delta or Iceberg as the target, reading changes from the source log. The load window stops growing with the table, and the data lands closer to real time.",
    keyPoints: [
      "Full reload cost grows with table size; CDC cost grows with daily changes",
      "Pipeline becomes a Lakeflow Pipelines CDC flow into Delta or Iceberg",
      "Load window shrinks and data freshness improves",
    ],
  },
  // ---- Data Manipulation (31–45) ----
  {
    id: 31,
    topic: "db-manipulation",
    topicName: "Manipulation",
    question:
      "A query ranks all 800 million orders by amount with ROW_NUMBER() OVER (ORDER BY amount DESC) and no PARTITION BY. It runs for hours. What is the most likely cause?",
    options: [
      "The table is too small for a window function to work efficiently.",
      "The ORDER BY column has too few distinct values.",
      "Window functions cannot run on Delta tables.",
      "With no PARTITION BY, all rows land on a single partition, so one task does all the work.",
    ],
    answer: 3,
    explanation:
      "A window function without PARTITION BY puts every row on one partition — the work cannot spread across the cluster, so a single task processes 800 million rows. The fix is to partition by the group the ranking actually needs (for example, per region or per day), so the work parallelises. Window functions work fine on Delta; the problem is the missing partition, not the table.",
  },
  {
    id: 32,
    topic: "db-manipulation",
    topicName: "Manipulation",
    question:
      "An events table stores raw JSON in a VARIANT column called payload. An analyst needs the nested field payload.user.country for a report. Which expression retrieves it?",
    options: [
      "payload.user.country, because VARIANT columns support dot notation directly.",
      "parse_json(payload) on every row, because VARIANT cannot be queried.",
      "variant_get(payload, 'user.country'), which extracts the field and can cast it.",
      "CAST(payload AS STRING) and then a regular expression, because nested fields need text parsing.",
    ],
    answer: 2,
    explanation:
      "variant_get extracts a field from a VARIANT value by path, casting only what is needed — variant_get(payload, 'user.country') returns the country. VARIANT does not support plain dot notation on nested paths, parse_json is for turning a string into VARIANT (the column already is VARIANT), and casting to string plus regex throws away the whole point of native semi-structured storage.",
  },
  {
    id: 33,
    topic: "db-manipulation",
    topicName: "Manipulation",
    question:
      "A support-ticket pipeline must classify each incoming ticket as billing, technical, or account, as the tickets flow through. Which approach keeps the classification inside the pipeline?",
    options: [
      "A nightly batch job that exports tickets to an external classifier and re-imports the results.",
      "ai_query, which runs model inference within the pipeline for enrichment and classification.",
      "A window function, because classification is a ranking problem.",
      "A data quality expectation, because expectations can label rows.",
    ],
    answer: 1,
    explanation:
      "ai_query is the AI function for running model inference inside a data pipeline — enrichment and classification in SQL, without leaving the pipeline or standing up a separate service. An external batch export adds latency and a second system; window functions rank rows rather than classifying text; expectations check quality rather than labelling content.",
  },
  {
    id: 34,
    topic: "db-manipulation",
    topicName: "Manipulation",
    question:
      "A payments pipeline receives transactions with missing account numbers. The records are valuable — a human must review them — but they must never reach the gold table unreviewed. Which expectation action fits?",
    options: [
      "Warn, because the pipeline should keep running and the bad rows can stay in gold.",
      "Drop, because missing account numbers make the rows worthless.",
      "Fail, because the pipeline must stop until every record is perfect.",
      "Quarantine, because the rows are held aside for review and kept out of gold.",
    ],
    answer: 3,
    explanation:
      "Quarantine holds the bad rows aside for human review while keeping them out of the gold table — exactly what valuable-but-broken records need. Warn would let them through, drop would destroy data someone needs to look at, and fail would stop the whole pipeline for records that can be fixed later. The action follows the data's fate: reviewable means quarantine.",
  },
  {
    id: 35,
    topic: "db-manipulation",
    topicName: "Manipulation",
    question:
      "A join between a 2-billion-row events table and a 500-million-row users table is dominated by one task — 90% of events belong to a single default user id. What is the best fix?",
    options: [
      "Salt the skewed key, so the hot key's rows spread across partitions.",
      "Sort both tables by user id, because sorted joins never skew.",
      "Broadcast the events table, because broadcast joins are always fastest.",
      "Convert the join to a window function, because windows handle skew automatically.",
    ],
    answer: 0,
    explanation:
      "This is join skew: one key holds almost all the rows, so one task does almost all the work. Salting the skewed key — adding a random suffix and exploding the small side to match — spreads the hot key across partitions. Broadcasting only works when one side is small (neither is, here), sorting does not fix a hot key, and a window function does not join tables.",
  },
  {
    id: 36,
    topic: "db-manipulation",
    topicName: "Manipulation",
    question:
      "A daily aggregation groups 500 million rows by country and product category. The query is slow, and the query profile shows a large shuffle. What is the most likely cause of the shuffle?",
    options: [
      "The table is stored as Delta, and Delta always shuffles aggregations.",
      "The GROUP BY forces rows with the same keys onto the same partitions, which requires a shuffle.",
      "The query uses a window function, which always shuffles.",
      "The aggregation has too few groups, so the shuffle cannot be avoided.",
    ],
    answer: 1,
    explanation:
      "A GROUP BY must bring all rows with the same key together, and when the data is spread across partitions that means a shuffle — the profile showing a large shuffle is the expected cost of the aggregation, not a bug. The remedy is not to remove the GROUP BY but to reduce the data before it (filter early, aggregate in stages) or to co-locate the data with clustering. Delta does not force shuffles, and this query has no window function.",
  },
  {
    id: 37,
    topic: "db-manipulation",
    topicName: "Manipulation",
    question:
      "An application sends events whose JSON schema changes every few weeks — new fields appear, old ones disappear. The team wants to store the events without rewriting the pipeline each time. What should they do?",
    options: [
      "Shred the JSON into fixed columns now, and rebuild the pipeline on every schema change.",
      "Store the JSON in a VARIANT column, so the schema can evolve without pipeline changes.",
      "Store the JSON as plain strings and parse it in every query.",
      "Reject events with new fields, because a pipeline must have a fixed schema.",
    ],
    answer: 1,
    explanation:
      "VARIANT stores semi-structured data natively, so new fields simply appear in the stored document and can be extracted with variant_get when needed — no pipeline rewrite on a schema change. Shredding into fixed columns bakes the current schema into the pipeline; plain strings push parsing into every query; rejecting new fields loses data. VARIANT is the answer when the schema evolves.",
  },
  {
    id: 38,
    topic: "db-manipulation",
    topicName: "Manipulation",
    question:
      "A sensor pipeline receives occasional readings with impossible values — a temperature of 9,999°C. Nobody will ever need those rows, and they corrupt the averages. Which expectation action fits?",
    options: [
      "Fail, because any bad row should stop the pipeline.",
      "Quarantine, because every bad row deserves human review.",
      "Warn, because the averages can tolerate a few bad rows.",
      "Drop, because the rows are worthless and safe to lose.",
    ],
    answer: 3,
    explanation:
      "Drop is for data nobody will miss: the impossible readings have no value, and removing them protects the averages. Quarantine would pile up rows nobody reviews, fail would stop the pipeline for noise, and warn would let the corrupt values into the averages. The action follows the data's fate — worthless means drop.",
  },
  {
    id: 39,
    topic: "db-manipulation",
    topicName: "Manipulation",
    question:
      "A team currently calls an external text-classification API from a notebook after the pipeline runs, then writes the results back. What does moving the classification to ai_query inside the pipeline gain?",
    options: [
      "Nothing — ai_query and the external API produce identical results by definition.",
      "The pipeline no longer needs data quality expectations.",
      "The classification becomes free, because ai_query has no cost.",
      "The classification runs inside the pipeline, in SQL, with no separate service, export, or re-import step.",
    ],
    answer: 3,
    explanation:
      "ai_query brings inference into the pipeline itself: the classification happens in SQL as the data flows, with no export to an external service, no separate job, and no re-import of results. That removes latency, a failure point, and a whole round trip. It does not make inference free, and it does not replace data quality expectations — those check the data, not the model.",
  },
  {
    id: 40,
    topic: "db-manipulation",
    topicName: "Manipulation",
    question:
      "A query computes a running total of daily revenue, and two days have identical revenue values. The team wants the running total to include rows in a deterministic order even when values tie. Which window frame should they use?",
    options: [
      "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, because RANGE handles ties by including all peers.",
      "A PARTITION BY on revenue, because ties must be partitioned apart.",
      "No frame at all, because the default frame is always deterministic.",
      "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, because ROWS counts physical rows in order and is deterministic with a tie-breaker in ORDER BY.",
    ],
    answer: 3,
    explanation:
      "ROWS BETWEEN counts physical rows, so with a deterministic ORDER BY (including a tie-breaker such as the date) each row's running total is defined by its position — ties do not collapse together. RANGE treats all peer rows (equal ORDER BY values) as one group, so tied days share the same running total and the order within the tie is undefined. The default frame is RANGE-based, which is exactly the non-determinism the team wants to avoid.",
  },
  // ---- Data Manipulation, free-text (41–45) ----
  {
    id: 41,
    topic: "db-manipulation",
    topicName: "Manipulation",
    type: "free",
    question:
      "A payments pipeline has three kinds of bad records: transactions with a missing account number that a human must review, sensor-noise rows that nobody will ever need, and settlement records without which the downstream cannot proceed at all. State the expectation action for each kind and why.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Missing account numbers are quarantined: the rows are valuable and need human review, but must not reach gold unreviewed. Sensor-noise rows are dropped: they are worthless and safe to lose, and dropping them protects the averages. Settlement records fail the pipeline: the downstream cannot proceed without them, so stopping is better than publishing an incomplete settlement. The action always follows the data's fate — reviewable means quarantine, worthless means drop, indispensable means fail.",
    keyPoints: [
      "Missing account numbers → quarantine (valuable, needs review, kept out of gold)",
      "Sensor noise → drop (worthless, safe to lose)",
      "Settlement records → fail (downstream cannot proceed without them)",
    ],
  },
  {
    id: 42,
    topic: "db-manipulation",
    topicName: "Manipulation",
    type: "free",
    question:
      "An events feed sends JSON whose fields change every few weeks. Explain why storing it in a VARIANT column beats shredding it into fixed columns, and name the two functions used to work with VARIANT data.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Shredding bakes the current schema into the pipeline: every new field means a pipeline change, and dropped fields leave dead columns. VARIANT stores the document natively, so the schema can evolve without touching the pipeline — new fields simply appear in the stored data. parse_json turns a JSON string into a VARIANT value, and variant_get extracts a field by path, casting only the fields a query actually needs.",
    keyPoints: [
      "Shredding bakes the schema into the pipeline; VARIANT lets it evolve",
      "parse_json turns a JSON string into VARIANT",
      "variant_get extracts a field by path, casting only what is needed",
    ],
  },
  {
    id: 43,
    topic: "db-manipulation",
    topicName: "Manipulation",
    type: "free",
    question:
      "A window function ranking orders by amount runs for hours on a large table. Explain the likely cause and the fix, in two or three sentences.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "The window almost certainly has no PARTITION BY, so all rows land on a single partition and one task does the whole ranking. The fix is to partition by the group the ranking actually needs — per region, per day, or per category — so the work spreads across the cluster. A window without a partition is a single-task bottleneck at scale, whatever the function is.",
    keyPoints: [
      "No PARTITION BY puts all rows on one partition",
      "Fix: partition by the group the ranking needs (region, day, category)",
      "The bottleneck is the partitioning, not the window function itself",
    ],
  },
  {
    id: 44,
    topic: "db-manipulation",
    topicName: "Manipulation",
    type: "free",
    question:
      "Give one realistic use of ai_query inside a data pipeline, and explain why running it inside the pipeline beats calling an external API from a notebook afterwards.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "A realistic use is classifying support tickets as billing, technical, or account as they flow through the pipeline, or enriching product descriptions with generated summaries. Running it inside the pipeline with ai_query keeps the inference in SQL, in the same flow as the data — no export to an external service, no separate job, no re-import of results, and no extra failure point. The external-API route adds latency and a round trip for every batch, and it splits the logic across two systems.",
    keyPoints: [
      "Example: classifying tickets, or enriching descriptions, in the pipeline",
      "ai_query runs inference in SQL, inside the data flow",
      "No export, separate service, or re-import — fewer failure points and less latency",
    ],
  },
  {
    id: 45,
    topic: "db-manipulation",
    topicName: "Manipulation",
    type: "free",
    question:
      "A join between two large tables is dominated by one task because 90% of rows share a single key value. Explain what is happening and the standard fix.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "This is join skew: one hot key holds almost all the rows, so the task handling that key does almost all the work while the rest of the cluster idles. The standard fix is salting the skewed key — appending a random suffix to spread the hot key's rows across partitions, and exploding the small side to match so the join still finds its partners. Broadcasting only helps when one side is small, which is not the case with two large tables.",
    keyPoints: [
      "Join skew: one hot key, one task doing almost all the work",
      "Fix: salt the skewed key to spread its rows across partitions",
      "Broadcast is not an option when both sides are large",
    ],
  },
  // ---- Monitoring and Alerting (46–60) ----
  {
    id: 46,
    topic: "db-monitoring",
    topicName: "Monitoring",
    question:
      "A finance lead asks which team spent the most on Databricks compute last month, broken down by user and job. Where should the engineer look first?",
    options: [
      "The cluster logs, which list every query run.",
      "The Spark UI, which shows the cost of each stage.",
      "The pipeline event logs, which record every job run.",
      "The billing system tables, which record cost and spend by user, workspace, and job.",
    ],
    answer: 3,
    explanation:
      "Billing system tables are the cost source: they record spend broken down by user, workspace, cluster, and job, so 'who spent the most' is a query over them. The Spark UI shows performance, not cost; event logs show pipeline behaviour; cluster logs show errors and execution detail. Match the table family to the question — cost questions go to billing tables.",
  },
  {
    id: 47,
    topic: "db-monitoring",
    topicName: "Monitoring",
    question:
      "A Lakeflow Pipeline's data quality suddenly drops, but the pipeline still completes. Where is the fastest place to find out which expectations failed and on which rows?",
    options: [
      "The pipeline event logs, which record expectation results and errors in run order.",
      "The billing system tables, because quality problems cost money.",
      "The Jobs UI, because it shows the pipeline's run status.",
      "The cluster logs, because they contain the pipeline's SQL.",
    ],
    answer: 0,
    explanation:
      "Pipeline event logs are the pipeline's diary: they record every run, every expectation result, and every error in order. When quality drops, the event log shows exactly which expectations failed and when. The Jobs UI shows that the run completed, not why its quality changed; billing tables answer cost questions; cluster logs are for execution errors, not expectation results.",
  },
  {
    id: 48,
    topic: "db-monitoring",
    topicName: "Monitoring",
    question:
      "A team wants to be notified the moment the share of orders failing validation exceeds 2% in any hour. What should they set up?",
    options: [
      "A system table query run once a week.",
      "A daily email from the pipeline owner, because alerts cannot watch metrics.",
      "A dashboard that someone checks every morning.",
      "A Lakehouse alert on the governed validation-failure metric, firing when it exceeds 2%.",
    ],
    answer: 3,
    explanation:
      "A Lakehouse alert watches a governed metric or a query result and fires when a condition is met — here, the validation-failure rate exceeding 2% in an hour. The alert is only as good as the metric, so the metric must be a governed, well-defined one. A dashboard nobody watches and a weekly query are not monitoring; they are archaeology.",
  },
  {
    id: 49,
    topic: "db-monitoring",
    topicName: "Monitoring",
    question:
      "An on-call engineer needs to check the status of all Lakeflow Jobs and pipelines programmatically, from a runbook script, without opening the UI. Which tools fit?",
    options: [
      "Lakehouse alerts, which replace all programmatic monitoring.",
      "The Spark UI, which is the only place job status exists.",
      "The billing system tables, which record job status.",
      "The Databricks REST APIs, CLI, and SDK, which expose job and pipeline status for monitoring.",
    ],
    answer: 3,
    explanation:
      "The REST APIs, CLI, and SDK are the programmatic monitoring surface: a script can list job runs, check statuses, and pull performance metrics without the UI. The Spark UI is interactive, not scriptable; billing tables record cost, not run status; and alerts notify on conditions rather than answering 'what is the status of every job right now'.",
  },
  {
    id: 50,
    topic: "db-monitoring",
    topicName: "Monitoring",
    question:
      "A security review asks who queried a table containing customer PII last week. Which system tables answer that?",
    options: [
      "The access system tables, which record who touched which object.",
      "The billing system tables, which record the cost of the queries.",
      "The compute system tables, which record cluster uptime.",
      "The Lakeflow system tables, which record pipeline runs.",
    ],
    answer: 0,
    explanation:
      "Access system tables are the audit source: they record who accessed which Unity Catalog object and when. Billing tables answer cost, compute tables answer usage, and Lakeflow tables answer pipeline runs. An audit question — who did what — always goes to the access tables.",
  },
  {
    id: 51,
    topic: "db-monitoring",
    topicName: "Monitoring",
    question:
      "A platform team suspects a cluster has been running idle for days, burning budget. Which system tables confirm how long it has been running and what it ran?",
    options: [
      "The compute system tables, which record clusters, warehouses, and runtimes.",
      "The billing system tables, which show the cluster's cost.",
      "The access system tables, which list every user of the cluster.",
      "The Lakeflow system tables, which record pipeline runs on the cluster.",
    ],
    answer: 0,
    explanation:
      "Compute system tables record clusters, warehouses, and runtimes — what ran, for how long, and on which compute. Billing tables would confirm the cost, but the question asks what ran and for how long, which is the compute family's job. Access tables answer who, Lakeflow tables answer pipeline runs.",
  },
  {
    id: 52,
    topic: "db-monitoring",
    topicName: "Monitoring",
    question:
      "A SQL warehouse that powers the executive dashboard becomes slow every Monday morning. The team wants an automatic notification when its query health degrades. What should they use?",
    options: [
      "A pipeline event log, because it records warehouse queries.",
      "A weekly manual check of the warehouse UI.",
      "A Lakehouse alert on the warehouse's query-health metric.",
      "A billing system table, because slowness is a cost problem.",
    ],
    answer: 2,
    explanation:
      "Lakehouse alerts monitor SQL warehouse and query health among other things: define the health condition and the alert fires when it is met. Event logs record what happened rather than notifying, a manual weekly check is too slow for a Monday-morning problem, and billing tables measure cost rather than health.",
  },
  {
    id: 53,
    topic: "db-monitoring",
    topicName: "Monitoring",
    question:
      "A Lakeflow Job has conditional branches, and the team wants to know when a run takes an unexpected branch. Which monitoring capability covers this?",
    options: [
      "The Spark UI, because it shows the job's branches.",
      "A Lakehouse alert, which can monitor Lakeflow Job branching.",
      "The access system tables, because branching is a permission issue.",
      "A data quality expectation, because branching is a data problem.",
    ],
    answer: 1,
    explanation:
      "Lakehouse alerts explicitly cover Lakeflow Job branching alongside cost, quality, anomalies, warehouse health, and audit events. The Spark UI shows execution detail after the fact, access tables answer audit questions, and expectations check data rather than control flow.",
  },
  {
    id: 54,
    topic: "db-monitoring",
    topicName: "Monitoring",
    question:
      "A department's Databricks bill doubled this month. The platform team wants to find which jobs and users drove the increase before the next billing cycle. What is the fastest approach?",
    options: [
      "Wait for the invoice and read the total.",
      "Check the Spark UI for the slowest query of the month.",
      "Query the billing system tables, breaking spend down by user, job, and cluster.",
      "Ask each team to estimate its own usage from memory.",
    ],
    answer: 2,
    explanation:
      "Billing system tables break spend down by user, job, cluster, and workspace, so the increase can be attributed in one query — before the invoice arrives. The invoice total cannot attribute the increase, the Spark UI shows performance rather than cost, and estimates from memory are not evidence.",
  },
  {
    id: 55,
    topic: "db-monitoring",
    topicName: "Monitoring",
    question:
      "A pipeline run shows as successful in the Jobs UI, but the gold table has fewer rows than yesterday. Which source explains why the run behaved differently?",
    options: [
      "The Jobs UI, because a successful run has nothing more to explain.",
      "The pipeline event logs, which record expectation results and per-run behaviour.",
      "The billing system tables, because fewer rows means lower cost.",
      "The access system tables, because someone must have deleted the rows.",
    ],
    answer: 1,
    explanation:
      "The Jobs UI shows run status — successful — but not behaviour. The pipeline event log records what actually happened during the run, including which expectations fired and how many rows were dropped or quarantined, which is where a silent row-count change shows up. Billing and access tables answer different questions, and assuming deletion without evidence is a guess.",
  },
  // ---- Monitoring, free-text (56–60) ----
  {
    id: 56,
    topic: "db-monitoring",
    topicName: "Monitoring",
    type: "free",
    question:
      "A manager asks three questions: what did Databricks cost last month, which clusters ran the longest, and who accessed the customer table. Name the system table family that answers each question.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Cost is answered by the billing system tables, which record spend by user, workspace, cluster, and job. Cluster runtime is answered by the compute system tables, which record clusters, warehouses, and runtimes. Access to the customer table is answered by the access system tables, which record who touched which object. Each family answers one kind of question — match the table to the question.",
    keyPoints: [
      "Cost → billing system tables",
      "Cluster runtime → compute system tables",
      "Who accessed the table → access system tables",
    ],
  },
  {
    id: 57,
    topic: "db-monitoring",
    topicName: "Monitoring",
    type: "free",
    question:
      "A critical orders pipeline feeds the executive dashboard. Describe what you would monitor and alert on so problems are caught before the executives notice them.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Monitor the pipeline's health through its event logs (expectation failures, run duration, row counts) and the Jobs UI/API for run status. Monitor cost through the billing tables so a runaway job is caught early. Alert on the things that matter: a Lakehouse alert on the data-quality metric (validation failures above a threshold), an alert on cost spikes, and an alert if a run fails or takes an unexpected branch. The alert must watch a governed metric — define what 'bad' means before defining the alert.",
    keyPoints: [
      "Event logs for expectation failures, duration, row counts; Jobs UI/API for run status",
      "Billing tables for cost; alerts on quality metric, cost, and run failures/branching",
      "Alert on a governed metric — define 'bad' before defining the alert",
    ],
  },
  {
    id: 58,
    topic: "db-monitoring",
    topicName: "Monitoring",
    type: "free",
    question:
      "A pipeline run succeeded but produced fewer rows than usual. Explain why the Jobs UI alone cannot explain this, and where you would look instead.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "The Jobs UI shows run status — that the run completed — but not run behaviour, so a successful run with fewer rows looks normal there. The pipeline event log is the diagnostic source: it records expectation results and per-run behaviour in order, so it shows whether rows were dropped or quarantined by an expectation, or whether the source simply delivered less data. Status and behaviour are different questions answered by different sources.",
    keyPoints: [
      "Jobs UI shows status (completed), not behaviour",
      "Event logs record expectation results and per-run behaviour",
      "Look for dropped/quarantined rows or a smaller source delivery",
    ],
  },
  {
    id: 59,
    topic: "db-monitoring",
    topicName: "Monitoring",
    type: "free",
    question:
      "Explain how a Lakehouse alert differs from a dashboard, and why an alert on a raw count is weaker than an alert on a governed metric.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "A dashboard is a view someone must open and read; an alert fires automatically when a condition is met, so it catches problems without anyone watching. An alert on a raw count is weak because a count without a definition drifts — what counts as a failure can change silently. A governed metric has a fixed definition, an owner, and auditability, so the alert fires on the same meaning every time. Define the metric first, then the alert.",
    keyPoints: [
      "Dashboard must be watched; alert fires automatically on a condition",
      "Raw counts drift — their meaning can change silently",
      "Governed metrics are defined, owned, and auditable, so alerts on them are stable",
    ],
  },
  {
    id: 60,
    topic: "db-monitoring",
    topicName: "Monitoring",
    type: "free",
    question:
      "An on-call runbook needs a scripted check of every Lakeflow Job's latest run status each morning. Name the programmatic tools you would use and what each one is for.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Use the Databricks REST APIs to query job and pipeline status from a script, the CLI for the same operations from a shell or scheduled task, and the SDK for typed access from Python code. All three expose run status and performance metrics without opening the UI, so the runbook can check every job, flag failures, and page the on-call engineer — the Jobs UI is for interactive inspection, not for scripted checks.",
    keyPoints: [
      "REST APIs: query job/pipeline status from scripts",
      "CLI: the same operations from a shell or scheduled task",
      "SDK: typed access from Python; UI is for interactive inspection, not scripting",
    ],
  },
  // ---- Cost & Performance Optimization (61–75) ----
  {
    id: 61,
    topic: "db-cost",
    topicName: "Cost & perf",
    question:
      "A large events table is filtered by country in some reports and by device type in others, and the mix changes every quarter. The team is tired of re-tuning the layout. Which organisation should they choose?",
    options: [
      "Liquid Clustering, because it adapts to changing query patterns without manual re-tuning.",
      "ZORDER by device type, because a one-time sort is permanent.",
      "Partition by country, because partitioning is the only option that adapts.",
      "No organisation at all, because large tables cannot be optimised.",
    ],
    answer: 0,
    explanation:
      "Liquid Clustering adapts as query patterns change and needs no manual re-tuning — exactly what a table with a shifting filter mix needs. ZORDER is a one-time sort that goes stale as new data arrives and patterns shift. Partitioning by one column helps only queries that filter on it. The deciding factor is changing access patterns: when the question mentions them, the answer is Liquid Clustering.",
  },
  {
    id: 62,
    topic: "db-cost",
    topicName: "Cost & perf",
    question:
      "A team partitions a 10-billion-row clickstream table by user_id, which has 400 million distinct values. Query performance gets worse, not better. Why?",
    options: [
      "A high-cardinality partition column creates millions of tiny files, and metadata operations dominate every query.",
      "Partitioning only works on small tables.",
      "Delta tables cannot be partitioned by user_id specifically.",
      "The table needs ZORDER instead, because partitioning is deprecated.",
    ],
    answer: 0,
    explanation:
      "Partitioning by a high-cardinality column like user_id creates a huge number of tiny files — one per value — and the metadata overhead of listing and opening them dominates every query. Partitioning helps only on low-cardinality columns that queries actually filter on. The fix is to partition on a low-cardinality column (or not at all) and cluster on user_id instead.",
  },
  {
    id: 63,
    topic: "db-cost",
    topicName: "Cost & perf",
    question:
      "A team used to run nightly OPTIMIZE and VACUUM jobs on every table by hand. After enabling Predictive Optimization on their Unity Catalog managed tables, what changes?",
    options: [
      "Predictive Optimization automatically runs OPTIMIZE and VACUUM where they pay off, removing the manual maintenance jobs.",
      "Nothing — Predictive Optimization only affects query planning, not maintenance.",
      "The tables become read-only, so no maintenance is needed.",
      "OPTIMIZE and VACUUM must now be run twice as often.",
    ],
    answer: 0,
    explanation:
      "Predictive Optimization automatically runs OPTIMIZE and VACUUM on Unity Catalog managed tables where they pay off, based on observed usage — it removes the maintenance jobs the team used to schedule by hand. It does not make tables read-only, and it is specifically a maintenance automation feature, not a query-planning one.",
  },
  {
    id: 64,
    topic: "db-cost",
    topicName: "Cost & perf",
    question:
      "A compliance workflow deletes individual customer records from a large Delta table several times a day. Each delete currently rewrites whole files and takes minutes. Which feature makes these deletes cheap?",
    options: [
      "Liquid Clustering, because it re-organises the table on every delete.",
      "Delta cache, because it caches the deleted rows.",
      "Change Data Feed, because it records the deletes for downstream tables.",
      "Deletion vectors, because they mark rows as deleted instead of rewriting files.",
    ],
    answer: 3,
    explanation:
      "Deletion vectors mark rows as deleted in a sidecar file instead of rewriting the data files, so a single-row delete becomes a small metadata write rather than a full file rewrite. Liquid Clustering organises data for skipping, Delta cache speeds repeated reads, and Change Data Feed exposes the changes downstream — none of them makes the delete itself cheap.",
  },
  {
    id: 65,
    topic: "db-cost",
    topicName: "Cost & perf",
    question:
      "A dashboard runs the same aggregation over the same sales table every hour, and it is slow. The team enables Delta cache on the warehouse. What should they expect?",
    options: [
      "Slower reads, because the cache must be rebuilt on every query.",
      "Faster reads of new data, because the cache pre-fetches tomorrow's data.",
      "No change, because caching only helps streaming workloads.",
      "Faster repeated reads of the same data, because the cache serves them from fast local storage.",
    ],
    answer: 3,
    explanation:
      "Delta cache improves performance for repeated reads of the same data by keeping it on fast local storage. It helps this dashboard precisely because it re-reads the same table every hour. It does nothing for queries that scan new data each time — a cache cannot speed up data that has never been read.",
  },
  {
    id: 66,
    topic: "db-cost",
    topicName: "Cost & perf",
    question:
      "A query that used to take 2 minutes now takes 20. The team opens the query profile. What should they look for first?",
    options: [
      "The number of rows in the result, because large results are always slow.",
      "The warehouse size, because the profile cannot show bottlenecks.",
      "The colour scheme of the profile, because red stages are always the problem.",
      "Whether the bottleneck is data-skipping inefficiency, a join strategy, or a shuffle operation.",
    ],
    answer: 3,
    explanation:
      "The query profile is the diagnostic tool: it shows whether the time went to poor data skipping (too much data scanned), the wrong join strategy, or a shuffle (skew or a bad key) — and each has a different fix. Guessing at the bottleneck wastes the fix; the profile tells you which one it is. Result size alone does not explain a 10× slowdown.",
  },
  {
    id: 67,
    topic: "db-cost",
    topicName: "Cost & perf",
    question:
      "A downstream team rebuilds its aggregate from the full orders table every hour, even though only a few thousand rows change per hour. Which feature lets them process only the changes?",
    options: [
      "Change Data Feed (CDF), which exposes row-level changes — inserts, updates, and deletes — for efficient incremental downstream processing.",
      "Deletion vectors, which record which rows were deleted.",
      "Liquid Clustering, which re-organises the table hourly.",
      "Delta cache, which caches the changed rows.",
    ],
    answer: 0,
    explanation:
      "Change Data Feed exposes the row-level changes (inserts, updates, deletes) since the last read, so a downstream job can process only what changed instead of rebuilding from the full table. Deletion vectors make deletes cheap but do not expose changes; Liquid Clustering organises layout; Delta cache speeds repeated reads of the same data.",
  },
  {
    id: 68,
    topic: "db-cost",
    topicName: "Cost & perf",
    question:
      "A team does not want to choose clustering columns for a table whose query patterns they cannot predict. Which option lets the system decide?",
    options: [
      "Partitioning by the most common filter, because the system always picks the best partition.",
      "ZORDER, because it sorts automatically on every write.",
      "Disabling all optimisation, because unpredictable patterns cannot be optimised.",
      "CLUSTER BY AUTO, which lets the system choose and maintain the clustering.",
    ],
    answer: 3,
    explanation:
      "CLUSTER BY AUTO hands the clustering decision to the system, which chooses and maintains it based on observed query patterns — the right choice when the team cannot predict those patterns. Partitioning and ZORDER both require the team to choose columns up front, and disabling optimisation gives up the skipping benefit entirely.",
  },
  {
    id: 69,
    topic: "db-cost",
    topicName: "Cost & perf",
    question:
      "A table was ZORDERed by order_date six months ago and queries were fast. Lately the same queries are slow again, though the data volume is similar. What most likely happened?",
    options: [
      "ZORDER expires after six months and must be re-purchased.",
      "New data arrived unsorted, so the ZORDER benefit decayed — ZORDER is a point-in-time sort.",
      "The table was automatically converted to Liquid Clustering, which is slower.",
      "Query patterns changed, and ZORDER adapts automatically, so the slowness must be a bug.",
    ],
    answer: 1,
    explanation:
      "ZORDER is a one-time sort: it co-locates data as of the moment it runs, but new data arrives unsorted, so the skipping benefit decays until ZORDER runs again. That is precisely the maintenance burden Liquid Clustering removes by re-clustering adaptively. ZORDER does not expire, does not auto-convert, and does not adapt — its benefit is tied to the moment it ran.",
  },
  {
    id: 70,
    topic: "db-cost",
    topicName: "Cost & perf",
    question:
      "A team migrates tables to Unity Catalog managed tables and enables Predictive Optimization with Liquid Clustering. What operational overhead does this remove?",
    options: [
      "The need to write SQL — managed tables write themselves.",
      "The need for access control, because managed tables are private by default.",
      "The need for data quality expectations.",
      "The manual scheduling of OPTIMIZE and VACUUM and the manual tuning of table layout.",
    ],
    answer: 3,
    explanation:
      "Managed tables with Predictive Optimization and Liquid Clustering automate the maintenance that teams used to do by hand: OPTIMIZE and VACUUM run where they pay off, and the layout re-clusters adaptively without manual tuning. Nothing about this removes the need to write SQL, check data quality, or govern access — it removes maintenance toil, not engineering.",
  },
  // ---- Cost & Performance, free-text (71–75) ----
  {
    id: 71,
    topic: "db-cost",
    topicName: "Cost & perf",
    type: "free",
    question:
      "A 5-billion-row events table is filtered by country in most reports and by device type in others, and the mix shifts every quarter. Explain which table organisation you would choose and why the alternatives are worse.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Choose Liquid Clustering: it adapts to changing query patterns and re-clusters as the filter mix shifts, with no manual re-tuning. Partitioning by country would help only the country-filtered reports and punish the rest, and a high-cardinality partition would create a small-files problem. ZORDER is a one-time sort that goes stale as new data arrives and patterns shift, so it would need constant re-runs. The deciding factor is the changing mix — adaptive organisation beats a fixed one.",
    keyPoints: [
      "Liquid Clustering: adapts to changing patterns, no manual re-tuning",
      "Partitioning helps only queries filtering on the partition column",
      "ZORDER is a point-in-time sort that decays as new data arrives",
    ],
  },
  {
    id: 72,
    topic: "db-cost",
    topicName: "Cost & perf",
    type: "free",
    question:
      "A query slowed from 2 minutes to 20 minutes. Explain how you would use the query profile to find the cause, naming the three bottleneck types it can reveal.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Open the query profile and look at where the time went: poor data skipping (too much data scanned — the layout or filters are wrong), the join strategy (a broadcast used where a shuffle was needed, or vice versa), or a shuffle (skew or a bad key moving data between partitions). Each bottleneck has a different fix, so the profile decides the remedy — guessing wastes the fix. A 10× slowdown has a specific cause, and the profile names it.",
    keyPoints: [
      "Data-skipping inefficiency: too much scanned",
      "Join strategy: wrong broadcast/shuffle choice",
      "Shuffle: skew or a bad key",
    ],
  },
  {
    id: 73,
    topic: "db-cost",
    topicName: "Cost & perf",
    type: "free",
    question:
      "A dashboard re-reads the same sales table every hour and is slow; a second workload scans new clickstream data once and is also slow. Explain whether Delta cache helps each one, and why.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Delta cache helps the dashboard: it re-reads the same data every hour, and the cache keeps that data on fast local storage for repeated reads. It does not help the clickstream workload: the cache can only speed up data that has been read before, and a scan of new data has nothing cached to serve. Caching is for repetition, not for first-time scans — the second workload needs layout or filtering fixes instead.",
    keyPoints: [
      "Dashboard: repeated reads of the same data → cache helps",
      "Clickstream: first-time scan of new data → cache cannot help",
      "Caching serves repetition; new-data scans need layout or filter fixes",
    ],
  },
  {
    id: 74,
    topic: "db-cost",
    topicName: "Cost & perf",
    type: "free",
    question:
      "Explain why deletion vectors and Liquid Clustering are not alternatives to each other, by stating the problem each one solves.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Deletion vectors solve the cost of deletes and updates: they mark rows as deleted in a sidecar file instead of rewriting whole data files, so a single-row delete becomes a small metadata write. Liquid Clustering solves data layout for skipping: it organises rows so queries read less data, adapting as patterns change. One is about the cost of changing rows, the other is about the cost of reading them — a table can need both, and choosing one does not remove the need for the other.",
    keyPoints: [
      "Deletion vectors: cheap deletes/updates (mark rows, don't rewrite files)",
      "Liquid Clustering: layout for data skipping, adaptive to patterns",
      "Different problems — a table can need both",
    ],
  },
  {
    id: 75,
    topic: "db-cost",
    topicName: "Cost & perf",
    type: "free",
    question:
      "Explain what Predictive Optimization does, which tables it applies to, and what manual work it removes.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Predictive Optimization automatically runs OPTIMIZE and VACUUM on Unity Catalog managed tables where they pay off, based on observed usage — it applies to managed tables, not to external tables. It removes the manual maintenance jobs teams used to schedule by hand: the nightly OPTIMIZE and VACUUM runs, and the judgement calls about which tables need them. Combined with Liquid Clustering it also removes manual layout tuning, so the team's maintenance toil shrinks to near zero.",
    keyPoints: [
      "Automatically runs OPTIMIZE and VACUUM where they pay off",
      "Applies to Unity Catalog managed tables",
      "Removes manual maintenance scheduling and layout tuning",
    ],
  },
  // ---- Ensuring Data Security and Compliance (76–90) ----
  {
    id: 76,
    topic: "db-security",
    topicName: "Security",
    question:
      "A bank has 400 tables containing customer PII. A new rule says analysts in the marketing team must never see full account numbers, on any table. What is the scalable way to enforce this?",
    options: [
      "Grant each analyst access table by table, checking every table by hand.",
      "Apply attribute-based access control (ABAC) with governed tags: tag the PII columns once, and a column mask follows the tag everywhere.",
      "Write a separate masking rule into every pipeline that reads PII.",
      "Remove the account numbers from all 400 tables.",
    ],
    answer: 1,
    explanation:
      "ABAC with governed tags is the scaling mechanism: tag the columns that contain account numbers once, and a policy attaches the column mask to the tag — every table carrying the tag inherits the rule. Table-by-table grants and per-pipeline rules drift out of sync across 400 tables, and deleting the data destroys the business value. When the rule must hold across the estate, govern the tag.",
  },
  {
    id: 77,
    topic: "db-security",
    topicName: "Security",
    question:
      "A customer table has a national-id column that only the fraud team may see in full; everyone else must see it masked. Which Unity Catalog feature enforces this?",
    options: [
      "A column mask on the national-id column, applied by group.",
      "A row filter on the table, because masking is done per row.",
      "A table-level grant, because column-level control does not exist.",
      "Deleting the column from the table for non-fraud users.",
    ],
    answer: 0,
    explanation:
      "A column mask hides or transforms a column's values for users who lack permission to see them, while the fraud team sees the full values — that is exactly what a mask is for. A row filter controls which rows are visible, not which columns; table-level grants are all-or-nothing on the table; and deleting the column destroys the data for everyone including the fraud team.",
  },
  {
    id: 78,
    topic: "db-security",
    topicName: "Security",
    question:
      "A customer exercises their GDPR right to erasure. The team runs DELETE on the customer's rows in the silver table. Why is that not enough?",
    options: [
      "DELETE does not work on Delta tables.",
      "The customer's data also remains in Delta history and in downstream gold tables, so the erasure must cover those too.",
      "GDPR requires the whole table to be deleted, not just one customer.",
      "DELETE only removes the data after 30 days, so the team must wait.",
    ],
    answer: 1,
    explanation:
      "A DELETE removes the row from the current view, but Delta keeps history and downstream gold tables keep copies — the customer's data is still there. A compliant erasure must purge the Delta history and the downstream copies as well, using Delta Lake and Unity Catalog features. Deleting the whole table is unnecessary and destructive; DELETE takes effect immediately, so waiting changes nothing.",
  },
  {
    id: 79,
    topic: "db-security",
    topicName: "Security",
    question:
      "A team replaces customer email addresses with a keyed hash so analysts can join on them without seeing the real addresses. Under GDPR, how should this data be treated?",
    options: [
      "As pseudonymised data — it can be re-identified with the key, so it is still personal data.",
      "As public data, because hashes are not personal data.",
      "As anonymised data, because the real addresses are gone.",
      "As deleted data, because the original values no longer exist in the table.",
    ],
    answer: 0,
    explanation:
      "A keyed hash is pseudonymisation: the original value can be recovered with the key, so the data can still be traced back to a person and remains personal data under GDPR. True anonymisation is irreversible — the link to the person must be gone, not merely hidden behind a key. Treating pseudonymised data as anonymous is a compliance error.",
  },
  {
    id: 80,
    topic: "db-security",
    topicName: "Security",
    question:
      "A new analyst joins the data team. Following least privilege, what access should they receive on the Unity Catalog objects they need?",
    options: [
      "Only the minimum permissions needed for their work, on the specific securable objects involved.",
      "Full admin access, because it is simpler and can be reduced later.",
      "No access at all, because least privilege means denying everything.",
      "The same access as the most senior engineer, because roles are standardised.",
    ],
    answer: 0,
    explanation:
      "Least privilege means granting only the minimum access needed for the work, on the specific objects involved — no more, no less. Full admin 'for now' is how over-privileged accounts are born; no access at all prevents the work; copying the most senior engineer's access grants permissions the new analyst does not need.",
  },
  {
    id: 81,
    topic: "db-security",
    topicName: "Security",
    question:
      "A bank wants junior analysts to see only the rows for their own region in a shared loans table. Which mechanism enforces this at scale?",
    options: [
      "A row filter attached through an ABAC policy on a governed tag, so the rule follows the data.",
      "A separate copy of the table per region, because row-level control is impossible.",
      "A column mask on the region column, because masking hides rows.",
      "A nightly job that deletes other regions' rows from each analyst's view.",
    ],
    answer: 0,
    explanation:
      "A row filter restricts which rows a user sees, and attaching it through an ABAC policy on a governed tag makes the rule scale: every table carrying the tag inherits the filter. Copying the table per region multiplies maintenance and drift; a column mask hides values within visible rows rather than hiding rows; and deleting rows per analyst is fragile and unaudited.",
  },
  {
    id: 82,
    topic: "db-security",
    topicName: "Security",
    question:
      "A streaming pipeline ingests customer records that include phone numbers. The phone numbers must be masked before they land in any table. Where should the masking be enforced?",
    options: [
      "In the pipeline itself, using Unity Catalog masking features, across both batch and streaming workloads.",
      "At the end of the pipeline, because masking early slows ingestion.",
      "In the dashboard, because masking is a presentation concern.",
      "Nowhere — streaming data cannot be masked.",
    ],
    answer: 0,
    explanation:
      "Masking must be enforced in the pipeline, using Unity Catalog features, across batch and streaming — if the raw phone numbers land in bronze unmasked, they have already leaked into the lakehouse, and every downstream copy inherits the exposure. Masking at the end or in the dashboard leaves the raw values sitting in tables. Streaming data can and must be masked at ingestion.",
  },
  {
    id: 83,
    topic: "db-security",
    topicName: "Security",
    question:
      "A team must replace customer ids with stand-in values that can be reversed by the fraud team but by nobody else. Which method fits?",
    options: [
      "Hashing, because hashes are always reversible with the right key.",
      "Suppression, because removing the ids protects them completely.",
      "Generalization, because coarsening the ids hides the individual.",
      "Tokenization, because it swaps the value for a reversible stand-in held under access control.",
    ],
    answer: 3,
    explanation:
      "Tokenization replaces a value with a stand-in token that can be reversed only by whoever holds the token vault — exactly the fraud team's need. Hashing is one-way (a keyed hash is reversible only in the sense that the same input always produces the same hash, and it cannot recover the original). Suppression removes the value entirely, and generalization coarsens it — neither preserves a reversible mapping.",
  },
  {
    id: 84,
    topic: "db-security",
    topicName: "Security",
    question:
      "An analytics team wants to publish the average age of customers by city without exposing any individual's age. Which anonymisation method fits?",
    options: [
      "Generalization, because exact ages become age bands (for example, 30–39) that cannot identify a person.",
      "Hashing, because a hashed age cannot be read.",
      "Tokenization, because it keeps each age exactly while hiding the person.",
      "Suppression, because deleting all ages is the safest option.",
    ],
    answer: 0,
    explanation:
      "Generalization coarsens the value — exact ages become bands like 30–39 — so the aggregate remains useful while no individual's exact age is exposed. Tokenization and hashing preserve a one-to-one mapping to the original value, which is pseudonymisation rather than anonymisation. Suppression deletes the data entirely, destroying the analysis the team wants to publish.",
  },
  {
    id: 85,
    topic: "db-security",
    topicName: "Security",
    question:
      "A data engineer grants a team SELECT on a catalog in Unity Catalog. What does that grant cover?",
    options: [
      "Every catalog in the workspace.",
      "Only the catalog object itself — schemas and tables need separate grants.",
      "The catalog and, by permission inheritance, the schemas and tables beneath it.",
      "Only tables created after the grant was made.",
    ],
    answer: 2,
    explanation:
      "Unity Catalog permissions inherit down the tree: a grant on a catalog flows to its schemas, and from schemas to tables and views beneath them. That is the inheritance model the governance section tests. The grant does not extend to other catalogs, and it covers existing objects below it, not only future ones.",
  },
  // ---- Security, free-text (86–90) ----
  {
    id: 86,
    topic: "db-security",
    topicName: "Security",
    type: "free",
    question:
      "A bank has 400 tables with customer PII and a rule that marketing analysts must never see full account numbers. Explain how ABAC with governed tags enforces this, and why table-by-table grants would fail.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Tag the columns containing account numbers with a governed tag such as 'pii-account-number' once, and write one ABAC policy that attaches a column mask to that tag — every table carrying the tag inherits the mask, so marketing analysts see masked values everywhere without any per-table work. Table-by-table grants would fail because 400 separate rules drift out of sync: a new table is missed, a rule is updated in one place and not another, and nobody can prove the rule holds everywhere. One policy on a tag is auditable; 400 grants are not.",
    keyPoints: [
      "Tag the PII columns once with a governed tag",
      "One ABAC policy attaches the mask to the tag; all tagged tables inherit it",
      "Per-table grants drift and cannot be proven to hold everywhere",
    ],
  },
  {
    id: 87,
    topic: "db-security",
    topicName: "Security",
    type: "free",
    question:
      "A customer exercises their GDPR right to erasure. List the places their data must be removed from, and explain why a DELETE on the current rows is not enough.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "The data must be removed from the current table rows, from the Delta history (time travel still exposes old versions), and from every downstream copy such as gold tables and aggregates derived from the customer's data. A DELETE only removes the row from the current view — the history and the copies still contain the customer's data, so the erasure is incomplete and non-compliant. A compliant purge uses Delta Lake and Unity Catalog features to cover all three places.",
    keyPoints: [
      "Current rows, Delta history, and downstream gold tables/copies",
      "DELETE only removes the current view — history and copies remain",
      "Compliant purge must cover all three, via Delta and Unity Catalog features",
    ],
  },
  {
    id: 88,
    topic: "db-security",
    topicName: "Security",
    type: "free",
    question:
      "Design a masking strategy for a customer table with name, email, national id, and purchase history, where the fraud team needs full values and analysts need masked values. Name the mechanism and how it differs per column.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Use Unity Catalog column masks, applied by group: the fraud team is exempt and sees full values, while analysts see masked values. Direct identifiers (national id, email) get full masking or tokenization, because they identify a person on their own; the name can be masked or suppressed depending on whether analysts need it for grouping. Purchase history, which is not directly identifying, may need no masking at all — but if it can be combined with other columns to identify someone, it should be generalised. The mask is enforced in Unity Catalog, not in each query, so it cannot be bypassed by writing different SQL.",
    keyPoints: [
      "Column masks in Unity Catalog, fraud team exempt, analysts masked",
      "Direct identifiers (national id, email) fully masked or tokenized",
      "Enforcement in Unity Catalog, not per query, so it cannot be bypassed",
    ],
  },
  {
    id: 89,
    topic: "db-security",
    topicName: "Security",
    type: "free",
    question:
      "Explain the difference between pseudonymisation and anonymisation, using a hashed email address as the example, and state which one GDPR treats as personal data.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "A hashed email is pseudonymised if the hash can be linked back to the person — for example, a keyed hash where the same email always produces the same hash, letting records be joined and the person re-identified. Pseudonymised data is still personal data under GDPR, because the link to the person survives. Anonymised data has no way back: the link is irreversibly destroyed, so the data cannot be traced to a person at all. The test is reversibility — if it can be undone, it is pseudonymisation.",
    keyPoints: [
      "Pseudonymisation: reversible link survives (keyed hash can re-identify)",
      "Anonymisation: link irreversibly destroyed, no way back to the person",
      "GDPR treats pseudonymised data as personal data; anonymised data is not",
    ],
  },
  {
    id: 90,
    topic: "db-security",
    topicName: "Security",
    type: "free",
    question:
      "A new analyst joins the team and needs to read three tables and write to one pipeline. Explain how least privilege applies, and name one thing that would violate it.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Least privilege means granting only the minimum needed: SELECT on the three tables they must read, and the specific write permission on the one pipeline — nothing else, and nothing at a higher level than required. Granting admin 'to keep it simple', copying the most senior engineer's access, or granting SELECT on the whole catalog when only three tables are needed would all violate it: each gives permissions the analyst's work does not require, and each creates risk that grows silently over time.",
    keyPoints: [
      "Grant only SELECT on the three tables and write on the one pipeline",
      "Violations: admin access, copying a senior's access, catalog-wide grants",
      "Extra permissions are silent growing risk, not convenience",
    ],
  },
  // ---- Data Governance (91–105) ----
  {
    id: 91,
    topic: "db-governance",
    topicName: "Governance",
    question:
      "A data engineer grants a team SELECT on a schema in Unity Catalog. Can the team read the tables inside that schema?",
    options: [
      "No — every table needs its own grant.",
      "Only tables created after the grant.",
      "Yes — permissions inherit down from the schema to its tables.",
      "Only if the team also has admin rights.",
    ],
    answer: 2,
    explanation:
      "Unity Catalog permissions inherit down the tree: a grant on a schema flows to the tables and views beneath it. That is the inheritance model — a grant at the top reaches everything below it unless something lower down overrides it. Separate per-table grants are for exceptions, not the default.",
  },
  {
    id: 92,
    topic: "db-governance",
    topicName: "Governance",
    question:
      "A governance team wants a machine-readable label on every column containing personal data, so policies and discovery tools can act on it automatically. Which mechanism should they use?",
    options: [
      "A spreadsheet of column names, because metadata must live outside the platform.",
      "Comments, because they are the only metadata Unity Catalog supports.",
      "Table names, because the column name itself is the label.",
      "Tags, because they are structured metadata that policies and tools can read.",
    ],
    answer: 3,
    explanation:
      "Tags are structured, machine-readable metadata: ABAC policies, discovery, and compliance reporting all read them, so a 'pii' tag on a column can drive masking and auditing automatically. Comments are human-readable explanations that tools cannot act on. A spreadsheet outside the platform drifts out of sync the moment the data changes.",
  },
  {
    id: 93,
    topic: "db-governance",
    topicName: "Governance",
    question:
      "A new analyst asks what a column called cust_seg means and who owns the table it sits in. Which governance mechanisms answer those two questions?",
    options: [
      "The table's storage location and its file size.",
      "Nothing — analysts are expected to guess from the column name.",
      "The cluster logs, which record who created the table.",
      "Tags for ownership and comments for meaning — tags carry structured metadata, comments carry the human explanation.",
    ],
    answer: 3,
    explanation:
      "Comments carry the human explanation of what a column means, and tags (including ownership tags) carry structured metadata about who owns it and what it contains. Together they make data discoverable: what is it, who owns it, and may I use it. Storage location and cluster logs answer neither question.",
  },
  {
    id: 94,
    topic: "db-governance",
    topicName: "Governance",
    question:
      "A team is granted SELECT on a catalog. A new schema with ten tables is added to that catalog a week later. Does the team need new grants to read the new tables?",
    options: [
      "No — the catalog grant inherits down to the new schema and its tables.",
      "Yes — new objects always need new grants.",
      "Only for the ten tables, not the schema.",
      "Only if the new schema is in the same region.",
    ],
    answer: 0,
    explanation:
      "Inheritance flows down the tree to everything beneath the grant, including objects created later. A catalog grant covers new schemas and tables added afterwards — that is the point of granting at a higher level. Per-object grants would be needed only for exceptions to the inherited access.",
  },
  {
    id: 95,
    topic: "db-governance",
    topicName: "Governance",
    question:
      "An auditor asks for a user's effective permission on a specific table. How is it determined?",
    options: [
      "By checking only the grants on that table itself.",
      "By asking the user what they think they can access.",
      "By walking up the inheritance tree — catalog, schema, table — and collecting every grant on the way.",
      "By checking the table's row count, because larger tables have more permissions.",
    ],
    answer: 2,
    explanation:
      "Effective permission is the union of grants on the object and everything above it in the tree: catalog, schema, then table. A grant on the catalog reaches the table even if no grant exists on the table itself. Checking only the table's own grants misses inherited access — the most common source of 'how can they see this?' surprises.",
  },
  {
    id: 96,
    topic: "db-governance",
    topicName: "Governance",
    question:
      "A column's values are the result of a complex business rule that new analysts keep misunderstanding. What is the best place to record the explanation?",
    options: [
      "Nowhere — analysts should reverse-engineer the rule from the data.",
      "A tag, because tags are human-readable explanations.",
      "The pipeline code only, because the rule lives in code.",
      "A comment on the column, where anyone reading the table will see it.",
    ],
    answer: 3,
    explanation:
      "Comments are the human-readable explanation attached to the object — they travel with the table and are visible to anyone who reads it. Tags are structured metadata for machines, not explanations for humans. Code-only documentation is invisible to analysts who only query the table, and reverse-engineering a rule from data is error-prone.",
  },
  {
    id: 97,
    topic: "db-governance",
    topicName: "Governance",
    question:
      "A compliance rule must apply to every column tagged 'pii' across the estate. Which mechanism makes that rule enforceable in one place?",
    options: [
      "Governed tags combined with ABAC policies, because the policy follows the tag everywhere.",
      "Comments on each PII column, because comments are policies.",
      "A grant on the catalog, because grants enforce masking.",
      "A dashboard listing PII columns, because visibility is enforcement.",
    ],
    answer: 0,
    explanation:
      "Governed tags plus ABAC policies are the enforcement pair: the tag marks the data, the policy attaches the rule (a row filter or column mask) to the tag, and every tagged column inherits it. Comments describe data but enforce nothing; grants control access rather than masking; and a dashboard lists the problem without fixing it.",
  },
  {
    id: 98,
    topic: "db-governance",
    topicName: "Governance",
    question:
      "A user can read a table but cannot read a second table in the same schema. Which statement about permission inheritance is true?",
    options: [
      "Inheritance flows up, so the schema grant must have been revoked.",
      "Inheritance flows down, so the difference must come from a grant or restriction at the table level.",
      "Inheritance does not exist — every table's access is independent.",
      "The user must have admin rights on one table and not the other.",
    ],
    answer: 1,
    explanation:
      "Inheritance flows down, not up: a schema grant reaches both tables equally, so a difference between two tables in the same schema must come from something at the table level — a specific grant on one, or a restriction. The direction matters: grants flow from the top of the tree downward, never upward.",
  },
  {
    id: 99,
    topic: "db-governance",
    topicName: "Governance",
    question:
      "During a governance review, the team finds a column of customer phone numbers with no tags and no comments. Why is this a governance gap?",
    options: [
      "It is not a gap — untagged columns are the default and perfectly fine.",
      "Without tags, ABAC policies and discovery tools cannot see that the column holds PII, so the masking and audit rules do not apply to it.",
      "Without comments, the column cannot be queried.",
      "Without tags, the table cannot be partitioned.",
    ],
    answer: 1,
    explanation:
      "An untagged PII column is invisible to the governance machinery: ABAC policies keyed on tags do not apply to it, discovery tools do not flag it, and audits miss it — the data is effectively ungoverned even though the rules exist. The column can still be queried and partitioned; the gap is that none of the policy layer can see it.",
  },
  {
    id: 100,
    topic: "db-governance",
    topicName: "Governance",
    question:
      "A user has SELECT on a catalog, SELECT on one schema in it, and no grants on any table. What can they read?",
    options: [
      "Nothing — table-level grants are always required.",
      "Only the catalog object itself, not any data.",
      "Every table under the catalog and the schema, because both grants inherit downward.",
      "Only tables in the schema they were granted, not the rest of the catalog.",
    ],
    answer: 2,
    explanation:
      "Both grants inherit downward: the catalog grant reaches every schema and table beneath it, and the schema grant reinforces access to its own tables. The user can read every table under the catalog. Table-level grants are not required when a higher-level grant already covers the object — that is the whole purpose of inheritance.",
  },
  // ---- Data Governance, free-text (101–105) ----
  {
    id: 101,
    topic: "db-governance",
    topicName: "Governance",
    type: "free",
    question:
      "A team is granted SELECT on a catalog, and a new schema with ten tables is added to it the next week. Explain whether the team can read the new tables, and why.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Yes, the team can read the new tables. Unity Catalog permissions inherit down the tree — catalog to schema to table — so a grant on the catalog flows to everything beneath it, including objects created after the grant was made. The team needs no new grants; the inheritance model is designed so that granting at a higher level covers future objects too. Only an exception to the inherited access would need a separate, lower-level grant.",
    keyPoints: [
      "Permissions inherit down: catalog → schema → table",
      "Inheritance covers objects created after the grant",
      "No new grants needed; only exceptions need lower-level grants",
    ],
  },
  {
    id: 102,
    topic: "db-governance",
    topicName: "Governance",
    type: "free",
    question:
      "Explain the difference between tags and comments in Unity Catalog, and give one use for each.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Tags are structured, machine-readable metadata: a 'pii' tag on a column can drive ABAC policies, discovery, and compliance reporting automatically. Comments are human-readable explanations attached to an object: a comment on a column explains what it means or how it is calculated, for the next person who reads the table. Tags are for machines to act on; comments are for humans to understand. Both improve discoverability, but only tags feed automation.",
    keyPoints: [
      "Tags: structured, machine-readable — drive policies, discovery, reporting",
      "Comments: human explanation of what data means or how it is calculated",
      "Only tags feed automation; comments feed understanding",
    ],
  },
  {
    id: 103,
    topic: "db-governance",
    topicName: "Governance",
    type: "free",
    question:
      "An auditor asks for a user's effective permission on a table. Explain how you would determine it.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Walk up the inheritance tree from the table: collect the grants on the table itself, then on its schema, then on its catalog — the effective permission is the union of all of them, because grants flow downward. A grant on the catalog reaches the table even if no grant exists on the table itself, so checking only the table's own grants would miss inherited access. The tree, not the table alone, is the source of truth.",
    keyPoints: [
      "Walk up the tree: table → schema → catalog",
      "Effective permission is the union of grants at every level",
      "Checking only the table's own grants misses inherited access",
    ],
  },
  {
    id: 104,
    topic: "db-governance",
    topicName: "Governance",
    type: "free",
    question:
      "A new analyst cannot find the table they need, and when they do find one they cannot tell what its columns mean or whether they may use it. Explain what good governance would have provided, naming the three questions a governed catalog answers.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "A governed catalog answers three questions before anyone queries: what is this data (tags and comments describing it), who owns it (ownership metadata), and may I use it (permissions showing the analyst's access). Tags and comments make the data discoverable and understandable, and Unity Catalog permissions make the access explicit. Without them, the analyst is guessing — and guessing wrong means either wasted time or an unauthorised query.",
    keyPoints: [
      "What is it? — tags and comments describe the data",
      "Who owns it? — ownership metadata",
      "May I use it? — permissions make access explicit",
    ],
  },
  {
    id: 105,
    topic: "db-governance",
    topicName: "Governance",
    type: "free",
    question:
      "Explain why an untagged column of phone numbers is a governance gap even when the company has masking rules for PII.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "The masking rules are enforced through governed tags: an ABAC policy attaches the mask to the 'pii' tag, so it only applies to columns carrying that tag. An untagged phone-number column is invisible to that machinery — the policy cannot see it, discovery tools do not flag it, and audits miss it. The rules exist but do not reach the data, so the column is effectively ungoverned. Governance only works when the metadata that drives it is complete.",
    keyPoints: [
      "Masking rules attach to tags — untagged columns are invisible to them",
      "Discovery and audit tools also miss untagged PII",
      "Rules that do not reach the data leave it effectively ungoverned",
    ],
  },
  // ---- Debugging and Deploying (106–120) ----
  {
    id: 106,
    topic: "db-debugging",
    topicName: "Debugging",
    question:
      "A Lakeflow Job with five tasks fails on the fourth task; the first three completed and wrote their results. What is the most efficient recovery?",
    options: [
      "Re-run the whole job from the start, because partial results cannot be trusted.",
      "Delete the job and recreate it, because failed jobs cannot be repaired.",
      "Run a repair run that re-runs only the failed task, with a parameter override if the failure was caused by a bad parameter.",
      "Wait for the next scheduled run, because repairs are not possible on failed jobs.",
    ],
    answer: 2,
    explanation:
      "A repair run re-runs only the tasks that failed — the first three tasks keep their results — and a parameter override fixes the run without editing the job definition. Re-running the whole job repeats successful work and can double-write downstream tables. Deleting and recreating the job loses its history, and waiting does not fix anything.",
  },
  {
    id: 107,
    topic: "db-debugging",
    topicName: "Debugging",
    question:
      "In the Spark UI, a job's stage shows 199 tasks finishing in seconds and one task running for 40 minutes. What does this pattern indicate?",
    options: [
      "A slow cluster — all tasks are equally affected.",
      "Data skew — one partition holds far more data than the others.",
      "A syntax error — the long task is stuck on bad code.",
      "Normal behaviour — every stage has one long task by design.",
    ],
    answer: 1,
    explanation:
      "One long task among many fast ones is the signature of data skew: a single partition (usually one hot key) holds far more data than the rest, so its task runs far longer. A slow cluster would slow all tasks equally, a syntax error would fail the task rather than slow it, and no stage is designed to have one 40-minute task among seconds-long ones. The fix is in the data or the partitioning, not the code.",
  },
  {
    id: 108,
    topic: "db-debugging",
    topicName: "Debugging",
    question:
      "A job failed because it was launched with the wrong date parameter. The team wants to re-run it with the correct date without changing the job definition. How?",
    options: [
      "Use a parameter override on the repair run, which changes the parameter for that run only.",
      "Edit the job definition, run it, then edit it back.",
      "Delete the failed run from history, which resets the parameter.",
      "It is impossible — the definition must be edited for every parameter change.",
    ],
    answer: 0,
    explanation:
      "A parameter override changes the parameter for that run only — the job definition stays clean, and the fix is visible in the run history. Editing the definition back and forth is error-prone and leaves no audit trail of what actually ran. Deleting history does not change parameters, and overrides exist precisely so definitions do not need editing for one-off fixes.",
  },
  {
    id: 109,
    topic: "db-debugging",
    topicName: "Debugging",
    question:
      "A team deploys notebooks to production by copying them between workspaces by hand. Deployments are inconsistent and nobody can say which version is live. What should they use instead?",
    options: [
      "Email, because it creates a record of what was sent.",
      "A shared drive, because it is simpler than a repository.",
      "Databricks Git folders, which sync workspace content with a repository so deployments go through branches, review, and CI/CD.",
      "Screenshots of the notebooks, because they prove what was deployed.",
    ],
    answer: 2,
    explanation:
      "Git folders connect a workspace to a Git repository, so notebooks and code move through branches, review, and CI/CD instead of by hand — every deployment has a history and a rollback. Copy-paste has no history, no review, and no way to say which version is live. Email and shared drives have the same problem in a different form, and screenshots prove nothing about the code that actually ran.",
  },
  {
    id: 110,
    topic: "db-debugging",
    topicName: "Debugging",
    question:
      "A team wants to deploy the same jobs and pipelines to development, staging, and production, identically every time, with validation before each deploy. What is the deployment unit?",
    options: [
      "A Declarative Automation Bundle, which packages jobs, pipelines, and notebooks as code and deploys them identically per environment.",
      "A single notebook copied to each workspace.",
      "A cluster, because clusters carry the jobs with them.",
      "A manual checklist, because automation cannot validate deployments.",
    ],
    answer: 0,
    explanation:
      "A Declarative Automation Bundle is the deployment unit: jobs, pipelines, and notebooks are declared as code, validated, and deployed identically to every environment. A copied notebook has no validation and drifts between environments; clusters do not carry job definitions; and a manual checklist is exactly the inconsistency bundles replace.",
  },
  {
    id: 111,
    topic: "db-debugging",
    topicName: "Debugging",
    question:
      "A job fails with an error message that names a missing file. The message does not say why the file is missing. Which source is most likely to show the underlying cause?",
    options: [
      "The billing system tables, which record the cost of the failed run.",
      "The cluster logs, which record the execution detail behind the error.",
      "The access system tables, which record who ran the job.",
      "The job's name, because it describes the failure.",
    ],
    answer: 1,
    explanation:
      "The error message says what failed; the cluster logs say why — they record the execution detail behind the summary, such as a failed mount, a permission error, or a path that does not exist. Billing and access tables answer cost and audit questions, not execution causes. Debugging from the message alone is guessing; the logs are the next step.",
  },
  {
    id: 112,
    topic: "db-debugging",
    topicName: "Debugging",
    question:
      "A pipeline that ran in 20 minutes for months suddenly takes 2 hours. Nothing in the code changed. Which source shows whether this slowness is new or has been building up?",
    options: [
      "The system tables, which hold run history and show the trend over time.",
      "The Spark UI for the latest run only, because history does not matter.",
      "The query profile, because it shows the trend across runs.",
      "The cluster logs, because they record every run's duration.",
    ],
    answer: 0,
    explanation:
      "System tables hold history — run durations, costs, and behaviour over time — so they show whether the slowness appeared suddenly or crept up over weeks. The Spark UI and query profile describe a single run, and cluster logs record execution detail rather than trends. 'Is this new or normal' is a history question, and history lives in the system tables.",
  },
  {
    id: 113,
    topic: "db-debugging",
    topicName: "Debugging",
    question:
      "A query's plan shows a broadcast hash join being used for a 50 GB dimension table, and the query is spilling to disk. Which diagnostic source revealed the join strategy, and what is the likely fix?",
    options: [
      "The access tables revealed it; the fix is to revoke access to the dimension table.",
      "The billing tables revealed it; the fix is to buy a larger warehouse.",
      "The query profile revealed it; the fix is to stop broadcasting the large table and use a shuffle join instead.",
      "The event logs revealed it; the fix is to add a data quality expectation.",
    ],
    answer: 2,
    explanation:
      "The query profile shows the plan, including the join strategy — a broadcast of a 50 GB table forces the whole dimension onto each executor and spills. The fix is a shuffle (sort-merge) join, which partitions both sides instead. Billing and access tables cannot show a plan, and expectations check data rather than join strategy.",
  },
  {
    id: 114,
    topic: "db-debugging",
    topicName: "Debugging",
    question:
      "A job run failed because a task received the wrong input path. The first three tasks succeeded. The team fixes the path. What is the correct recovery sequence?",
    options: [
      "Re-run the whole job with the fixed path.",
      "Delete the job and recreate it with the fixed path.",
      "Repair run of the failed task with a parameter override for the input path.",
      "Edit the pipeline code to hard-code the correct path, then re-run everything.",
    ],
    answer: 2,
    explanation:
      "Repair run plus parameter override: only the failed task re-runs, with the corrected path supplied for that run, and the job definition stays untouched. Re-running the whole job repeats successful work; deleting and recreating loses history; hard-coding the path fixes one run by breaking the next one that needs a different path.",
  },
  {
    id: 115,
    topic: "db-debugging",
    topicName: "Debugging",
    question:
      "A team wants every deployment to production to be reviewed, tested, and reversible. Which combination delivers that?",
    options: [
      "Manual notebook copies plus a shared chat message announcing the deploy.",
      "Git folders for source control plus Declarative Automation Bundles for validated, repeatable deployment.",
      "A single shared workspace where everyone edits production directly.",
      "Emailing the notebooks to the production owner for them to run.",
    ],
    answer: 1,
    explanation:
      "Git folders give the review and history (branches, pull requests, CI/CD), and bundles give the validated, repeatable deployment (validate, then deploy the same definition to each environment) — together they make deployments reviewed, tested, and reversible. Manual copies, shared workspaces, and email provide none of the three.",
  },
  // ---- Debugging, free-text (116–120) ----
  {
    id: 116,
    topic: "db-debugging",
    topicName: "Debugging",
    type: "free",
    question:
      "In the Spark UI, a stage shows 199 tasks finishing in seconds and one task running for 40 minutes. Explain what this pattern means and where the fix lies.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "This is data skew: one partition holds far more data than the others — usually one hot key — so its task runs far longer while the rest of the cluster idles. The fix lies in the data or the partitioning, not the code: salt the skewed key, repartition on a better key, or filter the hot key out. A slow cluster would slow all tasks equally, so a single long task points at the data distribution.",
    keyPoints: [
      "Data skew: one partition (usually one hot key) holds far more data",
      "Fix is in the data or partitioning: salt the key, repartition, or filter",
      "Not a code problem — a slow cluster would slow all tasks equally",
    ],
  },
  {
    id: 117,
    topic: "db-debugging",
    topicName: "Debugging",
    type: "free",
    question:
      "A five-task Lakeflow Job fails on the fourth task because it was given the wrong input path. Describe the recovery, and explain why re-running the whole job is the wrong move.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Run a repair run: it re-runs only the failed fourth task, with a parameter override supplying the correct input path for that run, and the job definition stays untouched. Re-running the whole job is wrong because it repeats the three tasks that already succeeded — wasting their work and, worse, potentially double-writing their downstream results. The repair run keeps the successful work and fixes only what failed.",
    keyPoints: [
      "Repair run: only the failed task re-runs",
      "Parameter override supplies the correct path for that run only",
      "Full re-run repeats successful work and risks double-writes",
    ],
  },
  {
    id: 118,
    topic: "db-debugging",
    topicName: "Debugging",
    type: "free",
    question:
      "Explain the deployment flow from a developer's laptop to production using Git folders and Declarative Automation Bundles, naming what each piece is responsible for.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "The developer works in a Git repository, and Git folders sync that repository into the workspace, so notebooks and code move through branches, review, and CI/CD instead of by hand. The Declarative Automation Bundle is the deployment unit: it declares the jobs, pipelines, and notebooks as code, validates the definition, and deploys it identically to development, staging, and production. Git folders own the source of truth and the review; bundles own the validated, repeatable deployment.",
    keyPoints: [
      "Git folders: sync repo to workspace; branches, review, CI/CD",
      "Bundles: declare jobs/pipelines as code, validate, deploy identically per environment",
      "Git owns the source of truth; bundles own the repeatable deployment",
    ],
  },
  {
    id: 119,
    topic: "db-debugging",
    topicName: "Debugging",
    type: "free",
    question:
      "A team deploys notebooks by copying them between workspaces. Explain two concrete problems this causes, and what replaces it.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "First, there is no history: nobody can say which version is live, when it changed, or what the previous version was, so a bad deploy cannot be rolled back with confidence. Second, there is no review: changes go straight to production without anyone checking them, and the copy drifts between workspaces so environments stop matching. Git folders plus Declarative Automation Bundles replace it — source control for history and review, bundles for validated, identical deployment to each environment.",
    keyPoints: [
      "No history: version live, change time, and rollback are all unknown",
      "No review: changes go straight to production and environments drift",
      "Replaced by Git folders (history/review) + bundles (validated deployment)",
    ],
  },
  {
    id: 120,
    topic: "db-debugging",
    topicName: "Debugging",
    type: "free",
    question:
      "A job is suddenly slow and nobody changed the code. State the diagnosis order — Spark UI, cluster logs, system tables, query profile — and what question each source answers.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Start with the Spark UI: which stage is slow or skewed. Then the cluster logs: what errored or warned during execution. Then the system tables: is this slowness new, or has it been building up over weeks — history answers that. Finally the query profile: what did the plan actually do — skipping, join strategy, shuffle. Each source answers a different question, and the order matters: where, what, whether it is new, and how.",
    keyPoints: [
      "Spark UI: which stage is slow or skewed",
      "Cluster logs: what errored; system tables: is this new or a trend",
      "Query profile: what the plan did (skipping, joins, shuffle)",
    ],
  },
  // ---- Data Modeling (121–135) ----
  {
    id: 121,
    topic: "db-modeling",
    topicName: "Modeling",
    question:
      "An orders table is queried mostly by order_date (one day at a time) and occasionally by region. Which partitioning choice fits its grain and access pattern?",
    options: [
      "Partition by order_id, because every order has a unique id.",
      "Partition by customer_id, because customers place the orders.",
      "Partition by order_date, because queries filter on one day at a time and the grain is one row per order.",
      "Do not partition at all, because partitioning never helps filtered queries.",
    ],
    answer: 2,
    explanation:
      "Partitioning maps to the grain and to the filters queries actually use: this table is filtered by order_date, so partitioning by date lets queries skip every other day's data. order_id and customer_id are high-cardinality columns that queries do not filter on — partitioning by them would create a small-files problem with no skipping benefit. Partition by what is filtered, not by what is unique.",
  },
  {
    id: 122,
    topic: "db-modeling",
    topicName: "Modeling",
    question:
      "Five dashboards each define 'monthly revenue' slightly differently, and executives get different numbers from each. What should the team create so every dashboard uses one definition?",
    options: [
      "A materialized view, because it stores the pre-computed revenue numbers.",
      "A Unity Catalog metric view, because it holds one governed, reusable definition of the metric.",
      "Five more dashboards, because the definitions will eventually agree.",
      "A copy of the revenue table per dashboard, because each dashboard needs its own data.",
    ],
    answer: 1,
    explanation:
      "A metric view holds a governed, reusable definition of a metric — one definition of monthly revenue, used everywhere — so every dashboard computes the same number the same way. A materialized view stores pre-computed results, not the definition; more dashboards and more copies multiply the disagreement rather than fixing it. Results versus definition is the deciding distinction.",
  },
  {
    id: 123,
    topic: "db-modeling",
    topicName: "Modeling",
    question:
      "A streaming pipeline writes thousands of small files a day into a bronze table, and queries over it keep getting slower. What maintenance fixes this?",
    options: [
      "VACUUM, which deletes the small files immediately.",
      "OPTIMIZE (compaction), which rewrites small files into balanced, larger ones.",
      "Partitioning by ingestion time, which creates even more files.",
      "Deleting the bronze table and rebuilding it from scratch every week.",
    ],
    answer: 1,
    explanation:
      "Compaction through OPTIMIZE rewrites many small files into fewer, balanced files, so metadata operations stop dominating every query. VACUUM removes old files rather than compacting current ones. More partitioning creates more files, and rebuilding the table weekly is a workaround for a maintenance task that OPTIMIZE exists to do.",
  },
  {
    id: 124,
    topic: "db-modeling",
    topicName: "Modeling",
    question:
      "A fact table of orders is almost always joined to a customer dimension on customer_id, and filtered by region. How should the fact table be clustered?",
    options: [
      "By customer_id and region, because those are the columns filtered and joined together.",
      "By order_date only, because dates are the most common filter in any table.",
      "By a random column, because clustering should be unpredictable.",
      "It should not be clustered, because joins do not benefit from co-location.",
    ],
    answer: 0,
    explanation:
      "Clustering should align with relationship access patterns: columns that are filtered or joined together should be co-located, so the join and the filter both skip data they do not need. customer_id is the join key and region is the filter — clustering on both serves the dominant access pattern. order_date is not part of this workload's pattern, and random clustering helps nobody.",
  },
  {
    id: 125,
    topic: "db-modeling",
    topicName: "Modeling",
    question:
      "A gold layer table is a straight copy of a silver table, with the same grain and the same columns. What is wrong with this design?",
    options: [
      "Nothing — gold tables should always mirror silver.",
      "Silver tables should never be copied, because it breaks lineage.",
      "Gold is dimensional and aggregated for a purpose; a copy adds cost without adding value.",
      "Gold tables must always be smaller than silver tables.",
    ],
    answer: 2,
    explanation:
      "Gold is the consumption layer: dimensional models and pre-computed aggregations shaped for a purpose, such as a dashboard or a report. A gold table that mirrors silver adds storage and maintenance cost without adding any value — the same queries could read silver directly. Copying does not break lineage, and gold has no required size relative to silver; the problem is purpose, not size.",
  },
  {
    id: 126,
    topic: "db-modeling",
    topicName: "Modeling",
    question:
      "A finance team defines 'net revenue' once, in a governed place, and every report must use that exact definition. Which object holds the definition?",
    options: [
      "A streaming table, because it processes revenue as it arrives.",
      "A Unity Catalog metric view, because it stores a governed, reusable metric definition.",
      "A temporary view, because it is defined once per session.",
      "A Delta table, because tables store definitions.",
    ],
    answer: 1,
    explanation:
      "A metric view stores the definition of a metric in Unity Catalog, governed and reusable — every report that references it computes net revenue the same way. A streaming table processes rows, a temporary view lasts one session and is not governed, and a Delta table stores data rather than definitions. One definition, used everywhere, is the metric view's job.",
  },
  {
    id: 127,
    topic: "db-modeling",
    topicName: "Modeling",
    question:
      "A table that receives heavy CDC writes has 40,000 files averaging 50 KB each, and queries over it are slow despite the small total size. What is the problem?",
    options: [
      "Too few files — the table needs more partitions.",
      "Too many small files — metadata operations dominate, and compaction is needed.",
      "The table is too small to benefit from Delta Lake.",
      "The queries are wrong — file count never affects performance.",
    ],
    answer: 1,
    explanation:
      "This is the small-files problem: 40,000 tiny files mean every query pays the metadata cost of listing and opening them all, which dominates the actual data read. The fix is compaction (OPTIMIZE) to rebalance toward fewer, larger files. More partitions would create more files, the table's size is not the issue, and file count absolutely affects performance.",
  },
  {
    id: 128,
    topic: "db-modeling",
    topicName: "Modeling",
    question:
      "A dashboard needs daily revenue by product category, refreshed every hour, from a 2-billion-row orders table. Scanning the full table every hour is too slow. What should the team build?",
    options: [
      "A streaming table, because dashboards need streaming data.",
      "A materialized view holding the pre-computed daily aggregation, refreshed incrementally.",
      "A metric view, because it stores the aggregated numbers.",
      "A larger warehouse, because the problem is compute power.",
    ],
    answer: 1,
    explanation:
      "A materialized view holds the pre-computed aggregation and maintains it incrementally, so the dashboard reads the small result instead of scanning 2 billion rows every hour. A streaming table processes rows as they arrive rather than holding an aggregate; a metric view stores the definition, not the numbers; and a larger warehouse makes a bad scan faster rather than removing it.",
  },
  {
    id: 129,
    topic: "db-modeling",
    topicName: "Modeling",
    question:
      "A team is choosing a partition column for a sales table. Which column is the best candidate?",
    options: [
      "order_id, with 900 million distinct values.",
      "country, with 12 distinct values, because queries filter by country.",
      "customer_email, with 300 million distinct values.",
      "exact_timestamp, with one distinct value per millisecond.",
    ],
    answer: 1,
    explanation:
      "Partitioning works on low-cardinality columns that queries actually filter on: 12 countries means 12 partitions, and a country-filtered query skips the other 11. High-cardinality columns (order_id, email, millisecond timestamps) would create millions of tiny partitions — the small-files problem — with no skipping benefit.",
  },
  {
    id: 130,
    topic: "db-modeling",
    topicName: "Modeling",
    question:
      "A sales workload needs fast reporting by product, region, and month, with drill-down from yearly totals to individual transactions. Which model fits?",
    options: [
      "A single wide table with no dimensions, because joins are slow.",
      "A dimensional model: a fact table of sales with product, region, and time dimensions.",
      "A streaming table, because reporting needs real-time data.",
      "A separate table per month, because months are the reporting grain.",
    ],
    answer: 1,
    explanation:
      "A dimensional model — a fact table holding the measures, joined to product, region, and time dimensions — is designed for exactly this: aggregations at any level and drill-down from totals to transactions. A single wide table duplicates dimension data and complicates aggregation; a streaming table is for ingestion, not reporting; and a table per month fragments the model and breaks year-over-year queries.",
  },
  // ---- Data Modeling, free-text (131–135) ----
  {
    id: 131,
    topic: "db-modeling",
    topicName: "Modeling",
    type: "free",
    question:
      "Design the layout for a 5-billion-row clickstream events table queried mostly by event_date and device type, with heavy CDC writes. State the partition choice, the clustering choice, and the file-size maintenance.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Partition by event_date: it is low-cardinality, matches the grain (one row per event, filtered by day), and lets queries skip other days. Cluster by device type (and the columns joined or filtered with it), because clustering aligns with access patterns and co-locates the rows queries read together. Maintain file sizes with regular compaction (OPTIMIZE), because heavy CDC writes create many small files and metadata overhead will dominate queries without it. Partition by grain and filters, cluster by access, compact for balance — in that order.",
    keyPoints: [
      "Partition by event_date: low-cardinality, matches grain and filters",
      "Cluster by device type / join-filter columns: aligns with access patterns",
      "Regular OPTIMIZE compaction: CDC writes create small files",
    ],
  },
  {
    id: 132,
    topic: "db-modeling",
    topicName: "Modeling",
    type: "free",
    question:
      "Explain the difference between a materialized view and a metric view, and give one scenario where each is the right choice.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "A materialized view stores pre-computed results: the numbers themselves, maintained incrementally — the right choice when a dashboard needs a daily aggregation refreshed hourly without scanning billions of rows. A metric view stores a governed definition: the formula for a metric, not the numbers — the right choice when five dashboards must agree on what 'monthly revenue' means. Results versus definition is the distinction: one holds the answer, the other holds how the answer is defined.",
    keyPoints: [
      "Materialized view: stores pre-computed results (the numbers)",
      "Metric view: stores a governed reusable definition (the formula)",
      "Scenario for each: fast dashboard aggregation vs one agreed metric definition",
    ],
  },
  {
    id: 133,
    topic: "db-modeling",
    topicName: "Modeling",
    type: "free",
    question:
      "A table has 40,000 files averaging 50 KB and queries are slow. Explain the problem and the fix, and why the fix is maintenance rather than a one-time change.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "This is the small-files problem: every query pays the metadata cost of listing and opening 40,000 files, which dominates the actual data read. The fix is compaction with OPTIMIZE, rewriting the small files into fewer, balanced ones. It is maintenance rather than a one-time change because writes — especially streaming and CDC — keep creating small files, so the imbalance returns unless compaction runs regularly, ideally automatically through Predictive Optimization.",
    keyPoints: [
      "Small-files problem: metadata overhead dominates the read",
      "Fix: OPTIMIZE compaction into fewer, balanced files",
      "Maintenance, not one-off: writes keep creating small files",
    ],
  },
  {
    id: 134,
    topic: "db-modeling",
    topicName: "Modeling",
    type: "free",
    question:
      "Design a dimensional model for a retail sales workload that reports by product, region, and month, with drill-down to individual transactions. Name the fact and the dimensions.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "The fact table holds one row per sale line with the measures (quantity, revenue, cost) and foreign keys to the dimensions. The dimensions are product (category, brand, SKU), region (country, state, store), and time (date, month, quarter, year). Aggregations roll up along the dimensions — monthly revenue by product and region — and drill-down follows the keys back to individual transactions. Materialized views can pre-compute the common aggregations, and a metric view can govern the definition of revenue so every report agrees.",
    keyPoints: [
      "Fact: one row per sale line with measures and dimension keys",
      "Dimensions: product, region, time",
      "Roll-up and drill-down along dimensions; metric view governs the revenue definition",
    ],
  },
  {
    id: 135,
    topic: "db-modeling",
    topicName: "Modeling",
    type: "free",
    question:
      "A team must decide between partitioning and clustering for a large table. Explain the rule for choosing between them, in two or three sentences.",
    options: [],
    answer: -1,
    explanation:
      "Free-text knowledge check — answer in your own words, then self-score against the model answer's key points.",
    modelAnswer:
      "Partition by the grain and by low-cardinality columns that queries actually filter on — partitioning only helps queries that filter on the partition column, and high-cardinality partition columns create the small-files problem. Cluster by the columns that are filtered or joined together, because clustering co-locates related rows for skipping and join efficiency without the file-count cost of partitioning. When the pattern is uncertain or changing, Liquid Clustering (or CLUSTER BY AUTO) adapts instead of forcing a fixed choice.",
    keyPoints: [
      "Partition: low-cardinality columns queries filter on; grain-aligned",
      "Cluster: columns filtered or joined together (access patterns)",
      "Uncertain or changing patterns → Liquid Clustering / CLUSTER BY AUTO",
    ],
  },
];
