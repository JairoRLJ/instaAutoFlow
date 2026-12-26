// Every dashboard route must reject a request without a signed session, and must ignore a userId sent by the client.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const loadTypeScript = require('./load-typescript.cjs')

process.env.META_APP_SECRET = 'test-secret'
process.env.CRON_SECRET = 'cron-secret'
process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI = 'https://app.example/api/instagram/callback'

const PUBLIC = new Set(['instagram/callback', 'instagram/logout', 'instagram/test-login', 'instagram/webhook'])
let queries = []
let rows = () => null
const db = { from(table) {
  const entry = { table, filters: [] }
  queries.push(entry)
  const query = new Proxy({}, { get(_, method) {
    if (method === 'then') return (resolve) => resolve({ data: rows(table, entry), error: null, count: 0 })
    return (...args) => { entry.filters.push([method, ...args]); return query }
  } })
  return query
} }
const load = loadTypeScript({
  'next/server': { NextResponse: {
    json: (data, options) => ({ data, status: options?.status || 200, cookies: { delete() {}, set() {} } }),
    redirect: (url, status) => ({ url: String(url), status, headers: new Map() }),
  } },
  '@/lib/supabase-server': { getSupabaseServerClient: async () => db },
  '@/lib/supabase-admin': { getSupabaseAdmin: () => db },
})
const request = (method, { token, body = {}, params = 'userId=victim', auth, agent = 'Mozilla' } = {}) => ({
  method, url: `https://app.example/x?${params}`, nextUrl: new URL(`https://app.example/x?${params}`),
  cookies: { get: () => token && { value: token } },
  headers: { get: (name) => ({ authorization: auth, 'user-agent': agent, 'content-type': 'application/json' })[name.toLowerCase()] ?? null },
  json: async () => body,
})

function routes(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((item) =>
    item.isDirectory() ? routes(path.join(dir, item.name)) : item.name === 'route.ts' ? [path.join(dir, item.name)] : [])
}

async function main() {
  let checked = 0
  for (const file of routes('app/api')) {
    const name = path.relative('app/api', path.dirname(file)).replaceAll('\\', '/')
    if (PUBLIC.has(name)) continue
    const route = load(file)
    for (const method of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].filter((method) => route[method])) {
      queries = []
      const response = await route[method](request(method, { body: { userId: 'victim', recipientId: '1', message: 'x' } }))
      assert.equal(response.status, 401, `${method} ${name} must require a session`)
      assert.equal(queries.length, 0, `${method} ${name} must not touch the database without a session`)
      checked++
    }
  }
  assert.ok(checked >= 18, `only ${checked} handlers checked`)

  let token
  load('lib/instagram-session.ts').setInstagramSession({ cookies: { set: (_, value) => { token = value } } }, 'me', 60)
  for (const [file, params] of [['inbox/conversations', 'userId=victim'], ['inbox/messages', 'conversationId=c1'], ['ice-breakers', 'userId=victim']]) {
    queries = []
    await load(`app/api/${file}/route.ts`).GET(request('GET', { token, params }))
    assert.deepEqual(queries[0].filters.filter(([method, key]) => method === 'eq' && key === 'user_id'), [['eq', 'user_id', 'me']], file)
  }
  queries = []
  const bad = await load('app/api/ice-breakers/route.ts').POST(request('POST', { token, body: { iceBreakers: [{ question: '' }] } }))
  assert.equal(bad.status, 400)
  assert.equal(queries.length, 0, 'invalid questions must not delete the saved ones')

  // Login: the state must come back to the browser that started it
  const callback = load('app/api/instagram/callback/route.ts')
  assert.equal(new URL((await callback.GET(request('GET', { params: 'code=c&state=s1' }))).url).searchParams.get('state'), 's1')
  let exchanged = 0
  global.fetch = async () => { exchanged++; return Response.json({ error: { code: 100 } }, { status: 400 }) }
  process.env.NEXT_PUBLIC_META_APP_ID = 'app'
  for (const [cookie, state] of [[undefined, 's1'], ['s1', 's2'], [undefined, undefined], ['', '']]) {
    assert.equal((await callback.POST(request('POST', { token: cookie, body: { code: 'c', state } }))).status, 403)
  }
  assert.equal(exchanged, 0, 'a forged login must not reach Instagram')
  const logError = console.error
  console.error = () => {}
  const signIn = () => callback.POST(request('POST', { token: 's1', body: { code: 'c', state: 's1' } }))
  assert.equal((await signIn()).status, 400)
  assert.equal(exchanged, 1, 'a matching state continues to the code exchange')

  // Unified login: exactly one account, saved and subscribed by its own ID
  let accounts = []
  const calls = []
  global.fetch = async (input) => {
    const url = new URL(input)
    assert.equal(url.host, 'graph.facebook.com')
    calls.push(url.pathname.replace('/v27.0/', ''))
    if (url.pathname.endsWith('/access_token')) return Response.json({ access_token: 'system-token' })
    return Response.json(url.pathname.endsWith('/subscribed_apps') ? { success: true } : { data: accounts })
  }
  for (accounts of [[], [{ id: '1' }, { id: '2' }]]) {
    queries = []
    assert.equal((await signIn()).status, 422)
    assert.equal(queries.length, 0, 'an unclear account must not be saved')
  }
  accounts = [{ id: '17841467908142441', username: 'owner' }]
  const signedIn = await signIn()
  assert.equal(signedIn.data.userId, '17841467908142441')
  assert.equal(signedIn.data.webhookActive, true)
  const [, savedUser] = queries[0].filters.find(([method]) => method === 'upsert')
  assert.equal(savedUser.business_account_id, '17841467908142441')
  assert.equal(savedUser.token_expires_at, null, 'a token without expires_in never expires')
  assert.equal(calls.at(-1), '17841467908142441/subscribed_apps')

  // Keywords: accents, case, emoji and whole words
  const { keywordMatches } = load('lib/automation-matching.ts')
  for (const [keyword, text] of [['maçã', 'quero maçã'], ['preço', 'PRECO?'], ['preco', 'qual o preço'], ['🔥', 'top 🔥🔥'], ['c++', 'curso de c++!']]) {
    assert.ok(keywordMatches(keyword, text), `${keyword} should match ${text}`)
  }
  for (const [keyword, text] of [['link', 'linkedin'], ['pre', 'preço']]) assert.ok(!keywordMatches(keyword, text))

  // Tracked links and personalization
  const { personalize, withTrackedLinks } = load('lib/tracked-links.ts')
  const id = '11111111-2222-3333-4444-555555555555'
  const content = { text_buttons: { text: 'Oi {usuario}!', buttons: [
    { type: 'web_url', title: 'A', url: 'https://loja.example/a' }, { type: 'postback', title: 'B', payload: 'b' }, { type: 'web_url', title: 'C', url: 'javascript:alert(1)' },
  ] } }
  const tracked = withTrackedLinks(content, id).text_buttons.buttons
  assert.equal(tracked[0].url, `https://app.example/r/${id}/0`)
  assert.equal(tracked[1].payload, 'b')
  assert.equal(tracked[2].url, 'javascript:alert(1)', 'invalid links are left for the sender to reject')
  assert.equal(personalize(content, 'ana$&').text_buttons.text, 'Oi @ana$&!')
  assert.equal(personalize(content).text_buttons.text, 'Oi!')

  rows = (table) => table === 'automations' ? { user_id: 'me', response_content: content } : null
  const click = (button, agent) => {
    queries = []
    return load('app/r/[ruleId]/[button]/route.ts').GET(request('GET', { agent }), { params: Promise.resolve({ ruleId: id, button }) })
  }
  const clicks = () => queries.filter((query) => query.table === 'webhook_events').length
  assert.equal((await click('0')).url, 'https://loja.example/a')
  assert.equal(clicks(), 1)
  assert.equal((await click('0', 'facebookexternalhit/1.1')).url, 'https://loja.example/a')
  assert.equal(clicks(), 0, 'link previews are not clicks')
  assert.equal((await click('2')).url, 'https://app.example/')

  // The server AI key never goes to a custom URL
  process.env.GROQ_API_KEY = 'server-key'
  let called = false
  global.fetch = async () => { called = true; return Response.json({ choices: [] }) }
  assert.equal(await load('lib/ai-reply.ts').generateAIReply('oi', '', [], null, 'https://other.example/v1'), null)
  assert.equal(called, false)
  console.error = logError

  console.log(`PASS: ${checked} handlers require a session; ownership, keywords, tracked links, unified login and AI key checks`)
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
