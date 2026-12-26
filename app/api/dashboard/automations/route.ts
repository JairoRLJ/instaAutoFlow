import { type NextRequest, NextResponse } from "next/server"
import { getInstagramSession } from "@/lib/instagram-session"
import { getSupabaseServerClient } from "@/lib/supabase-server"

/** Comment DMs delivered and link clicks for each automation, over the last 30 days. */
export async function GET(request: NextRequest) {
  const userId = getInstagramSession(request)
  if (!userId) return NextResponse.json({ error: "Entre novamente com o Instagram." }, { status: 401 })
  try {
    const db = await getSupabaseServerClient()
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    // shortcut: two counts per automation, move to one SQL aggregate past ~50 automations
    const { data: rules, error } = await db.from("automations").select("id,name,is_active")
      .eq("user_id", userId).order("created_at", { ascending: false }).limit(50)
    if (error) throw error

    const count = async (eventType: string, match: Record<string, string>) => {
      const { count, error } = await db.from("webhook_events").select("id", { count: "exact", head: true })
        .eq("user_id", userId).eq("event_type", eventType).gte("processed_at", since).contains("data", match)
      if (error) throw error
      return count || 0
    }
    return NextResponse.json(await Promise.all((rules || []).map(async (rule) => {
      const [commentDms, clicks] = await Promise.all([
        count("instagram_comment_delivery", { rule_id: rule.id, action: "private", state: "sent" }),
        count("link_click", { rule_id: rule.id }),
      ])
      return { ...rule, commentDms, clicks }
    })))
  } catch (error) {
    console.error("[dashboard] Automation stats failed", error)
    return NextResponse.json({ error: "Não foi possível carregar os resultados." }, { status: 500 })
  }
}
