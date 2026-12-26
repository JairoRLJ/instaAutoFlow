import { type NextRequest, NextResponse } from "next/server"
import { isCronRequest } from "@/lib/cron-auth"
import { refreshExpiringTokens } from "@/lib/instagram-account"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const maxDuration = 60

// Vercel Cron calls this daily with GET and the CRON_SECRET bearer token (see vercel.json).
export async function GET(request: NextRequest) {
  if (!isCronRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  try {
    return NextResponse.json(await refreshExpiringTokens(getSupabaseAdmin()))
  } catch (error) {
    console.error("[refresh-tokens] Could not load accounts", error)
    return NextResponse.json({ error: "Não foi possível carregar as contas" }, { status: 503 })
  }
}
