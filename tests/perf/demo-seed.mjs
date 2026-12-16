// Seeds a demo account of the public instance (t1_minispec K4, deploy_runbook.md "Élő példány"): tomi@pelda.hu for the
// supervisor, teszt_1@pelda.hu for the reviewers. Node 24, built-in modules only. A lived-in household (fridge, pantry,
// freezer) with expiry dates relative to today, so it is re-run before a review. It keeps demo_script.md's 4th step true
// (Lecsó short of tomato only) and checks it, with Rántotta and at least 5 makeable recipes:
//   BASE_URL=https://<name>.cloudapp.azure.com DEMO_PASSWORD=... [INVITE_CODE=...] [DEMO_EMAIL=tomi@pelda.hu] node tests/perf/demo-seed.mjs
// Exit code: 0 seeded and checked, 1 any error, 2 the account already exists (restore the database first).
// The password is never printed.
import { Browser } from './client.mjs'

const base = process.env.BASE_URL
const email = process.env.DEMO_EMAIL || 'tomi@pelda.hu'
const password = process.env.DEMO_PASSWORD
const inviteCode = process.env.INVITE_CODE

// Not process.exit(): on Windows it can abort while fetch still holds a connection; the exit code is set at the end.
class SeedError extends Error {
  constructor(message, code = 1) {
    super(message)
    this.code = code
  }
}

function fail(message, code = 1) {
  throw new SeedError(message, code)
}

// The app is Hungarian: "tomorrow" is the Budapest calendar day, not the UTC one.
const day = (offset) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Budapest' }).format(new Date(Date.now() + offset * 86_400_000))

// null expiry: the app estimates it from the category (US-1). Paradicsom stays at 200 g: Lecsó needs 300 g.
const pantry = [
  // fridge
  ['tej', 1, 'l', day(2)],
  ['tojás', 6, 'db', day(12)],
  ['vaj', 100, 'g', day(20)],
  ['tejföl', 400, 'g', day(6)],
  ['túró', 500, 'g', day(3)],
  ['trappista sajt', 300, 'g', day(15)],
  ['sonka', 200, 'g', day(4)],
  ['kolbász', 300, 'g', day(25)],
  ['csirkecomb', 1, 'kg', day(1)],
  ['joghurt', 300, 'g', day(-1)],
  // vegetables, fruit
  ['paprika', 500, 'g', day(2)],
  ['paradicsom', 200, 'g', day(1)],
  ['vöröshagyma', 300, 'g', null],
  ['burgonya', 2, 'kg', null],
  ['sárgarépa', 500, 'g', null],
  ['fokhagyma', 5, 'db', null],
  ['alma', 4, 'db', day(10)],
  ['banán', 5, 'db', day(3)],
  // pantry
  ['étolaj', 1, 'l', null],
  ['só', 1, 'kg', null],
  ['bors', 50, 'g', null],
  ['finomliszt', 1, 'kg', null],
  ['cukor', 1, 'kg', null],
  ['rizs', 1, 'kg', null],
  ['száraztészta', 500, 'g', null],
  ['őrölt pirospaprika', 100, 'g', null],
  ['paradicsompüré', 140, 'g', null],
  ['babérlevél', 10, 'db', null],
  ['kakaópor', 100, 'g', null],
  ['kávé', 250, 'g', null],
  ['méz', 500, 'g', null],
  ['ketchup', 500, 'g', null],
  // freezer, bakery
  ['fagyasztott zöldborsó', 450, 'g', null],
  ['fagyasztott vegyes zöldség', 400, 'g', null],
  ['kifli', 4, 'db', day(1)],
]
const minimums = [
  ['tej', 1, 'l'],
  ['tojás', 4, 'db'],
  ['burgonya', 1, 'kg'],
]
const shoppingList = [
  ['kenyér', 1, 'db'],
  ['szalonna', 150, 'g'],
  ['csiperkegomba', 500, 'g'],
]

// The step, the endpoint and the error code (t1_minispec K4); the request body (with the password) is never printed.
async function expectOk(response, what, endpoint) {
  if (response.ok) return response
  const body = await response.text()
  let code = ''
  try {
    code = JSON.parse(body).code ?? ''
  } catch {
    // not a ProblemDetails body
  }
  fail(`${what} (${endpoint}): HTTP ${response.status} ${code}`.trim())
}

async function main() {
  if (!base) fail('Add meg a BASE_URL-t, például: https://kamra-xyz.swedencentral.cloudapp.azure.com')
  if (!password || password.length < 15) fail('Add meg a DEMO_PASSWORD-öt (legalább 15 karakter).')

  const browser = new Browser(base)
  await browser.refreshToken()

  const registered = await browser.call('POST', '/api/v1/auth/register', { email, password, ...(inviteCode ? { inviteCode } : {}) })
  if (registered.status === 409) fail(`A fiók már létezik (${email}); a betöltéshez előbb állítsd vissza az adatbázist (deploy_runbook.md).`, 2)
  await expectOk(registered, 'Regisztráció', 'POST /api/v1/auth/register')
  await browser.refreshToken()

  const ingredients = await (await expectOk(await browser.call('GET', '/api/v1/ingredients'), 'Hozzávalók', 'GET /api/v1/ingredients')).json()
  const byName = (name) => ingredients.find((ingredient) => ingredient.name === name) ?? fail(`Nincs ilyen hozzávaló: ${name}`)

  for (const [name, amount, unit, expiryDate] of pantry) {
    await expectOk(await browser.call('POST', '/api/v1/pantry-items', { ingredientId: byName(name).id, amount, unit, expiryDate }), `Készlet: ${name}`, 'POST /api/v1/pantry-items')
  }
  for (const [name, amount, unit] of minimums) {
    await expectOk(await browser.call('PUT', `/api/v1/ingredients/${byName(name).id}/minimum`, { amount, unit }), `Minimumszint: ${name}`, 'PUT /api/v1/ingredients/{id}/minimum')
  }
  for (const [name, amount, unit] of shoppingList) {
    await expectOk(await browser.call('POST', '/api/v1/shopping-list/items', { ingredientId: byName(name).id, amount, unit }), `Bevásárlólista: ${name}`, 'POST /api/v1/shopping-list/items')
  }

  // The demo needs these two on "Mit főzzek?" (demo_script.md 4th step), and a reviewer a real choice.
  const recommendations = await (await expectOk(await browser.call('GET', '/api/v1/recommendations'), 'Ajánlás', 'GET /api/v1/recommendations')).json()
  const names = (list) => list.map((recommendation) => recommendation.name)
  if (!names(recommendations.makeable).includes('Rántotta')) fail('A Rántotta nem elkészíthető a betöltés után.')
  if (!names(recommendations.almostMakeable).includes('Lecsó')) fail('A Lecsó nem majdnem elkészíthető a betöltés után.')
  if (recommendations.makeable.length < 5) fail(`Csak ${recommendations.makeable.length} elkészíthető recept van a betöltés után (legalább 5 kell).`)

  console.log(`Kész: ${email} – ${pantry.length} készlettétel, ${minimums.length} minimumszint, ${shoppingList.length} bevásárlólista-tétel; ` +
    `elkészíthető: ${names(recommendations.makeable).join(', ')}; majdnem: ${names(recommendations.almostMakeable).join(', ')}.`)
}

try {
  await main()
} catch (error) {
  console.error(error instanceof SeedError ? error.message : `Váratlan hiba: ${error.message}`)
  process.exitCode = error instanceof SeedError ? error.code : 1
}
