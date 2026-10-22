# Capital Tales: System Overview

## What Is Capital Tales?

At its core, Capital Tales is an autonomous content engine and publishing platform. It monitors real-world financial and technological developments, translates those complex macroeconomic dynamics into allegorical children's bedtime fables, and publishes them to a statically optimized web frontend.

Instead of a human editor reviewing news feeds every morning, writing a draft, entering it into a CMS, and triggering a build, an autonomous agent handles the pipeline end-to-end:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           1. INGESTION & DISCOVERY                          │
│                                                                             │
│   CNBC Tech RSS ───┐                                                        │
│   CNBC Markets  ───┼──> fetchMarketNews Tool ──> Real-Time Market Headlines │
│   CoinDesk RSS  ───┘                                                        │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         2. AGENTIC REASONING (ReAct)                        │
│                                                                             │
│   LLM (Gemini 2.5/3.5) ◄──> checkTopicHistory Tool ◄──> Turso DB (libSQL)   │
│            │                                                                │
│            ▼ (Drafting Allegories, Metaphor Mapping, Chapter Structuring)   │
│            │                                                                │
│            └───> saveFableStory Tool ───> Write Story Record to Database    │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                       3. PERSISTENCE & CACHE ENGINE                         │
│                                                                             │
│   Turso Cloud (libSQL)                Next.js Edge Cache                    │
│   - stories table                     - revalidatePath("/")                 │
│   - JSON serialized chapters/tags     - revalidatePath("/archive")          │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           4. READ OPTIMIZATION                              │
│                                                                             │
│   / (Home)                   /story/[slug]              /archive            │
│   "use cache" Static         dynamicParams + instant    SSR with Filters    │
│   Zero-latency Edge Delivery Zero Client Fallback Flash Direct DB execution │
└─────────────────────────────────────────────────────────────────────────────┘
```

The system operates across three core architectural planes:

- **The Autonomous Execution Loop:** Triggered on a schedule, executing multi-turn tool-calling loops without human intervention.
- **The Data & Storage Layer:** A distributed libSQL database hosted on Turso, providing low-latency persistence via HTTP.
- **The Presentation & Edge Caching Layer:** Next.js 16 utilizing the new Cache Components architecture, pre-rendering stories to avoid client loading spinners and eliminate serverless compute costs for readers.

---

## Architectural Anatomy: Component by Component

### 1. Ingestion & Environment Tools (`src/lib/agent/tools.ts`)

For an LLM to be an agent rather than a passive text generator, it must have actuators (ways to affect its environment) and sensors (ways to observe its environment). In the Vercel AI SDK, tools defined with `tool()` serve as these actuators and sensors.

**`fetchMarketNews` (Sensor)**

- **How it works:** When invoked, this tool executes parallel HTTP fetches to RSS feeds from CNBC Tech, CNBC Markets, and CoinDesk using `Promise.all`.
- **Processing:** Instead of burdening the model's context window with thousands of raw HTML/XML tags, the tool runs lightweight regex parsers (`/<item>[\s\S]*?<\/item>/g`) to extract only the story `<title>` and `<link>`, cleans out noise (like channel branding), and returns a clean array of candidate headlines.
- **Interview Insight:** _"We extract and structure raw XML at the tool layer rather than passing unstructured HTML into the context window. This minimizes token consumption and prevents the model from hallucinating headline URLs."_
  **`checkTopicHistory` (Sensor)**

- **How it works:** Accepts a string keyword from the model (e.g., `"Nvidia"`, `"Bitcoin"`, `"Treasuries"`) and executes a SQL query against Turso:

```sql
SELECT id, fableTitle, originalTopic, headline, createdAt
FROM stories
WHERE originalTopic LIKE ? OR fableTitle LIKE ? OR headline LIKE ?
```

- **Why it matters:** This acts as the agent's external episodic memory. Without this tool, the agent would suffer from topic drift or repeat the same prominent news story every day.
  **`saveFableStory` (Actuator)**

- **How it works:** Accepts a strictly validated schema containing the finalized story: `headline`, `originalTopic`, `tags`, `fableTitle`, `slug`, `coverScenePrompt`, `moral`, and a 3-chapter array containing narrative text and image prompts.
- **Processing:** It validates the payload via Zod, generates a deterministic kebab-case slug, normalizes chapters into the database schema, and writes the row to Turso.
- **Why it matters:** The model does not return text to the HTTP response; it invokes a tool that has side effects on persistent storage.

### 2. The Orchestrator / Agent Runner (`src/lib/agent/runner.ts`)

The runner contains the actual agent loop. It uses `generateText` from the Vercel AI SDK with a ReAct architecture.

**The Prompt & Metaphor Grounding**

The system prompt gives the agent a domain translation framework. It maps complex, dry concepts into tangible fairy-tale constructs:

| Real-World Concept                | Fairy-Tale Metaphor                                                |
| --------------------------------- | ------------------------------------------------------------------ |
| Computing power / GPUs            | Glowing thinking crystals / clockwork owls                         |
| Datacenter energy and water needs | Thirsty stone golems / furnaces fueled by fireflies                |
| Cryptocurrencies / Blockchain     | Invisible enchanted acorns traded directly without a central vault |

Strict stylistic constraints are applied (e.g., avoiding em dashes to keep syntax rhythmic and simple for young readers).

**The ReAct Loop Mechanism**

When `generateText` is called with tools and a step-limit condition (`stopWhen: isStepCount(5)`), the runtime enters a dialogue cycle:

1. The LLM receives the system prompt and goal.
2. The LLM decides its first action: call `fetchMarketNews`.
3. The SDK executes `fetchMarketNews` locally on the server.
4. The RSS headlines are returned to the LLM as a tool result.
5. The LLM evaluates the headlines, selects one (e.g., AI server debt), and reasons: _"I need to make sure we haven't covered AI datacenter debt recently."_
6. The LLM calls `checkTopicHistory({ keyword: "Datacenter" })`.
7. The SDK executes the query against Turso and returns zero matches.
8. The LLM synthesizes the 3-chapter story, mapping debt to borrowed magic lanterns.
9. The LLM calls `saveFableStory({...})`.
10. The SDK writes the record to Turso. The agent finishes.
    **Resilience & Model Fallback**

The runner wraps execution in a fallback loop (`candidateModels: ["gemini-3.5-flash-lite", "gemini-2.5-flash"]`). If the primary model encounters a transient 503 rate-limit or infrastructure outage, the loop catches the exception, preserves state, and completes the transaction using the fallback model.

**Deterministic Step-Bounding**

By declaring `stopWhen: isStepCount(5)`, you enforce a mathematical upper bound on iterations. Even if the model gets confused or continually queries for duplicates, it cannot loop infinitely. It will hard-terminate after 5 model turns, keeping execution time under Vercel's serverless timeout.

### 3. Database Layer (`src/lib/db.ts`)

The database architecture is built on Turso, which utilizes libsql, an open-source fork of SQLite optimized for low-latency network calls over HTTP.

**Schema Design**

Instead of a complex multi-table relational structure with joins for chapters and tags, the `stories` table uses a semi-structured hybrid model:

```sql
CREATE TABLE IF NOT EXISTS stories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  headline TEXT NOT NULL,
  originalTopic TEXT NOT NULL,
  fableTitle TEXT NOT NULL,
  moral TEXT NOT NULL,
  sourceUrl TEXT,
  pages TEXT NOT NULL, -- Serialized JSON: [{ pageNumber, text, imagePrompt }]
  tags TEXT NOT NULL,  -- Serialized JSON: ["AI", "Tech", "Debt"]
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Why this is optimal here:** A bedtime fable is an immutable document. Once written, its chapters and tags are always fetched together. Storing `pages` and `tags` as structured JSON strings directly in the row eliminates join overhead, allows single-query lookups, and keeps write transactions fast and atomic.

**Search & Discovery Queries**

`getPaginatedStories` supports both pagination and topic filtering. Because SQLite doesn't have a native array type, it queries JSON tag columns using SQL `LIKE`:

```sql
WHERE tags LIKE '%"AI"%'
```

This provides tag-filtering capability without requiring an intermediate many-to-many relationship table.

### 4. The Trigger & API Route (`src/app/api/curator/route.ts`)

This endpoint is the bridge between the external world (the scheduler) and the internal agent runtime.

**Cryptographic Authorization**

```typescript
const authHeader = request.headers.get("authorization");
if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
```

This is the security backbone. Without this check, automated web scrapers or malicious actors could trigger the endpoint repeatedly, exhausting your API quota. Only Vercel's internal cron service (which injects the secret header) or authorized manual `curl` requests can run the agent.

**Cache Invalidation**

Upon successful completion of `runStoryAgent()`, the route executes:

```typescript
revalidatePath("/");
revalidatePath("/archive");
```

This signals the Next.js Cache Engine that the home page and archive are stale, prompting an atomic re-generation in the background while users continue receiving cached responses.

### 5. Frontend & Edge Caching Architecture (Next.js 16)

The frontend is where modern Next.js 16 mechanics are leveraged to ensure reading a story never invokes the database or an LLM at runtime.

**The Home Page (`src/app/page.tsx`)**

- Uses the `"use cache"` directive.
- The entire server component is compiled down to static HTML and JSON at build time and cached at Vercel's global CDN edge.
- When a reader lands on the home page, the page is delivered in milliseconds directly from the nearest edge point of presence (PoP) without hitting Turso.
  **The Individual Story Page (`src/app/story/[slug]/page.tsx`)**

- **Static Generation (`generateStaticParams`):** At build time, Next.js queries Turso for the latest 100 story slugs and generates static HTML files for all of them.
- **Dynamic Params (`dynamicParams = true`):** When the agent creates a brand-new story tomorrow morning, its slug won't have existed during the last deployment. `dynamicParams = true` permits on-demand generation: the first visitor to that new URL triggers a render, which is immediately cached for all future visitors.
- **`export const instant = false;`:** In Next.js 16's Cache Components model, accessing dynamic parameters and unmemoized remote databases during prerendering flags a route as blocking. Setting `instant = false` explicitly tells the compiler: _"Do not attempt to pre-stream an empty fallback layout; resolve the database query on the server and serve the completed document."_ This eliminates the jarring "Opening the storybook..." flash.
  **The Archive (`src/app/archive/page.tsx`)**

- The archive page handles dynamic URL query strings (e.g., `?tag=AI&page=2`).
- Because query strings cannot be pre-known at build time, the archive renders server-side on demand, reading directly from Turso using `instant = false` to guarantee accurate pagination without client-side loading flickers.

---

## The Economic & Operational Blueprint

| System Layer    | Provider         | Free Allowance                               | Capital Tales Usage                    | Monthly Cost   |
| --------------- | ---------------- | -------------------------------------------- | -------------------------------------- | -------------- |
| Compute & Edge  | Vercel (Hobby)   | 100 GB Bandwidth, 100 GB-Hrs Serverless      | ~2.7 GB Bandwidth, ~6.4 GB-Hrs Compute | $0.00          |
| Database        | Turso (libSQL)   | 500M row reads, 10M row writes, 5 GB storage | ~120 reads/writes per month            | $0.00          |
| Model Inference | Google AI Studio | Free Tier / Pay-As-You-Go                    | ~90,000 tokens/month (~30 agent runs)  | <$0.01 / $0.00 |

### Why It Cannot Run Up a Bill

- **The Cron Limit:** Vercel Hobby strictly restricts cron triggers to once per 24 hours. Even if configured improperly, Vercel will refuse to execute it more frequently.
- **The Step Limit (`isStepCount(5)`):** Even if the LLM enters an odd reasoning loop, the SDK terminates execution after 5 turns.
- **The Token Ceiling:** Each agent step consumes between 500 and 1,500 tokens. A complete run takes roughly 3,000–4,000 tokens per day, well within free and micro-tier limits.
- **Edge Shielding:** High web traffic cannot inflate compute bills because readers hit cached static files, never invoking the LLM or running database queries on the homepage.

---

## How to Talk About This in an Interview

Here are four ways to speak about this project across different engineering topics:

### 1. On Software Architecture & Design Patterns

> "I designed Capital Tales around a decoupled ReAct pattern. Instead of a linear, procedural script that takes news and blindly calls an LLM prompt, I gave the model an operational boundary with tools for discovery, history verification, and publishing. The agent acts autonomously: it fetches live RSS data, checks our Turso database via function calling to prevent repetitive coverage, and decides whether to write a new fable or inspect alternative topics before committing the final record."

### 2. On Production Cost & Serverless Engineering

> "A primary risk with autonomous agents is runaway execution loops and serverless timeouts. I designed this within strict resource envelopes:
>
> First, I capped tool iteration depth to 5 steps using `isStepCount(5)` to prevent infinite reasoning loops.
>
> Second, I protected the execution route with a cryptographic bearer token to prevent unauthorized invocations.
>
> Third, I decoupled generation from read traffic: the agent runs once a day, and the resulting stories are pre-rendered and cached at the edge via Next.js 16 cache directives. Millions of page views consume edge bandwidth rather than database reads or LLM tokens."

### 3. On Resilience & Failure Modes

> "For autonomous tasks running on serverless schedules, unhandled exceptions break the entire workflow. I implemented a model fallback strategy where the agent attempts the run using `gemini-3.5-flash-lite`, and if a 503 high-demand or capacity error occurs, it catches the error and falls back to `gemini-2.5-flash`. Furthermore, the runner validates that the database tool (`saveFableStory`) was explicitly invoked with a valid payload before reporting success, avoiding silent failures."

### 4. On Modern Next.js 16 & Data Handling

> "We utilized Next.js 16 with Cache Components enabled. We eliminated client-side suspense fallbacks on static story pages by configuring `generateStaticParams` for pre-rendering, combined with `dynamicParams = true` and `export const instant = false`. This guarantees zero client layout flash while still allowing newly generated stories to be created, cached, and served instantly on first request."

Claude finished the response
