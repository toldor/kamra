import type { components } from './schema'
import { FALLBACK_MESSAGE, messageFor, NETWORK_MESSAGE } from './messages'

// The only place that talks to the backend (AGENTS.md: no fetch from components).
// The base URL lives here and nowhere else (ADR-0007).
const BASE_URL = '/api/v1'

export type Me = components['schemas']['MeResponse']
export type LoginRequest = components['schemas']['LoginRequest']
export type RegisterRequest = components['schemas']['RegisterRequest']
export type RegistrationOptions = components['schemas']['RegistrationOptionsResponse']
export type Category = components['schemas']['Category']
export type CategoryInfo = components['schemas']['CategoryResponse']
export type Dimension = components['schemas']['Dimension']
export type Ingredient = components['schemas']['IngredientResponse']
export type PantryItem = components['schemas']['PantryItemResponse']
export type AddPantryItemRequest = components['schemas']['AddPantryItemRequest']
export type UpdatePantryItemRequest = components['schemas']['UpdatePantryItemRequest']
export type Unit = components['schemas']['Unit']
export type Recommendation = components['schemas']['RecommendationResponse']
export type RecommendationsResponse = components['schemas']['RecommendationsResponse']
export type Shortage = components['schemas']['ShortageResponse']
export type CookingPreview = components['schemas']['CookingPreviewResponse']
export type CookingPreviewLine = components['schemas']['CookingPreviewLine']
export type ConfirmCookingRequest = components['schemas']['ConfirmCookingRequest']
export type Cooking = components['schemas']['CookingResponse']
export type Amount = components['schemas']['AmountResponse']
export type ShoppingListItem = components['schemas']['ShoppingListItemResponse']
export type ShoppingSuggestion = components['schemas']['ShoppingSuggestionResponse']
export type AddShoppingListItemRequest = components['schemas']['AddShoppingListItemRequest']
export type Recipe = components['schemas']['RecipeResponse']
export type CreateRecipeRequest = components['schemas']['CreateRecipeRequest']
export type ItemProposal = components['schemas']['ItemProposalResponse']
// US-6 (us6_minispec K2-K3): the client keeps the conversation and sends its last messages as text.
export type ChatMessage = { role: 'user' | 'assistant'; text: string }
// receptotlet_minispec 3.: the answer can carry a recipe idea for the Új recept form.
export type ChatAnswer = components['schemas']['AskChatResponse']
export type RecipeIdea = components['schemas']['RecipeIdea']
// The request's fields are strings in the OpenAPI document (validated by the backend); the page sends the enums.
export type CreateIngredientRequest = { name: string; dimension: Dimension; defaultCategory: Category }
// The `available` extension of INSUFFICIENT_STOCK (error_handling.md); ProblemDetails are not in the OpenAPI.
export type AvailableAmount = { ingredientId: string; ingredientName: string; amount: number; unit: Unit }
// A request amount: both fields or neither (api.md, Bevásárlólista).
export type AmountRequest = { amount: number | null; unit: Unit }
export type PantryFilter = { search: string; category: Category | ''; expiringSoon: boolean }

export const noFilter: PantryFilter = { search: '', category: '', expiringSoon: false }

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly errors: Record<string, string[]>
  readonly available: AvailableAmount[]

  constructor(status: number, code: string, message: string, errors: Record<string, string[]> = {}, available: AvailableAmount[] = []) {
    super(message)
    this.status = status
    this.code = code
    this.errors = errors
    this.available = available
  }
}

// Every component shows errors through this: an ApiError already carries the user-facing text.
export function errorMessage(caught: unknown): string {
  return caught instanceof ApiError ? caught.message : FALLBACK_MESSAGE
}

// ux_flows: an expired session sends the user back to sign-in with an explanation; any other error is shown.
export const failWith = (onSignedOut: (notice: string) => void, show: (message: string) => void) => (caught: unknown) =>
  caught instanceof ApiError && caught.status === 401 ? onSignedOut(caught.message) : show(errorMessage(caught))

// ADR-0006: every state-changing request carries the antiforgery token. The token is bound to the
// signed-in user, so it is dropped after login, registration and logout and fetched again lazily
// before the next POST - a failed refresh can then never turn a successful login into an error.
let antiforgeryToken: string | null = null

async function send(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET' && antiforgeryToken) headers['X-XSRF-TOKEN'] = antiforgeryToken

  let response: Response
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', NETWORK_MESSAGE)
  }

  if (!response.ok) throw await toApiError(response)
  return response
}

async function toApiError(response: Response): Promise<ApiError> {
  const problem = (await response.json().catch(() => ({}))) as {
    code?: string
    title?: string
    errors?: Record<string, string[]>
    available?: AvailableAmount[]
  }
  const code = problem.code ?? 'UNKNOWN_ERROR'
  return new ApiError(response.status, code, messageFor(code, problem.title), problem.errors ?? {}, problem.available ?? [])
}

async function refreshAntiforgeryToken(): Promise<void> {
  const response = await send('GET', '/auth/antiforgery')
  antiforgeryToken = ((await response.json()) as components['schemas']['AntiforgeryTokenResponse']).requestToken
}

// A DELETE goes without a body.
async function write(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<Response> {
  if (!antiforgeryToken) await refreshAntiforgeryToken()
  try {
    return await send(method, path, body)
  } catch (error) {
    // A stale token (e.g. the user signed in or out in another tab): retry once with a fresh one.
    if (!(error instanceof ApiError && error.code === 'ANTIFORGERY_TOKEN_INVALID')) throw error
    await refreshAntiforgeryToken()
    return await send(method, path, body)
  }
}

const post = (path: string, body: unknown = {}) => write('POST', path, body)

const json = async <T>(response: Promise<Response>): Promise<T> => (await (await response).json()) as T

// Only the filters in use go into the query string, always in the same order.
function pantryQuery({ search, category, expiringSoon }: PantryFilter): string {
  const query = new URLSearchParams()
  if (search.trim()) query.set('search', search.trim())
  if (category) query.set('category', category)
  if (expiringSoon) query.set('expiringSoon', 'true')
  const text = query.toString()
  return text ? `?${text}` : ''
}

export const api = {
  // null = not signed in (the backend answered 401).
  async me(): Promise<Me | null> {
    try {
      return (await (await send('GET', '/auth/me')).json()) as Me
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
  },

  async login(request: LoginRequest): Promise<void> {
    await post('/auth/login', request)
    antiforgeryToken = null
  },

  async register(request: RegisterRequest): Promise<void> {
    await post('/auth/register', request)
    antiforgeryToken = null
  },

  // t1_minispec K2: whether this instance asks for an invite code at registration.
  registrationOptions: () => json<RegistrationOptions>(send('GET', '/auth/registration')),

  async logout(): Promise<void> {
    await post('/auth/logout')
    antiforgeryToken = null
  },

  categories: () => json<CategoryInfo[]>(send('GET', '/categories')),

  ingredients: () => json<Ingredient[]>(send('GET', '/ingredients')),

  // M11: visible only in the own household.
  createIngredient: (request: CreateIngredientRequest) => json<Ingredient>(write('POST', '/ingredients', request)),

  // System and own recipes, without archived ones (N2).
  recipes: () => json<Recipe[]>(send('GET', '/recipes')),

  createRecipe: (request: CreateRecipeRequest) => json<Recipe>(write('POST', '/recipes', request)),

  // M10: a repeated archiving is a 204 too.
  async archiveRecipe(id: string): Promise<void> {
    await post(`/recipes/${id}/archive`)
  },

  pantryItems: (filter: PantryFilter) => json<PantryItem[]>(send('GET', `/pantry-items${pantryQuery(filter)}`)),

  addPantryItem: (request: AddPantryItemRequest) => json<PantryItem>(write('POST', '/pantry-items', request)),

  updatePantryItem: (id: string, request: UpdatePantryItemRequest) =>
    json<PantryItem>(write('PUT', `/pantry-items/${id}`, request)),

  recommendations: () => json<RecommendationsResponse>(send('GET', '/recommendations')),

  // Without servings: the recipe's own number of servings.
  cookingPreview: (recipeId: string, servings?: number) =>
    json<CookingPreview>(send('GET', `/recipes/${recipeId}/cooking-preview${servings === undefined ? '' : `?servings=${servings}`}`)),

  // US-4 / ADR-0008: the same requestId may be sent again; the backend deducts only once.
  confirmCooking: (request: ConfirmCookingRequest) => json<Cooking>(write('POST', '/cookings', request)),

  shoppingList: () => json<ShoppingListItem[]>(send('GET', '/shopping-list')),

  // The same ingredient adds up on one row; a checked row starts again with the new amount (M2).
  addShoppingListItem: (request: AddShoppingListItemRequest) =>
    json<ShoppingListItem>(write('POST', '/shopping-list/items', request)),

  // Without an amount the row keeps its own.
  checkShoppingListItem: (id: string, checked: boolean) =>
    json<ShoppingListItem>(write('PUT', `/shopping-list/items/${id}`, { checked })),

  async deleteShoppingListItem(id: string): Promise<void> {
    await write('DELETE', `/shopping-list/items/${id}`)
  },

  shoppingSuggestions: () => json<ShoppingSuggestion[]>(send('GET', '/shopping-suggestions')),

  // null: on the list without an amount (M13).
  async acceptSuggestion(id: string, amount: AmountRequest | null): Promise<void> {
    await post(`/shopping-suggestions/${id}/accept`, amount ?? {})
  },

  async rejectSuggestion(id: string): Promise<void> {
    await post(`/shopping-suggestions/${id}/reject`)
  },

  // US-2 (us2_minispec K3): the quick entry shows only when the switch is on.
  itemProposalAvailability: () => json<{ enabled: boolean }>(send('GET', '/item-proposals/availability')),

  submitItemProposals: (text: string) => json<{ items: ItemProposal[] }>(write('POST', '/item-proposals', { text })),

  // Stretch 2 (pipaltak_minispec S1): the checked shopping list rows become proposals and leave the list.
  proposeCheckedItems: () => json<{ items: ItemProposal[] }>(write('POST', '/item-proposals/from-shopping-list')),

  // ADR-0007: a repeat returns the first approval's pantry item.
  approveItemProposal: (id: string, request: AddPantryItemRequest) =>
    json<PantryItem>(write('POST', `/item-proposals/${id}/approve`, request)),

  async rejectItemProposal(id: string): Promise<void> {
    await post(`/item-proposals/${id}/reject`)
  },

  // US-6 (us6_minispec K2): the "Kérdezz" menu item shows only when the switch is on.
  chatAvailability: () => json<{ enabled: boolean }>(send('GET', '/chat/availability')),

  askChat: (question: string, history: ChatMessage[]) => json<ChatAnswer>(write('POST', '/chat', { question, history })),

  // null removes the minimum level.
  async setMinimum(ingredientId: string, minimum: AmountRequest | null): Promise<void> {
    await write('PUT', `/ingredients/${ingredientId}/minimum`, minimum ?? {})
  },
}

// Tests start every case without a cached token.
export function resetClientForTests(): void {
  antiforgeryToken = null
}
