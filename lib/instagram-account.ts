import type { SupabaseClient } from "@supabase/supabase-js"

const GRAPH = "https://graph.instagram.com"
const DAY = 24 * 60 * 60 * 1000

/** Without this call Instagram never delivers comments or DMs from the account to our webhook. */
export async function subscribeToWebhooks(token: string): Promise<boolean> {
  try {
    const url = new URL(`${GRAPH}/v24.0/me/subscribed_apps`)
    url.searchParams.set("subscribed_fields", "comments,messages,messaging_postbacks,message_reactions")
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
    })
    const data = await res.json().catch(() => null)
    if (res.ok && data?.success) return true
    console.error("[account] Webhook subscription failed", { status: res.status, code: data?.error?.code })
  } catch (error) {
    console.error("[account] Webhook subscription failed", error)
  }
  return false
}

/** Long-lived tokens last 60 days. An expired token can't be refreshed, so renew 10 days ahead. */
export async function refreshExpiringTokens(db: SupabaseClient) {
  const { data: users, error } = await db
    .from("users")
    .select("id:id::text,access_token")
    .gt("token_expires_at", new Date().toISOString())
    .lt("token_expires_at", new Date(Date.now() + 10 * DAY).toISOString())
  if (error) throw error

  const report = { refreshed: 0, failed: 0 }
  for (const user of users || []) {
    try {
      const url = new URL(`${GRAPH}/refresh_access_token`)
      url.searchParams.set("grant_type", "ig_refresh_token")
      url.searchParams.set("access_token", user.access_token)
      const res = await fetch(url, { signal: AbortSignal.timeout(10_000) })
      const data = await res.json()
      if (!res.ok || !data.access_token) throw new Error(`HTTP ${res.status}, code ${data?.error?.code}`)
      const { error: saveError } = await db
        .from("users")
        .update({
          access_token: data.access_token,
          token_expires_at: new Date(Date.now() + (Number(data.expires_in) || 5_184_000) * 1000).toISOString(),
        })
        .eq("id", user.id)
      if (saveError) throw saveError
      report.refreshed++
    } catch (error) {
      report.failed++
      console.error("[account] Token refresh failed", { userId: user.id, error: (error as Error).message })
    }
  }
  return report
}
