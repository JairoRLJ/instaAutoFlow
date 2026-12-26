import Link from "next/link"
import { Logo } from "@/components/layout/logo"

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <Logo />
      <h1 className="grad-text text-8xl font-bold">404</h1>
      <p className="text-muted-foreground">Esta página não existe.</p>
      <Link href="/" className="cta">Voltar ao início</Link>
    </main>
  )
}
