import { type NextRequest, NextResponse } from "next/server"
import { clearInstagramSession, getInstagramSession } from "@/lib/instagram-session"
import { getSupabaseServerClient } from "@/lib/supabase-server"

/** Permanently deletes the signed-in account; every other table cascades from users. */
export async function DELETE(request: NextRequest) {
  const userId = getInstagramSession(request)
  if (!userId) return NextResponse.json({ error: "Entre novamente com o Instagram." }, { status: 401 })
  const db = await getSupabaseServerClient()
  // webhook_events has no foreign key, so it doesn't cascade.
  const events = await db.from("webhook_events").delete().eq("user_id", userId)
  const account = events.error ? events : await db.from("users").delete().eq("id", userId)
  if (account.error) {
    console.error("[account] Delete failed", account.error)
    return NextResponse.json({ error: "Não foi possível apagar os dados. Tente novamente." }, { status: 500 })
  }
  const response = NextResponse.json({ success: true })
  clearInstagramSession(response)
  return response
}
