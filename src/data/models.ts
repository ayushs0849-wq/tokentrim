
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
  // OPENAI
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "openai",
    tier: "flagship",
    inputPrice: 2.5,
    outputPrice: 10,
    cachedInputPrice: 1.25,
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-16",
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    provider: "openai",
    tier: "budget",
    inputPrice: 0.15,
    outputPrice: 0.6,
    cachedInputPrice: 0.075,
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-16",
  },

  // ANTHROPIC
  {
    id: "claude-opus-4-6",
    name: "Claude Opus 4.6",
    provider: "anthropic",
    tier: "flagship",
    inputPrice: 5,
    outputPrice: 25,
    cachedInputPrice: 0.5,
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-16",
  },
  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    provider: "anthropic",
    tier: "budget",
    inputPrice: 1,
    outputPrice: 5,
    cachedInputPrice: 0.1,
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-16",
  },

  // GOOGLE GEMINI
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    provider: "gemini",
    tier: "flagship",
    inputPrice: 1.25,
    outputPrice: 10,
    cachedInputPrice: 0.125,
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: "2026-12-16",
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "gemini",
    tier: "budget",
    inputPrice: 0.3,
    outputPrice: 2.5,
    cachedInputPrice: 0.03,
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: "2026-12-16",
  },

  // MISTRAL
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "mistral",
    tier: "flagship",
    inputPrice: 0.7,
    outputPrice: 2.1,
    cachedInputPrice: 0.07,
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
    lastVerified: "2026-12-16",
  },
  {
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "mistral",
    tier: "budget",
    inputPrice: 0.15,
    outputPrice: 0.6,
    cachedInputPrice: 0.015,
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
    lastVerified: "2026-12-16",
  },

  // DEEPSEEK
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "deepseek",
    tier: "flagship",
    inputPrice: 1.32,
    outputPrice: 3.96,
    cachedInputPrice: 0.044,
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    lastVerified: "2026-12-16",
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "deepseek",
    tier: "budget",
    inputPrice: 0.3,
    outputPrice: 1.2,
    cachedInputPrice: 0.006,
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    lastVerified: "2026-12-16",
  },

  // GROQ
  {
    id: "openai/gpt-oss-120b",
    name: "GPT OSS 120B (Groq)",
    provider: "groq",
    tier: "flagship",
    inputPrice: 0.33,
    outputPrice: 0.71,
    pricingUrl: "https://console.groq.com/docs/models",
    lastVerified: "2026-12-16",
  },
  {
    id: "openai/gpt-oss-20b",
    name: "GPT OSS 20B (Groq)",
    provider: "groq",
    tier: "budget",
    inputPrice: 0.17,
    outputPrice: 0.36,
    cachedInputPrice: 0.09,
    pricingUrl: "https://console.groq.com/docs/models",
    lastVerified: "2026-12-16",
  },
];
