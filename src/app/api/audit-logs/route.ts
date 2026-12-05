import { NextResponse } from "next/server";
import { getAuditLogs, recordAuditLog } from "@/lib/dataService";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const module = searchParams.get("module") || undefined;
    const action = searchParams.get("action") || undefined;
    const severity = searchParams.get("severity") || undefined;
    const userId = searchParams.get("userId") || undefined;
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 100;

    const logs = await getAuditLogs({ module, action, severity, userId, limit });
    return NextResponse.json({ logs });
  } catch (error) {
    console.error("AuditLogs GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const currentUserId = user?.userId || "user_cashier";
    const currentUserName = user?.name || "Staff";
    const currentUserRole = user?.role || "CASHIER";

    const body = await request.json();
    if (!body.module || !body.action || !body.details) {
      return NextResponse.json({ error: "Module, action, and details are required." }, { status: 400 });
    }

    const log = await recordAuditLog({
      module: body.module,
      action: body.action,
      userId: currentUserId,
      userName: currentUserName,
      userRole: currentUserRole,
      entityId: body.entityId,
      entityType: body.entityType,
      details: body.details,
      previousState: body.previousState,
      newState: body.newState,
      severity: body.severity || "INFO",
    });

    return NextResponse.json({ log }, { status: 201 });
  } catch (error) {
    console.error("AuditLogs POST Error:", error);
    return NextResponse.json({ error: "Failed to record audit log" }, { status: 500 });
  }
}
