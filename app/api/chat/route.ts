import { GoogleGenerativeAI } from "@google/generative-ai";
import { SARAH_PROMPT } from "../../prompts";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "Server is missing GEMINI_API_KEY env var." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const messages: { role: string; content: string }[] = body.messages || [];

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SARAH_PROMPT,
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: 400,
      },
    });

    // Convert OpenAI/Anthropic-style messages to Gemini format.
    // Gemini requires the conversation start with a "user" role, so we drop
    // any leading assistant message (the static greeting) before sending.
    const trimmed = [...messages];
    while (trimmed.length && trimmed[0].role === "assistant") {
      trimmed.shift();
    }
    if (trimmed.length === 0) {
      return Response.json({ reply: "" });
    }

    // The last message is the new user turn; everything before is history.
    const history = trimmed.slice(0, -1).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const lastMessage = trimmed[trimmed.length - 1].content;

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastMessage);
    const reply = result.response.text();

    return Response.json({ reply });
  } catch (err: any) {
    console.error("chat route error:", err);
    return Response.json(
      { error: err?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
