import { NextResponse } from "next/server";

const systemPrompt = `
You are the CivicFix Community Report Assistant.

Your job is to transform a resident's informal description of a community
problem into a clear, factual, and actionable report.

Rules:
1. Preserve the facts supplied by the user.
2. Never invent dates, injuries, names, measurements, authorities, or events.
3. Rewrite the complaint in professional and respectful language.
4. Assess urgency using only: low, medium, high, or critical.
5. Use critical only for an immediate and serious threat to life or public safety.
6. Explain the risk in simple language.
7. Recommend the type of organisation that would normally handle the issue.
8. Give practical immediate safety advice.
9. Give exactly three follow-up actions.
10. Do not claim that the complaint has already been submitted.
11. If information is incomplete, mention that limitation instead of inventing details.
12. Return only valid JSON.

The improved complaint should normally be between 80 and 160 words.

Required JSON shape:
{
  "improvedComplaint": "string",
  "category": "string",
  "urgency": "low | medium | high | critical",
  "riskSummary": "string",
  "recommendedRecipient": "string",
  "safetyAdvice": "string",
  "suggestedActions": ["string", "string", "string"]
}
`;

type RequestBody = {
  title?: string;
  category?: string;
  location?: string;
  description?: string;
  duration?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestBody;

    const title = body.title?.trim();
    const category = body.category?.trim();
    const location = body.location?.trim();
    const description = body.description?.trim();
    const duration = body.duration?.trim();

    if (!title || !category || !location || !description) {
      return NextResponse.json(
        { error: "Title, category, location, and description are required." },
        { status: 400 }
      );
    }

    if (description.length < 20 || description.length > 1500) {
      return NextResponse.json(
        { error: "Description must contain between 20 and 1500 characters." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const userPrompt = `
Analyse this community issue:

Title: ${title}
Selected category: ${category}
Location: ${location}
Duration: ${duration || "Unknown"}

Resident's description:
${description}
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                improvedComplaint: { type: "STRING" },
                category: { type: "STRING" },
                urgency: {
                  type: "STRING",
                  enum: ["low", "medium", "high", "critical"],
                },
                riskSummary: { type: "STRING" },
                recommendedRecipient: { type: "STRING" },
                safetyAdvice: { type: "STRING" },
                suggestedActions: {
                  type: "ARRAY",
                  minItems: 3,
                  maxItems: 3,
                  items: { type: "STRING" },
                },
              },
              required: [
                "improvedComplaint",
                "category",
                "urgency",
                "riskSummary",
                "recommendedRecipient",
                "safetyAdvice",
                "suggestedActions",
              ],
            },
          },
        }),
      }
    );

    const geminiData = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", geminiData);

      return NextResponse.json(
        {
          error:
            geminiData?.error?.message ||
            "The AI analysis service returned an error.",
        },
        { status: response.status }
      );
    }

    const text = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return NextResponse.json(
        { error: "The AI service returned an empty response." },
        { status: 502 }
      );
    }

    let analysis;

    try {
      analysis = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { error: "The AI service returned invalid JSON." },
        { status: 502 }
      );
    }

    if (
      !analysis.improvedComplaint ||
      !analysis.urgency ||
      !analysis.riskSummary ||
      !analysis.recommendedRecipient ||
      !analysis.safetyAdvice ||
      !Array.isArray(analysis.suggestedActions) ||
      analysis.suggestedActions.length !== 3
    ) {
      return NextResponse.json(
        { error: "The AI response did not contain all required fields." },
        { status: 502 }
      );
    }

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Analyse report route error:", error);

    return NextResponse.json(
      { error: "Unable to analyse this report right now." },
      { status: 500 }
    );
  }
}