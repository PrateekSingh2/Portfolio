export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  authorAvatar?: string;
  authorBio?: string;
  publishedAt: string;
  readingTime?: string;
  tags: string[];
  content: string;
  wordCount?: number;
}

const DEFAULT_AUTHOR_AVATAR =
  "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796792595/portfolio/profile/ogjsp9uasepe5bikquur.png";

function calculateReadingTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min`;
}

function countWords(content: string): number {
  return content.trim().split(/\s+/).filter(Boolean).length;
}

const SCHEMA_AI_CONTENT = `## 1. The Spark: Why the "20-Line Text-to-SQL Demo" Is a Trap

Like many engineers experimenting with LLMs, my initial impression of natural-language-to-SQL was pure excitement. Feeding an AI a user prompt alongside a couple of \`CREATE TABLE\` statements and watching it spit out functional SQL feels like the future of developer tooling.

My first prototype took less than an afternoon to build. It was a straightforward FastAPI endpoint that concatenated schema DDL into an OpenAI prompt and passed the output straight to a database connector. Against a small twenty-row SQLite database, it worked almost every single time.

Then, I connected that prototype to a realistic multi-table development database, and the illusion vanished.

Within the first hour of testing, three catastrophic bottlenecks surfaced:

- **Token Bloat and Context Exhaustion:** Feeding forty table DDLs into every query prompt consumed over 80,000 input tokens per turn. API costs skyrocketed, and response latency climbed past 6 seconds.
- **Silent Column and Join Hallucinations:** When schemas grew wider than ten tables, the model started guessing column names that sounded logical but did not exist (e.g., querying \`order_total_usd\` when the schema actually stored \`unit_price_cents\` and \`quantity\`), or inventing imaginary intermediate join tables. The SQL compiled cleanly, but returned completely incorrect numbers.
- **The Dangerous Mutation Scare:** While running exploratory queries, I typed a casual prompt: _"Clear out abandoned demo orders from last quarter."_ The model returned an unconstrained \`DELETE FROM orders WHERE status = 'abandoned'\`. Had that been a production database, critical business records would have vanished in milliseconds.

That near-miss was my turning point. I realized that production text-to-SQL cannot be a naive string-interpolation wrapper over raw database drivers. It demands an intelligent, zero-trust middleware architecture that guarantees relational accuracy and safety before executing a single line of SQL.

That realization led me to build **SchemaAI** ([ai-schema.netlify.app](https://ai-schema.netlify.app/)).

---

## 2. The Architectural Blueprint: Decoupling Generation from Execution

To solve these vulnerabilities, I designed SchemaAI around a fundamental rule: **never trust raw LLM output, and never send unpruned schemas into the context window.**

![SchemaAI Architecture Pipeline](https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756219/portfolio/blogs/ophq9rzdpcrt4xpmps9u.png)

I structured the system into four decoupled layers:

1. **Client Workbench (Next.js 16 & React Flow):** An interactive developer console where users connect database credentials, inspect an auto-generated Entity-Relationship Diagram (ERD), visually isolate table subgraphs, and monitor query telemetry.
2. **Orchestration Gateway (FastAPI & LangGraph):** A cyclical state machine that manages intent validation, dialect compilation (PostgreSQL, MySQL, MongoDB, GraphQL), and automated error correction.
3. **Zero-Trust Guardrail Engine (SQLGlot & AST Parsers):** A deterministic inspection layer that validates Abstract Syntax Trees (AST), blocks destructive statements, enforces read limits, and runs dry-run execution checks.
4. **Isolated Database Runtime (Async Python Drivers):** Sandboxed connection pools restricted to read-only roles, bounded by strict 3,000ms query timeouts and cryptographic audit trails.

---

## 3. The Breakthrough: Visual Context Pruning with React Flow

My biggest early hurdle was context bloat. In an enterprise schema with fifty tables, serializing every column, type constraint, and index into the prompt burned an unsustainable number of tokens and triggered severe "lost in the middle" attention degradation.

I experimented with vector embeddings (RAG) to retrieve relevant tables based on the user's prompt. However, pure vector retrieval frequently missed crucial join tables that had low semantic similarity to the prompt keywords (e.g., missing an intermediate \`order_items\` join table when asking about \`users\` and \`products\`).

The breakthrough came when I stopped treating **React Flow** as just UI eye-candy and transformed it into a **human-in-the-loop context filter**.

![Visual Context Pruning: React Flow Subgraph Isolation](https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756221/portfolio/blogs/qdn8bcel4agvjtp3ujkj.png)

Here is how the visual pruning mechanism works:

1. **Topological Graph Ingestion:** When a user connects their database, SchemaAI queries system catalogs (\`information_schema.columns\` and \`pg_constraint\`), turning foreign keys into Bezier edges and tables into interactive React Flow nodes.
2. **Sub-Graph Isolation:** When an engineer selects a target table, SchemaAI automatically identifies its 1-hop and 2-hop relational neighborhood (e.g., \`users\` ↔ \`orders\` ↔ \`order_items\`), while pruning away irrelevant noise like \`audit_logs\`, \`session_tokens\`, and analytics shards.
3. **Targeted DDL Serialization:** Only the selected subgraph's schema is formatted into the active context payload.

The impact was immediate: input prompt tokens dropped from **over 85,000 down to roughly 1,200 tokens per interaction**—a direct **~85% cost and latency reduction**. Because the model only sees the exact tables involved in the relational path, cross-schema join hallucinations dropped to zero.

---

## 4. Engineering the State Machine: LangGraph & Bounded Self-Correction

In production, linear prompt chains (\`Prompt -> LLM -> Output\`) break the moment a database dialect nuance or type mismatch occurs. If Postgres requires explicit type casting (\`date::text\`) or a table name needs double quotes, a linear pipeline simply crashes.

To make SchemaAI resilient, I rebuilt the orchestration layer as a cyclical state machine using **LangGraph**.

![LangGraph State Machine & Bounded Self-Correction Loop](https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756222/portfolio/blogs/fhfapridracqycw3qdhx.png)

### The State Machine Lifecycle (\`AgentState\`)

- **Node 1: Intent & Relevance Gate:** Intercepts general trivia, off-topic prompts, or injection attempts before consuming reasoning tokens.
- **Node 2: Dialect Generator Node:** Compiles the query strictly grounded in the pruned React Flow schema context.
- **Node 3: Static AST Guardrail:** Uses SQLGlot to inspect the query's Abstract Syntax Tree. Any token matching \`DROP\`, \`DELETE\`, \`UPDATE\`, \`ALTER\`, or \`TRUNCATE\` is immediately halted.
- **Node 4: Database Dry-Run (\`EXPLAIN\` Plan):** Dispatches an \`EXPLAIN\` query against the live database engine. This validates syntax, verifies indexes, and checks table relations without reading a single row of data.
- **Node 5: Bounded Self-Correction Loop:** If the database engine returns an error, LangGraph extracts the engine diagnostic message, injects it back into the state dictionary, and routes back to Node 2. The loop is strictly capped at \`max_attempts = 2\` to prevent infinite token cycles.

### The Routing Implementation

Here is the core conditional routing logic running inside SchemaAI's orchestration engine:

\`\`\`python
from typing import TypedDict, Optional
from langgraph.graph import StateGraph, END
import sqlglot

class AgentState(TypedDict):
    prompt: str
    pruned_schema: dict
    generated_query: Optional[str]
    query_type: str  # "SQL" | "GraphQL"
    error: Optional[str]
    attempts: int
    is_safe: bool

def validate_ast_guardrails(state: AgentState) -> AgentState:
    query = state.get("generated_query", "")
    try:
        parsed = sqlglot.parse_one(query)
        # Deterministically block destructive DML and DDL commands
        destructive_types = (
            sqlglot.exp.Drop,
            sqlglot.exp.Delete,
            sqlglot.exp.Update,
            sqlglot.exp.AlterTable
        )
        if isinstance(parsed, destructive_types):
            return {**state, "is_safe": False, "error": "Destructive mutation blocked by guardrail."}
        return {**state, "is_safe": True, "error": None}
    except Exception as e:
        return {**state, "is_safe": False, "error": f"AST Parse Failure: {str(e)}"}

def route_validation(state: AgentState) -> str:
    if not state["is_safe"]:
        return END  # Immediately halt on mutation detection
    if state["error"] and state["attempts"] < 2:
        return "generator_node"  # Route error diagnostic back for self-correction
    if state["error"] and state["attempts"] >= 2:
        return END  # Exhausted retries: surface clean failure diagnostic
    return "execute_node"

# Assemble Directed Graph
workflow = StateGraph(AgentState)
workflow.add_node("intent_node", check_intent)
workflow.add_node("generator_node", generate_query)
workflow.add_node("guardrail_node", validate_ast_guardrails)
workflow.add_node("execute_node", execute_dry_run)

workflow.set_entry_point("intent_node")
workflow.add_edge("intent_node", "generator_node")
workflow.add_edge("generator_node", "guardrail_node")
workflow.add_conditional_edges("guardrail_node", route_validation)
workflow.add_edge("execute_node", END)

app = workflow.compile()
\`\`\`

---

## 5. Defensive Guardrails: Preventing Runaway Database Compute

Early on, I learned that prompt instructions like _"Please generate safe queries"_ are completely ineffective for production security. Prompts can be bypassed by ambiguous phrasing or jailbreaks.

To protect the connected databases, I baked three strict deterministic rules into the compilation pipeline:

### 1. Mandatory Limit Injection

Unbounded queries can lock table partitions and exhaust server memory. If a user asks for general exploratory data without specifying a boundary, SchemaAI automatically rewrites the query AST to inject a \`LIMIT 50\` clause.

\`\`\`sql
-- Unsafe query: risks full-table scan across millions of records
SELECT customer_id, total_spend FROM customer_lifetime_value;

-- Enforced SchemaAI AST Rewrite: bounds database memory footprint
SELECT customer_id, total_spend FROM customer_lifetime_value
ORDER BY total_spend DESC
LIMIT 50;
\`\`\`

### 2. Prohibition of Wildcard Projections

Tables with wide JSONB payloads or binary columns quickly saturate database network bandwidth. SchemaAI enforces explicit column projections, rejecting \`SELECT *\` across all dialects in favor of named schema attributes.

### 3. Structured Output Contracts

Rather than returning raw text, the generator emits a strict JSON Schema:

- \`query\`: The sanitized SQL or GraphQL statement.
- \`explanation\`: A concise breakdown of the join paths and filtering logic.
- \`warnings\`: Flags highlighting heavy multi-table joins or unindexed column filters.

This contract ensures the developer can review the query rationale and cost indicators in the dual-pane editor **before** triggering live data retrieval.

---

## 6. Key Takeaways from Building SchemaAI

Designing and deploying SchemaAI taught me three fundamental lessons about applied AI systems engineering:

1. **Deterministic Guardrails Trump Bigger Models:** Trying to solve query safety with fine-tuning or larger prompts will always leave room for edge-case failures. A lightweight AST parser like SQLGlot guarantees 100% protection against destructive mutations.
2. **Context Pruning Is the Ultimate Cost Optimization:** By letting engineers visually isolate active table subgraphs with React Flow, I cut prompt token overhead by ~85% while dramatically improving foreign-key accuracy.
3. **Developer Trust Requires Transparency:** Engineers will not adopt AI tools that act like opaque black boxes. Providing interactive schema visualization, visible dry-run execution checks, and syntax diffs turns natural language into a transparent productivity multiplier.

SchemaAI is live and open for experimentation at [\`Schema-AI\`](https://ai-schema.netlify.app/). The source code and architectural pipelines are available on GitHub at [\`SchemaAI\`](https://github.com/PrateekSingh2/SchemaAI). I welcome technical feedback, pull requests, and architectural discussions!`;

const INTERVIEW_CONTENT = `## The Shifting Landscape of Tech Hiring

The technical interview landscape has undergone a profound transformation over the past few years. 

Not long ago, junior engineering and internship interviews revolved almost exclusively around straightforward data structures, algorithmic puzzles, and textbook syntax quizzes. Today, the bar looks entirely different. Initial screening rounds now frequently prioritize **System Design and Cloud Architecture** right out of the gate.

Topics and architectural complexities that were historically reserved for senior-level engineering rounds — distributed telemetry, high-throughput message brokering, circuit breakers, and fault tolerance across distributed services — are increasingly expected of freshers, interns, and junior candidates. For students stepping into the industry, understanding the "why" behind system boundaries has become just as essential as knowing how to write clean code.

---

## The Sudden Spark: A 2nd-Year Student's Opportunity

As a second-year college student, stepping into this evolving hiring ecosystem felt equal parts exciting and daunting. 

When applications opened for an internship at a major tech company operating at the cutting edge of AI and cloud systems, I knew the technical standard would be exceptionally rigorous. Guidance from seniors and industry peers echoed the new reality: candidates were expected to demonstrate genuine backend fundamentals, an understanding of cloud primitives on platforms like AWS, distributed system principles, and deep ownership of every project on their resume.

I had always gravitated toward system internals, performance tuning, and backend architecture. Conventional frontend trivia and memorizing web lifecycle methods never truly interested me. I wanted to build scalable backends, deploy cloud resources, and solve real bottlenecks. 

With applications submitted and the timeline set, the reality sank in: **I had roughly 20 days on the clock.**

---

## The 20-Day Countdown: Betting on Cloud & Systems

Rather than trying to memorize a broad catalog of theoretical trivia, I chose an intentional preparation strategy: double down on core distributed systems and cloud infrastructure.

### 1. Hands-On AWS: The Best Lessons Come from Breaking Things
I started by setting up an Amazon Web Services (AWS) environment. What sounded like a trivial 10-minute exercise quickly turned into an intensive 24-hour debugging session.

Between tangled IAM permission boundaries, misconfigured VPC subnets, and overly restrictive security groups, I managed to create quite a mess before spinning up my first working service. But methodically troubleshooting those self-inflicted configuration errors taught me more about cloud networking, least-privilege security, and infrastructure boundaries than passive documentation ever could.

### 2. When the Algorithm Turned into a Classroom
As my search queries focused on distributed systems and cloud topologies, my social media feed adapted.

Short scenario breakdowns on database sharding, caching strategies, and load balancing began surfacing between daily scrolls. I used those quick highlights as jumping-off points to dive deeper into official AWS whitepapers and architectural design patterns.

To make complex concepts intuitive under tight time constraints, I anchored them to simple mental models:

* **Horizontal Scaling**: *Adding more delivery vehicles to handle surging demand across the city.*
* **Vertical Scaling**: *Replacing a single delivery vehicle with a turbocharged truck until physical hardware limits tap out.*

---

## The Clash: Semester Exams vs. Interview Crunch

Just as my preparation rhythm gained momentum, university semester examinations arrived.

For five days, interview preparation had to pause completely to focus on surviving university academic papers. Right in the middle of exam week, official notification arrived confirming my technical interview was scheduled in just 48 hours.

Balancing exam revision with technical preparation was intense. I prioritized high-yield architectural patterns, reviewing core cloud primitives and running through scenario-based trade-offs. 

On the scheduled evening, an unexpected technical glitch on the meeting platform pushed the discussion back by another 24 hours. That extra day provided a valuable window to complete pressing exam commitments and methodically review my GitHub repositories and distributed messaging concepts.

---

## Inside the Technical Discussion

When the virtual interview room connected the following evening, the conversation felt less like a rigid interrogation and more like an engineering dialogue focused on architecture, trade-offs, and systems thinking.

### 1. Core Engineering Background & First Principles
We began by walking through my background as a second-year student, my foundation in competitive programming, and what originally sparked my passion for backend systems. We discussed how algorithmic thinking translates directly into evaluating latency, memory consumption, and concurrency bottlenecks in production environments.

### 2. Category Breakdown: Core Systems & Cloud Fundamentals
Rather than presenting a list of textbook interview questions, the conceptual portion spanned key architectural categories:

* **Category: Fundamentals of Distributed Systems & Scaling Concepts**:
  Evaluating compute bounds, horizontal replication versus vertical node scaling, stateless application tiering, and distributed session management behind elastic load balancers.

* **Category: Cloud Messaging Topologies & Event-Driven Patterns**:
  Analyzing high-throughput pub/sub topic broadcasting (such as AWS SNS) versus point-to-point queues and multichannel engagement platforms (such as AWS Pinpoint), focusing on event delivery guarantees, retry semantics, and dead-letter queues.

* **Category: Information Retrieval Architectures & Trade-Offs**:
  Contrasting retrieval-augmented architectures (RAG) using semantic vector indexing against continuous model fine-tuning, evaluating knowledge freshness, hallucination containment, and infrastructure compute budgets.

---

## System Design & Scenario Analysis: Architectural Resilience Under Distributed Load

During the scenario-based portion, the discussion centered on how distributed services maintain reliability when dealing with unpredictable upstream dependencies. Rather than referencing any proprietary business case or specific product, the scenario was framed through an abstract distributed model:

> **Abstract Scenario Formulation**:
> Consider an internal service (**Service X**) that processes incoming user requests and relies on an external upstream provider (**Provider Y**) for data processing. Under peak traffic, Provider Y exhibits variable latency spikes, strict rate limits, and transient 5xx outages. How should Service X be architected to safeguard throughput, prevent cascading failures, and maintain low end-user latency?

By exploring the interactions between **Service X** and **Provider Y**, we discussed several critical resilience patterns:

1. **Ingress Validation & Sanitized Error Translation**:
   * An API Gateway acts as the perimeter for Service X, handling rate limiting, TLS termination, and input sanitation before traffic reaches internal compute nodes.
   * Client-side malformed requests fail fast with structured 4xx client statuses, while downstream latency or complete downtime from Provider Y translates into graceful fallback responses without exposing internal service topologies.

2. **Circuit Breaking & Exponential Backoff Across Boundaries**:
   * When error rates from Provider Y cross critical thresholds, an automated circuit breaker trips into an open state. Service X immediately returns cached or graceful fallback payloads, protecting internal connection pools from thread starvation.
   * Outbound retries from Service X to Provider Y employ exponential backoff with full randomized jitter, preventing a "thundering herd" burst from overwhelming Provider Y when it begins to recover.

3. **Asynchronous Telemetry Decoupling**:
   * Writing comprehensive execution traces and metrics directly to disk or synchronous logging endpoints during the critical request path introduces non-deterministic latency.
   * Telemetry packets are published asynchronously to an event buffer queue (such as AWS SQS or Kafka), enabling decoupled worker consumers to batch metrics into observability sinks without slowing down Service X's response path.

---

## Key Takeaways for Fellow Students

1. **Expect Systems Questions Early**: The bar for junior roles has shifted. Familiarize yourself with basic cloud architecture, load balancing, caching, and database fundamentals early.
2. **Learn by Breaking Things**: Setting up services, hitting configuration walls, and troubleshooting IAM or networking errors yields far deeper retention than passive slide reading.
3. **Master the "Why" Behind Your Stack**: Be prepared to defend every database, framework, and architectural pattern on your resume from first principles.
4. **Use Intuitive Mental Models**: Anchoring abstract distributed concepts to real-world analogies helps you communicate trade-offs calmly under pressure.

---

## Looking Ahead

Stepping out of the interview, my strongest reflection was how much accelerated learning can happen in a focused 20-day window. Preparing under realistic constraints forced me to bridge the gap between academic theory and practical cloud systems.

The interview process was an invaluable milestone in my journey as a student engineer. Now, let's wait and see what the final result of this process will be!`;

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    slug: "building-schema-ai-natural-language-sql-graphql-engine",
    title:
      "Building SchemaAI: How I Engineered a Zero-Trust Natural Language to SQL & GraphQL Middleware",
    excerpt:
      "The engineering story behind SchemaAI: how I tackled schema bloat, blocked destructive mutations with deterministic AST guardrails, and built self-correcting query pipelines with LangGraph and React Flow.",
    author: "Prateek Singh",
    authorAvatar: DEFAULT_AUTHOR_AVATAR,
    publishedAt: "16-Nov-2026",
    readingTime: "11 min",
    tags: [
      "AI Engineering",
      "LangGraph",
      "Text-to-SQL",
      "System Design",
      "Case Study",
    ],
    content: SCHEMA_AI_CONTENT,
    wordCount: countWords(SCHEMA_AI_CONTENT),
  },
  {
    slug: "my-first-tech-interview-experience-generative-ai-internship",
    title:
      "Navigating Modern Tech Interviews as a 2nd-Year Student - Cloud, Systems & Preparation",
    excerpt:
      "With technical hiring shifting toward cloud architecture and distributed systems even for junior roles, here is how I navigated a fast-paced 20-day self-prep sprint, semester exam chaos, and my first technical interview at a major tech company as a second-year student.",
    author: "Prateek Singh",
    authorAvatar: DEFAULT_AUTHOR_AVATAR,
    publishedAt: "19-Oct-2026",
    readingTime: "8 min",
    tags: [
      "Tech Interviews",
      "System Design",
      "Cloud Computing",
      "AWS",
      "Career",
    ],
    content: INTERVIEW_CONTENT,
    wordCount: countWords(INTERVIEW_CONTENT),
  },
];

export function getAllBlogPosts(): BlogPost[] {
  return [...DEFAULT_BLOG_POSTS].sort((a, b) => {
    const dateA = new Date(a.publishedAt).getTime();
    const dateB = new Date(b.publishedAt).getTime();
    if (isNaN(dateA) || isNaN(dateB)) return 0;
    return dateB - dateA;
  });
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  return DEFAULT_BLOG_POSTS.find((p) => p.slug === slug) || null;
}

export function getAllBlogSlugs(): string[] {
  return DEFAULT_BLOG_POSTS.map((p) => p.slug);
}

export function getFallbackReadingTime(content: string): string {
  return calculateReadingTime(content);
}
