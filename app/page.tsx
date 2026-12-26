"use client"

import { Suspense, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { LandingPage } from "@/components/layout/landing-page"

function RedirectWhenConnected() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const code = searchParams.get("code")
    if (code) router.replace(`/dashboard?${new URLSearchParams({ code, state: searchParams.get("state") || "" })}`)
    else if (searchParams.get("error")) toast.error("O acesso ao Instagram foi cancelado ou recusado.")
    else if (localStorage.getItem("ig_user_id")) router.replace("/dashboard")
  }, [searchParams, router])

  return null
}

export default function Home() {
  return <><Suspense><RedirectWhenConnected /></Suspense><LandingPage /></>
}
