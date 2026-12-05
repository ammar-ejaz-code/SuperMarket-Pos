import { NextResponse } from "next/server";
import { getPurchaseOrderById, updatePurchaseOrderStatus } from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const po = await getPurchaseOrderById(id);

    if (!po) {
      return NextResponse.json({ error: "Purchase Order not found" }, { status: 404 });
    }

    return NextResponse.json({ purchaseOrder: po });
  } catch (error) {
    console.error("PO GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch PO" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "ADMIN" && user.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();

    if (!body.status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 });
    }

    const updated = await updatePurchaseOrderStatus(id, body.status, user.name);
    if (!updated) {
      return NextResponse.json({ error: "Purchase Order not found" }, { status: 404 });
    }

    return NextResponse.json({ purchaseOrder: updated });
  } catch (error) {
    console.error("PO PUT Error:", error);
    return NextResponse.json({ error: "Failed to update PO" }, { status: 500 });
  }
}
