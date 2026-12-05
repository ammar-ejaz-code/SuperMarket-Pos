import { NextResponse } from "next/server";
import { getCategories, createCategory } from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Categories GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "ADMIN" && user.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    if (!body.name || !body.code) {
      return NextResponse.json({ error: "Name and code are required" }, { status: 400 });
    }

    const category = await createCategory({
      name: body.name,
      code: body.code,
      description: body.description || "",
      taxRate: Number(body.taxRate) || 0,
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("Categories POST Error:", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
