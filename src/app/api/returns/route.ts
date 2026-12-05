import { NextResponse } from "next/server";
import { getReturns, createReturn } from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 50;
    const returns = await getReturns(limit);
    return NextResponse.json(
      { returns },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("Returns GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch returns" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const cashierId = user?.userId || "user_cashier";
    const cashierName = user?.name || "Cashier";

    const body = await request.json();
    if (!body.orderNumber || !body.items || !body.items.length) {
      return NextResponse.json(
        { error: "Original invoice number and at least one returned item are required." },
        { status: 400 }
      );
    }

    const ret = await createReturn({
      orderId: body.orderId,
      orderNumber: body.orderNumber,
      items: body.items,
      refundMethod: body.refundMethod || "CASH",
      cashierId,
      cashierName,
      customerName: body.customerName || "Customer",
      notes: body.notes || "",
    });

    return NextResponse.json({ return: ret }, { status: 201 });
  } catch (error: any) {
    console.error("Return POST Error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process return" },
      { status: 500 }
    );
  }
}
