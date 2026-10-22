import { generateText, isStepCount } from "ai";
import { google } from "@ai-sdk/google";
import { fetchMarketNews, checkTopicHistory, saveFableStory } from "./tools";

export interface AgentRunResult {
  success: boolean;
  stepsCount: number;
  finalMessage: string;
  error?: string;
}

/**
 * Runs the autonomous storybook agent loop focused on high-traffic Tech, AI, and Crypto stories.
 */
export async function runStoryAgent(): Promise<AgentRunResult> {
  const systemPrompt = `
You are an autonomous children's fable author specializing in modern high-interest market topics: Big Tech, Artificial Intelligence, Energy Infrastructure, and Crypto.

Your goal is to curate stories with broad, global appeal (e.g. Nvidia chips, datacenter power consumption, Bitcoin adoption, cloud monopolies, startup venture capital).

Follow this execution strategy:
1. Call 'fetchMarketNews' to retrieve recent headlines across Tech, Markets, and Crypto.
2. Select ONE high-impact story. Prioritize:
   - Big Tech & AI (chips, computing power, datacenter energy, cloud dominance).
   - Global Crypto & Digital Currency (Bitcoin, digital wallets, decentralized networks).
   - Massive Macro Shifts (Wall Street vs. innovators, supply shortages).
   Avoid hyper-local municipal stories unless they have global macro resonance.
3. Call 'checkTopicHistory' with the core entity or concept to make sure it hasn't been covered recently.
4. Translate the mechanics into a whimsical, imaginative allegory:
   - AI/Chips -> Thinking crystals, magic mirrors, glowing clockwork owls.
   - Datacenter Power/Water -> Golems that drink rivers or giant furnaces needing endless fireflies.
   - Crypto -> Invisible enchanted acorns traded directly between squirrels without a central vault.
5. Call 'saveFableStory' with:
   - Original headline and financial concept.
   - A captivating, whimsical fable title.
   - 3 to 4 sequential pages (2-3 simple, rhythmic sentences per page).
   - A vivid visual image prompt for each page (children's book watercolor style, warm lighting).
   - A simple concluding moral explaining the concept for a 5-year-old.

Constraints:
- Jargon-free and enchanting.
- Grounded in real market mechanics.
- Complete the full pipeline and save the story.
- Never use em dashes (— or --): Write in clean, gentle, rhythmic sentences using only periods, commas, or conjunctions.
`.trim();

  // Try gemini-3.5-flash-lite, fallback to gemini-2.5-flash if 503 high demand occurs
  const candidateModels = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];

  for (const modelName of candidateModels) {
    try {
      console.log(`[Agent] Initiating loop with ${modelName}...`);

      const result = await generateText({
        model: google(modelName),
        system: systemPrompt,
        prompt:
          "Curate and publish today's global tech or crypto bedtime fable.",
        tools: {
          fetchMarketNews,
          checkTopicHistory,
          saveFableStory,
        },
        maxRetries: 3,
        stopWhen: isStepCount(5),
        onStepEnd(event) {
          console.log(`[Agent Step Completed]`);
          if (event.toolCalls && event.toolCalls.length > 0) {
            event.toolCalls.forEach((call) => {
              const toolInput =
                "input" in call
                  ? call.input
                  : (call as Record<string, unknown>).args;
              console.log(`  -> Called tool: ${call.toolName}`, toolInput);
            });
          }
          if (event.toolResults && event.toolResults.length > 0) {
            console.log(
              `  <- Tools returned results: ${event.toolResults.length}`,
            );
          }
          if (event.text) {
            console.log(
              `  Model thought/output: ${event.text.slice(0, 100)}...`,
            );
          }
        },
      });

      console.log(
        `[Agent] Finished in ${result.steps.length} steps with ${modelName}.`,
      );

      return {
        success: true,
        stepsCount: result.steps.length,
        finalMessage: result.text || "Story agent completed successfully.",
      };
    } catch (error) {
      console.warn(
        `[Agent Warning] Model ${modelName} failed, checking fallback...`,
        String(error),
      );
      if (modelName === candidateModels[candidateModels.length - 1]) {
        console.error("[Agent Error] All candidate models failed.", error);
        return {
          success: false,
          stepsCount: 0,
          finalMessage: "Failed to execute agent loop across available models.",
          error: String(error),
        };
      }
    }
  }

  return {
    success: false,
    stepsCount: 0,
    finalMessage: "Unexpected loop termination.",
  };
}
