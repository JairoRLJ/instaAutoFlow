"use client"

import { useEffect, useState } from "react"
import { Save, Loader2, Check } from "lucide-react"
import { toast } from "sonner"
import { AssistantSettings } from "@/components/dashboard/AssistantSettings"
import { DeleteAccount } from "@/components/dashboard/DeleteAccount"
import { PageHeader } from "@/components/dashboard/page-header"
import { useInstagramSession } from "@/hooks/use-instagram-session"

const fields = [
    ["business_name", "Nome", "Como as pessoas chamam seu perfil ou negócio?"],
    ["business_description", "O que você faz", "Descreva seu conteúdo ou negócio e a oferta principal."],
    ["services", "Produtos e preços", "Liste produtos, serviços, valores e detalhes importantes."],
    ["hours_location", "Horário e local", "Horário de atendimento, endereço, entrega ou região."],
    ["policies", "Regras", "Agendamento, troca, cancelamento e pagamento."],
    ["faq", "Perguntas frequentes", "Dúvidas comuns e as respostas que a IA pode dar."],
] as const

export default function SettingsPage() {
    const { userId, isLoading: sessionLoading } = useInstagramSession()
    const [knowledge, setKnowledge] = useState<Record<string, string>>({})
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        if (!userId) return
        fetch(`/api/business-profile?userId=${userId}`)
            .then((res) => res.json())
            .then((data) => setKnowledge(data.knowledge ?? {}))
            .finally(() => setLoading(false))
    }, [userId])

    const update = (key: string, value: string) => setKnowledge((current) => ({ ...current, [key]: value }))

    const save = async () => {
        if (!userId || saving) return
        setSaving(true)
        const res = await fetch("/api/business-profile", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, knowledge }),
        })
        if (res.ok) {
            setSaved(true)
            setTimeout(() => setSaved(false), 2000)
        } else toast.error("Não foi possível salvar. Tente novamente.")
        setSaving(false)
    }

    if (sessionLoading || loading) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="animate-spin text-muted-foreground" /></div>

    return (
        <div className="mx-auto max-w-4xl space-y-7 px-5 py-9 sm:px-10">
            <PageHeader eyebrow="Ajustes" title="Ensine a IA" highlight="sobre você." description="A IA usa estas informações quando nenhuma palavra-chave combina com a mensagem." />
            <div className="glass space-y-5 p-6">
                {fields.map(([key, label, placeholder]) => (
                    <label key={key} className="block space-y-2">
                        <span className="text-sm font-medium text-foreground">{label}</span>
                        <textarea value={knowledge[key] ?? ""} onChange={(event) => update(key, event.target.value)} placeholder={placeholder} rows={key === "business_name" ? 2 : 4} className="w-full rounded-lg border border-border bg-black/25 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                    </label>
                ))}
            </div>
            <button onClick={save} disabled={saving} className="cta disabled:opacity-60">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                {saved ? "Salvo" : "Salvar contexto da IA"}
            </button>
            {userId && <AssistantSettings userId={userId} />}
            <DeleteAccount />
        </div>
    )
}
