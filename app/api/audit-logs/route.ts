import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"
import type { AuditLog, BackendResponse } from "@/types"

export async function GET(request: NextRequest) {
  try {
    const logs = await db.getAuditLogs()

    const response: BackendResponse<AuditLog[]> = {
      success: true,
      data: logs,
      message: `Retrieved ${logs.length} audit logs`,
    }
    return NextResponse.json(response)
  } catch (error) {
    const response: BackendResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch audit logs",
    }
    return NextResponse.json(response, { status: 500 })
  }
}
