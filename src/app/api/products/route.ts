import { NextResponse } from "next/server";
import { getProducts, createProduct } from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const categoryId = searchParams.get("categoryId") || undefined;
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : undefined;

    const products = await getProducts({ search, categoryId, limit });
    return NextResponse.json({ products });
  } catch (error) {
    console.error("Products GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "ADMIN" && user.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const required = ["barcode", "sku", "name", "categoryId", "costPrice", "sellingPrice"];
    for (const field of required) {
      if (body[field] === undefined || body[field] === "") {
        return NextResponse.json({ error: `Field '${field}' is required` }, { status: 400 });
      }
    }

    const product = await createProduct({
      barcode: body.barcode,
      sku: body.sku,
      name: body.name,
      categoryId: body.categoryId,
      costPrice: Number(body.costPrice),
      sellingPrice: Number(body.sellingPrice),
      taxRate: Number(body.taxRate) || 0,
      stockQuantity: Number(body.stockQuantity) || 0,
      minStockAlert: Number(body.minStockAlert) || 5,
      unit: body.unit || "pcs",
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Product POST Error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
