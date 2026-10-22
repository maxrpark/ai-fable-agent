# Developer & AI Collaboration Workflow

Use this document to restore context if opening a new chat session or restarting the prompt.

## 1. Principles

- **Developer Drives Architecture:** The developer writes and inspects core logic, understands how every function works, and avoids black-box copy-pasting.
- **Full Files Always:** Provide complete, working files for every change so the developer never has to guess where snippets fit.
- **No Unnecessary Framework Abstractions:** Build directly using standard TypeScript and the Vercel AI SDK (`ai` + `@ai-sdk/google`) with bare-metal tool calling. No LangChain, no heavy wrappers.
- **Cost Safety:** Target the Gemini Flash free tier (`GOOGLE_GENERATIVE_AI_API_KEY`). Ensure hard step loops (`maxSteps: 5`) to prevent runaway API loops.

## 2. Project Architecture Snapshot

- **Entry Point / Trigger:** `/src/app/api/curator/route.ts` (invoked via cron or manual POST).
- **Agent Core:** Low-level `generateText` with `tools` and `maxSteps` (autonomous function-calling loop).
- **Database Layer:** `/src/lib/db.ts` (SQLite/LibSQL holding `stories` table for content, pages, and deduplication).
- **Agent Tools:**
  1. `fetchMarketNews()`: Pulls recent finance/crypto headlines via free RSS.
  2. `checkPastTopics(keyword)`: Queries DB to prevent duplicate coverage.
  3. `saveFableStory(storyData)`: Saves the multi-page story and image prompts to the DB.
- **Frontend:** `/src/app/page.tsx` (storybook reader UI).

## 3. Context Prompt for Future Chats

Copy and paste this snippet if starting a fresh AI conversation:

> "I am continuing a Next.js + TypeScript project: an autonomous finance-storytelling agent using the Vercel AI SDK (`ai`) and `@ai-sdk/google` (Gemini Flash). It runs an autonomous loop with custom tools (`fetchMarketNews`, `checkPastTopics`, `saveFableStory`) and saves multi-page children's fables to an SQLite database. Please adhere to my workflow: provide full files, explain the 2-3 most important functions in each step, and avoid adding unneeded heavy frameworks."
