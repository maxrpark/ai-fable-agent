import { tool } from "ai";
import { z } from "zod";
import { checkPastTopics, insertStory, StoryRecord } from "../db";

interface FeedItem {
  title: string;
  link: string;
  source: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
}

export const fetchMarketNews = tool({
  description:
    "Fetches recent global market headlines across Big Tech, AI infrastructure, and Crypto.",
  inputSchema: z.object({
    limit: z
      .number()
      .optional()
      .default(8)
      .describe("Maximum number of headlines to return across all feeds"),
  }),
  execute: async ({ limit }) => {
    const feeds = [
      {
        name: "CNBC Tech",
        url: "https://www.cnbc.com/id/19854910/device/rss/rss.html",
      },
      {
        name: "CNBC Markets",
        url: "https://www.cnbc.com/id/15839069/device/rss/rss.html",
      },
      {
        name: "CoinDesk",
        url: "https://www.coindesk.com/arc/outboundfeeds/rss/",
      },
    ];

    try {
      const feedPromises = feeds.map(async (feed) => {
        try {
          const res = await fetch(feed.url, {
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; FableAgent/2.0)",
            },
            next: { revalidate: 60 },
          });
          if (!res.ok) return [];
          const xml = await res.text();

          const items: FeedItem[] = [];
          const itemRegex = /<item>[\s\S]*?<\/item>/g;
          const titleRegex = /<title>(?:<!\[CDATA\[(.*?)\]\]>|(.*?))<\/title>/;
          const linkRegex = /<link>(?:<!\[CDATA\[(.*?)\]\]>|(.*?))<\/link>/;

          const matches = xml.match(itemRegex) || [];
          for (const itemXml of matches.slice(0, 4)) {
            const titleMatch = itemXml.match(titleRegex);
            const linkMatch = itemXml.match(linkRegex);

            const rawTitle = titleMatch ? titleMatch[1] || titleMatch[2] : "";
            const rawLink = linkMatch ? linkMatch[1] || linkMatch[2] : "";

            if (
              rawTitle &&
              !rawTitle.toLowerCase().includes("cnbc") &&
              !rawTitle.toLowerCase().includes("coindesk")
            ) {
              items.push({
                title: rawTitle.trim(),
                link: rawLink.trim(),
                source: feed.name,
              });
            }
          }
          return items;
        } catch {
          return [];
        }
      });

      const feedResults = await Promise.all(feedPromises);
      const combined = feedResults.flat().slice(0, limit || 8);

      return {
        success: true,
        headlines: combined,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        headlines: [],
        error: `Error aggregating global feeds: ${String(error)}`,
      };
    }
  },
});

export const checkTopicHistory = tool({
  description:
    "Checks the database to see if a financial topic or story has already been covered recently.",
  inputSchema: z.object({
    keyword: z
      .string()
      .describe(
        "A core keyword or entity name to search past topics for (e.g., 'Bitcoin', 'Nvidia', 'OpenAI', 'Inflation').",
      ),
  }),
  execute: async ({ keyword }) => {
    const pastRecords = await checkPastTopics(keyword);
    return {
      foundDuplicates: pastRecords.length > 0,
      recentMatches: pastRecords,
    };
  },
});

export const saveFableStory = tool({
  description:
    "Saves the finished continuous fable story, chapters, tags, and moral into the database.",
  inputSchema: z.object({
    headline: z
      .string()
      .describe("The original news headline that inspired this story."),
    originalTopic: z
      .string()
      .describe(
        "The underlying financial or tech concept (e.g. 'AI Datacenter Debt', 'Bitcoin Volatility').",
      ),
    tags: z
      .array(z.string())
      .min(2)
      .max(4)
      .describe(
        "2 to 4 concise classification tags (e.g., ['AI', 'Infrastructure', 'Debt']).",
      ),
    fableTitle: z
      .string()
      .describe("The whimsical title of the children's fable."),
    slug: z
      .string()
      .optional()
      .describe(
        "A URL-friendly kebab-case slug based on the title, e.g. 'barnaby-bear-mountain-borrowed-lanterns'.",
      ),
    coverScenePrompt: z
      .string()
      .describe(
        "A charming visual description of the main scene featuring the animal characters.",
      ),
    moral: z
      .string()
      .describe(
        "The concluding bedtime moral and simple financial/life takeaway for a child.",
      ),
    sourceUrl: z
      .string()
      .optional()
      .describe("URL of the original news story if available."),
    chapters: z
      .array(
        z.object({
          chapterNumber: z.number().int().describe("1, 2, or 3"),
          heading: z
            .string()
            .describe(
              "Short chapter subtitle (e.g., 'The Shiny Pebble', 'The High Branch')",
            ),
          text: z
            .string()
            .describe(
              "3 to 5 poetic, gentle sentences in classic vintage children's book style.",
            ),
        }),
      )
      .min(3)
      .max(3)
      .describe(
        "The story split into 3 flowing continuous chapters (Setup, Dilemma, Resolution).",
      ),
  }),
  execute: async (storyInput) => {
    const pages = storyInput.chapters.map((ch) => ({
      pageNumber: ch.chapterNumber,
      text: ch.text,
      imagePrompt: ch.heading,
      imageUrl: undefined,
    }));

    const baseSlug = storyInput.slug
      ? slugify(storyInput.slug)
      : slugify(storyInput.fableTitle);
    const finalSlug = baseSlug || `fable-${Date.now()}`;

    const record: StoryRecord = {
      headline: storyInput.headline,
      slug: finalSlug,
      originalTopic: storyInput.originalTopic,
      fableTitle: storyInput.fableTitle,
      moral: storyInput.moral,
      sourceUrl: storyInput.sourceUrl,
      pages,
      tags: storyInput.tags,
    };

    const newId = await insertStory(record);
    return {
      success: true,
      storyId: newId,
      slug: finalSlug,
      message: `Story "${storyInput.fableTitle}" successfully published with slug: ${finalSlug}!`,
    };
  },
});
