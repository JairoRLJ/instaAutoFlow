# instaAutoFlow

Automação para Instagram que roda na sua própria conta da Vercel e do Supabase: responde comentários, directs e stories por palavra-chave, com IA opcional.

![Página inicial do instaAutoFlow](docs/inicio.jpg)

## O que faz

- **Comentário vira direct:** quem comenta a palavra-chave recebe texto, botões, cartão ou mídia, com resposta pública opcional.
- **Só para seguidores:** pede para seguir antes de liberar o conteúdo.
- **Directs e stories:** responde mensagens, menções, respostas e reações.
- **IA:** responde quando nenhuma palavra-chave combina, com o contexto que você escreve em Ajustes.
- **Conversas:** leia e responda directs pelo painel.
- **Resultados:** directs enviados e cliques nos links, por automação.
- **Modelos prontos** e `{usuario}` para citar o @ da pessoa.
- **Perguntas iniciais** do Instagram (até 4).

## Telas

Imagens com dados de exemplo.

| Automações | Conversas |
|---|---|
| ![Lista de automações e modelos prontos](docs/automacoes.jpg) | ![Conversa por direct dentro do painel](docs/conversas.jpg) |

![Painel com o resumo da conta](docs/painel.jpg)

## Como instalar

Você precisa de uma conta **profissional** no Instagram (Empresa ou Criador de conteúdo) e de contas na [Meta for Developers](https://developers.facebook.com), no [Supabase](https://supabase.com) e na [Vercel](https://vercel.com).

### 1. Supabase

1. Crie um projeto.
2. Em **SQL Editor**, cole todo o conteúdo de [`schema.sql`](schema.sql) e clique em **Run**.
3. Em **Project Settings → API**, copie a URL, a chave `anon` e a chave `service_role`.

A `service_role` dá acesso total ao banco. Ela só pode ficar nas variáveis de ambiente. Detalhes e solução de problemas: [SUPABASE_SETUP.md](SUPABASE_SETUP.md) (em inglês).

### 2. App na Meta

O instaAutoFlow usa a **API do Instagram com login unificado**, a única que a Meta oferece para apps novos.

1. Crie um app com o caso de uso **Gerenciar mensagens e conteúdo no Instagram** e vincule-o a um portfólio empresarial. Sem portfólio, a Meta não mostra a configuração.
2. Em **Configurações do app → Básico**, copie o ID do app e a chave secreta.
3. Em **Casos de uso → Instagram → Configuração da API com login unificado**, crie uma configuração com token que **não expira** e as permissões `instagram_basic`, `instagram_manage_messages` e `instagram_manage_comments`. Retire as de anúncios e publicação. Copie o ID da configuração (`config_id`).
4. Enquanto o app estiver em desenvolvimento, adicione seu perfil como testador do Instagram e aceite o convite no Instagram.

### 3. Vercel

Importe o repositório e cadastre as variáveis (modelo em [`.env.example`](.env.example)):

| Variável | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave `anon` |
| `SUPABASE_SERVICE_ROLE_KEY` | chave `service_role` (secreta) |
| `NEXT_PUBLIC_META_APP_ID` | ID do app da Meta |
| `NEXT_PUBLIC_META_CONFIG_ID` | ID da configuração de login (`config_id`) |
| `META_APP_SECRET` | chave secreta do app da Meta (secreta) |
| `NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI` | `https://SEU-DOMINIO/api/instagram/callback` |
| `INSTAGRAM_WEBHOOK_VERIFY_TOKEN` | um texto aleatório criado por você |
| `CRON_SECRET` | outro texto aleatório, usado na busca de comentários perdidos |
| `GROQ_API_KEY` | opcional, para a IA |
| `NEXT_PUBLIC_CONTACT_EMAIL` | opcional; aparece publicamente na página de privacidade |

Variáveis `NEXT_PUBLIC_*` entram no build: depois de mudar uma delas, faça um novo deploy.

### 4. Ligue a Meta ao seu domínio

1. **Configuração da API com login unificado → URL de redirecionamento:** `https://SEU-DOMINIO/api/instagram/callback`, idêntico ao da variável.
2. **Webhooks → Callback URL:** `https://SEU-DOMINIO/api/instagram/webhook`, com o mesmo texto de `INSTAGRAM_WEBHOOK_VERIFY_TOKEN`.
3. Assine os campos `messages`, `messaging_postbacks`, `message_reactions` e `comments`.
4. Política de privacidade: `https://SEU-DOMINIO/privacy`. Exclusão de dados: `https://SEU-DOMINIO/data-deletion`.

Abra o site, clique em **Conectar Instagram** e crie a primeira automação. Teste comentando de **outra** conta.

A Meta só envia avisos de **comentários** a apps com acesso avançado, que exige análise do app e verificação da empresa. Sem ele, use a busca de comentários abaixo. O acesso avançado também é necessário para atender contas que não são suas.

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # preencha os valores
npm run dev
```

O botão "Entrar com conta de teste" aparece só em desenvolvimento e mostra o painel sem Instagram (o Supabase precisa estar configurado). O webhook exige um endereço HTTPS público.

Antes de publicar mudanças: `npm test && npm run typecheck && npm run build`.

## Buscar comentários sem aviso da Meta

O workflow em `.github/workflows` procura, a cada 5 minutos, comentários que o webhook não entregou. Para ligar, cadastre no GitHub, em **Settings → Secrets and variables → Actions**, a variável `COMMENT_SWEEP_URL` (seu domínio) e o segredo `CRON_SECRET` (o mesmo da Vercel).

## Limites

- O Instagram só aceita mensagens até 24 horas depois da última mensagem da pessoa, e um direct por comentário em até 7 dias.
- A espera antes do envio é de no máximo 8 segundos.
- A contagem de cliques vale para botões de link, não para links dentro do texto.

## Créditos

Baseado em [insta-p8](https://github.com/ayuuxh2/insta-p8) (licença MIT, mantida em [LICENSE](LICENSE)). Links com contagem e modelos foram inspirados em [OpenReply](https://github.com/diwennee/openreply).
