# Project Roadmap & Task Breakdown

- **Phase 1: Environment & Persistence Setup**
  - Database Initialization (`src/lib/db.ts`)
    - Configure SQLite/LibSQL local client connection
    - Write migration schema for `stories` table (id, headline, original_topic, fable_title, moral, pages_json, source_url, created_at)
    - Implement query helpers (`checkPastTopics`, `insertStory`, `getRecentStories`)
  - Environment & Model Validation
    - Set up `.env.local` with `GOOGLE_GENERATIVE_AI_API_KEY`
    - Verify Gemini connection

- **Phase 2: Core Agent Engine & Tools Definition**
  - Custom Tool Implementation (`src/lib/agent/tools.ts`)
    - Build `fetchMarketNews` tool to pull recent finance/crypto news via public RSS feeds
    - Build `checkPastTopics` tool using DB queries to prevent duplicate stories
    - Build `saveFableStory` tool with Zod schema validation to insert the structured multi-page fable
  - The ReAct / Execution Loop (`src/lib/agent/runner.ts`)
    - Set up `generateText` with multi-step capability (`maxSteps: 5`)
    - Inject system instructions (fable persona, page-by-page breakdown, image prompt design)
    - Add logging for tool execution and step counts

- **Phase 3: Automation & API Route Trigger**
  - HTTP Route Handler (`src/app/api/curator/route.ts`)
    - Create POST/GET handler to execute the runner on demand
    - Configure Next.js execution timeout limits (`export const maxDuration = 60`)
  - Scheduling Setup
    - Add `vercel.json` cron configuration (runs automatically every 12 hours)
    - Test local trigger via browser or cURL

- **Phase 4: Frontend Storybook Reader UI**
  - Data Fetching & Layout (`src/app/page.tsx`)
    - Fetch latest fables from local DB
    - Build responsive storybook viewer to flip between pages
  - Story Card Component (`src/components/StoryCard.tsx`)
    - Display moral, original news source, and illustrated prompt placeholders

- **Phase 5: Refinement & Next Steps**
  - Evaluate story quality and prompt adherence
  - Optional: Connect an image generation tool (e.g., Imagen / FLUX API)
