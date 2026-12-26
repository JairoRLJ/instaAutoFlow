"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

const KEYS = ["ig_user_id", "ig_username", "ig_profile_pic"]

export function clearSavedSession() {
  KEYS.forEach((key) => localStorage.removeItem(key))
}

// The layout and the page both use this hook. An Instagram code works only once, and one session
// check is enough, so both share the same request.
let shared: { key: string; result: Promise<boolean> } | null = null

function once(key: string, run: () => Promise<boolean>) {
  if (shared?.key !== key) shared = { key, result: run() }
  return shared.result
}

async function login(code: string, state: string | null) {
  const res = await fetch("/api/instagram/callback", { method: "POST", body: JSON.stringify({ code, state }) })
  const data = await res.json().catch(() => ({}))
  if (!data.success) {
    console.error("Login failed:", data.error)
    toast.error(res.status === 403
      ? "Este login expirou ou começou em outro navegador ou endereço. Clique em Conectar Instagram de novo."
      : res.status === 422 ? data.error
      : "Não foi possível entrar com o Instagram. Tente novamente.")
    return false
  }
  clearSavedSession()
  localStorage.setItem("ig_user_id", data.userId)
  localStorage.setItem("ig_username", data.username)
  if (data.profilePic) localStorage.setItem("ig_profile_pic", data.profilePic)
  if (!data.webhookActive) {
    toast.warning("Conta conectada, mas o Instagram não ativou o webhook. Confira a configuração do app na Meta.")
  }
  return true
}

async function checkSession(userId: string) {
  const res = await fetch("/api/instagram/session")
  if (res.status !== 401) return !res.ok || (await res.json()).userId === userId
  return false
}

export function useInstagramSession() {
  const [session, setSession] = useState<{ userId: string; username: string | null; profilePic: string | null } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    let cancelled = false
    const code = searchParams.get("code")
    const savedId = localStorage.getItem("ig_user_id")

    const valid = code ? once(`code:${code}`, () => login(code, searchParams.get("state")))
      : savedId ? once(`session:${savedId}`, () => checkSession(savedId))
        : Promise.resolve(false)

    valid.catch(() => {
      toast.error("Sem conexão com o servidor. Recarregue a página.")
      return !code && !!savedId
    }).then((ok) => {
      if (cancelled) return
      if (!ok) {
        shared = null
        clearSavedSession()
        router.replace("/")
        return
      }
      setSession({
        userId: localStorage.getItem("ig_user_id")!,
        username: localStorage.getItem("ig_username"),
        profilePic: localStorage.getItem("ig_profile_pic"),
      })
      setIsLoading(false)
      if (code) router.replace("/dashboard")
    })
    return () => { cancelled = true }
  }, [searchParams, router])

  const logout = async () => {
    const response = await fetch("/api/instagram/logout", { method: "POST" }).catch(() => null)
    if (!response?.ok) {
      toast.error("Não foi possível sair. Tente novamente.")
      return
    }
    shared = null
    clearSavedSession()
    router.push("/")
  }

  return {
    userId: session?.userId ?? null,
    username: session?.username ?? null,
    profilePic: session?.profilePic ?? null,
    isLoading,
    logout,
  }
}
