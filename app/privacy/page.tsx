import Link from "next/link"
import { LegalPage } from "@/components/layout/legal-page"

export const metadata = { title: "Privacidade — instaAutoFlow" }

export default function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidade">
      <p>O instaAutoFlow usa a API oficial do Instagram para responder comentários, directs e stories da conta conectada.</p>
      <h2>Dados que guardamos</h2>
      <ul>
        <li>Nome de usuário, identificador e token de acesso da conta conectada.</li>
        <li>Mensagens recebidas e enviadas, e o nome de usuário de quem escreveu.</li>
        <li>Comentários respondidos (identificador e situação do envio) e cliques nos links enviados, sem identificar quem clicou.</li>
      </ul>
      <h2>Como usamos</h2>
      <ul>
        <li>Para enviar as respostas automáticas configuradas e mostrar as conversas no painel.</li>
        <li>Se a resposta com IA estiver ligada, as mensagens recentes da conversa são enviadas ao provedor de IA configurado.</li>
        <li>Não vendemos dados.</li>
      </ul>
      <h2>Onde ficam</h2>
      <p>No banco de dados Supabase desta instalação. Sair do painel não apaga os dados: veja <Link className="underline" href="/data-deletion">como excluir</Link>.</p>
    </LegalPage>
  )
}
