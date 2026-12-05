import { NextResponse } from "next/server";
import { getExpenses, createExpense, deleteExpense } from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || undefined;
    const status = searchParams.get("status") || undefined;
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;

    const expenses = await getExpenses({ category, status, startDate, endDate });
    return NextResponse.json({ expenses });
  } catch (error) {
    console.error("Expenses GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch expenses" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const currentUserId = user?.userId || "user_admin";
    const currentUserName = user?.name || "Administrator";

    const body = await request.json();
    if (!body.description || typeof body.amount !== "number" || body.amount <= 0 || !body.payee) {
      return NextResponse.json(
        { error: "Description, payee, and a valid amount greater than 0 are required." },
        { status: 400 }
      );
    }

    const expense = await createExpense({
      category: body.category || "MISC",
      description: body.description,
      amount: body.amount,
      paymentMethod: body.paymentMethod || "CASH",
      payee: body.payee,
      referenceNumber: body.referenceNumber || "",
      expenseDate: body.expenseDate || new Date().toISOString(),
      recordedById: currentUserId,
      recordedByName: currentUserName,
      status: body.status || "PAID",
      paidFromCashDrawer: Boolean(body.paidFromCashDrawer),
      notes: body.notes || "",
    });

    return NextResponse.json({ expense, message: "Expense recorded successfully" }, { status: 201 });
  } catch (error) {
    console.error("Expenses POST Error:", error);
    return NextResponse.json({ error: "Failed to record expense" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Expense ID is required." }, { status: 400 });
    }

    const success = await deleteExpense(id);
    if (!success) {
      return NextResponse.json({ error: "Expense not found or could not be deleted." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Expense deleted successfully" });
  } catch (error) {
    console.error("Expenses DELETE Error:", error);
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}
