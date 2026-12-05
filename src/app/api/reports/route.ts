import { NextResponse } from "next/server";
import {
  getSalesReport,
  getProfitReport,
  getInventoryValuationReport,
  getCashierPerformanceReport,
} from "@/lib/dataService";
import { ReportPeriod } from "@/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "sales";
    const period = (searchParams.get("period") as ReportPeriod) || "THIS_MONTH";
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;

    if (type === "sales") {
      const report = await getSalesReport({ period, startDate, endDate });
      return NextResponse.json({ report });
    }

    if (type === "profit") {
      const report = await getProfitReport({ period, startDate, endDate });
      return NextResponse.json({ report });
    }

    if (type === "inventory") {
      const report = await getInventoryValuationReport();
      return NextResponse.json({ report });
    }

    if (type === "cashiers") {
      const report = await getCashierPerformanceReport({ period });
      return NextResponse.json({ report });
    }

    return NextResponse.json({ error: "Invalid report type specified." }, { status: 400 });
  } catch (error) {
    console.error("Reports GET Error:", error);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}
