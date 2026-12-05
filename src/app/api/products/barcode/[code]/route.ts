import { NextResponse } from "next/server";
import { getProductByBarcode } from "@/lib/dataService";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    if (!code) {
      return NextResponse.json({ error: "Barcode required" }, { status: 400 });
    }

    const product = await getProductByBarcode(code);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Barcode lookup error:", error);
    return NextResponse.json({ error: "Barcode lookup failed" }, { status: 500 });
  }
}
