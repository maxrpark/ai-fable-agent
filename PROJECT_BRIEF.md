# Project Brief: Auto-Curator Agent (Kids' Financial Fables Edition)

## 1. What Is This?

An autonomous, self-running website that monitors real-world financial, crypto, and macro market news, filters out duplicates, and turns complex events into allegorical children's bedtime stories (fables) across 3–4 illustrated pages.

## 2. Topic & Tone

- **Topic:** Finance, Crypto, and Macro Economics (e.g., liquidity crunches, interest rate cuts, bitcoin halving, bank runs).
- **Tone:** Whimsical, accessible children's storybook with relatable characters (animals, forests, bakers, vaults) with a clear moral and financial lesson at the end.

## 3. How the Agent Works (The 4 Primitives)

1. **Trigger:** Runs automatically on a schedule (e.g., every 6–12 hours via Vercel Cron or manual API trigger).
2. **Autonomous Brain:**
   - Uses Gemini (`@ai-sdk/google` + Vercel AI SDK `ai`).
   - Fetches recent headlines and checks against the local database to avoid duplicate stories.
   - Extracts the financial concept and invents a matching fable structured into pages, complete with scene descriptions/image prompts.
3. **Database (Memory):** SQLite / LibSQL to persist published fables, pages, and topics for deduplication.
4. **Feed UI:** A clean Next.js + Tailwind storybook reader to flip through pages.

## 4. Tech Stack

- **Language:** TypeScript
- **Framework:** Next.js (App Router)
- **Agent Engine:** Vercel AI SDK (`ai`), `@ai-sdk/google` (Gemini Flash free tier via Google AI Studio)
- **Validation:** Zod schemas
- **Database:** SQLite / LibSQL (`@libsql/client`)
- **Styling:** Tailwind CSS
