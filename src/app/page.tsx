
"use client";

import { useEffect, useState } from "react";
import { models, providers } from "@/data/models";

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

const STORAGE_KEY = "tokentrim-workloads";

function isValidWorkload(item: unknown): item is Workload {
  if (typeof item !== "object" || item === null) {
    return false;
  }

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

  // Load saved workloads when the page opens.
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

  // Save workloads whenever they change.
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

  const monthlyCost = selectedModel
    ? workloads.reduce((total, workload) => {
        const inputCost =
          (workload.requests *
            workload.inputTokens *
            selectedModel.inputPrice) /
          1000000;

        const outputCost =
          (workload.requests *
            workload.outputTokens *
            selectedModel.outputPrice) /
          1000000;

        return total + inputCost + outputCost;
      }, 0)
    : null;

  const totalRequests = workloads.reduce(
    (total, workload) => total + workload.requests,
    0
  );

  // Change provider and automatically select its first model.
  const handleProviderChange = (newProvider: string) => {
    setProvider(newProvider);

    const firstModel = models.find(
      (item) => item.provider === newProvider
    );

    setModel(firstModel?.id ?? "");
  };

  // Submit workloads to the API.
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

      setSubmitMessage("Workloads submitted successfully!");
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
              <label className="mb-2 block text-sm font-medium">
                Select AI Provider
              </label>

              <select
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
              <label className="mb-2 block text-sm font-medium">
                Select AI Model
              </label>

              <select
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
                    <label className="mb-2 block text-sm text-slate-300">
                      Workload name or use case
                    </label>

                    <input
                      type="text"
                      value={workload.name}
                      onChange={(e) =>
                        updateWorkload(workload.id, "name", e.target.value)
                      }
                      placeholder="e.g. Customer support chatbot"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-white placeholder:text-slate-500"
                    />
                  </div>

                  {/* Monthly Requests */}
                  <div>
                    <label className="mb-2 block text-sm text-slate-300">
                      Monthly requests
                    </label>

                    <input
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
                      <label className="mb-2 block text-sm text-slate-300">
                        Average input tokens per request
                      </label>

                      <input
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
                      <label className="mb-2 block text-sm text-slate-300">
                        Average output tokens per request
                      </label>

                      <input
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
                <p className="text-center text-sm text-emerald-300">
                  {submitMessage}
                </p>
              )}
            </div>

            {/* Cost Result */}
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-6">
              <p className="text-sm text-emerald-300">
                Estimated Monthly Cost
              </p>

              <h3 className="mt-2 text-4xl font-bold text-emerald-400">
                {monthlyCost !== null
                  ? `$${monthlyCost.toFixed(2)}`
                  : "Unavailable"}
              </h3>

              <div className="mt-4 space-y-1 text-sm text-slate-300">
                <p>
                  Total monthly requests:{" "}
                  {totalRequests.toLocaleString()}
                </p>
                <p>
                  Workloads included: {workloads.length}
                </p>
                <p>
                  Selected model: {selectedModel?.name ?? "Unavailable"}
                </p>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                USD · Calculated using catalog input and output
                pricing per million tokens. All workloads use the
                selected model.
              </p>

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
          </div>
        </div>
      </section>
    </main>
  );
}
