# Capital Tales

Each day's tech, AI and crypto news, retold as a short bedtime fable.

Capital Tales was a small experiment. Once a day an LLM read the market headlines, picked one story, and
rewrote it as a 3–4 page children's fable with a simple moral that explained the idea behind the news.
Nvidia chips turned into thinking crystals, datacenters into golems that drink rivers, and Bitcoin into
enchanted acorns that squirrels trade with no vault in the middle.

> **Status: archived.** It ran on a daily Vercel cron and is no longer deployed. The code is here for anyone
> curious about how it worked.

## The write-up

I wrote about building it, and about what an "agent" actually is, here:
**[Understanding what agents can do and when](https://www.maxiruti.com/blog/entry-20-agents-only-a-hype-or-something-more)**

The short version: this is less an agent and more *a workflow that uses an LLM for the parts that need
judgment*. If the code decides what happens next, it's a workflow. If the model decides what happens next,
it's an agent.

## How it works

```
Vercel Cron (daily) ──► GET /api/curator  (Bearer CRON_SECRET)
                              │
                              ▼
                      runStoryAgent()  ── Gemini via AI SDK, max 5 steps
                              │
          ┌───────────────────┼────────────────────┐
          ▼                   ▼                    ▼
   fetchMarketNews     checkTopicHistory      saveFableStory
   (CNBC + CoinDesk    (has this topic been   (Zod-validated, slugged,
    RSS feeds)          covered already?)      written to the DB)
                              │
                              ▼
                 revalidatePath("/"), ("/archive")
```

- **Trigger:** `vercel.json` scheduled `/api/curator` for `0 21 * * *`. The route refuses any request
  without the `CRON_SECRET` bearer token.
- **Loop:** `src/lib/agent/runner.ts` calls `generateText` with three tools and `stopWhen: isStepCount(5)`.
  The system prompt sets the order of the steps, and the model makes the choices within each one. It
  tries `gemini-3.5-flash-lite` first and falls back to `gemini-2.5-flash` when the first model is overloaded.
- **Tools:** `src/lib/agent/tools.ts` holds three tools: one fetches news, one checks for repeat topics,
  and one saves the story.
- **Storage:** `src/lib/db.ts` connects to Turso (libSQL) in production. Without the Turso env vars it
  falls back to the local `stories.db` file.
- **Frontend:** Next.js App Router pages for the latest story, the archive (with tag filters) and each
  story (with a generated OG image). Pages are cached and get revalidated after each new story.

### Known limitations

- The repeat-topic check is only a suggestion. The model can skip it, so a repeat can still be saved.
  The fix would be to enforce it inside `saveFableStory`.
- Headlines from the feeds go straight into the model's context, so the project is exposed to prompt
  injection.

## Running it locally

```bash
npm install
npm run dev
```

The repo includes `stories.db` with a few sample stories, so the site works with no other setup.

To generate a new story, add a `.env.local`:

```bash
GOOGLE_GENERATIVE_AI_API_KEY=...   # Google AI Studio key (free tier is enough)
CRON_SECRET=any-random-string
```

Then trigger the curator:

```bash
curl -H "Authorization: Bearer any-random-string" http://localhost:3000/api/curator
```

### Environment variables

| Variable                       | Required          | Purpose                                         |
| ------------------------------ | ----------------- | ----------------------------------------------- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | to generate       | Gemini access through `@ai-sdk/google`          |
| `CRON_SECRET`                  | to generate       | Bearer token that guards `/api/curator`         |
| `TURSO_DATABASE_URL`           | no                | Remote libSQL database (defaults to `stories.db`) |
| `TURSO_AUTH_TOKEN`             | with Turso        | Auth token for the Turso database               |
| `NEXT_PUBLIC_SITE_URL`         | no                | Canonical URL used for metadata                 |

## Stack

Next.js 16 · React 19 · Vercel AI SDK + `@ai-sdk/google` (Gemini) · Zod · Turso / libSQL · Tailwind CSS
