"use client"

import { Suspense } from "react"
import { Loader2 } from "lucide-react"
import { Logo } from "@/components/layout/logo"
import { MobileNav } from "@/components/layout/mobile-nav"
import { Sidebar } from "@/components/layout/sidebar"
import { useInstagramSession } from "@/hooks/use-instagram-session"

const loading = (
  <div className="flex h-screen items-center justify-center" role="status" aria-label="Carregando">
    <Loader2 className="size-8 animate-spin text-muted-foreground" />
  </div>
)

function Shell({ children }: { children: React.ReactNode }) {
  const { userId, username, profilePic, logout, isLoading } = useInstagramSession()
  if (isLoading || !userId) return loading
  const account = { username: username || "conta", profilePic, onLogout: logout }

  return (
    <div className="min-h-screen">
      <div className="fixed inset-y-0 left-0 z-40 hidden md:block"><Sidebar {...account} /></div>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-[#05060f]/85 px-4 backdrop-blur-md md:hidden">
        <Logo />
        <MobileNav {...account} />
      </header>
      <main className="md:pl-[136px]">{children}</main>
    </div>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={loading}><Shell>{children}</Shell></Suspense>
}
