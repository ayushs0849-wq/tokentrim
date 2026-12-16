
# TokenTrim – AI Prompt Documentation

## 1. AI Provider

- Provider: Google Gemini
- Model: gemini-3.8-flash
- SDK: @google/genai

## 2. Purpose

The AI intake analyzes submitted workloads to identify missing information, clarify assumptions, and suggest ways to optimize AI API costs.

## 3. System Prompt

You are an AI workload analysis assistant.

Analyze the submitted workload data.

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

## 4. Response Validation

Gemini responses are validated using Zod.

Required fields:
- missingInformation: string[]
- assumptions: string[]
- suggestions: string[]

Invalid responses are rejected and trigger fallback handling.

## 5. Failure Handling

Manual fallback is used when:
- Gemini API is unavailable.
- The request times out.
- API quota is exhausted.
- Gemini returns invalid JSON.
- Response validation fails.

The original workload data is preserved.

## 6. Safety and Limits

- Maximum request body: 10 KB.
- Gemini timeout: 10 seconds.
- Per-IP rate limit: 4 requests per minute.
- Daily request limit: 15 per server process.
- Manual fallback remains available.

Note: In-memory rate limits are development safeguards and are not globally reliable across serverless instances.
