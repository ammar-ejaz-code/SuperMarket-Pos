import { NextResponse } from "next/server";
import {
  getActiveCashShift,
  getCashShifts,
  getCashShiftById,
  openCashShift,
  recordCashTransaction,
  closeCashShift,
} from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action") || "active";
    const id = searchParams.get("id");
    const cashierId = searchParams.get("cashierId") || undefined;
    const status = searchParams.get("status") as any;

    if (id) {
      const shift = await getCashShiftById(id);
      return NextResponse.json({ shift });
    }

    if (action === "active") {
      const shift = await getActiveCashShift(cashierId);
      return NextResponse.json({ shift });
    }

    const shifts = await getCashShifts({ cashierId, status });
    return NextResponse.json({ shifts });
  } catch (error) {
    console.error("CashDrawer GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch cash drawer data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const currentUserId = user?.userId || "user_cashier";
    const currentUserName = user?.name || "Cashier";

    const body = await request.json();
    const action = body.action;

    if (action === "open") {
      if (typeof body.startingFloat !== "number" || body.startingFloat < 0) {
        return NextResponse.json({ error: "Valid starting float is required." }, { status: 400 });
      }

      // Check if cashier already has an active shift
      const existing = await getActiveCashShift(currentUserId);
      if (existing) {
        return NextResponse.json(
          { error: `Cashier already has an open shift (${existing.shiftNumber}). Please close it first.` },
          { status: 400 }
        );
      }

      const shift = await openCashShift({
        cashierId: currentUserId,
        cashierName: currentUserName,
        startingFloat: body.startingFloat,
        denominations: body.denominations,
      });

      return NextResponse.json({ shift, message: "Cash drawer shift opened successfully" }, { status: 201 });
    }

    if (action === "transaction") {
      const { type, amount, reason, shiftId } = body;
      if (!type || typeof amount !== "number" || amount <= 0) {
        return NextResponse.json({ error: "Valid type and amount are required." }, { status: 400 });
      }

      const tx = await recordCashTransaction({
        shiftId,
        cashierId: currentUserId,
        type,
        amount,
        reason: reason || (type === "CASH_IN" ? "Cash In Deposit" : "Petty Cash Out"),
        performedBy: currentUserName,
        referenceId: body.referenceId,
      });

      if (!tx) {
        return NextResponse.json({ error: "No active cash drawer shift found to record transaction." }, { status: 400 });
      }

      return NextResponse.json({ transaction: tx, message: "Transaction recorded successfully" });
    }

    if (action === "close") {
      const { shiftId, actualCash, closingDenominations, closingNotes } = body;
      if (!shiftId || typeof actualCash !== "number" || actualCash < 0) {
        return NextResponse.json({ error: "Shift ID and counted cash amount are required." }, { status: 400 });
      }

      const closed = await closeCashShift(shiftId, {
        actualCash,
        closingDenominations,
        closingNotes,
        performedBy: currentUserName,
      });

      if (!closed) {
        return NextResponse.json({ error: "Shift not found or could not be closed." }, { status: 404 });
      }

      return NextResponse.json({ shift: closed, message: "Cash drawer shift closed successfully" });
    }

    return NextResponse.json({ error: "Invalid action specified." }, { status: 400 });
  } catch (error) {
    console.error("CashDrawer POST Error:", error);
    return NextResponse.json({ error: "Failed to process cash drawer operation" }, { status: 500 });
  }
}
