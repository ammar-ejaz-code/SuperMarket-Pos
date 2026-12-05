import { NextResponse } from "next/server";
import { getDataSourceStatus } from "@/lib/dataService";

export async function GET() {
  try {
    const status = await getDataSourceStatus();
    return NextResponse.json(status);
  } catch (error) {
    console.error("System Status Error:", error);
    return NextResponse.json({ mode: "memory", connected: false });
  }
}
