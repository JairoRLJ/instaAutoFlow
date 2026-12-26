"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChartNoAxesCombined, Home, LogOut, MessageCircle, MessagesSquare, Settings2, Zap } from "lucide-react"
import { Logo } from "@/components/layout/logo"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/dashboard", label: "Início", icon: Home },
  { href: "/dashboard/automations", label: "Automações", icon: Zap },
  { href: "/dashboard/inbox", label: "Conversas", icon: MessageCircle },
  { href: "/dashboard/ice-breakers", label: "Perguntas iniciais", icon: MessagesSquare },
  { href: "/dashboard/analytics", label: "Resultados", icon: ChartNoAxesCombined },
  { href: "/dashboard/settings", label: "Ajustes", icon: Settings2 },
]

interface SidebarProps {
  className?: string
  username: string
  profilePic?: string | null
  onLogout?: () => void
  onNavigate?: () => void
}

export function Sidebar({ className, username, profilePic, onLogout, onNavigate }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside className={cn("flex h-full w-[136px] flex-col gap-3.5 overflow-y-auto border-r border-sidebar-border bg-linear-to-b from-[#101228]/90 to-[#0a0c1c]/85 px-3 py-4", className)}>
      <Link href="/dashboard" onClick={onNavigate} aria-label="instaAutoFlow, início" className="flex justify-center border-b border-white/10 pb-3.5 pt-2">
        <Logo stacked />
      </Link>

      <nav aria-label="Menu principal" className="flex flex-col gap-2 rounded-3xl border border-white/10 bg-white/5 p-1.5">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} onClick={onNavigate} aria-current={pathname === href ? "page" : undefined} className="side-tile">
            <Icon className="size-5" aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-1.5 py-3 text-center">
        <span className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-bold text-white">
          {profilePic ? <img src={profilePic} alt="" className="size-full object-cover" /> : username.charAt(0).toUpperCase()}
        </span>
        <span className="w-full truncate text-[11px] font-semibold">@{username}</span>
        <button onClick={onLogout} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground">
          <LogOut className="size-3" aria-hidden="true" /> Sair
        </button>
      </div>
    </aside>
  )
}
