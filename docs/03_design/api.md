# REST API

Alap URL: `/api/v1`
Hibák: RFC 9457 `ProblemDetails` (lásd [error_handling.md](error_handling.md)); stílus, verziózás és hibamodell: [ADR-0007](../02_architecture/adr/0007-rest-api-hibamodell.md)
OpenAPI spec: [`src/backend/KamraApp.Api/openapi.json`](../../src/backend/KamraApp.Api/openapi.json) – OpenAPI 3.1, build közben generálódik (`Microsoft.Extensions.ApiDescription.Server`), ne szerkeszd kézzel; a frontend típusai ebből készülnek (`cd src/frontend && npm run gen:api`). Futás közben csak `Development` környezetben érhető el: `/openapi/v1.json`, valamint a Scalar API-felület a `/scalar` alatt ([ADR-0007](../02_architecture/adr/0007-rest-api-hibamodell.md)); élesben (Docker Compose) nincs közzétéve.

## Autentikáció

Cookie-alapú session ASP.NET Core Identity-vel ([ADR-0006](../02_architecture/adr/0006-cookie-auth-identity.md)): `HttpOnly`, `Secure`, `SameSite=Strict`, 14 nap csúszó lejárattal.

- **Alapértelmezetten minden végpont bejelentkezést követel** (globális `AuthorizeFilter`); a nyilvános végpontok kifejezetten jelöltek. Bejelentkezés nélkül: 401 `UNAUTHENTICATED`.
- **Antiforgery:** minden nem biztonságos (POST, PUT, DELETE) kéréshez az `X-XSRF-TOKEN` fejlécben kell a `GET /auth/antiforgery` által adott token. A token a bejelentkezett felhasználóhoz kötött, ezért bejelentkezés, regisztráció és kijelentkezés után újat kell kérni. Hiányzó vagy hibás token: 400 `ANTIFORGERY_TOKEN_INVALID`.
- **Rate limit:** a `register` és a `login` végpont IP-címenként alapértelmezetten 10 kérés / 60 mp (`RateLimiting:Auth:PermitLimit`, `RateLimiting:Auth:WindowSeconds`); túllépésnél 429 `RATE_LIMITED`. A mondatos bevitel (`POST /item-proposals`) háztartásonként alapértelmezetten 20 kérés / 600 mp (`RateLimiting:ItemProposals:PermitLimit`, `RateLimiting:ItemProposals:WindowSeconds`); bejelentkezés nélkül nincs limit, a válasz 401.

### Auth (`/auth`)

| Metódus | Útvonal | Hozzáférés | Kérés | Válasz | Hibakódok |
|---|---|---|---|---|---|
| GET | `/auth/antiforgery` | nyilvános | – | 200 `{ "requestToken": "..." }` | – |
| POST | `/auth/register` | nyilvános, rate limit | `{ "email", "password", "inviteCode"? }` (e-mail ≤ 256, jelszó 15–128 karakter, meghívókód ≤ 64; a kód csak akkor kell, ha a példány `Auth:InviteCode`-ot állít be) | 204, a felhasználó bejelentkezett | `VALIDATION_FAILED` (hiányzó vagy hibás kódnál `errors.inviteCode`, egységes üzenettel, fiók nem jön létre), `EMAIL_ALREADY_REGISTERED`, `ANTIFORGERY_TOKEN_INVALID`, `RATE_LIMITED` |
| GET | `/auth/registration` | nyilvános | – | 200 `{ "inviteCodeRequired": true\|false }` – a felület ebből tudja, mutassa-e a „Meghívókód” mezőt | – |
| POST | `/auth/login` | nyilvános, rate limit | `{ "email", "password" }` | 204, a felhasználó bejelentkezett | `VALIDATION_FAILED`, `INVALID_CREDENTIALS`, `LOGIN_LOCKED_OUT`, `ANTIFORGERY_TOKEN_INVALID`, `RATE_LIMITED` |
| POST | `/auth/logout` | bejelentkezett | – | 204; a cookie törölve, és a felhasználó minden korábbi sessionje érvénytelen (új security stamp) | `UNAUTHENTICATED`, `ANTIFORGERY_TOKEN_INVALID` |
| GET | `/auth/me` | bejelentkezett | – | 200 `{ "email", "householdId" }` | `UNAUTHENTICATED` |

## Végpontok – 1. lépcső

Útvonal-szintű terv; a kérés- és válaszsémák a megvalósítással együtt kerülnek az OpenAPI-ba. Minden végpont bejelentkezést követel, és csak a saját háztartás adatát éri el: más háztartás erőforrására 404, a nem létezővel megkülönböztethetetlenül (QA-1). A konkurencia- és idempotencia-szabályok: [ADR-0008](../02_architecture/adr/0008-konkurencia-es-idempotencia.md).

| Metódus | Útvonal | Leírás | Story | Fő hibakódok | Állapot |
|---|---|---|---|---|---|
| GET | `/categories` | Kategórialista az alapértelmezett eltarthatósággal | US-1 | – | Megvalósítva |
| GET | `/ingredients?search=` | Választható hozzávalók: rendszer (nem visszavont) és saját; hozzávalónként a háztartás minimumszintje (`minimum`) vagy null | US-1, US-3 | `VALIDATION_FAILED` | Megvalósítva |
| POST | `/ingredients` | Saját hozzávaló (név, dimenzió, alapértelmezett kategória) → 201 | US-1, US-3 | `VALIDATION_FAILED`, `INGREDIENT_NAME_TAKEN` | Megvalósítva |
| GET | `/pantry-items?search=&category=&expiringSoon=` | Készlet (csak `Quantity > 0`), tételenként `version`, becsült és lejárt jelöléssel | US-1 | `VALIDATION_FAILED` | Megvalósítva |
| POST | `/pantry-items` | Készlettétel rögzítése (`Added` mozgás) → 201 | US-1 | `VALIDATION_FAILED`, `INGREDIENT_NOT_FOUND` | Megvalósítva |
| PUT | `/pantry-items/{id}` | Szerkesztés, csökkentés és törlés (0-ra csökkentés); kötelező `version`, csökkenésnél kötelező ok | US-1 | `VALIDATION_FAILED`, `PANTRY_ITEM_NOT_FOUND`, `PANTRY_ITEM_MODIFIED` | Megvalósítva |
| GET | `/recipes` | Receptek (induló és saját; visszavont és archivált nélkül), magyar betűrendben | US-3 | – | Megvalósítva |
| POST | `/recipes` | Saját recept → 201 | US-3 | `VALIDATION_FAILED`, `INGREDIENT_NOT_FOUND` | Megvalósítva |
| POST | `/recipes/{id}/archive` | Recept archiválása a saját háztartásban (az induló is) → 204; ismételt → 204 | US-3 | `RECIPE_NOT_FOUND` | Megvalósítva |
| GET | `/recommendations` | Elkészíthető és majdnem elkészíthető receptek indoklással és hiánnyal | US-3 | – | Megvalósítva |
| GET | `/recipes/{id}/cooking-preview?servings=` | Megerősítő képernyő: hozzávalónként szükséges, elérhető és alapértelmezett felhasznált mennyiség, FEFO-felosztás | US-4 | `RECIPE_NOT_FOUND`, `VALIDATION_FAILED`, `RECIPE_ARCHIVED` | Megvalósítva |
| POST | `/cookings` | Főzés megerősítése (`requestId`, recept, adagszám, felhasznált mennyiségek) → 201; ismételt kérés → 200 azonos törzzsel | US-4 | `VALIDATION_FAILED`, `RECIPE_NOT_FOUND`, `INSUFFICIENT_STOCK`, `PANTRY_ITEM_MODIFIED`, `IDEMPOTENCY_CONFLICT`, `RECIPE_ARCHIVED` (az ismételt kérés nem) | Megvalósítva |
| GET | `/shopping-list` | Bevásárlólista-tételek magyar betűrendben | US-5 | – | Megvalósítva |
| POST | `/shopping-list/items` | Felvétel → 200 a sorral; azonos hozzávalónál összeadódik, kipipált tételnél az új mennyiséggel indul újra | US-3, US-4, US-5 | `VALIDATION_FAILED`, `INGREDIENT_NOT_FOUND` | Megvalósítva |
| PUT | `/shopping-list/items/{id}` | Kipipálás → 200 a sorral; megadott mennyiség lecseréli, hiányzó megtartja | US-5 | `VALIDATION_FAILED`, `SHOPPING_LIST_ITEM_NOT_FOUND` | Megvalósítva |
| DELETE | `/shopping-list/items/{id}` | Tétel törlése → 204 | US-5 | `SHOPPING_LIST_ITEM_NOT_FOUND` | Megvalósítva |
| GET | `/shopping-suggestions` | Nyitott javaslatok, legrégebbi elöl, indokkal és javasolt mennyiséggel | US-5 | – | Megvalósítva |
| POST | `/shopping-suggestions/{id}/accept` | Elfogadás `{ amount?, unit? }` → 204; ismétlés → 204 | US-5 | `VALIDATION_FAILED`, `INGREDIENT_NOT_FOUND`, `SHOPPING_SUGGESTION_NOT_FOUND`, `SHOPPING_SUGGESTION_STATE_CONFLICT` | Megvalósítva |
| POST | `/shopping-suggestions/{id}/reject` | Elutasítás → 204; ismétlés → 204 | US-5 | `SHOPPING_SUGGESTION_NOT_FOUND`, `SHOPPING_SUGGESTION_STATE_CONFLICT` | Megvalósítva |
| PUT | `/ingredients/{id}/minimum` | Minimumszint beállítása `{ amount, unit }` vagy törlése `{}` → 204 | US-5 | `VALIDATION_FAILED`, `INGREDIENT_NOT_FOUND` | Megvalósítva |
| GET | `/item-proposals/availability` | Be van-e kapcsolva a mondatos bevitel: `{ enabled }` (`Llm:Enabled`) | US-2 | – | Megvalósítva |
| POST | `/item-proposals` | Mondat → tételjavaslatok (LLM) → 201 `{ items }`; a készletbe semmi nem kerül; rate limit | US-2 | `VALIDATION_FAILED`, `ITEM_PROPOSAL_NO_ITEMS`, `LLM_UNAVAILABLE`, `LLM_INVALID_RESPONSE`, `LLM_DISABLED`, `RATE_LIMITED` | Megvalósítva |
| POST | `/item-proposals/from-shopping-list` | A háztartás kipipált bevásárlólista-tételei → 200 `{ items }` tételjavaslatok (LLM nélkül), a sorok lekerülnek a listáról; nincs kipipált tétel → 200 üres listával | US-5, Stretch 2 | – | Megvalósítva |
| POST | `/item-proposals/{id}/approve` | Jóváhagyás a (javított) adatokkal → 201 az új készlettétellel; ismétlés → 200 ugyanazzal | US-2 | `VALIDATION_FAILED`, `INGREDIENT_NOT_FOUND`, `ITEM_PROPOSAL_NOT_FOUND`, `ITEM_PROPOSAL_STATE_CONFLICT` | Megvalósítva |
| POST | `/item-proposals/{id}/reject` | Elvetés → 204; ismétlés → 204 | US-2 | `ITEM_PROPOSAL_NOT_FOUND`, `ITEM_PROPOSAL_STATE_CONFLICT` | Megvalósítva |
| GET | `/chat/availability` | Be van-e kapcsolva a chat: `{ enabled }` (`Llm:Enabled`) | US-6 | – | Megvalósítva |
| POST | `/chat` | Kérdés → válasz: `{ question, history }` → 200 `{ answer, toolsUsed, recipe }`; semmi nem módosul; rate limit | US-6 | `VALIDATION_FAILED`, `LLM_UNAVAILABLE`, `LLM_INVALID_RESPONSE`, `LLM_DISABLED`, `RATE_LIMITED` | Megvalósítva |

### Tételjavaslat (US-2) – a megvalósított szerződés

- **Beküldés** (`POST /item-proposals`): `{ text }`, 1–500 karakter (a szélek levágva). Az LLM a szöveget és a háztartás látható hozzávalóinak nevét kapja ([ADR-0009](../02_architecture/adr/0009-llm-szolgaltato.md)), készlet- és fiókadatot nem. Válasz 201: `{ items: [{ id, text, ingredientId, ingredientName, dimension, amount, unit, unitMismatch, expiryDate, expiryEstimated, expiryText, inStock }] }`, legfeljebb 20 tétel; a javaslatok mentve, döntésre várnak.
- **Kipipált tételekből** (`POST /item-proposals/from-shopping-list`): törzs nélkül. Soronként egy javaslat: a hozzávaló, a mennyiség és az egység a soré (mennyiség nélküli sornál `null`), a lejárat a kategória becslése (`expiryEstimated: true`; az „Egyéb” kategóriánál `null`), `unitMismatch: false`; a kivezetett hozzávaló sorából hozzávaló nélküli javaslat lesz a sor nevével (a kártyán kell hozzávalót választani). A javaslatok létrehozása és a sorok törlése egy mentésben, a sorok hozzávalóinak zárja alatt ([ADR-0008](../02_architecture/adr/0008-konkurencia-es-idempotencia.md) 6.): két egyidejű kérésből csak az egyik kap javaslatot. Nem hív LLM-et, kikapcsolt mondatos bevitel mellett is működik, nincs rate limit. Az útvonal azért nem a `/shopping-list` alatt van, mert a generált OpenAPI a közös `Dimension` séma nullázhatóságát az első előfordulásból veszi.
- **Mezők:** `text` a mondat tételhez tartozó része („2 liter tejet”). `ingredientId`, `ingredientName` és `dimension` null, ha a hozzávaló nincs a háztartás listáján. `amount` a mondat mennyisége, null, ha nincs, vagy a kézi rögzítés szabályán kívül esik. `unit` a 7 egység egyike; null, ha nincs, ha nem átváltható („csomag”), vagy ha nem illik a hozzávaló dimenziójához – ilyenkor `unitMismatch: true`, és a mennyiség megmarad. `expiryDate` a felismert lejárat, különben a kategória szerinti becslés (`expiryEstimated: true`). `expiryText` a fel nem ismert lejárat-kifejezés (legfeljebb 100 karakter) vagy null. `inStock`: `{ amount: { value, unit }, earliestExpiry, itemCount }` – a háztartás meglévő készlete az adatbázisból (az összeg a legkorábban lejáró tétel egységében, a legkorábbi lejárat és a tételek száma), vagy null.
- **Dátumszabály** ([scope_contract.md](../01_product/scope_contract.md) US-2): „ma”, „holnap”, „holnapután” a beküldés napjától; a hét napja a következő ilyen nap (ha ma van, a mai); az év nélküli dátum („nov. 20.”, „11.08”) a legközelebbi ilyen nap ma vagy később; évszámmal („2026.11.15.”) szó szerint; minden más becslés.
- **Jóváhagyás** (`POST /item-proposals/{id}/approve`): a törzs és a validálás a kézi rögzítésé (`POST /pantry-items`); mindig új készlettétel (`Added` mozgás), összevonás nélkül. 201 a készlettétellel; ismétlés 200 ugyanazzal a tétellel (a mostani állapotában); elvetett javaslat jóváhagyása 409.
- **Elvetés** (`POST /item-proposals/{id}/reject`): 204, az ismétlés is; jóváhagyott javaslat elvetése 409.
- **Konkurencia:** optimista zárolás `xmin`-nel ([ADR-0008](../02_architecture/adr/0008-konkurencia-es-idempotencia.md) 4. pont). Más háztartás javaslata 404, a nem létezővel azonos válasszal.
- **Hibák:** az LLM kiesése (időtúllépés, hálózati hiba, 5xx vagy 429 egy újrapróbálás után) és az LLM által elutasított kérés (újrapróbálás nélkül) 503 `LLM_UNAVAILABLE`; sémán kívüli válasz 502 `LLM_INVALID_RESPONSE`; egy tétel sem 400 `ITEM_PROPOSAL_NO_ITEMS`; kikapcsolt kapcsolónál 503 `LLM_DISABLED`. Hibánál semmi nem mentődik.

### Chat (US-6) – a megvalósított szerződés

- **Kérés** (`POST /chat`): `{ question, history }`; `question` 1–500 karakter; `history` legfeljebb 10 korábbi üzenet `{ role: "user" | "assistant", text }`, üzenetenként 1–2000 karakter (a felület a hosszabb választ levágja). A szerver semmit nem tárol ([ADR-0010](../02_architecture/adr/0010-mcp-integracio.md) 5.).
- **Válasz 200:** `{ answer, toolsUsed }` – a válasz sima szöveg; a `toolsUsed` a megnézett MCP-eszközök neve, sorrendben, ismétlés nélkül. A `recipe` receptötlet vagy `null`: `{ name, servings, ingredients: [{ name, amount, unit }], instructions }`. A szerver a kézi recept korlátaival ellenőrzi (név legfeljebb 100 karakter, adag 1–100, 1–50 hozzávaló, hozzávalónév legfeljebb 100 karakter, mennyiség 0,001–100 000 legfeljebb 3 tizedessel, a 7 egység, elkészítés legfeljebb 4000 karakter), és semmit nem ment; a `propose_recipe` nem kerül a `toolsUsed`-ba.
- **Kör:** kérdésenként legfeljebb 3 modellhívás, körönként legfeljebb 4 eszközhívás; az eszközök: [mcp_tools.md](mcp_tools.md).
- **Hibák:** kiesés vagy elutasított kérés 503 `LLM_UNAVAILABLE`; ismeretlen eszköz, hibás argumentum, a 3. hívás után is eszközhívás, hibás receptötlet, a `propose_recipe` más hívással együtt, vagy a vártól eltérő válasz 502 `LLM_INVALID_RESPONSE`; az eszköz belső hibája 500 `INTERNAL_ERROR`; kikapcsolva 503 `LLM_DISABLED`; háztartásonként 30 kérdés / 10 perc fölött 429 `RATE_LIMITED`.

### Ajánlás (US-3) – a megvalósított szerződés

- **Válasz:** `{ pantryIsEmpty, makeable: [...], almostMakeable: [...] }`; receptenként `{ recipeId, name, servings, soonExpiringIngredients, expiredIngredients, shortages: [{ ingredientId, ingredientName, missing, available, required, unit }] }`. A hiány mennyiségei a recept egységében vannak („tejföl: 50 g hiányzik (150 g van, 200 g kell)”), az alapértelmezett adagszámra. Az `ingredientId`-val a hiány közvetlenül a bevásárlólistára tehető.
- **Szabályok:** az alaphozzávalók (víz, só, bors) nem számítanak; elkészíthető, ha nincs hiány, majdnem elkészíthető 1–2 hiányzó vagy kevés hozzávalóval. A „felhasznált” tételek az alapértelmezett adagszám FEFO-felosztása (a lejártak elsőként); a lejárt tétel készletnek számít és jelölt, de a rangsoron nem javít.
- **Rangsor:** elkészíthetők – a felhasznált hamarosan lejáró tételek száma (csökkenő), a nem lejárt felhasznált tételek legkorábbi lejárata, magyar névsor; majdnem elkészíthetők – kevesebb hiány, a felhasznált hamarosan lejárók száma, név.
- **Üres készletnél** nincs ajánlás (`pantryIsEmpty: true`, üres listák), a ux_flows üres-állapot szövegéhez.

### Főzés (US-4) – a megvalósított szerződés

- **Előnézet** (`GET /recipes/{id}/cooking-preview?servings=`): `servings` 1–100, hiányzó érték esetén a recept adagszáma. Válasz: `{ recipeId, name, servings, recipeServings, instructions, staples, lines: [{ ingredientId, ingredientName, unit, required, available, defaultUsed, shortage, allocations: [{ expiryDate, amount, expired }] }] }`. Minden mennyiség a recept egységében van; `defaultUsed` = min(szükséges, van), az `allocations` ennek FEFO-felosztása (a lejártak elsőként).
- **Megerősítés** (`POST /cookings`): `{ requestId, recipeId, servings, used: [{ ingredientId, amount }] }` → 201, ismételt kérésre 200 ugyanazzal a törzzsel: `{ cookingId, recipeId, recipeName, servings, cookedAt, lines: [{ ingredientName, unit, required, used, shortage }], depletedIngredients, suggestedIngredients }`. A `used` pontosan a recept nem alaphozzávalóit sorolja fel, a recept egységében; alapegységre váltva legfeljebb 3 tizedes.
- **Szabályok:** a szükséges mennyiség g-ban és ml-ben egészre kerekedik (a fél felfelé), db-ban mindig felfelé; a levonás FEFO szerint, tételenként `Consumed` mozgással a főzés azonosítójával; 0 felhasználásnál nincs mozgás; a hiány nem könyvelődik; a felhasznált mennyiség a készlet erejéig több lehet a szükségesnél.
- **Hibák:** `INSUFFICIENT_STOCK` – a friss mennyiségek az `available` kiterjesztésben, levonás nélkül; `IDEMPOTENCY_CONFLICT` – a `requestId`-t eltérő tartalmú főzés használta; `PANTRY_ITEM_MODIFIED` – egy tétel közben megváltozott. Bármely ütközés után a szerver előbb a `requestId`-t keresi: ha közben ugyanez a kérés mentődött, 200-at ad ([ADR-0008](../02_architecture/adr/0008-konkurencia-es-idempotencia.md)).

### Receptek és saját hozzávaló (US-3) – a megvalósított szerződés

- **Lista** (`GET /recipes`): `[{ id, name, servings, own, aiSuggested, ingredients }]`; az `ingredients` a hozzávalók neve (az alaphozzávalókkal együtt) magyar betűrendben, a lista is az.
- **Saját recept** (`POST /recipes`): `{ name, servings, instructions?, ingredients: [{ ingredientId, amount, unit }] }` → 201 a lista sorával, `Location` nélkül (egyedi lekérdező végpont nincs). Név 1–100 karakter (a szélek levágva, a belső szóközök egyesítve; nem egyedi), adagszám 1–100, legalább egy nem alaphozzávaló, legfeljebb 50 sor, hozzávalónként egy sor, mennyiség 0,001–100 000 legfeljebb 3 tizedessel, egység a hozzávaló dimenziójából, elkészítés legfeljebb 4000 karakter. A sorhibák kulcsa `ingredients[2].amount` alakú. Visszavont, nem létező vagy más háztartás hozzávalója: 404 `INGREDIENT_NOT_FOUND`, azonos válasszal. Az opcionális `aiSuggested: true` (a chat receptötletéből kitöltött űrlap küldi) `AiSuggested` forrást ad, ebből lesz a lista `aiSuggested` jelzője és a felület „AI-javasolt” címkéje; csak címke, jogosultságot nem ad.
- **Archiválás** (`POST /recipes/{id}/archive`): 204, ismételt és egyidejű kérésre is; az első időpont marad. Más háztartás saját receptje és nem létező recept: 404 `RECIPE_NOT_FOUND`. Az induló recept archiválása csak a kérő háztartásra hat. Archivált receptnél az előnézet és az új főzés 409 `RECIPE_ARCHIVED`; a korábbi `requestId` ismétlése 200, azonos törzzsel.
- **Saját hozzávaló** (`POST /ingredients`): `{ name, dimension, defaultCategory }` → 201 a `GET /ingredients` sorával (`minimum: null`). A név a recept nevével azonos módon tárolódik; ha a kisbetűs, egyesített szóközű alakja egyezik egy aktív rendszer- vagy a háztartás saját hozzávalójáéval, 409 `INGREDIENT_NAME_TAKEN` (egyidejű kérésnél is). Más háztartás azonos nevű hozzávalója nem ütközik.

### Bevásárlólista (US-5) – a megvalósított szerződés

- **Mennyiség a válaszban:** `{ value, unit }` objektum, vagy null, ha nincs mennyiség; a `value` a megjelenített egységben, záró nullák nélkül. (A nullázható `unit` mező a generált OpenAPI-ban a közös `Unit` sémát is nullázhatóvá tenné: [V-37](../07_ai/verification_log.md).)
- **Tétel:** `{ id, ingredientId, ingredientName, amount, checked }`.
- **Javaslat:** `{ id, ingredientId, ingredientName, dimension, trigger, createdAt, recipeName, currentAmount, minimumAmount, suggestedAmount }`. `trigger`: `depleted` (elfogyott) vagy `belowMinimum`. `recipeName`: a főzés receptje, ha az fogyasztotta el. Minimumszintnél a három mennyiség a minimum egységében: a jelenlegi összmennyiség, a minimum és a hozzá hiányzó rész; ha a minimumot közben törölték, csak a jelenlegi mennyiség, alapegységben; elfogyott-javaslatnál mind null.
- **Kérések:** a mennyiség és az egység együtt vagy egyik sem; a mennyiség 0,001 és 100 000 között, legfeljebb 3 tizedessel, JSON-számként; az egység a hozzávaló dimenziójából. Az összeadott mennyiség a sor egységében legfeljebb 100 000 (`VALIDATION_FAILED`, `amount`); eltérő egységek a kisebbikben adódnak össze.
- **Szabályok:** javaslatot csak az *elfogyott* ok vált ki (a főzés is); a *kidobtam* és a *hibás rögzítés* nem; nincs új javaslat, amíg egy nyitott vagy fel nem oldott elutasított létezik, vagy a hozzávaló pipa nélkül a listán van. A főzés válaszában a `suggestedIngredients` sorolja fel, mi lett javaslat.
- **Konkurencia:** minden írás hozzávalónkénti zár alatt, egy tranzakcióban ([ADR-0008](../02_architecture/adr/0008-konkurencia-es-idempotencia.md) 4–6. pont). Más háztartás tétele és javaslata 404, a nem létezővel azonos válasszal.

### Készlet (US-1) – a megvalósított szerződés

- **Kategóriák:** `GET /categories` → `[{ category, shelfLifeDays }]`; az `other` kategóriánál `shelfLifeDays: null` (nincs becslés, a lejárat kötelező).
- **Hozzávalók:** `GET /ingredients?search=` → `[{ id, name, dimension, defaultCategory }]` név szerint rendezve.
- **Készlettétel (válasz):** `{ id, ingredientId, ingredientName, amount, unit, quantity, category, expiryDate, expiryEstimated, expired, soonExpiring, version }`. Az `amount` a bevitt egységben (30 dkg), a `quantity` alapegységben (300 g) van; az `expired` és a `soonExpiring` a budapesti „ma” szerint számolódik (hamarosan lejáró: ma, holnap vagy holnapután).
- **Rögzítés:** `POST /pantry-items` `{ ingredientId, amount, unit, category?, expiryDate? }`. Hiányzó kategória → a hozzávaló alapértelmezett kategóriája; hiányzó lejárat → becsült (az „egyéb” kategóriánál kötelező).
- **Szerkesztés, csökkentés, törlés:** `PUT /pantry-items/{id}` `{ amount, unit, category, expiryDate?, reason?, version }`. Csökkenésnél az ok kötelező (`consumed`, `discarded`, `corrected`), növelésnél csak `corrected` vagy ok nélkül; a törlés `amount: 0` okkal. A 0-ra csökkent tétel és más háztartás tétele is 404 `PANTRY_ITEM_NOT_FOUND`, a nem létezővel azonos válasszal. Hiányzó lejárat → becsült a bevitel napjától. Elavult `version` → 409 `PANTRY_ITEM_MODIFIED`, minden más ellenőrzés előtt; a kliens újratölti a tételt.
- **Bemenet:** az egység (`g`, `dkg`, `kg`, `ml`, `dl`, `l`, `db`), a kategória (`dairy`, `dryGoods`, …) és az ok stringként érkezik, kis- és nagybetűre érzéketlenül; az egységnek a hozzávaló dimenziójából kell lennie. A mennyiség 0,001 (szerkesztésnél 0) és 100 000 között, legfeljebb 3 tizedessel, és csak JSON-számként fogadható el (`"200"` nem). Minden hibás bemenet 400 `VALIDATION_FAILED`, mezőnkénti `errors`-szal.
- **Szűrők:** `search` (a normalizált névben, legfeljebb 100 karakter; a `%` és a `_` szó szerint értendő), `category` (ismeretlen érték → 400), `expiringSoon=true`; érvénytelen `expiringSoon` értéknél nincs szűrés. Rendezés: lejárat, majd név.

### Rendszer

| Metódus | Útvonal | Leírás |
|---|---|---|
| GET | `/health` | Health check (nyilvános): 200 `Healthy`, ha a folyamat fut és az adatbázis elérhető |

## Ismert hiányosságok

- Ha egy recept archiválása és egy első főzése pontosan egyszerre fut, a főzés még átmehet; a recept ilyenkor is archivált marad, és a főzés helyes.
- Az ajánlás az összes illeszkedő receptet visszaadja, lapozás nélkül; háztartási méretnél (20–40 recept) erre nincs szükség.
- Egy készlettétel friss adatát (például verzióütközés után) a felület a teljes készletlistából veszi; tételenkénti `GET /pantry-items/{id}` végpont nincs, háztartási méretnél erre nincs szükség.

- A rate limit a kapcsolat IP-címét használja. Helyben, Docker Desktop porttovábbítás mögött minden kérés ugyanarról a (gateway-) címről érkezhet, ilyenkor a limit közös az összes kliensre. Az élő példányon a Caddy mögött az API a `ForwardedHeaders:KnownNetworks`-ben megadott hálózatról (a Compose rögzített alhálózata) elfogadja az `X-Forwarded-For` és az `X-Forwarded-Proto` fejlécet, egy ugrással; más forrásból, illetve a beállítás nélkül a fejlécet figyelmen kívül hagyja, mert azt a kliens hamisíthatná ([ADR-0014](../02_architecture/adr/0014-elo-kitelepites-azure-caddy.md), [V-105](../07_ai/verification_log.md)).
- Az `openapi.json` a sikeres válaszokat és a kérés-sémákat írja le; a ProblemDetails-hibaválaszok még nincsenek benne végpontonként, azok listája ebben a dokumentumban és az [error_handling.md](error_handling.md)-ben van.
- A CI elbukik, ha a generált `openapi.json` vagy a belőle generált frontend-típusok eltérnek a commitolttól ([ci.yml](../../.github/workflows/ci.yml)).
