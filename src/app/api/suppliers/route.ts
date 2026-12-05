import { NextResponse } from "next/server";
import { getSuppliers, createSupplier } from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const suppliers = await getSuppliers();
    return NextResponse.json({ suppliers });
  } catch (error) {
    console.error("Suppliers GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch suppliers" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "ADMIN" && user.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    if (!body.name || !body.code || !body.contactPerson || !body.email || !body.phone) {
      return NextResponse.json(
        { error: "Name, Code, Contact Person, Email, and Phone are required." },
        { status: 400 }
      );
    }

    const supplier = await createSupplier({
      name: body.name,
      code: body.code.toUpperCase().trim(),
      contactPerson: body.contactPerson,
      email: body.email,
      phone: body.phone,
      address: body.address || "",
      taxId: body.taxId || "",
      paymentTerms: body.paymentTerms || "Net 30",
      notes: body.notes || "",
    });

    return NextResponse.json({ supplier }, { status: 201 });
  } catch (error) {
    console.error("Supplier POST Error:", error);
    return NextResponse.json({ error: "Failed to create supplier" }, { status: 500 });
  }
}
