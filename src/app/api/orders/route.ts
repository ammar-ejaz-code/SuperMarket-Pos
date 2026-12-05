import { NextResponse } from "next/server";
import { createOrder, getOrders } from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 50;

    const orders = await getOrders(limit);
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Orders GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    // Default to fallback cashier if not logged in (e.g. initial demo)
    const cashierId = user?.userId || "user_cashier";
    const cashierName = user?.name || "Cashier (Terminal 01)";

    const body = await request.json();
    const {
      items,
      subtotal,
      taxTotal,
      discountTotal,
      totalAmount,
      paymentMethod,
      cashReceived,
      changeGiven,
      customerName,
      customerPhone,
    } = body;

    if (!items || !items.length) {
      return NextResponse.json({ error: "Cannot checkout an empty cart" }, { status: 400 });
    }

    if (totalAmount === undefined || totalAmount === null) {
      return NextResponse.json({ error: "Total amount is required" }, { status: 400 });
    }

    const newOrder = await createOrder({
      cashierId,
      cashierName,
      customerName: customerName || "Walk-in Customer",
      customerPhone: customerPhone || "",
      items,
      subtotal: Number(subtotal),
      taxTotal: Number(taxTotal),
      discountTotal: Number(discountTotal || 0),
      totalAmount: Number(totalAmount),
      paymentMethod: paymentMethod || "CASH",
      cashReceived: Number(cashReceived || 0),
      changeGiven: Number(changeGiven || 0),
      status: "COMPLETED",
    });

    return NextResponse.json({ success: true, order: newOrder }, { status: 201 });
  } catch (error) {
    console.error("Checkout POST Error:", error);
    return NextResponse.json({ error: "Checkout transaction failed" }, { status: 500 });
  }
}
