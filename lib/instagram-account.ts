import { GRAPH, type IGAccount } from "./instagram-api"

/** Without this call Instagram never delivers comments or DMs from the account to our webhook. */
export async function subscribeToWebhooks(account: IGAccount): Promise<boolean> {
  try {
    const url = new URL(`${GRAPH}/${account.business_account_id}/subscribed_apps`)
    url.searchParams.set("subscribed_fields", "comments,messages,messaging_postbacks,message_reactions")
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${account.access_token}` },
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

