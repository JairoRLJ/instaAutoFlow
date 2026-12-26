import type { ProButton, ResponseContent } from "./types"

type Button = Omit<ProButton, "id">

function linkButtons(content: ResponseContent): Button[] {
  return content.text_buttons?.buttons || content.card?.buttons || []
}

/** Points link buttons at /r/<rule>/<index>, which counts the click and redirects. */
export function withTrackedLinks(content: ResponseContent, ruleId?: string): ResponseContent {
  const appUrl = process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI
  if (!ruleId || !appUrl || !URL.canParse(appUrl)) return content
  const track = (buttons: Button[]) => buttons.map((button, index) =>
    getTrackedDestination(content, index) ? { ...button, url: new URL(`/r/${ruleId}/${index}`, appUrl).href } : button)
  if (content.text_buttons) {
    return { ...content, text_buttons: { ...content.text_buttons, buttons: track(content.text_buttons.buttons || []) } }
  }
  if (content.card) return { ...content, card: { ...content.card, buttons: track(content.card.buttons || []) } }
  return content
}

export function getTrackedDestination(content: ResponseContent, index: number): string | null {
  const button = linkButtons(content)[index]
  if (button?.type !== "web_url" || !button.url || !URL.canParse(button.url)) return null
  const url = new URL(button.url)
  return url.protocol === "https:" || url.protocol === "http:" ? url.href : null
}

/** Replaces {usuario} with the person's @; without a name, drops the placeholder and the space before it. */
export function personalize<T>(value: T, username?: string): T {
  if (typeof value === "string") {
    return value.replace(/\s*\{usuario\}/gi, (match) =>
      username ? match.replace(/\{usuario\}/i, () => `@${username}`) : "") as T
  }
  if (Array.isArray(value)) return value.map((item) => personalize(item, username)) as T
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, personalize(item, username)])) as T
  }
  return value
}
