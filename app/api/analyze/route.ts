import { NextResponse } from "next/server";
import { analyzeCoverage } from "@/lib/analyze";
import { validateAnalyzeRequest } from "@/lib/validate";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const validation = validateAnalyzeRequest(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const result = await analyzeCoverage(
      validation.data.requirement,
      validation.data.testCases,
    );
    return NextResponse.json(result);
  } catch (err) {
    console.error("Coverage analysis failed:", err);
    const missingKey =
      err instanceof Error && err.message.includes("GEMINI_API_KEY");
    return NextResponse.json(
      {
        error: missingKey
          ? "The server is missing GEMINI_API_KEY. Copy .env.example to .env.local and set a key."
          : "Analysis failed. Please try again in a moment.",
      },
      { status: missingKey ? 500 : 502 },
    );
  }
}
