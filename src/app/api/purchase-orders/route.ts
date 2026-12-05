import { NextResponse } from "next/server";
import { getPurchaseOrders, createPurchaseOrder } from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 50;
    const purchaseOrders = await getPurchaseOrders(limit);
    return NextResponse.json({ purchaseOrders });
  } catch (error) {
    console.error("Purchase Orders GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch purchase orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "ADMIN" && user.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    if (!body.supplierId || !body.items || !body.items.length) {
      return NextResponse.json(
        { error: "Supplier and at least one line item are required." },
        { status: 400 }
      );
    }

    const po = await createPurchaseOrder({
      supplierId: body.supplierId,
      supplierName: body.supplierName || "Supplier",
      items: body.items,
      expectedDeliveryDate: body.expectedDeliveryDate,
      notes: body.notes || "",
      createdById: user.userId,
      createdByName: user.name,
    });

    return NextResponse.json({ purchaseOrder: po }, { status: 201 });
  } catch (error) {
    console.error("Purchase Order POST Error:", error);
    return NextResponse.json({ error: "Failed to create purchase order" }, { status: 500 });
  }
}
