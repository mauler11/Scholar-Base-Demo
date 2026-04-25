import { GoogleGenerativeAI } from "@google/generative-ai";
import { EXTRACTOR_PROMPT } from "../../prompts";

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

    const transcript = messages
      .map(
        (m) => `${m.role === "user" ? "Parent" : "Sarah"}: ${m.content}`
      )
      .join("\n\n");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction: EXTRACTOR_PROMPT,
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 800,
        responseMimeType: "application/json",
      },
    });

    const result = await model.generateContent(
      `Conversation so far:\n\n${transcript}\n\nOutput the JSON now.`
    );
    const raw = result.response.text();

    // Be defensive — strip any stray fences just in case.
    const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
    let parsed: any = {};
    try {
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");
      if (start !== -1 && end !== -1) {
        parsed = JSON.parse(cleaned.slice(start, end + 1));
      }
    } catch (_e) {
      parsed = {};
    }

    return Response.json({ profile: parsed });
  } catch (err: any) {
    console.error("extract route error:", err);
    return Response.json(
      { error: err?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
