"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Loader2, MessageSquare, Plus } from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { useInstagramSession } from "@/hooks/use-instagram-session"

interface DashboardStats {
  metrics: { totalAutomations: number; activeTriggers: number; audienceReached: number; messagesSent: number; linkClicks: number }
  recentActivity: Array<{ id: string; content: string; created_at: string; recipient?: { recipient_username: string } }>
}

export default function DashboardPage() {
  const { username, userId } = useInstagramSession()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!userId) return
    fetch("/api/dashboard/stats")
      .then((response) => response.ok ? response.json() : Promise.reject(response.status))
      .then(setStats)
      .catch((error) => { console.error("Failed to load stats", error); setFailed(true) })
  }, [userId])

  if (failed) return <p role="alert" className="p-10 text-center text-muted-foreground">Não foi possível carregar os dados. Recarregue a página.</p>
  if (!stats) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>

  const { metrics, recentActivity } = stats
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-5 py-9 sm:px-10">
      <PageHeader eyebrow="Visão geral" title={`Oi, ${username || "criador"},`} highlight="tudo rodando." description="Veja o que suas automações fizeram no Instagram.">
        <Link href="/dashboard/automations" className="cta w-fit shrink-0"><Plus className="size-4" aria-hidden="true" />Nova automação</Link>
      </PageHeader>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Resumo da conta">
        <Metric label="Automações ativas" value={metrics.activeTriggers} note={`de ${metrics.totalAutomations} criadas`} />
        <Metric label="Directs enviados" value={metrics.messagesSent} note="nas conversas" />
        <Metric label="Pessoas atendidas" value={metrics.audienceReached} note="conversas abertas" />
        <Metric label="Cliques nos links" value={metrics.linkClicks} note="botões das respostas" />
      </section>

      <section className="glass p-6">
        <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
          <h2 className="text-lg font-bold">Últimas respostas</h2>
          <Link href="/dashboard/inbox" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">Ver conversas <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
        {recentActivity.length ? (
          <ul className="divide-y divide-border">
            {recentActivity.map((message) => (
              <li key={message.id} className="flex items-center gap-3 py-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary"><MessageSquare className="size-4" aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">@{message.recipient?.recipient_username || "usuário"}</p>
                  <p className="truncate text-sm text-muted-foreground">{message.content}</p>
                </div>
                <time className="text-xs text-muted-foreground" dateTime={message.created_at}>
                  {new Date(message.created_at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                </time>
              </li>
            ))}
          </ul>
        ) : <p className="py-12 text-center text-sm text-muted-foreground">Nenhuma resposta enviada ainda. Crie sua primeira automação para começar.</p>}
      </section>
    </div>
  )
}

function Metric({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="glass p-5">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="grad-text mt-2 w-fit font-mono text-3xl font-extrabold tabular-nums">{value.toLocaleString("pt-BR")}</p>
      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
    </div>
  )
}
