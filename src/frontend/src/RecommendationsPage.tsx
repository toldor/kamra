import { useEffect, useId, useState } from 'react'
import { api, failWith, type Recommendation, type RecommendationsResponse } from './api/client'
import { formatShortage } from './format'
import { Icon } from './Icon'
import { LoadingRows } from './Loading'
import { ShortageToList } from './ShortageToList'
import { cookingRoute, routes } from './useHashRoute'

type Load = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: RecommendationsResponse }

function RecipeCard({ recipe, onSignedOut }: { recipe: Recommendation; onSignedOut: (notice: string) => void }) {
  const soon = recipe.soonExpiringIngredients
  // The heading names the card; useId keeps the reference valid whatever the data's ids contain.
  const headingId = useId()
  return (
    <article aria-labelledby={headingId} className="recipe">
      <div className="recipe-head">
        <h3 id={headingId}>{recipe.name}</h3>
        <span className="leader" aria-hidden="true" />
        <span className="serv">{recipe.servings} adag</span>
      </div>
      {recipe.shortages.length > 0 ? (
        <ul>{recipe.shortages.map((s) => <li key={s.ingredientName}>{formatShortage(s)}</li>)}</ul>
      ) : (
        <p>{soon.length > 0 ? `${soon.length} hamarosan lejáró hozzávalót használ fel: ${soon.join(', ')}` : 'Minden hozzávaló megvan.'}</p>
      )}
      {recipe.expiredIngredients.length > 0 && (
        <p className="warning">Lejárt tételt is felhasznál: {recipe.expiredIngredients.join(', ')}.</p>
      )}
      <div className="actions">
        <a href={cookingRoute(recipe.recipeId)} className="button-link">Recept megtekintése</a>
        {/* Only an almost makeable recipe has shortages. */}
        {recipe.shortages.length > 0 && (
          <ShortageToList
            label="Hiány a bevásárlólistára"
            lines={recipe.shortages.map((s) => ({ ingredientId: s.ingredientId, ingredientName: s.ingredientName, amount: s.missing, unit: s.unit }))}
            showLink
            onSignedOut={onSignedOut}
          />
        )}
      </div>
    </article>
  )
}

const recordPantry = <a href={routes.pantry} className="button-link">Készlet rögzítése</a>

// US-3 "Mit főzzek?": makeable recipes first, ranked by the backend (soon-expiring items used,
// earliest expiry, name), then the almost makeable ones with what is missing.
export function RecommendationsPage({ onSignedOut }: { onSignedOut: (notice: string) => void }) {
  const [load, setLoad] = useState<Load>({ status: 'loading' })
  const [tries, setTries] = useState(0)

  useEffect(() => {
    let active = true
    const fail = failWith(onSignedOut, (message) => setLoad({ status: 'error', message }))
    api.recommendations()
      .then((data) => active && setLoad({ status: 'ready', data }))
      .catch((caught: unknown) => active && fail(caught))
    return () => {
      active = false
    }
  }, [tries, onSignedOut])

  return (
    <main>
      <h1 tabIndex={-1}>Mit főzzek?</h1>
      {/* UAT 2. kör K1: the US-3 rule in words; soon-expiring items only set the order. */}
      <p className="hint">
        Minden receptet megmutatok, amelyhez megvan minden hozzávaló, vagy legfeljebb kettő hiányzik. Amelyik hamarosan
        lejáró tételt használ fel, az előrébb kerül.
      </p>
      {load.status === 'loading' && <LoadingRows />}
      {load.status === 'error' && (
        <div>
          <p role="alert">{load.message}</p>
          <button
            type="button"
            onClick={() => {
              setLoad({ status: 'loading' })
              setTries((n) => n + 1)
            }}
          >
            Újra
          </button>
        </div>
      )}
      {load.status === 'ready' && <Suggestions data={load.data} onSignedOut={onSignedOut} />}
    </main>
  )
}

function Suggestions({ data, onSignedOut }: { data: RecommendationsResponse; onSignedOut: (notice: string) => void }) {
  // ux_flows, Üres állapotok.
  if (data.pantryIsEmpty) {
    return (
      <div className="empty-state">
        <Icon name="cook" size={48} />
        <p className="empty">Még nincs mit ajánlanom, mert üres a kamrád. Rögzítsd, mit vettél, és megmutatom, mit főzhetsz belőle.</p>
        {recordPantry}
      </div>
    )
  }

  if (data.makeable.length === 0 && data.almostMakeable.length === 0) {
    // N12: the ux_flows text, with an own recipe as the first next step.
    return (
      <>
        <p className="empty">A kamrád alapján most nem találtam receptet. Vegyél fel saját receptet, vagy rögzíts további hozzávalókat.</p>
        <div className="actions">
          <a href={routes.newRecipe} className="button-link">Új recept</a>
          <a href={routes.pantry} className="button-link secondary">Bevásárlás rögzítése</a>
        </div>
      </>
    )
  }

  return (
    <div className="pair">
      {data.makeable.length > 0 ? (
        <section aria-labelledby="makeable-heading" className="panel">
          <h2 id="makeable-heading">Elkészíthető</h2>
          {data.makeable.map((r) => <RecipeCard key={r.recipeId} recipe={r} onSignedOut={onSignedOut} />)}
        </section>
      ) : (
        <p className="empty">Most egyik receptedhez sincs meg minden hozzávaló.</p>
      )}
      {data.almostMakeable.length > 0 && (
        <section aria-labelledby="almost-heading" className="panel">
          <h2 id="almost-heading">Majdnem elkészíthető</h2>
          {data.almostMakeable.map((r) => <RecipeCard key={r.recipeId} recipe={r} onSignedOut={onSignedOut} />)}
        </section>
      )}
    </div>
  )
}
