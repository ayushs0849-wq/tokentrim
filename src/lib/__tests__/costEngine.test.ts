
import { describe, it, expect } from "vitest";
import { calculateCost } from "../costEngine";
import type { AIModel } from "@/data/models";

const gptModel: AIModel = {
  id: "test-gpt",
  name: "Test GPT",
  provider: "openai",
  tier: "flagship",
  inputPrice: 2.5,
  outputPrice: 10,
  cachedInputPrice: 1,
  batchDiscount: 50,
  pricingUrl: "https://example.com/pricing",
  lastVerified: "2026-12-15",
};

const cheapModel: AIModel = {
  id: "test-cheap",
  name: "Test Cheap",
  provider: "openai",
  tier: "budget",
  inputPrice: 0.15,
  outputPrice: 0.6,
  pricingUrl: "https://example.com/pricing",
  lastVerified: "2026-12-15",
};

const workload = {
  requestsPerMonth: 1,
  inputTokensPerRequest: 10_000_000,
  outputTokensPerRequest: 2_000_000,
};

describe("TokenTrim Cost Engine", () => {
  it("calculates the base monthly cost correctly", () => {
    const result = calculateCost(workload, gptModel);

    expect(result.baseCost).toBe(45);
    expect(result.finalCost).toBe(45);
    expect(result.totalSavings).toBe(0);
  });

  it("calculates model downgrade savings", () => {
    const result = calculateCost(workload, gptModel, {
      downgradeModel: cheapModel,
    });

    expect(result.modelDowngradeSavings).toBeCloseTo(42.3);
    expect(result.finalCost).toBeCloseTo(2.7);
  });

  it("calculates prompt caching savings", () => {
    const result = calculateCost(workload, gptModel, {
      repeatedPrefixPercent: 50,
    });

    expect(result.cachingSavings).toBeCloseTo(7.5);
  });

  it("calculates batch pricing savings", () => {
    const result = calculateCost(workload, gptModel, {
      asyncBatchPercent: 50,
    });

    expect(result.batchSavings).toBeCloseTo(11.25);
  });

  it("calculates routing savings", () => {
    const result = calculateCost(workload, gptModel, {
      routingTrafficPercent: 50,
      routingSavingsPercent: 20,
    });

    expect(result.routingSavings).toBeCloseTo(4.5);
  });

  it("calculates committed capacity savings", () => {
    const result = calculateCost(workload, gptModel, {
      committedCapacity: true,
    });

    expect(result.committedCapacitySavings).toBeCloseTo(9);
    expect(result.finalCost).toBeCloseTo(36);
  });

  it("does not double-count savings across optimization levers", () => {
    const result = calculateCost(workload, gptModel, {
      repeatedPrefixPercent: 50,
      asyncBatchPercent: 50,
      routingTrafficPercent: 50,
      routingSavingsPercent: 20,
      committedCapacity: true,
    });

    const sumOfSavings =
      result.modelDowngradeSavings +
      result.cachingSavings +
      result.batchSavings +
      result.routingSavings +
      result.committedCapacitySavings;

    expect(sumOfSavings).toBeCloseTo(24.75);
    expect(result.finalCost).toBeCloseTo(20.25);

    expect(
      result.baseCost
    ).toBeCloseTo(
      result.finalCost + sumOfSavings
    );
  });

  it("rejects invalid percentages", () => {
    expect(() =>
      calculateCost(workload, gptModel, {
        repeatedPrefixPercent: 150,
      })
    ).toThrow();
  });

  it("handles zero workload", () => {
    const result = calculateCost(
      {
        requestsPerMonth: 0,
        inputTokensPerRequest: 0,
        outputTokensPerRequest: 0,
      },
      gptModel
    );

    expect(result.finalCost).toBe(0);
    expect(result.savingsPercent).toBe(0);
  });
});
