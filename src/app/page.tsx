"use client";

import { useEffect, useState, type FormEvent } from "react";
import { models, providers } from "@/data/models";
import { calculateCost } from "@/lib/costEngine";

const providerNames: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  gemini: "Google Gemini",
  mistral: "Mistral AI",
  deepseek: "DeepSeek",
  groq: "Groq",
};

interface Workload {
  id: number;
  name: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
}

interface LeadForm {
  name: string;
  email: string;
  company: string;
}

const STORAGE_KEY = "tokentrim-workloads";

function isValidWorkload(item: unknown): item is Workload {
  if (typeof item !== "object" || item === null) return false;

  const workload = item as Record<string, unknown>;

  return (
    typeof workload.id === "number" &&
    Number.isFinite(workload.id) &&
    typeof workload.name === "string" &&
    typeof workload.requests === "number" &&
    Number.isFinite(workload.requests) &&
    workload.requests >= 0 &&
    typeof workload.inputTokens === "number" &&
    Number.isFinite(workload.inputTokens) &&
    workload.inputTokens >= 0 &&
    typeof workload.outputTokens === "number" &&
    Number.isFinite(workload.outputTokens) &&
    workload.outputTokens >= 0
  );
}

export default function Home() {
  const [provider, setProvider] = useState("openai");
  const [model, setModel] = useState("gpt-4o");

  const [workloads, setWorkloads] = useState<Workload[]>([
    {
      id: 1,
      name: "Customer support chatbot",
      requests: 100000,
      inputTokens: 1000,
      outputTokens: 500,
    },
  ]);

  const [hasLoaded, setHasLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const [lead, setLead] = useState<LeadForm>({
    name: "",
    email: "",
    company: "",
  });

  const [isSavingReport, setIsSavingReport] = useState(false);
  const [reportMessage, setReportMessage] = useState("");
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    try {
      const savedWorkloads = localStorage.getItem(STORAGE_KEY);

      if (savedWorkloads) {
        const parsed: unknown = JSON.parse(savedWorkloads);

        if (Array.isArray(parsed)) {
          const validWorkloads = parsed.filter(isValidWorkload);

          if (validWorkloads.length > 0) {
            setWorkloads(validWorkloads);
          }
        }
      }
    } catch (error) {
      console.error("Failed to load saved workloads:", error);
    }

    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch (error) {
      console.error("Failed to save workloads:", error);
    }
  }, [workloads, hasLoaded]);

  const availableModels = models.filter(
    (item) => item.provider === provider
  );

  const selectedModel = models.find(
    (item) => item.id === model && item.provider === provider
  );

  const downgradeModel = selectedModel
    ? models.find(
        (item) =>
          item.provider === selectedModel.provider &&
          item.tier === "budget" &&
          item.id !== selectedModel.id
      )
    : undefined;

  const updateWorkload = <K extends keyof Workload>(
    id: number,
    field: K,
    value: Workload[K]
  ) => {
    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? { ...workload, [field]: value }
          : workload
      )
    );
  };

  const addWorkload = () => {
    setWorkloads((current) => [
      ...current,
      {
        id: Date.now(),
        name: "",
        requests: 0,
        inputTokens: 1000,
        outputTokens: 500,
      },
    ]);
  };

  const removeWorkload = (id: number) => {
    setWorkloads((current) =>
      current.filter((workload) => workload.id !== id)
    );
  };

  const downgradeBreakdown = selectedModel
    ? workloads.reduce(
        (totals, workload) => {
          const breakdown = calculateCost(
            {
              requestsPerMonth: workload.requests,
              inputTokensPerRequest: workload.inputTokens,
              outputTokensPerRequest: workload.outputTokens,
            },
            selectedModel,
            { downgradeModel }
          );

          return {
            currentCost: totals.currentCost + breakdown.baseCost,
            optimizedCost: totals.optimizedCost + breakdown.finalCost,
          };
        },
        { currentCost: 0, optimizedCost: 0 }
      )
    : null;

  const monthlyCost = downgradeBreakdown?.currentCost ?? null;
  const optimizedCost = downgradeBreakdown?.optimizedCost ?? null;

  const potentialSavings =
    monthlyCost !== null && optimizedCost !== null
      ? Math.max(0, monthlyCost - optimizedCost)
      : 0;

  const savingsPercentage =
    monthlyCost !== null && monthlyCost > 0
      ? (potentialSavings / monthlyCost) * 100
      : 0;

  const annualSavings = potentialSavings * 12;

  const workloadBreakdowns = selectedModel
    ? workloads.map((workload) => {
        const breakdown = calculateCost(
          {
            requestsPerMonth: workload.requests,
            inputTokensPerRequest: workload.inputTokens,
            outputTokensPerRequest: workload.outputTokens,
          },
          selectedModel,
          { downgradeModel }
        );

        return {
          id: workload.id,
          name: workload.name.trim() || "Unnamed workload",
          currentCost: breakdown.baseCost,
          optimizedCost: breakdown.finalCost,
          savings: breakdown.totalSavings,
        };
      })
    : [];

  const topModelOptions = models
    .map((candidate) => {
      const estimatedCost = workloads.reduce((total, workload) => {
        const breakdown = calculateCost(
          {
            requestsPerMonth: workload.requests,
            inputTokensPerRequest: workload.inputTokens,
            outputTokensPerRequest: workload.outputTokens,
          },
          candidate
        );

        return total + breakdown.baseCost;
      }, 0);

      return { ...candidate, estimatedCost };
    })
    .sort((a, b) => a.estimatedCost - b.estimatedCost)
    .slice(0, 3);

  const totalRequests = workloads.reduce(
    (total, workload) => total + workload.requests,
    0
  );

  const handleProviderChange = (newProvider: string) => {
    setProvider(newProvider);

    const firstModel = models.find(
      (item) => item.provider === newProvider
    );

    setModel(firstModel?.id ?? "");
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitMessage("");

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ workloads }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Submission failed");
      }

      setSubmitMessage(
        result.aiAvailable
          ? "Workloads submitted and AI analysis completed!"
          : "Workloads saved. AI analysis is temporarily unavailable."
      );
    } catch (error) {
      setSubmitMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLeadChange = (field: keyof LeadForm, value: string) => {
    setLead((current) => ({
      ...current,
      [field]: value,
    }));
    setReportMessage("");
  };

  const handleSaveReport = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      monthlyCost === null ||
      optimizedCost === null ||
      workloads.length === 0
    ) {
      setReportMessage(
        "Select a model and add at least one workload before saving."
      );
      return;
    }

    setIsSavingReport(true);
    setReportMessage("");
    setShareUrl("");

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: lead.name.trim(),
          email: lead.email.trim(),
          company: lead.company.trim(),
          reportData: {
            monthlyCost,
            optimizedMonthlyCost: optimizedCost,
            monthlySavings: potentialSavings,
            annualSavings,
            savingsPercentage,
            workloads: workloadBreakdowns,
            topModelOptions: topModelOptions.map((item) => ({
              id: item.id,
              name: item.name,
              provider: item.provider,
              estimatedCost: item.estimatedCost,
            })),
          },
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not save report.");
      }

      if (typeof result.shareUrl !== "string") {
        throw new Error(
          "The report was saved, but no share link was returned."
        );
      }

      const absoluteShareUrl = `${window.location.origin}${result.shareUrl}`;
      setShareUrl(absoluteShareUrl);
      setReportMessage("Your report has been saved successfully.");
    } catch (error) {
      setReportMessage(
        error instanceof Error
          ? error.message
          : "Unable to save report. Please try again."
      );
    } finally {
      setIsSavingReport(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Navbar */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-8 py-6">
        <h1 className="text-2xl font-bold tracking-tight">
          Token<span className="text-emerald-400">Trim</span>
        </h1>

        <a
          href="#optimizer"
          className="rounded-lg bg-emerald-400 px-5 py-2.5 font-semibold text-slate-950 hover:bg-emerald-300"
        >
          Get Started
        </a>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-6 pb-24 pt-28 text-center">
        <div className="mb-8 inline-block rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-300">
          AI Cost Optimization Platform
        </div>

        <h2 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">
          Stop Overpaying
          <br />
          for <span className="text-emerald-400">AI Tokens.</span>
        </h2>

        <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-slate-400">
          Analyze your LLM usage, discover cheaper models, and
          reduce your AI API costs without compromising quality.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <a
            href="#optimizer"
            className="rounded-xl bg-emerald-400 px-8 py-4 font-semibold text-slate-950 hover:bg-emerald-300"
          >
            Analyze My AI Costs →
          </a>

          <a
            href="#features"
            className="rounded-xl border border-slate-700 px-8 py-4 font-semibold hover:bg-slate-900"
          >
            Explore Features
          </a>
        </div>

        <p className="mt-5 text-sm text-slate-500">
          Free to use · No login required
        </p>
      </section>

      {/* Features */}
      <section
        id="features"
        className="mx-auto max-w-6xl px-6 py-20"
      >
        <h2 className="text-center text-3xl font-bold">
          Optimize Every Token
        </h2>

        <p className="mt-4 text-center text-slate-400">
          Everything you need to make smarter AI spending decisions.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Model Comparison",
              description:
                "Find affordable AI models that match your workload requirements.",
              icon: "⚡",
            },
            {
              title: "Cost Analysis",
              description:
                "Understand your current API spending and potential savings.",
              icon: "📊",
            },
            {
              title: "Smart Optimization",
              description:
                "Discover caching, batch processing, and model routing opportunities.",
              icon: "🎯",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-8 transition hover:border-emerald-400/50"
            >
              <div className="text-4xl">{feature.icon}</div>

              <h3 className="mt-5 text-xl font-semibold">
                {feature.title}
              </h3>

              <p className="mt-3 leading-7 text-slate-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Workload Analyzer */}
      <section
        id="optimizer"
        className="mx-auto max-w-4xl px-6 py-24"
      >
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 md:p-12">
          <h2 className="text-center text-3xl font-bold">
            Workload Analyzer
          </h2>

          <p className="mt-3 text-center text-slate-400">
            Add your AI workloads to estimate monthly API expenses.
          </p>

          <div className="mt-10 space-y-8">
            {/* Provider Selection */}
            <div>
              <label
                htmlFor="ai-provider"
                className="mb-2 block text-sm font-medium"
              >
                Select AI Provider
              </label>

              <select
                id="ai-provider"
                name="provider"
                value={provider}
                onChange={(e) => handleProviderChange(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white"
              >
                {providers.map((item) => (
                  <option key={item} value={item}>
                    {providerNames[item] ?? item}
                  </option>
                ))}
              </select>
            </div>

            {/* Model Selection */}
            <div>
              <label
                htmlFor="ai-model"
                className="mb-2 block text-sm font-medium"
              >
                Select AI Model
              </label>

              <select
                id="ai-model"
                name="model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                disabled={availableModels.length === 0}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white disabled:opacity-50"
              >
                {availableModels.length > 0 ? (
                  availableModels.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))
                ) : (
                  <option value="">No models added yet</option>
                )}
              </select>

              {availableModels.length === 0 && (
                <p className="mt-2 text-sm text-amber-400">
                  Model pricing is not available for this provider yet.
                </p>
              )}
            </div>

            {/* Workload List */}
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-semibold">
                  Your Workloads
                </h3>

                <span className="text-sm text-slate-400">
                  {workloads.length} workload(s)
                </span>
              </div>

              {workloads.map((workload, index) => (
                <div
                  key={workload.id}
                  className="space-y-5 rounded-2xl border border-slate-700 bg-slate-950 p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-semibold text-emerald-300">
                      Workload {index + 1}
                    </h4>

                    {workloads.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeWorkload(workload.id)}
                        className="text-sm text-red-400 hover:text-red-300"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {/* Workload Name */}
                  <div>
                    <label
                      htmlFor={`workload-name-${workload.id}`}
                      className="mb-2 block text-sm text-slate-300"
                    >
                      Workload name or use case
                    </label>

                    <input
                      id={`workload-name-${workload.id}`}
                      name={`workload-name-${workload.id}`}
                      type="text"
                      value={workload.name}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "name",
                          e.target.value
                        )
                      }
                      placeholder="e.g. Customer support chatbot"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-white placeholder:text-slate-500"
                    />
                  </div>

                  {/* Monthly Requests */}
                  <div>
                    <label
                      htmlFor={`workload-requests-${workload.id}`}
                      className="mb-2 block text-sm text-slate-300"
                    >
                      Monthly requests
                    </label>

                    <input
                      id={`workload-requests-${workload.id}`}
                      name={`workload-requests-${workload.id}`}
                      type="number"
                      min="0"
                      value={workload.requests}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "requests",
                          Math.max(0, Number(e.target.value))
                        )
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-white"
                    />
                  </div>

                  {/* Token Inputs */}
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`workload-input-tokens-${workload.id}`}
                        className="mb-2 block text-sm text-slate-300"
                      >
                        Average input tokens per request
                      </label>

                      <input
                        id={`workload-input-tokens-${workload.id}`}
                        name={`workload-input-tokens-${workload.id}`}
                        type="number"
                        min="0"
                        value={workload.inputTokens}
                        onChange={(e) =>
                          updateWorkload(
                            workload.id,
                            "inputTokens",
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`workload-output-tokens-${workload.id}`}
                        className="mb-2 block text-sm text-slate-300"
                      >
                        Average output tokens per request
                      </label>

                      <input
                        id={`workload-output-tokens-${workload.id}`}
                        name={`workload-output-tokens-${workload.id}`}
                        type="number"
                        min="0"
                        value={workload.outputTokens}
                        onChange={(e) =>
                          updateWorkload(
                            workload.id,
                            "outputTokens",
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-white"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addWorkload}
                className="w-full rounded-xl border border-dashed border-emerald-400/50 px-5 py-4 font-semibold text-emerald-300 transition hover:bg-emerald-400/10"
              >
                + Add Another Workload
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || workloads.length === 0}
                className="w-full rounded-xl bg-emerald-400 px-5 py-4 font-semibold text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Submit Workloads"}
              </button>

              {submitMessage && (
                <p
                  role="status"
                  className="text-center text-sm text-emerald-300"
                >
                  {submitMessage}
                </p>
              )}
            </div>

            {/* Cost Results */}
            <div className="rounded-2xl border border-slate-700 bg-slate-950 p-6">
              <p className="text-sm text-slate-400">
                Current Estimated Monthly Cost
              </p>

              <h3 className="mt-2 text-4xl font-bold text-white">
                {monthlyCost !== null
                  ? `$${monthlyCost.toFixed(2)}`
                  : "Unavailable"}
              </h3>

              <div className="mt-4 space-y-1 text-sm text-slate-300">
                <p>
                  Total monthly requests:{" "}
                  {totalRequests.toLocaleString()}
                </p>

                <p>Workloads included: {workloads.length}</p>

                <p>
                  Selected model: {selectedModel?.name ?? "Unavailable"}
                </p>
              </div>

              {selectedModel && (
                <a
                  href={selectedModel.pricingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-xs text-emerald-300 underline"
                >
                  Verify provider pricing ↗
                </a>
              )}
            </div>

            {/* Optimization Results */}
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-6">
              <p className="text-sm text-emerald-300">
                Potential Optimized Monthly Cost
              </p>

              <h3 className="mt-2 text-4xl font-bold text-emerald-400">
                {optimizedCost !== null
                  ? `$${optimizedCost.toFixed(2)}`
                  : "Unavailable"}
              </h3>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-950/60 p-4">
                  <p className="text-sm text-slate-400">
                    Potential Monthly Savings
                  </p>

                  <p className="mt-2 text-2xl font-bold text-emerald-400">
                    ${potentialSavings.toFixed(2)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-950/60 p-4">
                  <p className="text-sm text-slate-400">
                    Potential Savings
                  </p>

                  <p className="mt-2 text-2xl font-bold text-emerald-400">
                    {savingsPercentage.toFixed(2)}%
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2 text-sm text-slate-300">
                <p>
                  Current model: {selectedModel?.name ?? "Unavailable"}
                </p>

                <p>
                  Suggested budget model:{" "}
                  {downgradeModel?.name ?? "No cheaper budget model available"}
                </p>
              </div>

              <p className="mt-4 text-xs leading-5 text-slate-400">
                Estimate assumes all workloads can use the suggested
                budget model. Lower pricing does not guarantee equivalent
                output quality. Validate model performance before switching.
                Other optimization strategies are not included yet.
              </p>
            </div>

            {/* Annual Savings */}
            <div className="rounded-2xl border border-slate-700 bg-slate-950 p-6">
              <p className="text-sm text-slate-400">
                Potential Annual Savings
              </p>

              <p className="mt-2 text-3xl font-bold text-emerald-400">
                ${annualSavings.toFixed(2)}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Projection based on the current monthly workload remaining
                unchanged for 12 months.
              </p>
            </div>

            {/* Per-workload breakdown */}
            <div className="rounded-2xl border border-slate-700 bg-slate-950 p-6">
              <div className="mb-5">
                <h3 className="text-xl font-semibold">
                  Per-Workload Cost Breakdown
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Estimated monthly costs using the selected model and its
                  same-provider budget alternative.
                </p>
              </div>

              {workloadBreakdowns.length > 0 ? (
                <div className="space-y-4">
                  {workloadBreakdowns.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-800 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-medium text-white">
                          {item.name}
                        </h4>

                        <span className="text-sm text-emerald-300">
                          Save ${item.savings.toFixed(2)}/mo
                        </span>
                      </div>

                      <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                        <div>
                          <p className="text-slate-500">Current estimate</p>
                          <p className="mt-1 font-semibold text-white">
                            ${item.currentCost.toFixed(4)}
                          </p>
                        </div>

                        <div>
                          <p className="text-slate-500">Downgrade estimate</p>
                          <p className="mt-1 font-semibold text-emerald-300">
                            ${item.optimizedCost.toFixed(4)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">
                  Select a model to view workload costs.
                </p>
              )}
            </div>

            {/* Cheapest model comparison */}
            <div className="rounded-2xl border border-slate-700 bg-slate-950 p-6">
              <h3 className="text-xl font-semibold">
                Three Lowest-Cost Models
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Ranked across the current model catalog using your combined
                workload volume.
              </p>

              <div className="mt-5 space-y-4">
                {topModelOptions.map((candidate, index) => {
                  const maxCost = Math.max(
                    ...topModelOptions.map((item) => item.estimatedCost),
                    0.000001
                  );

                  const barWidth = Math.max(
                    2,
                    (candidate.estimatedCost / maxCost) * 100
                  );

                  return (
                    <div key={candidate.id}>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <div>
                          <span className="mr-2 text-emerald-300">
                            #{index + 1}
                          </span>

                          <span className="font-medium text-white">
                            {candidate.name}
                          </span>

                          <span className="ml-2 text-slate-500">
                            {providerNames[candidate.provider]}
                          </span>
                        </div>

                        <span className="font-semibold text-white">
                          ${candidate.estimatedCost.toFixed(4)}/mo
                        </span>
                      </div>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 text-xs leading-5 text-amber-300/80">
                Price ranking only. These models are not verified as
                equivalent in quality, latency, context limits, or task
                suitability. Check each provider's pricing and test model
                performance before switching.
              </p>
            </div>

            {/* Save and Share Report */}
            <div className="rounded-2xl border border-emerald-400/30 bg-slate-950 p-6">
              <h3 className="text-xl font-semibold">
                Save and Share Your Report
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Enter your details to save this cost analysis and generate a
                shareable report link. Your contact details are stored
                separately from the public report calculations.
              </p>

              <form
                onSubmit={handleSaveReport}
                className="mt-6 space-y-4"
              >
                <div>
                  <label
                    htmlFor="lead-name"
                    className="mb-2 block text-sm text-slate-300"
                  >
                    Full name
                  </label>

                  <input
                    id="lead-name"
                    name="name"
                    type="text"
                    required
                    minLength={1}
                    maxLength={100}
                    autoComplete="name"
                    value={lead.name}
                    onChange={(event) =>
                      handleLeadChange("name", event.target.value)
                    }
                    placeholder="Your name"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-white placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lead-email"
                    className="mb-2 block text-sm text-slate-300"
                  >
                    Email address
                  </label>

                  <input
                    id="lead-email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    value={lead.email}
                    onChange={(event) =>
                      handleLeadChange("email", event.target.value)
                    }
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-white placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lead-company"
                    className="mb-2 block text-sm text-slate-300"
                  >
                    Company{" "}
                    <span className="text-slate-500">(optional)</span>
                  </label>

                  <input
                    id="lead-company"
                    name="company"
                    type="text"
                    maxLength={150}
                    autoComplete="organization"
                    value={lead.company}
                    onChange={(event) =>
                      handleLeadChange("company", event.target.value)
                    }
                    placeholder="Company or organization"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-white placeholder:text-slate-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    isSavingReport ||
                    monthlyCost === null ||
                    optimizedCost === null ||
                    workloads.length === 0
                  }
                  className="w-full rounded-xl bg-emerald-400 px-5 py-4 font-semibold text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingReport ? "Saving report..." : "Save My Report"}
                </button>
              </form>

              {reportMessage && (
                <p
                  role="status"
                  className="mt-4 text-sm text-emerald-300"
                >
                  {reportMessage}
                </p>
              )}

              {shareUrl && (
                <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900 p-4">
                  <p className="text-sm font-medium text-white">
                    Your public report link
                  </p>

                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block break-all text-sm text-emerald-300 underline"
                  >
                    {shareUrl}
                  </a>

                  <p className="mt-2 text-xs text-slate-500">
                    Anyone with this link can view the cost analysis. Your
                    name, email, and company are not included in the public
                    report.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}