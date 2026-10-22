import { createClient } from "@libsql/client";
import path from "path";
import { cache } from "react";

const resolvedPath = path.resolve(process.cwd(), "stories.db");
const dbUrl =
  process.env.TURSO_DATABASE_URL ||
  process.env.DATABASE_URL ||
  `file:${resolvedPath}`;
const authToken = process.env.TURSO_AUTH_TOKEN;

console.log("[Database] Connecting to database at:", dbUrl);

const db = createClient({
  url: dbUrl,
  authToken: authToken,
});

export interface StoryPage {
  pageNumber: number;
  text: string;
  imagePrompt: string;
  imageUrl?: string;
}

export interface StoryRecord {
  id?: number;
  headline: string;
  slug: string;
  originalTopic: string;
  fableTitle: string;
  moral: string;
  sourceUrl?: string;
  pages: StoryPage[];
  tags: string[];
  createdAt?: string;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  tag?: string;
}

export interface PaginatedStoriesResult {
  stories: StoryRecord[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

let isInitialized = false;

export async function initDb() {
  if (isInitialized) return;

  await db.execute(`
    CREATE TABLE IF NOT EXISTS stories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      headline TEXT NOT NULL,
      slug TEXT UNIQUE,
      originalTopic TEXT NOT NULL,
      fableTitle TEXT NOT NULL,
      moral TEXT NOT NULL,
      sourceUrl TEXT,
      pagesJson TEXT NOT NULL,
      tagsJson TEXT NOT NULL DEFAULT '[]',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  try {
    await db.execute(`ALTER TABLE stories ADD COLUMN slug TEXT UNIQUE`);
  } catch {
    // Column already exists
  }

  try {
    await db.execute(
      `ALTER TABLE stories ADD COLUMN tagsJson TEXT NOT NULL DEFAULT '[]'`,
    );
  } catch {
    // Column already exists
  }

  isInitialized = true;
}

export async function insertStory(story: StoryRecord): Promise<number> {
  await initDb();

  const result = await db.execute({
    sql: `
      INSERT INTO stories (headline, slug, originalTopic, fableTitle, moral, sourceUrl, pagesJson, tagsJson)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      story.headline,
      story.slug,
      story.originalTopic,
      story.fableTitle,
      story.moral,
      story.sourceUrl || null,
      JSON.stringify(story.pages),
      JSON.stringify(story.tags || []),
    ],
  });

  const insertedId = Number(result.lastInsertRowid);
  console.log(
    `[Database] Story successfully inserted with ID: ${insertedId} (slug: ${story.slug})`,
  );
  return insertedId;
}

export async function checkPastTopics(keyword: string): Promise<string[]> {
  await initDb();

  const result = await db.execute({
    sql: `
      SELECT originalTopic, fableTitle, headline 
      FROM stories 
      WHERE originalTopic LIKE ? OR fableTitle LIKE ? OR headline LIKE ?
      ORDER BY id DESC LIMIT 5
    `,
    args: [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`],
  });

  return result.rows.map((row) => `${row.fableTitle} (${row.originalTopic})`);
}

function parseJsonArray<T>(raw: unknown): T[] {
  if (!raw || raw === "undefined" || raw === "null") return [];
  try {
    return JSON.parse(String(raw)) as T[];
  } catch {
    return [];
  }
}

export const getRecentStories = cache(
  async (limit: number = 50, tag?: string): Promise<StoryRecord[]> => {
    await initDb();

    const query = tag
      ? `SELECT * FROM stories WHERE tagsJson LIKE ? ORDER BY id DESC LIMIT ?`
      : `SELECT * FROM stories ORDER BY id DESC LIMIT ?`;

    const args = tag ? [`%"${tag}"%`, limit] : [limit];

    const result = await db.execute({
      sql: query,
      args,
    });

    return result.rows.map((row) => ({
      id: Number(row.id),
      headline: String(row.headline || ""),
      slug: String(row.slug || row.id),
      originalTopic: String(row.originalTopic || ""),
      fableTitle: String(row.fableTitle || ""),
      moral: String(row.moral || ""),
      sourceUrl: row.sourceUrl ? String(row.sourceUrl) : undefined,
      pages: parseJsonArray<StoryPage>(row.pagesJson),
      tags: parseJsonArray<string>(row.tagsJson),
      createdAt: row.createdAt ? String(row.createdAt) : undefined,
    }));
  },
);

export const getPaginatedStories = cache(
  async (options?: PaginationOptions): Promise<PaginatedStoriesResult> => {
    await initDb();

    const page = Math.max(1, options?.page ?? 1);
    const limit = Math.max(1, options?.limit ?? 30);
    const tag = options?.tag;
    const offset = (page - 1) * limit;

    const countSql = tag
      ? `SELECT COUNT(*) as count FROM stories WHERE tagsJson LIKE ?`
      : `SELECT COUNT(*) as count FROM stories`;
    const countArgs = tag ? [`%"${tag}"%`] : [];

    const countResult = await db.execute({ sql: countSql, args: countArgs });
    const total = Number(countResult.rows[0]?.count ?? 0);
    const totalPages = Math.ceil(total / limit);

    const dataSql = tag
      ? `SELECT * FROM stories WHERE tagsJson LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?`
      : `SELECT * FROM stories ORDER BY id DESC LIMIT ? OFFSET ?`;
    const dataArgs = tag ? [`%"${tag}"%`, limit, offset] : [limit, offset];

    const dataResult = await db.execute({ sql: dataSql, args: dataArgs });

    const stories = dataResult.rows.map((row) => ({
      id: Number(row.id),
      headline: String(row.headline || ""),
      slug: String(row.slug || row.id),
      originalTopic: String(row.originalTopic || ""),
      fableTitle: String(row.fableTitle || ""),
      moral: String(row.moral || ""),
      sourceUrl: row.sourceUrl ? String(row.sourceUrl) : undefined,
      pages: parseJsonArray<StoryPage>(row.pagesJson),
      tags: parseJsonArray<string>(row.tagsJson),
      createdAt: row.createdAt ? String(row.createdAt) : undefined,
    }));

    return {
      stories,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  },
);

export const getAllTags = cache(async (): Promise<string[]> => {
  await initDb();

  const result = await db.execute(
    `SELECT tagsJson FROM stories WHERE tagsJson IS NOT NULL`,
  );
  const tagSet = new Set<string>();

  for (const row of result.rows) {
    const tags = parseJsonArray<string>(row.tagsJson);
    tags.forEach((t) => tagSet.add(t));
  }

  return Array.from(tagSet).sort();
});

export const getStoryBySlug = cache(
  async (slugOrId: string): Promise<StoryRecord | null> => {
    await initDb();

    const result = await db.execute({
      sql: `SELECT * FROM stories WHERE slug = ? OR id = ? LIMIT 1`,
      args: [slugOrId, slugOrId],
    });

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      id: Number(row.id),
      headline: String(row.headline || ""),
      slug: String(row.slug || row.id),
      originalTopic: String(row.originalTopic || ""),
      fableTitle: String(row.fableTitle || ""),
      moral: String(row.moral || ""),
      sourceUrl: row.sourceUrl ? String(row.sourceUrl) : undefined,
      pages: parseJsonArray<StoryPage>(row.pagesJson),
      tags: parseJsonArray<string>(row.tagsJson),
      createdAt: row.createdAt ? String(row.createdAt) : undefined,
    };
  },
);
