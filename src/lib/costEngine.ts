
import type { AIModel } from "@/data/models";

export interface Workload {
  requestsPerMonth: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
}

export interface OptimizationOptions {
  downgradeModel?: AIModel;

  repeatedPrefixPercent?: number;
  asyncBatchPercent?: number;

  routingTrafficPercent?: number;
  routingSavingsPercent?: number;

  committedCapacity?: boolean;
}

export interface CostBreakdown {
  baseCost: number;
  modelDowngradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  committedCapacitySavings: number;
  finalCost: number;
  totalSavings: number;
  savingsPercent: number;
}

const MILLION = 1_000_000;
const CAPACITY_DISCOUNT = 0.20;

function clampPercent(value = 0): number {
  if (!Number.isFinite(value)) {
    throw new Error("Percentage must be a finite number.");
  }

  if (value < 0 || value > 100) {
    throw new Error("Percentage must be between 0 and 100.");
  }

  return value / 100;
}

function validateWorkload(workload: Workload): void {
  const values = Object.values(workload);

  if (
    values.some(
      (value) => !Number.isFinite(value) || value < 0
    )
  ) {
    throw new Error("Workload values must be non-negative numbers.");
  }
}

function calculateModelCost(
  workload: Workload,
  model: AIModel
): number {
  const inputTokens =
    workload.requestsPerMonth *
    workload.inputTokensPerRequest;

  const outputTokens =
    workload.requestsPerMonth *
    workload.outputTokensPerRequest;

  const inputCost =
    (inputTokens * model.inputPrice) / MILLION;

  const outputCost =
    (outputTokens * model.outputPrice) / MILLION;

  return inputCost + outputCost;
}

export function calculateCost(
  workload: Workload,
  model: AIModel,
  options: OptimizationOptions = {}
): CostBreakdown {
  validateWorkload(workload);

  const repeatedPrefix = clampPercent(
    options.repeatedPrefixPercent
  );

  const asyncBatch = clampPercent(
    options.asyncBatchPercent
  );

  const routingTraffic = clampPercent(
    options.routingTrafficPercent
  );

  const routingSavingsRate = clampPercent(
    options.routingSavingsPercent
  );

  const baseCost = calculateModelCost(workload, model);

  let remainingCost = baseCost;

  let modelDowngradeSavings = 0;
  let cachingSavings = 0;
  let batchSavings = 0;
  let routingSavings = 0;
  let committedCapacitySavings = 0;

  // 1. Model downgrade
  const effectiveModel =
    options.downgradeModel &&
    calculateModelCost(workload, options.downgradeModel) < baseCost
      ? options.downgradeModel
      : model;

  if (effectiveModel !== model) {
    const downgradedCost = calculateModelCost(
      workload,
      effectiveModel
    );

    modelDowngradeSavings = remainingCost - downgradedCost;
    remainingCost = downgradedCost;
  }

  // 2. Prompt caching
  if (
    effectiveModel.cachedInputPrice !== undefined &&
    effectiveModel.inputPrice > 0 &&
    effectiveModel.cachedInputPrice < effectiveModel.inputPrice
  ) {
    const totalInputTokens =
      workload.requestsPerMonth *
      workload.inputTokensPerRequest;

    const inputCost =
      (totalInputTokens * effectiveModel.inputPrice) / MILLION;

    const cachePriceDifference =
      effectiveModel.inputPrice -
      effectiveModel.cachedInputPrice;

    const potentialCachingSavings =
      (inputCost * cachePriceDifference /
        effectiveModel.inputPrice) *
      repeatedPrefix;

    cachingSavings = Math.min(
      remainingCost,
      potentialCachingSavings
    );

    remainingCost -= cachingSavings;
  }

  // 3. Batch pricing
  const batchDiscount = clampPercent(
    effectiveModel.batchDiscount
  );

  batchSavings =
    remainingCost * asyncBatch * batchDiscount;

  remainingCost -= batchSavings;

  // 4. Routing
  routingSavings =
    remainingCost * routingTraffic * routingSavingsRate;

  remainingCost -= routingSavings;

  // 5. Meterline committed capacity
  if (options.committedCapacity) {
    committedCapacitySavings =
      remainingCost * CAPACITY_DISCOUNT;

    remainingCost -= committedCapacitySavings;
  }

  const totalSavings =
    modelDowngradeSavings +
    cachingSavings +
    batchSavings +
    routingSavings +
    committedCapacitySavings;

  return {
    baseCost,
    modelDowngradeSavings,
    cachingSavings,
    batchSavings,
    routingSavings,
    committedCapacitySavings,
    finalCost: remainingCost,
    totalSavings,
    savingsPercent:
      baseCost > 0 ? (totalSavings / baseCost) * 100 : 0,
  };
}
