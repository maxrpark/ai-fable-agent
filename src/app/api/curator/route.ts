import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { runStoryAgent } from "@/lib/agent/runner";

export const maxDuration = 60;

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  // Block unauthorized requests: requires valid CRON_SECRET and Bearer header
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runStoryAgent();

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
          message: result.finalMessage,
        },
        { status: 500 },
      );
    }

    revalidatePath("/");
    revalidatePath("/archive");

    return NextResponse.json({
      success: true,
      stepsCount: result.stepsCount,
      message: result.finalMessage,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 },
    );
  }
}
