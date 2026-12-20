
import { ImageResponse } from "next/og";
import { getSupabase } from "@/lib/supabase";
import { notFound } from "next/navigation";

export const alt = "TokenTrim AI Cost Optimization Report";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

interface ReportData {
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
}

function isValidReportData(value: unknown): value is ReportData {
  if (!value || typeof value !== "object") {
    return false;
  }

  const report = value as Record<string, unknown>;

  return (
    typeof report.monthlySavings === "number" &&
    Number.isFinite(report.monthlySavings) &&
    typeof report.annualSavings === "number" &&
    Number.isFinite(report.annualSavings) &&
    typeof report.savingsPercentage === "number" &&
    Number.isFinite(report.savingsPercentage)
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(id)) {
    notFound();
  }

  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("reports")
    .select("report_data")
    .eq("id", id)
    .maybeSingle();

  if (error || !data || !isValidReportData(data.report_data)) {
    notFound();
  }

  const report = data.report_data;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "#020617",
          color: "#ffffff",
          fontFamily: "Arial",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: 38,
            fontWeight: 800,
          }}
        >
          Token
          <span style={{ color: "#34d399" }}>Trim</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: "#34d399",
              fontSize: 22,
              letterSpacing: 5,
              marginBottom: 20,
            }}
          >
            AI COST OPTIMIZATION REPORT
          </div>

          <div
            style={{
              fontSize: 58,
              fontWeight: 800,
              lineHeight: 1.2,
            }}
          >
            Reduce your AI API costs.
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: 38,
              gap: 50,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ color: "#94a3b8", fontSize: 20 }}>
                Potential monthly savings
              </span>
              <span
                style={{
                  color: "#34d399",
                  fontSize: 58,
                  fontWeight: 800,
                  marginTop: 8,
                }}
              >
                {formatCurrency(report.monthlySavings)}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                borderLeft: "2px solid #334155",
                paddingLeft: 42,
              }}
            >
              <span style={{ color: "#94a3b8", fontSize: 20 }}>
                Potential savings
              </span>
              <span
                style={{
                  color: "#67e8f9",
                  fontSize: 48,
                  fontWeight: 800,
                  marginTop: 8,
                }}
              >
                {report.savingsPercentage.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #334155",
            paddingTop: 24,
            color: "#94a3b8",
            fontSize: 20,
          }}
        >
          <span>Estimated annual savings: {formatCurrency(report.annualSavings)}</span>
          <span>tokentrim</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
