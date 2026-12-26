import type React from "react"
import type { Metadata } from "next"
import { JetBrains_Mono, Space_Grotesk } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Background } from "@/components/layout/background"
import { Toaster } from "@/components/ui/sonner"

const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk" })
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" })

export const metadata: Metadata = {
  title: "instaAutoFlow — automação para Instagram",
  description: "Responda comentários, directs e stories automaticamente com palavras-chave.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`dark ${grotesk.variable} ${jetbrains.variable}`}>
      <body className="font-sans">
        <Background />
        {children}
        <Analytics />
        <Toaster />
      </body>
    </html>
  )
}
