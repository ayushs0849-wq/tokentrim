"use client";
import{useState}from"react";
export default function Home(){const [requests, setRequests] = useState(100000);
const [inputTokens, setInputTokens] = useState(1000);
const [outputTokens, setOutputTokens] = useState(500);

const [model, setModel] = useState("gpt-4o");

const pricing = {
  "gpt-4o": { input: 2.5, output: 10 },
  "gpt-4o-mini": { input: 0.15, output: 0.6 },
};

const selectedPricing = pricing[model as keyof typeof pricing];

const monthlyCost =
  (requests * inputTokens * selectedPricing.input) / 1000000 +
  (requests * outputTokens * selectedPricing.output) / 1000000;
 {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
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
      <section className="max-w-5xl mx-auto px-6 pt-28 pb-24 text-center">
        <div className="inline-block rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-300 mb-8">
          AI Cost Optimization Platform
        </div>

        <h2 className="text-5xl md:text-7xl font-bold leading-tight tracking-tight">
          Stop Overpaying
          <br />
          for <span className="text-emerald-400">AI Tokens.</span>
        </h2>

        <p className="mt-7 mx-auto max-w-2xl text-lg leading-8 text-slate-400">
          Analyze your LLM usage, discover cheaper models, and
          reduce your AI API costs without compromising quality.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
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
        className="max-w-6xl mx-auto px-6 py-20"
      >
        <h2 className="text-3xl font-bold text-center">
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
              className="rounded-2xl border border-slate-800 bg-slate-900 p-8 hover:border-emerald-400/50 transition"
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
  className="max-w-4xl mx-auto px-6 py-24"
>
  <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 md:p-12">

    <h2 className="text-3xl font-bold text-center">
      Workload Analyzer
    </h2>

    <p className="mt-3 text-center text-slate-400">
      Estimate your monthly LLM API expenses.
    </p>

    <div className="mt-10 space-y-6">

      <div>
        <label className="block mb-2 text-sm font-medium">
          Select AI Model
        </label>

        <select
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white"
        >
          <option value="gpt-4o">GPT-4o</option>
          <option value="gpt-4o-mini">GPT-4o Mini</option>
        </select>
      </div>

      <div>
        <label className="block mb-2 text-sm font-medium">
          Monthly Requests
        </label>

        <input
          type="number"
          min="0"
          value={requests}
          onChange={(e) => setRequests(Math.max(0, Number(e.target.value)))}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white"
        />
      </div>

      <div>
        <label className="block mb-2 text-sm font-medium">
          Average Input Tokens
        </label>

        <input
          type="number"
          min="0"
          value={inputTokens}
          onChange={(e) => setInputTokens(Math.max(0, Number(e.target.value)))}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white"
        />
      </div>

      <div>
        <label className="block mb-2 text-sm font-medium">
          Average Output Tokens
        </label>

        <input
          type="number"
          min="0"
          value={outputTokens}
          onChange={(e) => setOutputTokens(Math.max(0, Number(e.target.value)))}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white"
        />
      </div>

      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-6">
        <p className="text-sm text-emerald-300">
          Estimated Monthly Cost
        </p>

        <h3 className="mt-2 text-4xl font-bold text-emerald-400">
          ${monthlyCost.toFixed(2)}
        </h3>

        <p className="mt-2 text-xs text-slate-400">
          USD · Demonstration pricing, not a provider quote.
        </p>
      </div>

    </div>
  </div>
</section>
</main>
);
 }}