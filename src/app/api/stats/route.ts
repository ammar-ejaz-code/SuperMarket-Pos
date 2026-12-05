import { NextResponse } from "next/server";
import { getDashboardStats, getDataSourceStatus } from "@/lib/dataService";

export async function GET() {
  try {
    const stats = await getDashboardStats();
    const status = await getDataSourceStatus();
    return NextResponse.json({ ...stats, storage: status });
  } catch (error) {
    console.error("Stats Error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
