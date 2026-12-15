
export type ProviderId =
  | "openai"
  | "anthropic"
  | "gemini"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelTier = "flagship" | "mid-tier" | "budget";

export interface AIModel {
  id: string;
  name: string;
  provider: ProviderId;
  tier: ModelTier;

  // USD per 1 million tokens
  inputPrice: number;
  outputPrice: number;

  cachedInputPrice?: number;
  batchDiscount?: number;

  contextWindow?: number;
  pricingUrl: string;
  lastVerified: string;
}

export const providers: ProviderId[] = [
  "openai",
  "anthropic",
  "gemini",
  "mistral",
  "deepseek",
  "groq",
];

export const models: AIModel[] = [
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "openai",
    tier: "flagship",
    inputPrice: 2.5,
    outputPrice: 10,
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-15",
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    provider: "openai",
    tier: "budget",
    inputPrice: 0.15,
    outputPrice: 0.6,
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-15",
  },
];
