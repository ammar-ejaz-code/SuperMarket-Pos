import { NextResponse } from "next/server";
import { createManualAdjustment } from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "ADMIN" && user.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    if (!body.productId || body.quantityChange === undefined) {
      return NextResponse.json(
        { error: "Product ID and quantity change (+ or -) are required." },
        { status: 400 }
      );
    }

    const updatedProduct = await createManualAdjustment({
      productId: body.productId,
      quantityChange: Number(body.quantityChange),
      reason: body.reason || "Manual stock reconciliation",
      performedBy: user.name,
      type: body.type,
    });

    if (!updatedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error) {
    console.error("Inventory Adjust Error:", error);
    return NextResponse.json({ error: "Failed to adjust inventory" }, { status: 500 });
  }
}
