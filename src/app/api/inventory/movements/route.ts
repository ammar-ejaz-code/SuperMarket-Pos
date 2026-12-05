import { NextResponse } from "next/server";
import { getInventoryMovements } from "@/lib/dataService";
import { MovementType } from "@/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId") || undefined;
    const type = (searchParams.get("type") as MovementType) || undefined;
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 100;

    const movements = await getInventoryMovements({ productId, type, limit });
    return NextResponse.json({ movements });
  } catch (error) {
    console.error("Movements GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch inventory movements" }, { status: 500 });
  }
}
