
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rateLimit";
import { analyzeWorkload } from "@/lib/gemini";
import { analysisSchema } from "@/lib/analysisSchema";

const workloadSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1, "Workload name is required").max(100),
  requests: z.number().int().min(0).max(100_000_000),
  inputTokens: z.number().int().min(0).max(1_000_000),
  outputTokens: z.number().int().min(0).max(1_000_000),
});

const intakeSchema = z.object({
  workloads: z.array(workloadSchema).min(1).max(20),
});

export async function POST(request: Request) {
  // 1. Rate limiting
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() || "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many requests. Please try again later.",
      },
      { status: 429 }
    );
  }

  // 2. Request body size validation
  let body: unknown;

  try {
    const rawBody = await request.text();

    if (new TextEncoder().encode(rawBody).length > 10 * 1024) {
      return NextResponse.json(
        {
          success: false,
          message: "Request body is too large. Maximum size is 10 KB.",
        },
        { status: 413 }
      );
    }

    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid JSON request body.",
      },
      { status: 400 }
    );
  }

  // 3. Zod validation
  const result = intakeSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid workload data.",
        errors: result.error.flatten(),
      },
      { status: 400 }
    );
  }

  // 4. Gemini analysis with manual fallback
  try {
    const analysisText = await analyzeWorkload(result.data.workloads);

    if (!analysisText) {
      throw new Error("Gemini returned an empty response.");
    }

    const parsedAnalysis: unknown = JSON.parse(analysisText);
const validation = analysisSchema.safeParse(parsedAnalysis);

if (!validation.success) {
  throw new Error("Gemini returned an invalid response structure.");
}

const analysis = validation.data;

    return NextResponse.json(
      {
        success: true,
        message: "Workload analyzed successfully.",
        data: result.data,
        aiAvailable: true,
        analysis,
        fallback: false,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Gemini analysis failed:", error);

    return NextResponse.json(
      {
        success: true,
        message: "Workload saved. AI analysis is temporarily unavailable.",
        data: result.data,
        aiAvailable: false,
        analysis: null,
        fallback: true,
      },
      { status: 200 }
    );
  }
}
