import { type NextRequest, NextResponse } from "next/server"
import { getInstagramSession } from "@/lib/instagram-session"

export function GET(request: NextRequest) {
  const userId = getInstagramSession(request)
  return userId ? NextResponse.json({ userId }) : NextResponse.json({ error: "Sessão expirada" }, { status: 401 })
}
