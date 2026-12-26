"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"

interface Row { id: string; name: string; is_active: boolean; commentDms: number; clicks: number }

export default function AnalyticsPage() {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    fetch("/api/dashboard/automations")
      .then((response) => response.ok ? response.json() : Promise.reject(response.status))
      .then(setRows)
      .catch((error) => { console.error("Failed to load results", error); setFailed(true) })
  }, [])

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-5 py-9 sm:px-10">
      <PageHeader eyebrow="Resultados · 30 dias" title="O que está" highlight="funcionando." description="Directs enviados a partir de comentários e toques nos botões de link, por automação." />
      <section className="glass overflow-x-auto p-6">
        {failed ? <p role="alert" className="py-10 text-center text-muted-foreground">Não foi possível carregar os resultados. Recarregue a página.</p>
          : !rows ? <Loader2 className="mx-auto my-10 size-6 animate-spin text-muted-foreground" />
            : !rows.length ? <p className="py-10 text-center text-muted-foreground">Crie uma automação para ver os resultados aqui.</p> : (
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-muted-foreground">
                  <tr className="border-b border-border">
                    <th className="pb-3 font-medium">Automação</th>
                    <th className="pb-3 text-right font-medium">Directs por comentário</th>
                    <th className="pb-3 text-right font-medium">Cliques</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3.5 font-semibold">{row.name}{!row.is_active && <span className="ml-2 text-xs font-normal text-muted-foreground">pausada</span>}</td>
                      <td className="py-3.5 text-right font-mono tabular-nums">{row.commentDms.toLocaleString("pt-BR")}</td>
                      <td className="py-3.5 text-right font-mono tabular-nums">{row.clicks.toLocaleString("pt-BR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
      </section>
      <p className="text-xs text-muted-foreground">Uma pessoa que toca duas vezes conta dois cliques.</p>
    </div>
  )
}
