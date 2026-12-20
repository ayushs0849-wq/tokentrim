
import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { z } from "zod";

// Allow this report page to load its data at request time.
export const instant = false;

const reportSchema = z.object({
  monthlyCost: z.number().nonnegative(),
  optimizedMonthlyCost: z.number().nonnegative(),
  monthlySavings: z.number().nonnegative(),
  annualSavings: z.number().nonnegative(),
  savingsPercentage: z.number().min(0).max(100),
  workloads: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      currentCost: z.number().nonnegative(),
      optimizedCost: z.number().nonnegative(),
      savings: z.number().nonnegative(),
    })
  ),
  topModelOptions: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      provider: z.string(),
      estimatedCost: z.number().nonnegative(),
    })
  ),
});

type ReportData = z.infer<typeof reportSchema>;

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Only accept valid UUID report IDs.
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(id)) {
    notFound();
  }

  const supabase = getSupabase();

  // Fetch only public report calculations.
  // Never retrieve private lead information.
  const { data, error } = await supabase
    .from("reports")
    .select("report_data")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Public report fetch failed:", error);
    throw new Error("Unable to load this report.");
  }

  if (!data) {
    notFound();
  }

  const parsed = reportSchema.safeParse(data.report_data);

  if (!parsed.success) {
    console.error("Invalid report data:", parsed.error.flatten());
    notFound();
  }

  const report: ReportData = parsed.data;

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-white">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Token<span className="text-emerald-400">Trim</span>
          </h1>

          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-300">
            Shared Cost Report
          </span>
        </header>

        <section className="mb-10">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-emerald-400">
            AI Cost Analysis
          </p>

          <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
            Your AI spending report
          </h2>

          <p className="mt-4 max-w-2xl text-slate-400">
            A summary of your estimated AI API costs and potential savings.
          </p>
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7">
            <p className="text-sm text-slate-400">Current monthly cost</p>
            <p className="mt-3 text-3xl font-bold">
              {formatCurrency(report.monthlyCost)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7">
            <p className="text-sm text-slate-400">Optimized monthly cost</p>
            <p className="mt-3 text-3xl font-bold text-emerald-400">
              {formatCurrency(report.optimizedMonthlyCost)}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-7">
            <p className="text-sm text-slate-400">Potential monthly savings</p>
            <p className="mt-3 text-3xl font-bold text-emerald-400">
              {formatCurrency(report.monthlySavings)}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              {report.savingsPercentage.toFixed(1)}% estimated savings
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7">
            <p className="text-sm text-slate-400">Potential annual savings</p>
            <p className="mt-3 text-3xl font-bold">
              {formatCurrency(report.annualSavings)}
            </p>
          </div>
        </section>

        <section className="mt-12">
          <h3 className="mb-5 text-2xl font-semibold">
            Workload breakdown
          </h3>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="px-5 py-4">Workload</th>
                  <th className="px-5 py-4">Current cost</th>
                  <th className="px-5 py-4">Optimized cost</th>
                  <th className="px-5 py-4">Savings</th>
                </tr>
              </thead>

              <tbody>
                {report.workloads.map((workload) => (
                  <tr key={workload.id} className="border-t border-slate-800">
                    <td className="px-5 py-4 font-medium">{workload.name}</td>
                    <td className="px-5 py-4 text-slate-300">
                      {formatCurrency(workload.currentCost)}
                    </td>
                    <td className="px-5 py-4 text-slate-300">
                      {formatCurrency(workload.optimizedCost)}
                    </td>
                    <td className="px-5 py-4 font-medium text-emerald-400">
                      {formatCurrency(workload.savings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-12">
          <h3 className="mb-5 text-2xl font-semibold">
            Lowest-cost model options
          </h3>

          <div className="grid gap-4 md:grid-cols-3">
            {report.topModelOptions.map((model) => (
              <div
                key={model.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <p className="text-sm text-emerald-400">{model.provider}</p>
                <h4 className="mt-2 font-semibold">{model.name}</h4>
                <p className="mt-4 text-xl font-bold">
                  {formatCurrency(model.estimatedCost)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Estimated monthly cost
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-16 border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
          <p>
            Generated by TokenTrim. All savings figures are estimates
            based on the submitted workload data.
          </p>
        </footer>
      </div>
    </main>
  );
}
