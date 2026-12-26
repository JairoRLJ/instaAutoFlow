import Link from "next/link"
import { Logo } from "@/components/layout/logo"

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/"><Logo /></Link>
      <article className="glass mt-8 space-y-4 p-7 leading-relaxed text-[#c3cceb] sm:p-10 [&_h2]:pt-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
        <h1 className="page-title text-white">{title}</h1>
        {children}
        <h2>Contato</h2>
        <p>{email ? <>Dúvidas ou pedidos: <a className="underline" href={`mailto:${email}`}>{email}</a>.</> : "Fale com quem administra esta instalação pelo perfil do Instagram conectado."}</p>
      </article>
    </main>
  )
}
