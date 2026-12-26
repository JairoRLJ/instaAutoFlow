"use client"

import { useState, useCallback, useEffect } from "react"
import { useInstagramSession } from "@/hooks/use-instagram-session"
import { AutomationList } from "@/components/dashboard/AutomationList"
import { CreateRuleForm } from "@/components/dashboard/CreateRuleForm"
import { MessageCircle, Send, Sparkles, Plus, Loader2 } from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { AUTOMATION_TEMPLATES, type AutomationTemplate } from "@/lib/automation-templates"
import type { Automation } from "@/lib/types"
import Link from "next/link"
import { toast } from "sonner"

export default function AutomationsPage() {
    const { userId, isLoading: isSessionLoading } = useInstagramSession()
    const [automations, setAutomations] = useState<Automation[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [needsLogin, setNeedsLogin] = useState(false)
    const [activeTab, setActiveTab] = useState<'comment' | 'dm' | 'story'>('comment')
    const [showCreateForm, setShowCreateForm] = useState(false)
    const [editingRule, setEditingRule] = useState<Automation | null>(null)
    const [template, setTemplate] = useState<AutomationTemplate | null>(null)
    const [aiEnabled, setAiEnabled] = useState(false)
    const [aiLoading, setAiLoading] = useState(true)
    const [aiToggling, setAiToggling] = useState(false)

    useEffect(() => {
        if (!userId) return
        fetch(`/api/groq/auto-reply?userId=${userId}`)
            .then(res => res.json())
            .then(data => {
                setAiEnabled(data.enabled ?? false)
            })
            .catch(() => {})
            .finally(() => setAiLoading(false))
    }, [userId])

    const handleToggleAI = async () => {
        if (aiToggling) return
        setAiToggling(true)
        const newState = !aiEnabled
        try {
            const res = await fetch("/api/groq/auto-reply", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, enabled: newState }),
            })
            if (res.ok) setAiEnabled(newState)
        } catch {}
        setAiToggling(false)
    }

    const fetchAutomations = useCallback(async () => {
        if (!userId) return
        try {
            const res = await fetch(`/api/automations?userId=${userId}`)
            const data = await res.json()
            setNeedsLogin(res.status === 401)
            if (res.ok) setAutomations(Array.isArray(data) ? data : [])
        } catch (err) {
            console.error("Fetch error:", err)
        } finally {
            setIsLoading(false)
        }
    }, [userId])

    useEffect(() => {
        if (userId) fetchAutomations()
    }, [userId, fetchAutomations])

    const handleDeleteRule = async (id: string) => {
        const response = await fetch(`/api/automations?id=${id}`, { method: "DELETE" })
        if (!response.ok) {
            toast.error((await response.json()).error || "Não foi possível excluir a automação")
            return
        }
        fetchAutomations()
    }

    if (isSessionLoading) return <div className="flex h-screen items-center justify-center bg-background"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div>
    if (!userId) return null
    if (needsLogin) return (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center text-sm">
            <p>Entre novamente com o Instagram para gerenciar as automações.</p>
            <Link className="font-medium underline" href="/">Reconectar Instagram</Link>
        </div>
    )

    const filteredAutomations = automations.filter(a => a.trigger_source === activeTab)
    const counts = {
        comment: automations.filter(a => a.trigger_source === 'comment').length,
        dm: automations.filter(a => a.trigger_source === 'dm').length,
        story: automations.filter(a => a.trigger_source === 'story').length,
    }

    const tabs = [
        { key: 'comment' as const, icon: <MessageCircle className="w-4 h-4" />, label: 'Comentários', count: counts.comment },
        { key: 'dm' as const, icon: <Send className="w-4 h-4" />, label: 'Directs', count: counts.dm },
        { key: 'story' as const, icon: <Sparkles className="w-4 h-4" />, label: 'Stories', count: counts.story },
    ]

    return (
        <div className="px-5 py-9 sm:px-10">
            <div className="mx-auto max-w-6xl space-y-7">
                <PageHeader eyebrow="Automações" title="Responda na hora," highlight="sem estar online." description={`${automations.filter(a => a.is_active).length} de ${automations.length} automações ativas.`}>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                            onClick={handleToggleAI}
                            disabled={aiLoading || aiToggling}
                            aria-pressed={aiEnabled}
                            title="Responde com IA quando nenhuma palavra-chave combina. Configure em Ajustes."
                            className={`flex items-center gap-2 rounded-full border px-4 py-3 text-xs font-semibold transition-colors ${
                                aiEnabled ? 'border-success/50 bg-success/15 text-success' : 'border-border bg-muted text-muted-foreground hover:bg-accent'
                            }`}
                        >
                            <Sparkles className={`size-3.5 ${aiToggling ? 'animate-pulse' : ''}`} aria-hidden="true" />
                            {aiEnabled ? 'IA ligada' : 'IA desligada'}
                        </button>
                        <button
                            onClick={() => { setEditingRule(null); setTemplate(null); setShowCreateForm(!showCreateForm) }}
                            className={showCreateForm ? 'cta cta-ghost' : 'cta'}
                        >
                            <Plus className={`size-4 transition-transform ${showCreateForm ? 'rotate-45' : ''}`} aria-hidden="true" />
                            {showCreateForm ? 'Fechar' : 'Nova'}
                        </button>
                    </div>
                </PageHeader>

                {/* Pill Tabs */}
                <div className="flex gap-1 rounded-full border border-border bg-muted p-1">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => { setActiveTab(tab.key); setTemplate(null) }}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-medium transition-all ${
                                activeTab === tab.key
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'text-muted-foreground hover:bg-card/70 hover:text-foreground'
                            }`}
                        >
                            {tab.icon}
                            <span className="">{tab.label}</span>
                            {tab.count > 0 && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                                    activeTab === tab.key ? 'bg-muted text-foreground' : 'bg-card text-muted-foreground'
                                }`}>
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {!showCreateForm && (
                    <section aria-label="Modelos prontos">
                        <h2 className="eyebrow">Comece por um modelo</h2>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {AUTOMATION_TEMPLATES.map((item) => (
                                <button
                                    key={item.name}
                                    onClick={() => { setActiveTab(item.trigger_source); setEditingRule(null); setTemplate(item); setShowCreateForm(true) }}
                                    className="glass p-4 text-left transition-transform hover:-translate-y-1"
                                >
                                    <strong className="block text-sm">{item.name}</strong>
                                    <span className="mt-1 block text-xs text-muted-foreground">{item.description}</span>
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* Create Form (Collapsible) */}
                {showCreateForm && (
                    <div className="animate-in fade-in slide-in-from-top-2 rounded-2xl border border-border bg-card p-5 duration-300 sm:p-7">
                        <CreateRuleForm
                            key={editingRule?.id || template?.name || activeTab}
                            userId={userId}
                            triggerSource={editingRule?.trigger_source || activeTab}
                            editRule={editingRule}
                            template={template}
                            onSuccess={() => {
                                fetchAutomations()
                                setShowCreateForm(false)
                                setEditingRule(null)
                                setTemplate(null)
                            }}
                        />
                    </div>
                )}

                {/* Automation List */}
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader2 className="size-5 animate-spin text-muted-foreground" />
                    </div>
                ) : (
                    <AutomationList
                        automations={filteredAutomations}
                        onDelete={handleDeleteRule}
                        onEdit={(rule) => { setTemplate(null); setEditingRule(rule); setShowCreateForm(true); window.scrollTo({ top: 0, behavior: "smooth" }) }}
                        onChanged={fetchAutomations}
                        userId={userId}
                    />
                )}
            </div>
        </div>
    )
}
