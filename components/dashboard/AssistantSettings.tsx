"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"

const input = "mt-2 w-full rounded-lg border border-border bg-black/25 px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"

export function AssistantSettings({ userId }: { userId: string }) {
  const [enabled, setEnabled] = useState(false)
  const [hasKey, setHasKey] = useState(false)
  const [key, setKey] = useState("")
  const [baseUrl, setBaseUrl] = useState("")
  const [model, setModel] = useState("")
  const [busy, setBusy] = useState(true)

  useEffect(() => {
    fetch("/api/groq/auto-reply")
      .then((res) => res.ok ? res.json() : Promise.reject(res.status))
      .then((data) => {
        setEnabled(data.enabled)
        setHasKey(data.has_api_key)
        setBaseUrl(data.ai_base_url)
        setModel(data.ai_model)
        setBusy(false)
      })
      .catch(() => toast.error("Não foi possível carregar os ajustes da IA."))
  }, [userId])

  async function save(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    const res = await fetch("/api/groq/auto-reply", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled, ai_base_url: baseUrl.trim(), ai_model: model.trim(), ...(key ? { groq_api_key: key.trim() } : {}) }),
    }).catch(() => null)
    if (res?.ok) {
      if (key) { setHasKey(true); setKey("") }
      toast.success("Ajustes da IA salvos")
    } else {
      toast.error((await res?.json().catch(() => null))?.error || "Não foi possível salvar.")
    }
    setBusy(false)
  }

  return (
    <form onSubmit={save} className="glass p-6">
      <fieldset disabled={busy} className="space-y-5">
        <h2 className="text-lg font-bold">Conexão da IA</h2>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} className="size-4 accent-[#d62976]" />
          Responder directs com IA quando nenhuma automação combinar
        </label>
        <label className="block text-sm">Chave da API {hasKey && <span className="text-success">(salva)</span>}
          <input type="password" autoComplete="off" value={key} onChange={(event) => setKey(event.target.value)} placeholder={hasKey ? "Digite outra para substituir" : "Opcional se o servidor já tiver GROQ_API_KEY"} className={input} />
        </label>
        <label className="block text-sm">URL da API (opcional)
          <input type="url" value={baseUrl} onChange={(event) => setBaseUrl(event.target.value)} placeholder="https://api.groq.com/openai/v1" className={input} />
          <span className="mt-1 block text-xs text-muted-foreground">Aceita qualquer serviço compatível com a OpenAI. Com URL própria, informe também a sua chave.</span>
        </label>
        <label className="block text-sm">Modelo (opcional)
          <input value={model} onChange={(event) => setModel(event.target.value)} placeholder="llama-3.1-8b-instant" className={input} />
        </label>
        <button className="cta disabled:opacity-60">Salvar conexão</button>
      </fieldset>
    </form>
  )
}
