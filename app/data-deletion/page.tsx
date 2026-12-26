import { LegalPage } from "@/components/layout/legal-page"

export const metadata = { title: "Exclusão de dados — instaAutoFlow" }

export default function DataDeletionPage() {
  return (
    <LegalPage title="Exclusão de dados">
      <h2>Se você conectou sua conta</h2>
      <p>Entre no painel, abra <b>Ajustes</b> e use <b>Apagar conta e dados</b>. Isso remove na hora o token de acesso, as automações, as conversas e as estatísticas. Não dá para desfazer.</p>
      <p>Para retirar também a permissão, remova o app no portfólio empresarial da Meta em que você o conectou.</p>
      <h2>Se você só conversou com um perfil</h2>
      <p>Peça a exclusão das suas mensagens pelo contato abaixo, informando seu nome de usuário.</p>
    </LegalPage>
  )
}
