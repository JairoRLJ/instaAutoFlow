import { type NextRequest, NextResponse } from "next/server"
import { parseContent } from "@/lib/automation-matching"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { getTrackedDestination } from "@/lib/tracked-links"

const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i
const BOT = /bot|crawl|facebookexternalhit|preview/i

export async function GET(request: NextRequest, { params }: { params: Promise<{ ruleId: string; button: string }> }) {
  const { ruleId, button } = await params
  const home = NextResponse.redirect(new URL("/", request.url), 302)
  if (!UUID.test(ruleId) || !/^\d$/.test(button)) return home

  const db = getSupabaseAdmin()
  const { data: rule } = await db.from("automations").select("user_id:user_id::text,response_content").eq("id", ruleId).maybeSingle()
  const destination = rule && getTrackedDestination(parseContent(rule.response_content), Number(button))
  if (!destination) return home

  if (request.method === "GET" && !BOT.test(request.headers.get("user-agent") || "")) {
    const { error } = await db.from("webhook_events").insert({
      event_type: "link_click", user_id: rule.user_id, data: { rule_id: ruleId, button: Number(button) },
    })
    if (error) console.error("[link] Click not counted", error.code) // the visitor still gets the link
  }
  const response = NextResponse.redirect(destination, 302)
  response.headers.set("Cache-Control", "no-store")
  return response
}
