
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not configured.");
}

const ai = new GoogleGenAI({ apiKey });

export async function analyzeWorkload(workloads: unknown) {
  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: `
You are an AI workload analysis assistant.

Analyze the following workload data:
${JSON.stringify(workloads)}

Identify:
1. Missing or ambiguous workload information.
2. Reasonable assumptions that could improve cost estimation.
3. Suggestions for optimizing AI API costs.

Do not invent exact usage figures.
Clearly distinguish user-provided information from assumptions.

Return valid JSON using exactly these keys:
{
  "missingInformation": ["..."],
  "assumptions": ["..."],
  "suggestions": ["..."]
}

Do not include Markdown or explanations outside the JSON.
`,
    config: {
      responseMimeType: "application/json",
      abortSignal: AbortSignal.timeout(10_000),
    },
  });

  return response.text;
}
