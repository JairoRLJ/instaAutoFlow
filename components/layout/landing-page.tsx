"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { AtSign, Check, Inbox, Instagram, MessageCircle, MousePointerClick, Sparkles, Terminal } from "lucide-react"
import { Logo } from "@/components/layout/logo"
import { startOAuthState } from "@/lib/oauth-state"

const STEPS = [
  { title: "Escolha a palavra", text: "ex.: quem comentar LINK no seu Reel" },
  { title: "Escreva a resposta", text: "texto, botões, imagem ou vídeo no direct" },
  { title: "Deixe rodando", text: "e acompanhe envios e cliques no painel" },
]
const FEATURES = [
  { icon: MessageCircle, title: "Comentário vira direct", text: "A pessoa comenta a palavra-chave e recebe seu link no direct na hora." },
  { icon: Sparkles, title: "Respostas com IA", text: "Quando nenhuma palavra-chave combina, a IA responde com o contexto do seu perfil." },
  { icon: Inbox, title: "Conversas num lugar só", text: "Leia os directs e responda você mesmo quando precisar." },
  { icon: AtSign, title: "Stories também", text: "Reaja a menções, respostas e reações nos seus stories." },
  { icon: MousePointerClick, title: "Links com contagem", text: "Veja quantas pessoas tocaram nos botões de cada automação." },
]

export function LandingPage() {
  const router = useRouter()

  const handleLogin = () => {
    const url = new URL("https://www.instagram.com/oauth/authorize")
    url.search = new URLSearchParams({
      enable_fb_login: "0",
      force_authentication: "1",
      client_id: process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID || "",
      redirect_uri: process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI || "",
      response_type: "code",
      state: startOAuthState(),
      scope: "instagram_business_basic,instagram_business_manage_messages,instagram_business_manage_comments",
    }).toString()
    window.location.href = url.href
  }

  const handleTestLogin = async () => {
    const response = await fetch("/api/instagram/test-login", { method: "POST" })
    if (!response.ok) return
    const { userId, username } = await response.json()
    localStorage.setItem("ig_user_id", userId)
    localStorage.setItem("ig_username", username)
    router.push("/dashboard")
  }

  return (
    <div className="mx-auto max-w-[1320px] overflow-x-clip px-5 sm:px-10">
      <header className="glass mt-3 flex items-center justify-between !rounded-full px-5 py-2.5">
        <Logo />
        <button onClick={handleLogin} className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-accent">Entrar</button>
      </header>

      <main>
        <section className="relative grid items-center gap-12 py-16 lg:grid-cols-[1.08fr_.92fr] lg:py-24">
          <div className="liquid-blob -left-52 top-4" aria-hidden="true" />
          <div>
            <p className="eyebrow">Automação para Instagram</p>
            <h1 className="mt-4 text-[clamp(2.5rem,5vw,4.4rem)] font-bold leading-[1.02] tracking-tight">
              Seu Instagram respondendo <span className="grad-text">sozinho.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-[#c3cceb]">
              Transforme comentários em directs, entregue links na hora e cuide das conversas em um só painel.
            </p>
            <ol className="mt-7 grid max-w-xl gap-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="glass flex items-center gap-3.5 !rounded-[22px] px-4 py-3">
                  <b className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-white">{index + 1}</b>
                  <span><strong className="block">{step.title}</strong><small className="text-muted-foreground">{step.text}</small></span>
                </li>
              ))}
            </ol>
            <div className="mt-7 flex flex-wrap gap-3">
              <button className="cta" onClick={handleLogin}><Instagram className="size-4" aria-hidden="true" /> Conectar Instagram</button>
              <a className="cta cta-ghost" href="#recursos">Ver recursos</a>
            </div>
            {process.env.NODE_ENV === "development" && (
              <button className="mt-5 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground" onClick={handleTestLogin}>
                <Terminal className="size-3.5" aria-hidden="true" /> Entrar com conta de teste (só no seu computador)
              </button>
            )}
          </div>

          <div className="glass p-5 sm:p-7" role="img" aria-label="Exemplo: uma pessoa comenta LINK e recebe o link no direct automaticamente">
            <p className="eyebrow">Na prática</p>
            <div className="mt-5 rounded-3xl border border-border bg-black/25 p-4">
              <small className="text-muted-foreground">Comentário no seu Reel</small>
              <p className="mt-1"><b>@marina.exemplo</b> LINK 🔥</p>
            </div>
            <div className="mx-auto h-6 w-px bg-border" />
            <div className="rounded-3xl border border-border bg-black/25 p-4">
              <small className="text-muted-foreground">Direct</small>
              <div className="ml-auto mt-3 max-w-[85%] rounded-2xl rounded-br-sm bg-primary p-3.5 text-sm text-white">
                Oi @marina.exemplo! Aqui está o link que você pediu 👇
                <span className="mt-3 block rounded-xl bg-white/20 py-2 text-center font-semibold">Abrir o link</span>
              </div>
              <p className="mt-2 flex items-center justify-end gap-1 text-xs text-success"><Check className="size-3" /> Enviado automaticamente</p>
            </div>
          </div>
        </section>

        <section id="recursos" className="scroll-mt-6 pb-20">
          <p className="eyebrow">Recursos</p>
          <h2 className="page-title mt-3">Menos repetição, <span className="grad-text">mais conversa.</span></h2>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <article key={title} className="glass p-6">
                <Icon className="size-6 text-[#22d3ee]" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-7 text-sm text-muted-foreground">
        <Logo />
        <nav className="flex gap-5" aria-label="Rodapé">
          <Link href="/privacy" className="hover:text-foreground">Privacidade</Link>
          <Link href="/data-deletion" className="hover:text-foreground">Exclusão de dados</Link>
        </nav>
      </footer>
    </div>
  )
}
