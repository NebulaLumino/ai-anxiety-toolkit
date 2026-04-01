import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const form = await req.json();
    const anxietyType = form["anxietyType"];
    const fearedSituations = form["fearedSituations"];
    const avoidance = form["avoidance"];
    const sudsLevel = form["sudsLevel"];
    const previousAttempts = form["previousAttempts"];
    const modality = form["modality"];
    const support = form["support"];
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt = "You are an expert anxiety therapist. Generate: (1) Exposure Hierarchy with 10 situations ranked by SUDS 0-100, (2) Cognitive restructuring worksheet, (3) Behavioral experiment plan, (4) Anxiety tolerance tips per level, (5) Progress tracking chart, (6) When to seek higher-level care. Format as markdown.";

    const userPrompt = [
      anxietyType ? `anxiety type: ${anxietyType}` : "",
      fearedSituations ? `main feared situations / thoughts: ${fearedSituations}` : "",
      avoidance ? `current avoidance behaviors: ${avoidance}` : "",
      sudsLevel ? `anxiety intensity (1-10): ${sudsLevel}` : "",
      previousAttempts ? `previous coping attempts: ${previousAttempts}` : "",
      modality ? `preferred modality: ${modality}` : "",
      support ? `support available: ${support}` : "",
    ].filter(Boolean).join("\n");

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 1200,
    });

    const output = completion.choices[0]?.message?.content || "No response generated.";

    return NextResponse.json({ output });
  } catch (err: unknown) {
    console.error("Generation error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
