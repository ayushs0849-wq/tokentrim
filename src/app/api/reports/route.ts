
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase } from "@/lib/supabase";

const workloadSchema = z.object({
  id: z.number(),
  name: z.string().max(100),
  currentCost: z.number().nonnegative(),
  optimizedCost: z.number().nonnegative(),
  savings: z.number().nonnegative(),
});

const modelSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.string(),
  estimatedCost: z.number().nonnegative(),
});

const reportSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  company: z.string().trim().max(150).optional().default(""),
  reportData: z.object({
    monthlyCost: z.number().nonnegative(),
    optimizedMonthlyCost: z.number().nonnegative(),
    monthlySavings: z.number().nonnegative(),
    annualSavings: z.number().nonnegative(),
    savingsPercentage: z.number().min(0).max(100),
    workloads: z.array(workloadSchema).max(20),
    topModelOptions: z.array(modelSchema).max(3),
  }),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = reportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid report information.",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { name, email, company, reportData } = parsed.data;
    const supabase = getSupabase();

    // Save private contact information separately.
    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .insert({
        name,
        email,
        company: company || null,
      })
      .select("id")
      .single();

    if (leadError || !lead) {
      console.error("Lead save failed:", leadError);

      return NextResponse.json(
        { success: false, message: "Could not save lead information." },
        { status: 500 }
      );
    }

    // Only save report calculations in the public report table.
    const { data: report, error: reportError } = await supabase
      .from("reports")
      .insert({
        lead_id: lead.id,
        report_data: reportData,
      })
      .select("id")
      .single();

    if (reportError || !report) {
      console.error("Report save failed:", reportError);

      // Avoid leaving an orphaned lead if report creation fails.
      await supabase.from("leads").delete().eq("id", lead.id);

      return NextResponse.json(
        { success: false, message: "Could not save report." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Report saved successfully.",
        reportId: report.id,
        shareUrl: `/reports/${report.id}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Report API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process report." },
      { status: 500 }
    );
  }
}
