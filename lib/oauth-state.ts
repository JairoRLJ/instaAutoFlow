export const OAUTH_STATE_COOKIE = "insta_oauth_state"

/** Ties this login to this browser. The callback compares it with the state Instagram sends back. */
export function startOAuthState() {
  const state = crypto.randomUUID()
  const secure = location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${OAUTH_STATE_COOKIE}=${state}; Path=/; Max-Age=900; SameSite=Lax${secure}`
  return state
}
