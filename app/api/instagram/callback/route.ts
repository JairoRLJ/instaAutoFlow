import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseServerClient } from "@/lib/supabase-server"
import { GRAPH } from "@/lib/instagram-api"
import { subscribeToWebhooks } from "@/lib/instagram-account"
import { setInstagramSession } from "@/lib/instagram-session"
import { OAUTH_STATE_COOKIE } from "@/lib/oauth-state"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get("code")
  const error = searchParams.get("error")

  if (error) {
    const redirectUrl = new URL("/", request.url)
    redirectUrl.searchParams.set("error", error)
    return NextResponse.redirect(redirectUrl)
  }

  if (code) {
    const redirectUrl = new URL("/", request.url)
    redirectUrl.searchParams.set("code", code)
    redirectUrl.searchParams.set("state", searchParams.get("state") || "")
    return NextResponse.redirect(redirectUrl)
  }

  return NextResponse.json({ error: "Invalid callback" }, { status: 400 })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, state } = body
    if (!code) return NextResponse.json({ error: "No code" }, { status: 400 })
    // Only the browser that started the login has this cookie, so nobody can be signed in to someone else's account.
    if (!state || state !== request.cookies.get(OAUTH_STATE_COOKIE)?.value) {
      return NextResponse.json({ error: "Invalid login state" }, { status: 403 })
    }

    const clientId = process.env.NEXT_PUBLIC_META_APP_ID
    const clientSecret = process.env.META_APP_SECRET
    const redirectUri = process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI
    if (!clientId || !clientSecret || !redirectUri) {
      throw new Error("Missing env vars: NEXT_PUBLIC_META_APP_ID, META_APP_SECRET or NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI")
    }

    const tokenUrl = new URL(`${GRAPH}/oauth/access_token`)
    tokenUrl.search = new URLSearchParams({
      client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, code,
    }).toString()
    const tokenRes = await fetch(tokenUrl, { cache: "no-store", signal: AbortSignal.timeout(15_000) })
    const tokenData = await tokenRes.json()
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error("[callback] Token exchange failed", { status: tokenRes.status, code: tokenData.error?.code, message: tokenData.error?.message })
      return NextResponse.json({ error: "Token failed" }, { status: 400 })
    }
    const accessToken: string = tokenData.access_token

    const accountsRes = await fetch(`${GRAPH}/me/assigned_instagram_accounts?fields=id,username,profile_picture_url`, {
      headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store", signal: AbortSignal.timeout(15_000),
    })
    const accounts = await accountsRes.json()
    if (!accountsRes.ok || !Array.isArray(accounts.data)) {
      console.error("[callback] Could not list Instagram accounts", { status: accountsRes.status, code: accounts.error?.code })
      return NextResponse.json({ error: "Não foi possível ler a conta do Instagram." }, { status: 502 })
    }
    // The panel works with one account per login; guessing could connect the wrong profile.
    if (accounts.data.length !== 1) {
      return NextResponse.json({ error: accounts.data.length
        ? "Selecione só uma conta do Instagram ao entrar."
        : "Nenhuma conta profissional do Instagram foi selecionada." }, { status: 422 })
    }
    const { id, username, profile_picture_url: profilePic = null } = accounts.data[0]
    // No expires_in means the login configuration issues tokens that never expire.
    const expiresIn = Number(tokenData.expires_in) || null

    const supabase = await getSupabaseServerClient()
    const { error: upsertError } = await supabase.from("users").upsert({
      id,
      username,
      access_token: accessToken,
      token_expires_at: expiresIn && new Date(Date.now() + expiresIn * 1000).toISOString(),
      updated_at: new Date().toISOString(),
      business_account_id: id,
      page_id: id, // Always keep in sync
    }, { onConflict: "id" })
    if (upsertError) throw upsertError
    const webhookActive = await subscribeToWebhooks({ access_token: accessToken, business_account_id: id })

    const response = NextResponse.json({ success: true, username, userId: id, profilePic, webhookActive })
    setInstagramSession(response, id, expiresIn || 60 * 24 * 60 * 60)
    response.cookies.delete(OAUTH_STATE_COOKIE)
    return response

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
