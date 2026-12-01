// 162 ORIGINAL practice questions written for this app.
// They are not Databricks questions and are not copied from any source.
// The official exam guide (Oct 9, 2026) is a topic guide only.

import type { Question, Flashcard } from "./questions";

export const DATABRICKS_QUESTIONS: Question[] = [
  // ---- Developing Code for Data Processing (1–15) ----
  {
    id: 1,
    difficulty: "medium",
    hint: "Ask what the dashboard must do when a corrected reading arrives hours after the hour it belongs to — can the aggregate be restated, or is each row processed once and done?",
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
    difficulty: "medium",
    hint: "The audit needs the address as it was on a past date. Ask which approach keeps old values around instead of replacing them.",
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
    difficulty: "medium",
    hint: "The same install works in one environment and fails in another, so ask what differs between the environments rather than what is wrong with the code.",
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
    difficulty: "hard",
    hint: "The sink is a legacy HTTP API that no built-in connector offers. Ask which layer lets you run your own code on each batch.",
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
    difficulty: "hard",
    hint: "Events can be two hours late, and state cannot grow forever. Ask what sets the boundary between data that is still expected and data that is too late to keep.",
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
    difficulty: "medium",
    hint: "One task runs only sometimes, the other repeats per region. Ask which operator decides whether to run and which repeats a task over a list.",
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
    difficulty: "easy",
    hint: "The function must be callable from SQL in notebooks, warehouses, and other workspaces, under governance. Ask where a function has to live to be shared that widely.",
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
    difficulty: "hard",
    hint: "The helpers are copied into every cell of one big notebook. Ask what structure lets shared code be imported, tested, and deployed as a unit.",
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
    difficulty: "easy",
    hint: "The test must catch both a wrong filter and a wrong column. Ask which check compares the whole result — rows and schema — rather than one aspect of it.",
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
    difficulty: "hard",
    hint: "The driver was lost and the query restarted. Ask what records the query's progress so it can resume where it stopped instead of starting over.",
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
    difficulty: "medium",
    hint: "One need is per-transaction and immediate; the other is a daily total that must absorb corrections days later. Ask which need allows re-stating history and which does not.",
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
    difficulty: "medium",
    hint: "Revenue reporting needs the plan as it was at each quarter end. Ask what happens to the old plan value when a change is recorded.",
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
    difficulty: "hard",
    hint: "Two things must hold after a driver failure: no double-counting, and no unbounded state. Ask which mechanism records progress and which one limits how much history the query keeps.",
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
    difficulty: "hard",
    hint: "Lakeflow Pipelines is the default, so ask what a workload would need that a declarative pipeline cannot express — and when custom execution control matters.",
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
    difficulty: "hard",
    hint: "The install fails before any code runs. Ask what to read first, and whether the problem lives in the code or in the environment around it.",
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
    difficulty: "easy",
    hint: "Files land every hour and only the new ones should be picked up. Ask which tool remembers what it has already processed.",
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
    difficulty: "easy",
    hint: "The source is a live database and only changed rows should move, continuously. Ask which tool reads changes from the database rather than re-reading tables.",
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
    difficulty: "medium",
    hint: "The pipeline is incremental CDC and the target is an existing table format. Ask whether the CDC flow is tied to one target format or works with more than one.",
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
    difficulty: "easy",
    hint: "The partner does not use Databricks but needs to read a live table. Ask which sharing mode is built for recipients outside the platform.",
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
    difficulty: "hard",
    hint: "Neither retailer will expose raw customer data, yet they want combined analysis. Ask what lets both sides query combined data while keeping their own rows hidden.",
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
    difficulty: "medium",
    hint: "Analysts must query MySQL in place, with access governed centrally. Ask which capability queries an external system without copying it, under Unity Catalog.",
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
    difficulty: "medium",
    hint: "Events must land within seconds with exactly-once handling. Ask which design streams from a message bus continuously rather than batching or querying in place.",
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
    difficulty: "easy",
    hint: "The files are binary images, not text. Ask whether the ingestion tooling is limited to text formats or handles binary alongside the rest.",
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
    difficulty: "medium",
    hint: "The nightly reload is about to miss its window. Ask what changes when only the rows that changed move, instead of the whole table.",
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
    difficulty: "hard",
    hint: "Only the finance team may query the federated connection. Ask where access to a federated source is controlled — in the source, in code, or in the governance layer.",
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
    difficulty: "medium",
    hint: "One source is a live message bus, the other drops files into storage nightly. Ask which tool matches each source, and what both land into first.",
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
    difficulty: "medium",
    hint: "The source is a MySQL database, not a file landing zone. Ask what each tool actually reads — database changes, or files in storage.",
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
    difficulty: "medium",
    hint: "One case is a partner reading a shared table; the other is two parties analysing combined data without exposing rows. Ask what the recipient actually sees in each case.",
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
    difficulty: "hard",
    hint: "The federated connection sits behind Unity Catalog. Ask which two mechanisms govern it — one deciding who may query, the other securing the link itself.",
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
    difficulty: "hard",
    hint: "Fifty million rows are reloaded in full every night. Ask what the nightly work is proportional to once only changed rows move.",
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
    difficulty: "hard",
    hint: "The ranking has no grouping and runs for hours. Ask where all 800 million rows end up when there is no partition to spread them across.",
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
    difficulty: "easy",
    hint: "The column already holds structured JSON. Ask which function pulls a nested field out by path, without turning the whole document back into text.",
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
    difficulty: "easy",
    hint: "Tickets must be classified as they flow through, inside the pipeline. Ask which capability classifies or enriches text in SQL as the data flows, without a separate service.",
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
    difficulty: "medium",
    hint: "Ask which action keeps the rows out of gold while a human looks at them, instead of letting them through or destroying them.",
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
    difficulty: "hard",
    hint: "One key holds 90% of the rows, so one task does nearly all the work. Ask what spreads that hot key's rows across partitions.",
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
    difficulty: "hard",
    hint: "The aggregation groups half a billion rows by two keys. Ask what must happen to rows with the same key before they can be grouped together.",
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
    difficulty: "easy",
    hint: "New fields appear and old ones disappear every few weeks. Ask what storage lets the schema change without a pipeline rewrite.",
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
    difficulty: "medium",
    hint: "Ask which action fits records nobody will ever use again, where losing them costs nothing.",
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
    difficulty: "medium",
    hint: "Ask what disappears when the classification step runs inside the pipeline, in SQL, instead of in a separate system afterwards.",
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
    difficulty: "hard",
    hint: "Ask whether the frame treats tied days as separate rows in order, or lumps equal values into one group.",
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
    difficulty: "medium",
    hint: "Three kinds of bad records, three different fates. Ask what each kind needs next — a human look, nothing at all, or a full stop.",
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
    difficulty: "medium",
    hint: "Fields change every few weeks. Ask what breaks when the schema is baked into fixed columns, and which two functions read stored documents instead.",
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
    difficulty: "easy",
    hint: "A ranking runs for hours on a large table. Ask where the work is concentrated when the window has no grouping.",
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
    difficulty: "easy",
    hint: "Classification happens outside the pipeline today. Ask what a single in-pipeline step replaces — export, service, and re-import.",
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
    difficulty: "hard",
    hint: "One task dominates because one key holds nearly all the rows. Ask what the pattern is called and what spreads the hot key out.",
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
    difficulty: "easy",
    hint: "The question is who spent the most, by user and job. Ask which family of system tables records cost and spend.",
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
    difficulty: "easy",
    hint: "Quality dropped but the pipeline still completed. Ask which record keeps every expectation result in run order.",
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
    difficulty: "hard",
    hint: "Ask what watches a well-defined measure and sends a notification the moment it crosses the limit, without anyone checking a screen.",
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
    difficulty: "medium",
    hint: "The check must run from a script, with no UI. Ask which interfaces expose job and pipeline status to code.",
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
    difficulty: "easy",
    hint: "The question is who queried a PII table last week. Ask which system-table family is the audit trail for who touched what.",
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
    difficulty: "easy",
    hint: "The cluster may have sat idle for days. Ask which tables record what ran, on which compute, and for how long.",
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
    difficulty: "medium",
    hint: "Ask what sends a notification automatically when the warehouse's health condition is met, instead of relying on a weekly manual look.",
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
    difficulty: "hard",
    hint: "The run took an unexpected branch. Ask which monitoring capability explicitly covers a job's branching behaviour.",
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
    difficulty: "medium",
    hint: "Ask which source can attribute the increase to specific jobs and users, in one query, before any invoice arrives.",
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
    difficulty: "hard",
    hint: "The run succeeded but gold has fewer rows than yesterday. Ask which source records behaviour — what the run actually did — rather than just its status.",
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
    difficulty: "easy",
    hint: "Three questions: cost, cluster runtime, who accessed a table. Ask which system-table family answers each kind of question.",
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
    difficulty: "hard",
    hint: "The pipeline feeds the executive dashboard and problems must be caught early. Ask what to watch — health, cost, quality — and what fires when a threshold is crossed.",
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
    difficulty: "medium",
    hint: "A successful run produced fewer rows than usual. Ask why a status view cannot explain it, and which record shows what the run actually did.",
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
    difficulty: "medium",
    hint: "One is watched by a person, the other fires by itself. Ask what makes an alert's trigger stable enough to trust over time.",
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
    difficulty: "easy",
    hint: "A script must check every job's latest run status each morning. Ask which three programmatic interfaces expose that status without opening the UI.",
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
    difficulty: "medium",
    hint: "Ask which organisation keeps working as the filter mix shifts, without anyone re-tuning it by hand.",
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
    difficulty: "hard",
    hint: "Four hundred million distinct values became partitions. Ask what happens to file sizes and metadata work when a partition column has that many values.",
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
    difficulty: "easy",
    hint: "The team used to schedule maintenance jobs by hand. Ask what now runs the maintenance automatically, and on which kind of table.",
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
    difficulty: "easy",
    hint: "Each delete rewrites whole files and takes minutes. Ask what lets a delete be recorded as a small marker instead of a full rewrite.",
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
    difficulty: "easy",
    hint: "The same aggregation runs over the same table every hour. Ask what helps when the same data is read again and again.",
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
    difficulty: "hard",
    hint: "Two minutes became twenty. Ask what the diagnostic view shows first — how much data was scanned, how the join ran, or how much data moved between partitions.",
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
    difficulty: "easy",
    hint: "Ask what lets downstream work read only what changed since the last run, instead of rebuilding from the full table.",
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
    difficulty: "medium",
    hint: "The team cannot predict the query patterns. Ask which option hands the clustering decision to the system instead of requiring a choice up front.",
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
    difficulty: "hard",
    hint: "Ask what happens to a sort done six months ago as fresh data keeps landing after it.",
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
    difficulty: "medium",
    hint: "Managed tables, automatic maintenance, adaptive layout. Ask which pieces of manual work disappear when the system maintains the tables itself.",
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
    difficulty: "medium",
    hint: "Ask which organisation keeps up when the filter mix shifts, and why a fixed sort or a single partition column would fall behind.",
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
    difficulty: "medium",
    hint: "Two minutes became twenty. Ask which three bottleneck types the diagnostic view can reveal, and why the fix depends on which one it is.",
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
    difficulty: "easy",
    hint: "One workload re-reads the same table hourly; the other scans new data once. Ask what a cache can actually serve — data seen before, or data never read.",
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
    difficulty: "hard",
    hint: "Two features, two different problems. Ask what each one changes — the cost of changing rows, or the cost of reading them.",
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
    difficulty: "hard",
    hint: "Maintenance used to be scheduled by hand. Ask what the automation runs, which tables it applies to, and which manual jobs it removes.",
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
    difficulty: "hard",
    hint: "One rule must hold on 400 tables. Ask what lets a single policy follow the data everywhere instead of being written table by table.",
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
    difficulty: "easy",
    hint: "Only the fraud team may see the full national id; everyone else sees it masked. Ask which feature controls what a column shows per group.",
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
    difficulty: "medium",
    hint: "The DELETE ran, but the data may still be reachable. Ask where else a customer's data lives besides the current rows of one table.",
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
    difficulty: "hard",
    hint: "Emails were replaced with a keyed hash. Ask whether the link back to the person is truly gone, or merely hidden behind a key.",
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
    difficulty: "easy",
    hint: "A new analyst joins. Ask what 'minimum needed for the work' means when granting access — and what would clearly exceed it.",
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
    difficulty: "medium",
    hint: "Junior analysts must see only their own region's rows. Ask which mechanism hides rows per user, and how it can be attached once and apply everywhere.",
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
    difficulty: "hard",
    hint: "Phone numbers must be masked before they land in any table. Ask where masking has to happen so the raw values never sit in a table at all.",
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
    difficulty: "medium",
    hint: "Ask which method replaces the id with a stand-in that the fraud team can turn back into the original, while nobody else can.",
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
    difficulty: "easy",
    hint: "The team wants average age by city without exposing anyone's age. Ask which method coarsens values so individuals disappear but the aggregate survives.",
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
    difficulty: "easy",
    hint: "A grant was made on a catalog. Ask which direction permissions travel in the hierarchy, and what sits beneath a catalog.",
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
    difficulty: "medium",
    hint: "One rule, 400 tables, no per-table work. Ask what is tagged once, what policy attaches to the tag, and why separate grants would drift apart.",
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
    difficulty: "medium",
    hint: "The customer asked for erasure. Ask which places still hold their data after the current rows are deleted.",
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
    difficulty: "hard",
    hint: "Fraud needs full values, analysts need masked ones, and the columns differ in sensitivity. Ask which mechanism enforces different views per group, and which columns need the strongest treatment.",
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
    difficulty: "hard",
    hint: "A hashed email is the example. Ask what decides whether it is still personal data — whether the link to the person can be undone.",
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
    difficulty: "easy",
    hint: "The analyst needs three tables to read and one pipeline to write to. Ask what the minimum grant looks like, and which shortcut would hand over too much.",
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
    difficulty: "easy",
    hint: "The grant was made on a schema. Ask which direction permissions travel, and whether the tables beneath inherit it.",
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
    difficulty: "easy",
    hint: "Policies and discovery tools must act on the label automatically. Ask which metadata machines can read and act on, versus what humans read.",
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
    difficulty: "easy",
    hint: "One question is about meaning, the other about ownership. Ask which mechanism explains a column to a person and which carries structured metadata.",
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
    difficulty: "medium",
    hint: "A new schema and ten tables appeared after the grant. Ask whether grants reach objects created later, or only the ones that existed at grant time.",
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
    difficulty: "hard",
    hint: "The auditor wants the effective permission on one table. Ask which levels of the hierarchy have to be collected to work it out.",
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
    difficulty: "easy",
    hint: "New analysts keep misunderstanding a column's business rule. Ask where an explanation lives so anyone reading the table sees it.",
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
    difficulty: "medium",
    hint: "One rule must cover every column with a given label. Ask which two mechanisms combine so a single rule follows the label everywhere.",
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
    difficulty: "hard",
    hint: "Two tables in the same schema, different access. Ask which direction inheritance flows, and where a difference between siblings must come from.",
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
    difficulty: "hard",
    hint: "A phone-number column has no tags and no comments. Ask which governance machinery cannot see it, and what that means for the rules that exist.",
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
    difficulty: "hard",
    hint: "Grants exist at the catalog level and at one schema level, none on tables. Ask how those grants combine, and how far down they reach.",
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
    difficulty: "medium",
    hint: "New tables arrived after the grant. Ask whether inheritance covers objects created later, or stops at what existed when the grant was made.",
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
    difficulty: "easy",
    hint: "One mechanism is for machines, the other for people. Ask which one drives policies and discovery, and which one explains meaning.",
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
    difficulty: "medium",
    hint: "The auditor wants one user's effective permission. Ask which levels to walk and how the grants at each level combine.",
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
    difficulty: "medium",
    hint: "The analyst cannot find the table, understand its columns, or tell whether they may use it. Ask which three questions a governed catalog answers before anyone queries.",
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
    difficulty: "hard",
    hint: "The company has masking rules, yet a phone-number column is ungoverned. Ask what the rules attach to, and why a column without it stays invisible to them.",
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
    difficulty: "medium",
    hint: "Three tasks succeeded, the fourth failed. Ask what re-runs only the work that failed, and how a bad parameter can be fixed for that run alone.",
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
    difficulty: "hard",
    hint: "199 tasks finished in seconds, one ran 40 minutes. Ask what uneven distribution that pattern points to, and what it rules out.",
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
    difficulty: "easy",
    hint: "The job failed on a wrong date parameter. Ask how to change the parameter for one run without touching the definition.",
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
    difficulty: "easy",
    hint: "Copies by hand leave nobody able to say which version is live. Ask what connects the workspace to a repository so deploys gain history and review.",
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
    difficulty: "easy",
    hint: "The same jobs must land identically in dev, staging, and prod, with validation. Ask what the deployment unit is when definitions are code.",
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
    difficulty: "medium",
    hint: "The message names a missing file but not why it is missing. Ask which source records the execution detail behind the error.",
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
    difficulty: "medium",
    hint: "Twenty minutes became two hours, with no code change. Ask which source holds history across runs, so you can tell whether the slowness is new or creeping.",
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
    difficulty: "hard",
    hint: "The plan shows a very large table being broadcast and the query spills. Ask which diagnostic view reveals the join strategy, and what join fits a large side.",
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
    difficulty: "medium",
    hint: "Three tasks succeeded, one failed on a wrong input path, and the path is now fixed. Ask which recovery keeps the successful work and supplies the corrected path for one run only.",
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
    difficulty: "medium",
    hint: "Deploys must be reviewed, tested, and reversible. Ask which two pieces together give history and review on one side and validated, repeatable deployment on the other.",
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
    difficulty: "medium",
    hint: "One task ran 40 minutes while 199 finished in seconds. Ask what that imbalance means and where the fix lies — in the code or in the data.",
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
    difficulty: "easy",
    hint: "A five-task job failed on the fourth task. Ask what the recovery is, and what a full re-run would waste or risk.",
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
    difficulty: "medium",
    hint: "Code must travel from a laptop to production with review and rollback. Ask which piece owns the source of truth and which owns the deployment.",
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
    difficulty: "medium",
    hint: "Copies by hand are the current deploy method. Ask which two concrete problems that causes, and what replaces it.",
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
    difficulty: "hard",
    hint: "The job is suddenly slow and nobody changed the code. Ask which source answers each question — where, what, whether it is new, and how the plan behaved.",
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
    difficulty: "medium",
    hint: "Queries filter by one day at a time. Ask which column the partitioning should follow — the one queries filter on, or the one that is unique.",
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
    difficulty: "easy",
    hint: "Ask what lets five dashboards share one agreed way of computing the number, instead of each keeping its own.",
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
    difficulty: "easy",
    hint: "Ask which maintenance task turns many tiny files into fewer, sensibly sized ones.",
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
    difficulty: "medium",
    hint: "The fact table is joined on one column and filtered on another, almost always. Ask which columns the co-location should follow.",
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
    difficulty: "hard",
    hint: "Gold is a straight copy of silver. Ask what gold is supposed to add, and what a copy costs without adding it.",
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
    difficulty: "easy",
    hint: "Ask which object holds the agreed formula itself, rather than the rows or the computed numbers.",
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
    difficulty: "medium",
    hint: "40,000 files averaging 50 KB, and queries are slow despite the small total size. Ask what dominates the cost of reading — the data, or the files themselves.",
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
    difficulty: "hard",
    hint: "Ask what stores the finished daily numbers so the dashboard reads a small result instead of scanning the whole table every hour.",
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
    difficulty: "medium",
    hint: "Four candidate partition columns, very different cardinalities. Ask which one is low-cardinality and actually filtered on.",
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
    difficulty: "medium",
    hint: "Reporting by product, region, and month, with drill-down to transactions. Ask which model separates measures from the things they are analysed by.",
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
    difficulty: "hard",
    hint: "Five billion rows, queried by date and device type, with heavy CDC writes. Ask which decision comes first — the partition, the clustering, or the file-size maintenance.",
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
    difficulty: "easy",
    hint: "Ask what a dashboard needs when the full scan is too slow, and what five disagreeing dashboards need instead.",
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
    difficulty: "medium",
    hint: "40,000 tiny files, slow queries. Ask what the problem is called, what fixes it, and why the fix has to keep happening.",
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
    difficulty: "medium",
    hint: "Retail sales by product, region, and month, with drill-down. Ask which table holds the measures and which ones hold the things they are sliced by.",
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
    difficulty: "hard",
    hint: "Partitioning and clustering both organise data. Ask which one follows the grain and the filters, and which one follows the columns read together.",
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

  // ---- Expansion: 27 new questions (136–162), 3 per section ----
  // ---- Code, new (136–138) ----
  {
    id: 136,
    topic: "db-code",
    topicName: "Code",
    difficulty: "easy",
    hint: "The same command works in one environment and not the other, so ask what the failing environment cannot reach or cannot use — rather than blaming the command itself.",
    question:
      "A notebook runs %pip install for a private Python wheel hosted on an internal package index. The install works on a classic cluster but fails on serverless compute with an error saying the package cannot be found. The wheel itself is valid and installs locally. What is the most likely cause?",
    options: [
      "Serverless compute cannot install Python packages at all.",
      "The notebook is using the wrong Python version for the wheel.",
      "Serverless compute cannot reach the internal package index, or the wheel is not compatible with the serverless environment's Python version.",
      "The wheel must be converted to a JAR before serverless compute can use it.",
    ],
    answer: 2,
    explanation:
      "%pip install works on serverless compute — the failure is environmental, not a missing capability. The usual causes are that the serverless environment cannot reach a private package index, or the wheel's Python version or platform tags do not match the serverless runtime. Check index reachability and wheel compatibility before rewriting code; a package that installs on a classic cluster but not on serverless is an environment problem.",
  },
  {
    id: 137,
    topic: "db-code",
    topicName: "Code",
    difficulty: "medium",
    hint: "One requirement is per batch, not per row. Ask which mechanism hands you the whole micro-batch at once.",
    question:
      "A streaming query must write each micro-batch of processed events to a legacy inventory API that accepts only one HTTP call per batch, and the write must happen exactly once per batch even if the query restarts. A second requirement is to update a per-batch summary row in a Delta table from the same micro-batch. Which pair of mechanisms fits?",
    options: [
      "foreach with a per-row HTTP call, because per-row writes are exactly once by default.",
      "foreachBatch for both the API call and the Delta write, because it runs once per micro-batch with the batch's DataFrame.",
      "A Lakeflow Pipeline streaming table, because it supports custom HTTP sinks.",
      "foreachBatch for the API call and a separate batch job for the Delta write, because one mechanism cannot do both.",
    ],
    answer: 1,
    explanation:
      "foreachBatch hands you the whole micro-batch as a DataFrame once per batch, so one HTTP call can cover the batch and the Delta write can happen in the same batch scope — exactly-once per batch when combined with a checkpoint. foreach is per-row, which is the wrong granularity for one call per batch and gives no batch-level guarantee. A streaming table has no custom HTTP sink, and splitting the two writes into separate jobs breaks the per-batch atomicity.",
  },
  {
    id: 138,
    topic: "db-code",
    topicName: "Code",
    difficulty: "hard",
    hint: "The query works from a fresh checkpoint but not the old one. Ask what the old checkpoint remembers about the query besides its position in the stream.",
    question:
      "A streaming query has run for months from a checkpoint location. The team adds a new column to the source and updates the query to select it. On restart, the query fails with a schema mismatch error against the checkpointed state. The source data is fine, and the new query runs correctly from a fresh checkpoint. The team is tempted to just delete the old checkpoint and restart. What is the cause, and what is the safe fix?",
    options: [
      "The checkpoint is corrupt and must be deleted; checkpoints can never survive a schema change.",
      "The checkpoint stores the query's old schema and state, so a schema change makes it incompatible — the safe fix is to start a new checkpoint (or migrate state) and accept reprocessing from the new starting point.",
      "The watermark is too tight, so the new column's values are dropped before they reach the query.",
      "The output mode is wrong; switching from append to complete fixes any checkpoint mismatch.",
    ],
    answer: 1,
    explanation:
      "A checkpoint records more than offsets — it records the query's schema and state, so evolving the query's schema makes the stored state incompatible. The safe fix is a new checkpoint location (or a state migration), accepting that the query reprocesses from the new starting point. Deleting the checkpoint blindly is the trap: it also discards the exactly-once progress, so the restart may reprocess or skip data. The watermark and output mode are unrelated to a schema mismatch.",
  },
  // ---- Ingestion, new (139–141) ----
  {
    id: 139,
    topic: "db-ingestion",
    topicName: "Ingestion",
    difficulty: "easy",
    hint: "The source is a file landing zone and new columns keep appearing. Ask which ingestion behaviour absorbs a new column without a pipeline rewrite.",
    question:
      "A supplier drops CSV files into cloud storage every night, and every few weeks a new column appears in the files. The team wants the new columns to land in the bronze table without anyone editing the pipeline each time. Which ingestion behaviour makes that possible?",
    options: [
      "A fixed-schema batch read, because it ignores columns it does not know.",
      "Auto Loader with schema inference and evolution, because it detects new columns and adds them to the bronze table.",
      "Lakeflow Connect, because it reads the supplier's database log.",
      "Lakehouse Federation, because it queries the files in place.",
    ],
    answer: 1,
    explanation:
      "Auto Loader infers the schema of incoming files and can evolve it — new columns are detected and added to the target table, so the pipeline keeps working as the supplier's format changes. A fixed-schema batch read would fail or drop the new columns. Lakeflow Connect reads relational databases, not files, and Federation queries a live system in place rather than ingesting files.",
  },
  {
    id: 140,
    topic: "db-ingestion",
    topicName: "Ingestion",
    difficulty: "medium",
    hint: "CDC reads changes from the source — ask what the source must be able to provide for that to work at all.",
    question:
      "A team is setting up Lakeflow Connect CDC from an old on-premises orders database into Delta. The first sync works, but incremental updates never arrive — only the initial snapshot lands, and the pipeline reports no errors. The database team confirms the tables have no primary keys and change tracking was never enabled. What is the most likely cause?",
    options: [
      "The pipeline needs a larger cluster, because CDC snapshots are slow.",
      "CDC depends on the source exposing its changes — without primary keys and change tracking enabled, the connector cannot identify which rows changed.",
      "The target must be Iceberg, because CDC into Delta does not support incremental updates.",
      "The pipeline needs Auto Loader instead, because Connect cannot do an initial snapshot.",
    ],
    answer: 1,
    explanation:
      "CDC reads the source's change log, and that only works if the source can expose its changes: change tracking (or an equivalent log) must be enabled, and rows need a stable key so changes can be matched to existing rows. Without those, the connector can take an initial snapshot but cannot tell what changed afterwards — so nothing incremental ever arrives, and no error is raised because nothing failed. The target format and cluster size are unrelated.",
  },
  {
    id: 141,
    topic: "db-ingestion",
    topicName: "Ingestion",
    difficulty: "hard",
    hint: "The partner must read live data, but the raw rows must stay hidden. Ask what the recipient actually sees in each sharing pattern.",
    question:
      "Two insurers want to analyse combined claims behaviour to price a joint product. Each holds customer-level claims data it cannot expose to the other, and both must be able to prove afterwards exactly which queries ran. A junior engineer proposes OpenSharing the claims tables to each other, arguing that sharing is live and revocable. Why is that the wrong pattern, and what fits instead?",
    options: [
      "OpenSharing is right — revocable access is the same as privacy, because the partner can be cut off later.",
      "A Clean Room, because both sides run agreed queries over combined data without seeing each other's raw rows, and the queries themselves are the audit trail.",
      "Lakehouse Federation, because it copies both datasets into one workspace where they can be joined.",
      "Auto Loader, because it ingests both insurers' files into one table without sharing.",
    ],
    answer: 1,
    explanation:
      "OpenSharing gives the recipient the live table — they read the raw rows, and revoking access later does not undo what was already seen. A Clean Room is the privacy-preserving pattern: both sides contribute data, only agreed queries run over the combination, neither side sees the other's raw rows, and the query log is the audit trail of exactly what ran. Federation queries data in place without that privacy boundary, and Auto Loader is an ingestion tool, not a collaboration pattern.",
  },
  // ---- Manipulation, new (142–144) ----
  {
    id: 142,
    topic: "db-manipulation",
    topicName: "Manipulation",
    difficulty: "easy",
    hint: "The threshold is a static setting, but the plan was chosen while the query was running. Ask what can revise a plan using real sizes instead of estimates.",
    question:
      "A query joins a 1 TB fact table to a 300 MB dimension table. The configured broadcast threshold is 100 MB, so the team expects a shuffle join — but the query profile shows a broadcast hash join, and the query runs fast. Why did the broadcast happen?",
    options: [
      "The threshold setting is ignored for all joins over 100 MB.",
      "Adaptive Query Execution re-planned the join at runtime using actual table statistics, and broadcast the dimension because it fit in memory.",
      "The fact table was broadcast instead, because it is the larger side.",
      "Broadcast joins are chosen randomly when the threshold is exceeded.",
    ],
    answer: 1,
    explanation:
      "The broadcast threshold is a static, pre-execution setting based on estimates. Adaptive Query Execution can re-plan the join at runtime using actual statistics: if the small side really fits in memory, AQE broadcasts it even though it exceeds the configured threshold. The threshold is not ignored and nothing is random — the runtime plan simply used better information than the estimate.",
  },
  {
    id: 143,
    topic: "db-manipulation",
    topicName: "Manipulation",
    difficulty: "medium",
    hint: "The pipeline reports no errors, yet the orders are missing. Ask what happens to data that arrives after the line the query uses to decide what is too late.",
    question:
      "A streaming aggregation counts orders by event-time hour with a watermark of 1 hour. A partner system regularly delivers a batch of corrected orders 3 hours late, and the team notices those orders never appear in the hourly counts. The pipeline runs without errors and the event log shows no dropped rows. What is happening?",
    options: [
      "The late orders are queued and will appear in the next hourly count.",
      "The watermark has passed their event time, so the state for those hours is gone and the late events are silently dropped.",
      "The orders are quarantined by a data quality expectation.",
      "The aggregation is in complete mode, so late orders overwrite the earlier counts.",
    ],
    answer: 1,
    explanation:
      "A watermark of 1 hour means the query considers data more than 1 hour late to be too late: the state for those event-time hours has already been dropped, so the 3-hour-late orders are silently ignored — no error, no quarantine, nothing in the log. The watermark is doing its job of bounding state; the problem is that it does not match the partner's actual lateness. The fix is a watermark that reflects the real delivery delay, or a design that handles late corrections separately.",
  },
  {
    id: 144,
    topic: "db-manipulation",
    topicName: "Manipulation",
    difficulty: "hard",
    hint: "Volume is flat but the state keeps growing. Ask what is supposed to throw old state away — and what happens when that mechanism is missing.",
    question:
      "A streaming query computes session windows over click events with no watermark, grouping by user id. It runs fine for a week, then slows steadily, its state store grows every day, and eventually executors run out of memory. The event volume is flat and the cluster has not changed. What is the cause?",
    options: [
      "The click volume grew, so the state store grew with it.",
      "Without a watermark there is no bound on state: every session ever seen stays in the state store, so it grows forever even at flat volume.",
      "The query is in complete output mode, which rewrites the whole result each time.",
      "The checkpoint location ran out of disk, which slows the state store.",
    ],
    answer: 1,
    explanation:
      "State in a streaming aggregation is only evicted when the watermark passes it — with no watermark, nothing is ever evicted, so every session the query has ever seen stays in the state store. The store grows with the number of distinct sessions over time, not with the daily event volume, which is why flat volume still leads to out-of-memory executors after a week. The fix is a watermark matched to the session gap, so old sessions are dropped. Output mode and checkpoint disk do not cause unbounded state growth.",
  },
  // ---- Monitoring, new (145–147) ----
  {
    id: 145,
    topic: "db-monitoring",
    topicName: "Monitoring",
    difficulty: "easy",
    hint: "The question is about money over a month, broken down by who and what. Ask which family of tables records spend rather than performance or behaviour.",
    question:
      "A team's Databricks spend shot up over the last 30 days, but nobody changed a pipeline. The platform team wants to find which jobs and users drove the increase, day by day. Which source answers that?",
    options: [
      "The Spark UI, which shows the cost of each stage over the last 30 days.",
      "The billing system tables, which record spend by user, job, cluster, and workspace over time.",
      "The pipeline event logs, which record the cost of every run.",
      "The cluster logs, which list every query and its price.",
    ],
    answer: 1,
    explanation:
      "Billing system tables are the cost source: they record spend broken down by user, job, cluster, and workspace, with a time dimension, so a 30-day increase can be attributed day by day. The Spark UI shows performance, not cost; pipeline event logs record behaviour and expectation results; cluster logs record execution detail. A cost question over time goes to the billing tables.",
  },
  {
    id: 146,
    topic: "db-monitoring",
    topicName: "Monitoring",
    difficulty: "medium",
    hint: "One side fits in memory and the other is a terabyte. Ask why the big side is being moved at all, and what the single long stage says about the data's distribution.",
    question:
      "A job joins a 1 TB orders table to an 80 MB regions table. In the Spark UI, one stage takes 40 minutes while the others take seconds, its tasks show multi-GB shuffle read, and the query profile shows a sort-merge join. The regions table is small enough to fit in memory. What should the team conclude?",
    options: [
      "The cluster is too small; the whole job needs more executors.",
      "The join is shuffling the large table instead of broadcasting the small one, and the long stage is likely skewed — the fix is a broadcast join, with skew handling if one key still dominates.",
      "The regions table is too large to broadcast, so the shuffle is unavoidable.",
      "The query profile is wrong; a sort-merge join never shuffles.",
    ],
    answer: 1,
    explanation:
      "Two things are wrong at once. First, an 80 MB dimension should be broadcast, not shuffle-joined: the sort-merge join moves the 1 TB side across the network, which is the multi-GB shuffle read. Second, one stage taking 40 minutes while the rest take seconds is the skew signature — one key holds far more rows than the others. The fix is a broadcast join for the small side, and if one key still dominates after that, salting or filtering the hot key. More executors would not fix either problem.",
  },
  {
    id: 147,
    topic: "db-monitoring",
    topicName: "Monitoring",
    difficulty: "hard",
    hint: "Work barely changed but the bill doubled. Ask which source measures money rather than speed, and what can make the same work cost more.",
    question:
      "Finance reports that Databricks spend doubled over the last quarter, but the number of jobs and their runtimes barely changed. The platform team suspects a few expensive warehouses, not more work. Which investigation settles it, and why is the obvious first look misleading?",
    options: [
      "Check the Spark UI for the slowest query of the quarter — the slowest query is always the most expensive.",
      "Query the billing system tables by warehouse, user, and job over the quarter, because cost per unit of compute can rise (larger warehouses, longer uptime) even when job counts and runtimes are flat; the Spark UI shows speed, not spend.",
      "Read the cluster logs for errors, because a cost doubling must be caused by failed runs retrying.",
      "Check the access tables, because a new user must be running expensive queries.",
    ],
    answer: 1,
    explanation:
      "The billing system tables attribute spend by warehouse, user, and job over time — the only source that can show whether a few warehouses drove the doubling. The Spark UI is the misleading first look: it measures how fast queries run, not what they cost, and runtimes barely changed. The same work can cost twice as much if it ran on larger warehouses or if warehouses sat idle longer — a cost-per-unit change, not a work change — and only the billing tables reveal that.",
  },
  // ---- Cost & perf, new (148–150) ----
  {
    id: 148,
    topic: "db-cost",
    topicName: "Cost & perf",
    difficulty: "easy",
    hint: "The delete got cheaper because the files were not rewritten. Ask where the work of knowing which rows are gone moved to.",
    question:
      "A team enables deletion vectors on a Delta table so single-row deletes stop rewriting whole files. Deletes get fast — but what do reads now have to do that they did not do before?",
    options: [
      "Reads must rewrite the data files before returning rows.",
      "Reads must apply the deletion vectors to filter out the marked rows, adding a small amount of work per query.",
      "Reads must scan the Delta transaction log for every row.",
      "Reads become free, because the vectors cache the results.",
    ],
    answer: 1,
    explanation:
      "Deletion vectors trade write cost for a small read-side cost: a delete becomes a small marker in a sidecar file instead of a full file rewrite, but every read must then apply the vectors to filter out the marked rows. That is the trade-off — cheap writes, slightly more expensive reads — and it is why vectors pay off most when deletes are frequent and reads are not the bottleneck.",
  },
  {
    id: 149,
    topic: "db-cost",
    topicName: "Cost & perf",
    difficulty: "medium",
    hint: "Writes stayed fast while reads degraded over weeks. Ask what maintenance folds the accumulated markers back into the data files.",
    question:
      "A customer table receives thousands of single-row deletes and updates every day. With deletion vectors enabled, the writes are fast — but over six weeks, read queries on the table get steadily slower, and the table accumulates many small vector files. What restores read performance?",
    options: [
      "Disable deletion vectors, because they always slow reads eventually.",
      "Run OPTIMIZE (and VACUUM) to rewrite the files and apply the pending deletes, consolidating the vectors.",
      "Partition the table by customer id, because partitioning removes vectors.",
      "Enable Delta cache, because the cache ignores deletion vectors.",
    ],
    answer: 1,
    explanation:
      "Deletion vectors accumulate: each delete adds markers, and reads must apply more and more of them, so read performance degrades over weeks even though writes stay fast. OPTIMIZE rewrites the data files with the deletes applied and consolidates the vectors, restoring read speed; VACUUM then removes the obsolete files. Disabling vectors would bring back the expensive file rewrites on every delete, and partitioning or caching does not remove the accumulated markers.",
  },
  {
    id: 150,
    topic: "db-cost",
    topicName: "Cost & perf",
    difficulty: "hard",
    hint: "The clustering columns are unchanged, yet skipping got worse. Ask what the constant deletes leave behind in the files — and which maintenance removes it rather than rearranging it.",
    question:
      "A 3-billion-row events table uses Liquid Clustering and deletion vectors. It receives constant updates and deletes all day, and analytical queries that used to skip most of the data now scan far more of it, even though the clustering columns have not changed. The query profile shows many files each carrying deletion vectors. What is the most likely cause, and what fixes it?",
    options: [
      "Liquid Clustering stopped working; re-cluster the table on different columns.",
      "The deletion vectors have fragmented the files and stale rows still occupy space, so data skipping degrades — the fix is compaction (OPTIMIZE) to rewrite files with deletes applied, not re-clustering.",
      "The table needs ZORDER instead of Liquid Clustering, because clustering cannot handle updates.",
      "The queries need Delta cache, because caching restores skipping.",
    ],
    answer: 1,
    explanation:
      "Heavy deletes with deletion vectors leave stale rows physically present in the files — the vectors only mark them, so the files stay large and data skipping degrades even though the clustering columns are unchanged. Re-clustering rearranges rows but does not remove the stale ones; ZORDER has the same problem; caching does not fix layout. The fix is compaction: OPTIMIZE rewrites the files with the deletes applied, restoring both file sizes and skipping.",
  },
  // ---- Security, new (151–153) ----
  {
    id: 151,
    topic: "db-security",
    topicName: "Security",
    difficulty: "easy",
    hint: "The policy was written against the label, not against a list of columns. Ask what happens when a new column carries that label.",
    question:
      "A team tags a new column 'pii' in Unity Catalog. An ABAC policy already attaches a column mask to the 'pii' tag. What happens to the new column?",
    options: [
      "Nothing — policies only apply to columns tagged when the policy was written.",
      "The mask applies automatically, because the policy follows the tag wherever it appears.",
      "The column is hidden from everyone, including the team that owns it.",
      "The tag must be approved by an admin before any policy can see it.",
    ],
    answer: 1,
    explanation:
      "An ABAC policy attaches to the governed tag, not to a list of columns — so any column carrying the 'pii' tag inherits the mask automatically, including columns tagged after the policy was written. That is the point of tag-based policy: the rule follows the data. The mask hides values from users without permission; it does not hide the column from its owners, and no per-column approval is needed.",
  },
  {
    id: 152,
    topic: "db-security",
    topicName: "Security",
    difficulty: "medium",
    hint: "Ask where the raw values would sit if masking happened only where people look — and who else can query the tables underneath.",
    question:
      "A streaming pipeline ingests customer records including phone numbers, which must be masked before they land in any table. The batch pipeline already masks them in its first step. A teammate suggests masking the streaming records in the dashboard instead, to keep ingestion fast. What is wrong with that, and where must the masking happen?",
    options: [
      "Nothing is wrong — masking in the dashboard is equivalent, because users only see the dashboard.",
      "Masking must happen in the pipeline itself, for both batch and streaming, because raw values landing in bronze are already exposed in tables downstream.",
      "Streaming data cannot be masked at all, so the pipeline must be converted to batch.",
      "Masking belongs in the silver layer only, because bronze is allowed to hold raw PII.",
    ],
    answer: 1,
    explanation:
      "Masking in the dashboard only hides the values from dashboard viewers — the raw phone numbers still sit in bronze, silver, and every downstream copy, queryable by anyone with table access. Masking must be enforced in the pipeline itself, using Unity Catalog features, across both batch and streaming, so the raw values never land in a table at all. Bronze is not exempt: once raw PII lands, it has already leaked.",
  },
  {
    id: 153,
    topic: "db-security",
    topicName: "Security",
    difficulty: "hard",
    hint: "The raw rows are gone, but ask whether anything built from those rows still carries their contribution.",
    question:
      "A customer exercises their right to erasure. The team deletes the customer's rows from the silver table, purges the Delta history, and confirms no raw copies remain. But a gold aggregate table still contains monthly totals that included that customer's purchases, and a metric view still defines revenue using those totals. Is the erasure complete?",
    options: [
      "Yes — the raw rows and history are gone, so the data is erased.",
      "No — derived data still contains the customer's contribution; a compliant erasure must also rebuild or purge the affected aggregates and derived tables.",
      "Yes — aggregates are anonymous by definition, so they never need purging.",
      "No — the team should have deleted the whole gold table instead of the customer's rows.",
    ],
    answer: 1,
    explanation:
      "Erasure must cover every place the data lives — current rows, Delta history, and downstream copies, including derived data. A gold aggregate that included the customer's purchases still encodes their contribution, so the erasure is incomplete until the affected aggregates are rebuilt or purged. Aggregates are not anonymous by definition: a total built from a small group can still reveal an individual. Deleting the whole gold table is unnecessary — only the affected aggregates need rebuilding.",
  },
  // ---- Governance, new (154–156) ----
  {
    id: 154,
    topic: "db-governance",
    topicName: "Governance",
    difficulty: "easy",
    hint: "The tool needs to act automatically, without a person reading an explanation. Ask which kind of metadata a machine can use.",
    question:
      "A discovery tool must automatically list every column containing personal data across the estate. The team debates whether to use tags or comments for this. Which one can the tool read and act on?",
    options: [
      "Comments, because they explain what a column means.",
      "Tags, because they are structured metadata that tools and policies can read.",
      "Neither — discovery tools read the data itself, not metadata.",
      "Both equally, because Unity Catalog treats tags and comments the same way.",
    ],
    answer: 1,
    explanation:
      "Tags are structured, machine-readable metadata: discovery tools, ABAC policies, and compliance reporting all read them, so a 'pii' tag lets the tool list every personal-data column automatically. Comments are human-readable explanations that tools cannot act on. Unity Catalog does not treat them the same — tags drive automation, comments drive understanding.",
  },
  {
    id: 155,
    topic: "db-governance",
    topicName: "Governance",
    difficulty: "medium",
    hint: "The schema grant reaches both tables the same way. Ask where a difference between two siblings in the same schema could possibly come from.",
    question:
      "A user can read table A but not table B, and both tables sit in the same schema. The team granted SELECT on the schema, so they expect both tables to be readable. What explains the difference?",
    options: [
      "Inheritance flows up, so the schema grant was overridden by the catalog.",
      "Inheritance flows down, so the difference must come from something at the table level — a grant on one table or a restriction on the other.",
      "Grants expire per table, so the grant on table B has simply lapsed.",
      "The user must have two different identities, one per table.",
    ],
    answer: 1,
    explanation:
      "Inheritance flows down, not up: a schema grant reaches both tables equally, so it cannot explain a difference between them. The difference must come from something at the table level — a specific grant on table A, or a restriction on table B. Grants do not expire per table, and one user has one identity. When two siblings differ, look down the tree, not up it.",
  },
  {
    id: 156,
    topic: "db-governance",
    topicName: "Governance",
    difficulty: "hard",
    hint: "Every other schema works, so the catalog grant is fine. Ask what could differ about one branch of the tree — and how you would walk the tree to find it.",
    question:
      "A team has SELECT on a catalog, which should reach every table beneath it. But one schema in that catalog contains regulated data, and the team cannot read its tables — while they can read every other schema's tables. The catalog grant has not changed. What is the most likely explanation, and how would you confirm it?",
    options: [
      "The catalog grant must be broken; re-grant SELECT on the catalog.",
      "Something lower down overrides the inherited access for that schema — walk the inheritance chain (catalog → schema → table) to find the restriction on that schema.",
      "Permissions do not inherit to regulated schemas by design, so the team needs a separate catalog.",
      "The tables in that schema must be empty, and empty tables cannot be read.",
    ],
    answer: 1,
    explanation:
      "A catalog grant flows down to everything beneath it unless something lower down overrides it — and the fact that every other schema works proves the catalog grant is fine. The regulated schema most likely carries a lower-level restriction that overrides the inherited access. Confirm it by walking the inheritance chain for one of its tables: collect the grants on the table, its schema, and the catalog, and the restriction will show up at the schema level. There is no rule that regulated schemas do not inherit.",
  },
  // ---- Debugging, new (157–159) ----
  {
    id: 157,
    topic: "db-debugging",
    topicName: "Debugging",
    difficulty: "easy",
    hint: "The point of a bundle is one definition deployed identically. Ask what is supposed to vary per environment, and what is supposed to stay the same.",
    question:
      "A team deploys the same Declarative Automation Bundle to development and production. What differs between the two deployments?",
    options: [
      "The bundle definition itself — dev and prod need separate bundles written from scratch.",
      "Only the target-specific settings, such as workspace, variables, and environment values — the jobs, pipelines, and notebooks are the same definition.",
      "Nothing differs at all, including the data the jobs read.",
      "The production deployment cannot use Git folders, while development must.",
    ],
    answer: 1,
    explanation:
      "A bundle is one declarative definition deployed identically to every environment; what varies per environment is the target — the workspace, variables, and environment-specific values. Dev and prod do not need separate bundles, and the data the jobs read will differ because the target values differ. Git folders work the same way in every environment — they are the source of truth, not a per-environment feature.",
  },
  {
    id: 158,
    topic: "db-debugging",
    topicName: "Debugging",
    difficulty: "medium",
    hint: "Ask what the bundle tooling itself can do before a deploy — and whether that needs anything outside Databricks.",
    question:
      "A team works in feature branches in Git folders and wants to deploy a branch straight to production, with validation, but without standing up an external CI system such as Jenkins or GitHub Actions. What is the path?",
    options: [
      "It is impossible — production deploys always need an external orchestrator.",
      "Validate and deploy the bundle from the branch using the bundle tooling itself (databricks bundle validate / deploy with the target), because bundles carry their own validation and per-target deployment.",
      "Copy the notebooks from the branch workspace into production by hand, because branches cannot be deployed.",
      "Merge to main and wait for the next scheduled run, because only scheduled runs deploy.",
    ],
    answer: 1,
    explanation:
      "Bundles carry their own validation and deployment: databricks bundle validate checks the definition, and databricks bundle deploy with the production target deploys the branch's definition — no external orchestrator is needed. Git folders keep the branch as the source of truth, and the bundle is the deployment unit. Copying notebooks by hand loses validation and history, and there is no rule that only main or only scheduled runs can deploy.",
  },
  {
    id: 159,
    topic: "db-debugging",
    topicName: "Debugging",
    difficulty: "hard",
    hint: "The job exists only as clicks in the UI. Ask what a bundle needs that the UI job does not have — and how you get it without rebuilding from memory.",
    question:
      "A Lakeflow Job was built by hand in the UI over two years and now has 12 tasks, schedules, and alerts. The team wants it managed as a Declarative Automation Bundle so changes go through review. What is the correct approach, and what is the trap in the shortcut?",
    options: [
      "Point the bundle at the job's ID — bundles can adopt any existing job without a definition.",
      "Generate the bundle's YAML definition from the existing job (export its definition and convert it into bundle resources), then manage it as code; the trap is assuming the UI job is already a bundle — without a declarative definition there is nothing to review, validate, or roll back.",
      "Recreate the job from memory in YAML, because existing jobs cannot be exported.",
      "Delete the UI job and rebuild it in the bundle from scratch, because that is the only supported path.",
    ],
    answer: 1,
    explanation:
      "A bundle manages a declarative definition — YAML resources describing the job's tasks, schedules, and alerts — so the path is to export the existing job's definition and generate the bundle YAML from it, then manage that YAML as code. The trap is assuming a bundle can adopt a UI job by ID: without a definition there is nothing to review, validate, version, or roll back. Recreating from memory risks losing two years of configuration, and deleting the job first is unnecessary.",
  },
  // ---- Modeling, new (160–162) ----
  {
    id: 160,
    topic: "db-modeling",
    topicName: "Modeling",
    difficulty: "easy",
    hint: "The need is agreement on how the number is computed, not the number itself. Ask which object stores a formula rather than results.",
    question:
      "A team needs one agreed definition of 'net revenue' that every report uses, not pre-computed numbers. Which object holds it?",
    options: [
      "A materialized view, because it stores the revenue numbers.",
      "A Unity Catalog metric view, because it stores the governed, reusable definition of the metric.",
      "A streaming table, because revenue arrives continuously.",
      "A Delta table, because tables store definitions.",
    ],
    answer: 1,
    explanation:
      "A metric view stores the governed, reusable definition of a metric — the formula — so every report that references it computes net revenue the same way. A materialized view stores pre-computed results, not the definition; a streaming table processes rows as they arrive; and a Delta table stores data, not definitions. One definition, used everywhere, is the metric view's job.",
  },
  {
    id: 161,
    topic: "db-modeling",
    topicName: "Modeling",
    difficulty: "medium",
    hint: "Ask which column the queries filter on, and what happens to file counts when the partition column has two million values.",
    question:
      "A telemetry table records one row per device per minute, and queries almost always filter on a single day. The team debates partitioning by device_id (2 million values) or by event_date (365 values a year). Which fits the grain and the filters, and why?",
    options: [
      "device_id, because it is the most granular column.",
      "event_date, because it is low-cardinality and matches the filter queries actually use — device_id would create millions of tiny partitions.",
      "Neither — telemetry tables should never be partitioned.",
      "Both, because partitioning by two columns doubles the skipping.",
    ],
    answer: 1,
    explanation:
      "Partitioning maps to the grain and to the filters queries actually use: this table is filtered by day, so partitioning by event_date lets queries skip every other day's data. device_id has 2 million values — partitioning by it would create millions of tiny partitions, the small-files problem, with no skipping benefit because queries do not filter by device. Partition by what is filtered, not by what is unique.",
  },
  {
    id: 162,
    topic: "db-modeling",
    topicName: "Modeling",
    difficulty: "hard",
    hint: "The layout columns are fine — the file count is the symptom. Ask whether rearranging rows removes files, or whether something else merges them.",
    question:
      "A table with heavy CDC writes is clustered on the columns queries filter on, yet queries keep slowing down as file counts climb into the tens of thousands. A teammate suggests re-clustering on different columns. Why is that the wrong fix, and what is the right one?",
    options: [
      "Re-clustering is right — the wrong columns were chosen, and new columns will fix the file count.",
      "The problem is file count, not layout: CDC writes create many small files, and clustering does not compact them — the fix is regular OPTIMIZE compaction, not re-clustering.",
      "The table should be partitioned by the clustering columns instead.",
      "CDC writes should be stopped, because no table can handle them.",
    ],
    answer: 1,
    explanation:
      "This is the small-files problem, not a layout problem: heavy CDC writes create thousands of tiny files, and every query pays the metadata cost of listing and opening them. Clustering arranges rows within files — it does not merge files — so re-clustering on different columns leaves the file count untouched. The fix is regular OPTIMIZE compaction, which rewrites small files into balanced ones; partitioning on the same columns would create even more files.",
  },
];

// 27 ORIGINAL flashcards written for this app, 3 per section.
// They are not Databricks questions and are not copied from any source.
export const DATABRICKS_FLASHCARDS: Flashcard[] = [
  // ---- Code (1–3) ----
  { id: 1, topic: "Code", front: "Streaming table vs materialized view — what is each for?", back: "Streaming table: fresh rows as they arrive, exactly once, append-only. Materialized view: the full result, incrementally maintained, refreshed on a schedule, late data included. Late-arriving changes to history decide it — materialized view." },
  { id: 2, topic: "Code", front: "AUTO CDC — SCD Type 1 vs Type 2?", back: "Type 1 (stored_as_scd_type = 1) overwrites the old value — history is lost. Type 2 keeps a new row per change with valid-from/valid-to — history is kept. Audit or point-in-time reporting needs Type 2." },
  { id: 3, topic: "Code", front: "What two mechanisms together give a streaming query exactly-once recovery after a driver failure, and what bounds its state?", back: "Checkpoints record offsets and state so the query resumes from its last committed point, combined with the right output mode. A watermark bounds state growth — but data arriving after the watermark is silently dropped." },
  // ---- Ingestion (4–6) ----
  { id: 4, topic: "Ingestion", front: "Auto Loader vs Lakeflow Connect — which source does each fit?", back: "Auto Loader: files landing in cloud storage — incremental discovery, exactly-once. Lakeflow Connect: CDC from a relational database (SQL Server, MySQL, PostgreSQL) — only changed rows move. Match the tool to the source, not the format." },
  { id: 5, topic: "Ingestion", front: "OpenSharing vs Clean Room — what is the difference?", back: "OpenSharing shares a live table the recipient reads — Databricks-to-Databricks or Databricks-to-Open, no copy made. A Clean Room runs agreed queries over combined data with neither side seeing the other's raw rows — only results leave." },
  { id: 6, topic: "Ingestion", front: "How is access to a federated source governed?", back: "Through Unity Catalog: UC permissions on the federated connection and its objects, plus connection-level credentials for the link to the source. No copy, no pipeline — and no ungoverned connection." },
  // ---- Manipulation (7–9) ----
  { id: 7, topic: "Manipulation", front: "Expectation actions — when do you quarantine, drop, or fail?", back: "Fail: the downstream cannot proceed without the data. Quarantine: a human must inspect it, and it must stay out of gold. Drop: the data is worthless and safe to lose. Warn is not a control." },
  { id: 8, topic: "Manipulation", front: "How do you work with JSON stored in a VARIANT column?", back: "parse_json turns a JSON string into a VARIANT value; variant_get extracts a field by path, casting only what you need. Store the document natively — do not shred it into fixed columns up front." },
  { id: 9, topic: "Manipulation", front: "Why is a window function with no PARTITION BY slow on a large table?", back: "All rows land on a single partition, so one task does the whole ranking. Partition by the group the ranking actually needs — region, day, or category — and the work spreads across the cluster." },
  // ---- Monitoring (10–12) ----
  { id: 10, topic: "Monitoring", front: "System tables — which family answers cost, usage, audit, and pipeline runs?", back: "Billing → cost and spend by user and job. Compute → clusters, warehouses, runtimes. Access → who touched which object. Lakeflow → pipeline and job runs. Match the family to the question." },
  { id: 11, topic: "Monitoring", front: "A pipeline run succeeded but produced fewer rows than usual. Where do you look, and why not the Jobs UI?", back: "The pipeline event log — it records expectation results and per-run behaviour in order, so it shows dropped or quarantined rows. The Jobs UI shows run status (completed), not behaviour." },
  { id: 12, topic: "Monitoring", front: "What makes a Lakehouse alert reliable, and what can it watch?", back: "It fires on a condition over a governed metric — a fixed definition, an owner, auditability. A raw count drifts and fires on a shifting meaning. Alerts cover cost, quality, anomalies, warehouse health, audit events, and job branching." },
  // ---- Cost & perf (13–15) ----
  { id: 13, topic: "Cost & perf", front: "Liquid Clustering vs ZORDER — when is each right?", back: "ZORDER is a one-time sort that goes stale as new data arrives unsorted. Liquid Clustering adapts as query patterns change with no manual re-tuning. Changing access patterns → Liquid Clustering; CLUSTER BY AUTO lets the system decide." },
  { id: 14, topic: "Cost & perf", front: "What does Predictive Optimization do, and which tables does it apply to?", back: "It automatically runs OPTIMIZE and VACUUM where they pay off, based on observed usage, on Unity Catalog managed tables — removing the manual maintenance jobs teams used to schedule by hand." },
  { id: 15, topic: "Cost & perf", front: "Change Data Feed, deletion vectors, Delta cache — what problem does each solve?", back: "CDF exposes row-level changes so downstream jobs process only what changed. Deletion vectors make deletes cheap by marking rows instead of rewriting files. Delta cache speeds repeated reads of the same data — nothing else." },
  // ---- Security (16–18) ----
  { id: 16, topic: "Security", front: "ABAC with governed tags — how does it scale access control?", back: "Tag the data once (e.g. 'contains PII') and write one policy attaching a row filter or column mask to the tag — every tagged table inherits the rule. One policy, hundreds of tables; per-table grants drift out of sync." },
  { id: 17, topic: "Security", front: "Pseudonymisation vs anonymisation — which does GDPR treat as personal data?", back: "Pseudonymised data (tokenized, keyed hash) can be re-identified, so it is still personal data under GDPR. Anonymised data has the link irreversibly destroyed and cannot be traced back to a person. The test is reversibility." },
  { id: 18, topic: "Security", front: "A GDPR erasure — from which places must the data be removed?", back: "The current rows, the Delta history, and every downstream copy such as gold tables. A DELETE only removes the row from the current view — history and copies still contain the data." },
  // ---- Governance (19–21) ----
  { id: 19, topic: "Governance", front: "Permission inheritance — which direction, and what does it cover?", back: "Down the tree: catalog → schema → table/view. A grant at the top reaches everything below it, including objects created after the grant was made. It never flows up." },
  { id: 20, topic: "Governance", front: "Tags vs comments in Unity Catalog?", back: "Tags are structured, machine-readable metadata — they drive ABAC policies, discovery, and compliance reporting. Comments are human explanations of what data means. Only tags feed automation." },
  { id: 21, topic: "Governance", front: "How do you determine a user's effective permission on a table?", back: "Walk up the inheritance tree — table, then schema, then catalog — and collect every grant on the way. The effective permission is the union of all of them." },
  // ---- Debugging (22–24) ----
  { id: 22, topic: "Debugging", front: "A job fails on its fourth of five tasks. What is the recovery, and why not re-run the whole job?", back: "A repair run re-runs only the failed task, with a parameter override if a bad parameter caused it. A full re-run repeats successful work and can double-write downstream tables." },
  { id: 23, topic: "Debugging", front: "Diagnosis order — Spark UI, cluster logs, system tables, query profile: what does each answer?", back: "Spark UI: which stage is slow or skewed. Cluster logs: what errored. System tables: is this new or a trend. Query profile: what the plan did — skipping, join strategy, shuffle." },
  { id: 24, topic: "Debugging", front: "Git folders vs Declarative Automation Bundles — what does each own?", back: "Git folders sync the workspace with a repository — branches, review, CI/CD, the source of truth. Bundles declare jobs and pipelines as code, validate them, and deploy them identically to every environment." },
  // ---- Modeling (25–27) ----
  { id: 25, topic: "Modeling", front: "Table layout — the three decisions, in order?", back: "Partition by the grain and by low-cardinality columns queries filter on. Cluster by the columns filtered or joined together. Compact (OPTIMIZE) to balance file sizes — maintenance, not a one-time fix." },
  { id: 26, topic: "Modeling", front: "Materialized view vs metric view?", back: "Materialized view stores pre-computed results — the numbers, maintained incrementally. Metric view stores a governed, reusable definition — the formula, so every dashboard computes the same number the same way. Results vs definition." },
  { id: 27, topic: "Modeling", front: "A table has 40,000 files averaging 50 KB and queries are slow. What is the problem and the fix?", back: "The small-files problem: metadata operations (listing and opening files) dominate every query. Fix: OPTIMIZE compaction into fewer, balanced files — and keep doing it, because writes keep creating small files." },
];
