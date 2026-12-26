import type { Automation } from "./types"

export type AutomationTemplate = Pick<Automation, "name" | "trigger_source" | "trigger_type" | "trigger_value" | "response_content"> & { description: string }

export const AUTOMATION_TEMPLATES: AutomationTemplate[] = [
  {
    name: "Enviar link do comentário",
    description: "Quem comenta LINK recebe um botão no direct.",
    trigger_source: "comment", trigger_type: "keyword", trigger_value: "link, quero",
    response_content: {
      reply_mode: "both",
      public_replies: ["Te mandei no direct! 📥", "Já está no seu direct ✨", "Enviado, confere lá! 🔥"],
      text_buttons: { text: "Oi {usuario}! Aqui está o link que você pediu 👇", buttons: [{ type: "web_url", title: "Abrir o link", url: "" }] },
    },
  },
  {
    name: "Material só para seguidores",
    description: "Pede para seguir antes de liberar o conteúdo.",
    trigger_source: "comment", trigger_type: "keyword", trigger_value: "guia, material",
    response_content: {
      reply_mode: "both", check_follow: true,
      public_replies: ["Olha seu direct! 📥", "Mandei para você ✨"],
      text_buttons: { text: "Obrigado por seguir, {usuario}! Seu material está aqui 👇", buttons: [{ type: "web_url", title: "Baixar", url: "" }] },
    },
  },
  {
    name: "Responder sobre preço",
    description: "Resposta pronta para quem pergunta o valor.",
    trigger_source: "dm", trigger_type: "keyword", trigger_value: "preço, valor, quanto custa",
    response_content: { message: "Oi {usuario}! Me conta o que você procura que eu já te passo os valores 😊", typing_indicator: true },
  },
  {
    name: "Agradecer menção no story",
    description: "Responde quem marca você nos stories.",
    trigger_source: "story", trigger_type: "mention", trigger_value: "ALL_MENTIONS",
    response_content: { message: "Obrigado por marcar a gente, {usuario}! 💜" },
  },
]
