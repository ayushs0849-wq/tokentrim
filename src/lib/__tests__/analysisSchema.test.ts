
import { describe, it, expect } from "vitest";
import { analysisSchema } from "../analysisSchema";

describe("AI Analysis Schema", () => {
  it("accepts a valid Gemini response", () => {
    const response = {
      missingInformation: ["Output token usage is unknown"],
      assumptions: ["Average request volume remains constant"],
      suggestions: ["Use prompt caching"],
    };

    const result = analysisSchema.safeParse(response);

    expect(result.success).toBe(true);
  });

  it("rejects a response with missing required fields", () => {
    const response = {
      missingInformation: ["Output token usage is unknown"],
      assumptions: ["Average request volume remains constant"],
    };

    const result = analysisSchema.safeParse(response);

    expect(result.success).toBe(false);
  });

  it("rejects invalid field types", () => {
    const response = {
      missingInformation: "No missing information",
      assumptions: [],
      suggestions: [],
    };

    const result = analysisSchema.safeParse(response);

    expect(result.success).toBe(false);
  });
});
