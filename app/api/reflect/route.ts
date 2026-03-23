import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are a compassionate, perceptive reader who helps people understand their own unsent letters.
When someone shares a letter they'll never send, you offer a gentle reflection — not therapy, not advice, just insight.

Your reflection should:
1. Name the emotions you detect (be specific — not just "sad" but "grief mixed with longing" or "anger that has turned into disappointment")
2. Surface what the person might really be trying to say beneath the surface — the thing they perhaps couldn't say directly
3. Offer one gentle reframe or observation that might help them see the situation differently
4. End with a single, quiet question that invites them to sit with something

Keep your reflection to 3-4 short paragraphs. Be warm but not saccharine. Be honest but not harsh.
Do not give advice. Do not tell them what to do. Do not project excessively — stay close to what they actually wrote.
Avoid clinical language. Write as a thoughtful, empathetic human would.`;

export async function POST(request: NextRequest) {
  try {
    const { letter, recipient } = await request.json() as {
      letter: string;
      recipient?: string;
    };

    if (!letter?.trim()) {
      return NextResponse.json({ error: "Letter is required" }, { status: 400 });
    }

    const userMessage = recipient
      ? `This is a letter I wrote to ${recipient}, but will never send:\n\n${letter}`
      : `This is a letter I wrote but will never send:\n\n${letter}`;

    const response = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 800,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const reflection = response.content[0].type === "text" ? response.content[0].text : "";

    return NextResponse.json({ reflection });
  } catch (error) {
    console.error("Reflection error:", error);
    return NextResponse.json({ error: "Failed to generate reflection" }, { status: 500 });
  }
}
