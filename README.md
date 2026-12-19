# Kamra – Smart Pantry & Recipe Manager

[![CI](https://github.com/toldor/kamra/actions/workflows/ci.yml/badge.svg)](https://github.com/toldor/kamra/actions/workflows/ci.yml)

**Élő példány:** https://kamra-demo.austriaeast.cloudapp.azure.com (bemutatási célú, 2027. jan. 22-ig; a regisztrációhoz meghívókód kell; a tesztfiók adatai a leadott elektronikus mellékletben, az `ELO_PELDANY.txt`-ben; [ADR-0014](docs/02_architecture/adr/0014-elo-kitelepites-azure-caddy.md))

## A projektről

A **Kamra** egy webalapú háztartási készlet- és receptkezelő rendszer, amelynek egyik célja az otthoni élelmiszer-pazarlás csökkentése.

A rendszer tervezett teljes működése (hogy ebből mi készült el, azt a „Jelenlegi állapot” szakasz mutatja):

- a felhasználó nyilvántarthatja az otthoni készlettételeit;
- kezelheti a mennyiségeket, mértékegységeket és lejárati dátumokat;
- a hiányzó lejárati dátumot a rendszer kategória alapján megbecsülheti;
- a rendszer megmutathatja, hogy a rendelkezésre álló készletből milyen receptek készíthetők;
- a hamarosan lejáró hozzávalókat használó receptek előrébb kerülhetnek az ajánlásban;
- főzés után a felhasznált mennyiségek automatikusan levonhatók a készletből;
- elfogyott vagy alacsony készletű hozzávalókhoz bevásárlójavaslat készülhet;
- a későbbi fejlesztési lépcsőkben természetes nyelvű készletbevitel és olvasási célú chatasszisztens is megjelenhet.

## Szakdolgozati kontextus

**Szakdolgozat címe:** Intelligens kamra- és receptkezelő rendszer AI-asszisztált készletnyilvántartással és lekérdezési funkcióval

**Készítő:** Toldi Dorottya  
**Képzés:** Gazdaságinformatikus BSc  
**Intézmény:** Szegedi Tudományegyetem

## Probléma és cél

Az otthoni élelmiszerkészlet követése gyakran pontatlan: a felhasználók nem mindig tudják, mi van otthon, mi jár le hamarosan, illetve mit lehetne elkészíteni a rendelkezésre álló hozzávalókból. Ez felesleges vásárláshoz és élelmiszer-pazarláshoz vezethet.

A projekt célja egy olyan mérnökileg ellenőrizhető rendszer megtervezése és megvalósítása, amely:

1. átláthatóvá teszi a háztartási készletet;
2. támogatja a lejárathoz közeli tételek felhasználását;
3. determinisztikus szabályokkal ajánl recepteket;
4. főzés után következetesen frissíti a készletet;
5. az AI-t csak ellenőrzött, validált és felhasználói jóváhagyással működő folyamatokban használja.

## Jelenlegi állapot – 2026. december 19. (`v1.0.0`, végleges)

Elkészült mindhárom lépcső: a determinisztikus mag, az egy mondatos bevitel és a csak olvasó chat, a receptötlet (Stretch 1), a kinézet bővítése (Stretch 3) és a kipipált tételek készletre vétele (Stretch 2, a freeze utáni kivétel). Az alkalmazás nyilvános, HTTPS-es élő példányon is fut (Azure VM, Caddy TLS-proxy, meghívókódos regisztráció; telepítés és visszaállítás kipróbálva: [kézi tesztek](docs/04_quality/manual_tests.md) MT-05, MT-06).

- chat (US-6): kérdés a készletről, a lejáró tételekről, az ajánlásról és a bevásárlólistáról, négy csak olvasó MCP-eszközzel; receptötlet kérésre, amely az „Új recept” űrlapon átnézhető és menthető ([ADR-0010](docs/02_architecture/adr/0010-mcp-integracio.md));
- a siker mérése: a North Star és a három guardrail lekérdezése, szintetikus adaton, kézzel számolt értékekkel ellenőrizve ([metrics.md](docs/01_product/metrics.md));
- egy mondatos bevitel (US-2): a mondatból az AI (Google Gemini) szerkeszthető tételjavaslatokat készít, jóváhagyás nélkül semmi nem kerül a készletbe; kiesésnél a szöveg megmarad, a kézi űrlap egy kattintásra ([ADR-0009](docs/02_architecture/adr/0009-llm-szolgaltato.md));
- készlettételek rögzítése, szerkesztése, csökkentése okkal és törlése; becsült, jelölt lejárat; keresés és szűrők; alapegységű tárolás és készletmozgás-napló;
- ajánlás: elkészíthető és majdnem elkészíthető receptek, indoklás a hamarosan lejáró hozzávalókkal, hiány „van / kell” bontásban;
- főzés: adagszám, szükséges és felhasznált mennyiség hozzávalónként, FEFO-levonás (a legkorábban lejárótól), az ismételt vagy egyidejű főzés nem von le kétszer;
- bevásárlólista: bevásárlójavaslat elfogyáskor és a minimumszint alá csökkenéskor, indokkal és javasolt mennyiséggel; a hiány a receptből és a főzésből egy kattintással a listára;
- saját recept saját hozzávalóval, bármely recept archiválása a saját háztartásban;
- húsz előre, kézzel kiszámolt ellenőrző példa, mind egyezik ([test report](docs/04_quality/test_report.md)); az első telepítés tiszta környezetben 1,5 perc alatt elindult ([kézi tesztek](docs/04_quality/manual_tests.md));
- az alapok a walking skeletonból: regisztráció és bejelentkezés, egységes hibamodell, strukturált napló, Docker Compose stack, GitHub Actions CI.

Az aktuális képességállapot: [capability map](docs/01_product/capability_map.md).

A `v0.6.0` (chat, az UAT 1. kör javításai) nov. 12-én, a `v0.7.0` (receptötlet a chatből, Stretch 1) nov. 16-án, a `v0.8.0` (kinézet és kezelhetőség, a mérőszámok lekérdezése, CAP-12) nov. 19-én, a `v0.9.0` (élő, nyilvános HTTPS-kitelepítés, meghívókódos regisztráció) nov. 22-én, a `v1.0.0` (az UAT 2. kör észrevételeinek javítása, végleges változat) dec. 16-án elkészült. A feature freeze nov. 20. óta érvényes: csak javítás és dokumentáció kerül be. A felhasználói kipróbálás 2. köre nov. 30-án az élő példányon lezajlott (3 fő), a megértési észrevételei (K1–K3) a `v1.0.0`-ban javítva. A hivatalos leadás napja **dec. 19.** Az első felhasználói kipróbálás nov. 1-jén lezajlott ([UAT](docs/04_quality/uat.md)). A teljes ütemezés: [scope_contract.md](docs/01_product/scope_contract.md) (3. Korlátok / Idő).

## Használat röviden

A képek a `v1.0.0` felületéről, a bemutatófiók mintaadataival (`tests/perf/demo-seed.mjs`) készültek; az AI-képeken a tesztkörnyezet LLM-csonkjának válasza látszik. A teljes bemutató menete: [demóforgatókönyv](docs/06_release/demo_script.md).

1. **Készlet:** rögzítsd, mit vettél – tételenként az „Új tétel” kártyán, vagy egy mondatban a „Mondatos bevitel” mezőben. Lejárat nélkül a rendszer a kategóriából becsül; a hamarosan lejáró tételt jelöli.
   ![A Készlet oldal asztali nézetben](docs/assets/v100-keszlet-1280.png)
2. **Mondatos bevitel:** a mondatból szerkeszthető kártyák lesznek; a készletbe csak a „Jóváhagyom” után kerül bármi.
   <img src="docs/assets/v100-mondatos-bevitel-360.png" alt="Javaslatkártyák egy mondatból" width="240">
3. **Mit főzzek?:** elöl a hamarosan lejáró alapanyagot felhasználó receptek; a majdnem elkészíthetőnél a hiány „van / kell” bontásban, egy kattintással a listára tehető.
   ![A Mit főzzek? oldal asztali nézetben](docs/assets/v100-mit-fozzek-1280.png)
4. **Főzés:** add meg, mennyit használtál fel; a rendszer a legkorábban lejáró tételtől von le, és megmutatja, mi fogyott el.
   <img src="docs/assets/v100-fozes-360.png" alt="A főzés megerősítése" width="240">
5. **Bevásárlólista:** az elfogyott vagy a minimumszint alá csökkent hozzávalóból javaslat lesz, az okával; te döntöd el, felkerül-e. A kipipált tételeket egy gombbal a készletbe veheted, vagy törölheted a listáról.
   ![A bevásárlólista asztali nézetben, két kipipált tétellel](docs/assets/v100-bevasarlolista-1280.png)
6. **Kérdezz:** kérdezz a készletedről élő nyelven, vagy kérj receptötletet; a chat csak olvas, a receptet te mented el.
   <img src="docs/assets/v100-kerdezz-360.png" alt="A Kérdezz oldal" width="240"> <img src="docs/assets/v100-receptotlet-360.png" alt="Receptötlet" width="240">

## MVP-lépcsők

### 1. Determinisztikus mag

- készlettételek rögzítése, szerkesztése, törlése és áttekintése;
- lejárati dátumok és becsült lejáratok kezelése;
- receptek és hozzávalók kezelése;
- receptillesztés a jelenlegi készlethez;
- hamarosan lejáró tételeket előnyben részesítő ajánlási sorrend;
- főzés és FEFO-alapú készletcsökkentés;
- bevásárlójavaslatok és bevásárlólista;
- készletmozgások ok szerinti naplózása.

### 2. AI-alapú egy mondatos bevitel

A felhasználó természetes nyelvű mondatot írhat be, amelyből az AI strukturált **tételjavaslatokat** készít. A javaslatok nem kerülnek automatikusan az adatbázisba: a felhasználó azokat ellenőrizheti, módosíthatja és jóváhagyhatja.

### 3. Olvasási célú chatasszisztens

A chatasszisztens („Kérdezz”) csak olvasási célú MCP-eszközöket használ:

- készlet lekérdezése;
- hamarosan lejáró tételek lekérdezése;
- receptajánlás lekérdezése;
- bevásárlólista megtekintése.

A chat nem módosít adatot; receptötletet adhat, amelyet a felhasználó az „Új recept” űrlapon átnéz és ő ment el. A beszélgetést a szerver nem tárolja.

## Technológiai stack

| Terület | Technológia |
|---|---|
| Backend | C# / .NET, ASP.NET Core Web API |
| Architektúra | Clean Architecture |
| Adatbázis | PostgreSQL |
| Adatkezelés | Entity Framework Core, migrációk |
| Frontend | React, TypeScript, Vite |
| AI | Google Gemini API (`gemini-3.1-flash-lite`), REST-hívás az Application rétegben definiált interfész mögött ([ADR-0009](docs/02_architecture/adr/0009-llm-szolgaltato.md)) |
| Chat (3. lépcső) | MCP-szerver az API folyamatában, a REST API-val közös use case-ekkel ([ADR-0010](docs/02_architecture/adr/0010-mcp-integracio.md)) |
| Tesztelés | xUnit v3, FluentAssertions 7, Testcontainers, Vitest, Playwright |
| Környezet | Docker Compose, GitHub Actions |

## Architektúra

Megvalósult (`v1.0.0`): React-frontend, Web API, Application, Domain, Infrastructure (benne az LLM-adapter), PostgreSQL, MCP-szerver (az API folyamatában).

```text
React + TypeScript frontend
             |
             v
ASP.NET Core Web API
             |
             v
Application use cases
       /             \
      v               v
Domain        Infrastructure
              |       |
              v       v
          PostgreSQL  LLM adapter

MCP server
     |
     v
Application use cases
```

Az API és az MCP-szerver ugyanazokat az Application-rétegbeli use case-eket használja. Az MCP-eszközök nem tartalmazhatnak külön üzleti logikát, és csak a bejelentkezett felhasználó háztartásának adataihoz férhetnek hozzá.

## Dokumentáció

A teljes dokumentáció a repository `docs` könyvtárában található.

- [Dokumentációs index](https://github.com/toldor/kamra/blob/develop/docs/00_index.md)
- [Projektvízió](https://github.com/toldor/kamra/blob/develop/docs/01_product/vision.md)
- [Hatókör és MVP](https://github.com/toldor/kamra/blob/develop/docs/01_product/scope_contract.md)
- [Képességtérkép](https://github.com/toldor/kamra/blob/develop/docs/01_product/capability_map.md)
- [Felhasználói folyamatok](https://github.com/toldor/kamra/blob/develop/docs/01_product/ux_flows.md)
- [Versenytárselemzés](https://github.com/toldor/kamra/blob/develop/docs/01_product/competitor_analysis.md)
- [Minőségi attribútumok](https://github.com/toldor/kamra/blob/develop/docs/02_architecture/quality_attributes.md)
- [Adatmodell](https://github.com/toldor/kamra/blob/develop/docs/03_design/data_model.md)
- [API-terv](https://github.com/toldor/kamra/blob/develop/docs/03_design/api.md)
- [Hibakezelés](https://github.com/toldor/kamra/blob/develop/docs/03_design/error_handling.md)
- [MCP-eszközök terve](https://github.com/toldor/kamra/blob/develop/docs/03_design/mcp_tools.md)
- [AI-manifeszt](https://github.com/toldor/kamra/blob/develop/docs/07_ai/ai_manifest.md)
- [Promptnapló](https://github.com/toldor/kamra/blob/develop/docs/07_ai/prompt_log.md)
- [Ellenőrzési napló](https://github.com/toldor/kamra/blob/develop/docs/07_ai/verification_log.md)
- [Telepítési útmutató](https://github.com/toldor/kamra/blob/develop/docs/05_security_ops/deploy_runbook.md)
- [Fenyegetésmodell](https://github.com/toldor/kamra/blob/develop/docs/05_security_ops/threat_model.md)
- [Adatkezelés és licencek](https://github.com/toldor/kamra/blob/develop/docs/05_security_ops/privacy_licensing.md)
- [Kézi tesztek](https://github.com/toldor/kamra/blob/develop/docs/04_quality/manual_tests.md)
- [Megfeleltetési táblázat](https://github.com/toldor/kamra/blob/develop/docs/04_quality/traceability.md)
- [UAT-terv](https://github.com/toldor/kamra/blob/develop/docs/04_quality/uat.md)
- [Tesztjelentés](https://github.com/toldor/kamra/blob/develop/docs/04_quality/test_report.md)
- [Teljesítménymérés](https://github.com/toldor/kamra/blob/develop/docs/04_quality/performance.md)
- [Mérőszámok](https://github.com/toldor/kamra/blob/develop/docs/01_product/metrics.md)
- [Demóforgatókönyv](https://github.com/toldor/kamra/blob/develop/docs/06_release/demo_script.md)
- [Önértékelés](https://github.com/toldor/kamra/blob/develop/docs/06_release/self_assessment.md)
- [Változásnapló](https://github.com/toldor/kamra/blob/develop/docs/06_release/changelog.md)

## Futtatás

Ajánlom az élő linkről való elindítást, itt működik az összes funkció: https://kamra-demo.austriaeast.cloudapp.azure.com .
A teszt fiók adatai a coospace-en csatolt zipben az ELO_PELDANY.txt-ben érhetők el.

### Gyors indítás (Docker Compose)

Előfeltétel: [Docker Desktop](https://www.docker.com/products/docker-desktop/) (vagy Docker Engine + Compose v2), futó állapotban. Más nem kell.

```bash
git clone https://github.com/toldor/kamra.git
cd kamra
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
docker compose up --build
```

Ezután nyisd meg: **http://localhost:8080** → *Regisztrálj* → e-mail-cím és legalább 15 karakteres jelszó → az üres készlet-képernyő jelenik meg.

- Az első indítás (image-ek letöltése és buildelése) friss gépen mért ideje: lásd [V-16](docs/07_ai/verification_log.md) (kb. 2 perc a `/health`-ig, cache nélküli builddel, az alap-image-ek letöltése nélkül); a további indítások gyorsabbak.
- A `docker compose up` sorrendben indítja a szolgáltatásokat: `db` (PostgreSQL 18) → `migrator` (EF Core migrációk, egyszer fut le) → `api` (REST API és a React SPA ugyanarról a címről).
- Állapot: `curl http://localhost:8080/health` → `Healthy`. Napló: `docker compose logs api`.
- Leállítás: `docker compose down` (az adatok megmaradnak); minden adat törlése: `docker compose down -v`.
- A `.env` csak a gépeden létezik, soha nem kerül a repóba. Helyi futtatáshoz a `.env.example` helykitöltő értékei elegendők; más környezetben cseréld le a jelszót.
- **AI-funkciók:** a repó nem tartalmaz API-kulcsot, ezért helyben alapértelmezésben ki vannak kapcsolva (`Llm__Enabled=false`). Ilyenkor a Készlet oldalon nincs mondatos bevitel, és a menüből hiányzik a Kérdezz oldal. Ez nem hiba: a készlet, az ajánlás, a főzés, a bevásárlólista és a receptek teljesen működnek. Az élő példányon mindkét funkció be van kapcsolva. Bekapcsolásuk saját Gemini API-kulccsal: a `.env`-ben `Llm__Enabled=true` és `Llm__ApiKey=<kulcs>`, majd `docker compose up -d`. 

### Környezeti változók

| Változó | Jelentés | Alapérték (`.env.example`) |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Az adatbázis neve, felhasználója és jelszava (a Compose ebből állítja össze a connection stringet) | `pantry`, `pantry_user`, `change_me` |
| `POSTGRES_PORT` | Az adatbázis portja a gépen | `5432` |
| `API_PORT` | Az alkalmazás portja a gépen | `8080` |
| `ConnectionStrings__Default` | Csak a Compose nélküli, helyi `dotnet run`-hoz | `Host=localhost;…` |
| `DataProtection__KeysPath` | A cookie-kulcsok helye (Compose-ban a `dpkeys` volume, így újraindítás után is bejelentkezve maradsz) | Compose-ban `/keys` |
| `RateLimiting__Auth__PermitLimit`, `RateLimiting__Auth__WindowSeconds` | Bejelentkezés és regisztráció: kérések száma IP-címenként egy időablakban | `10`, `60` |
| `Llm__Enabled` | A két AI-funkció közös kapcsolója: a mondatos bevitel (Készlet oldal) és a Kérdezz oldal chatje a receptötlettel. Kikapcsolva mindkettő rejtve marad, a többi funkció változatlanul működik; bekapcsolva kulcs nélkül az alkalmazás nem indul | `false` |
| `Llm__ApiKey` | Gemini API-kulcs; csak a `.env`-ben vagy a shell környezetében, soha nem a repóban | üres |
| `RateLimiting__ItemProposals__PermitLimit`, `RateLimiting__ItemProposals__WindowSeconds` | Mondatos bevitel: kérések száma háztartásonként egy időablakban | `20`, `600` |
| `Llm__ChatModel` | A chat modellje; üresen a `Llm__Model` értéke | üres |
| `RateLimiting__Chat__PermitLimit`, `RateLimiting__Chat__WindowSeconds` | Chat: kérdések száma háztartásonként egy időablakban | `30`, `600` |
| `Auth__InviteCode` | Statikus meghívókód a regisztrációhoz; üresen nincs kód, beállítva legalább 16 karakter (az élő példányon kötelező) | üres |
| `ForwardedHeaders__KnownNetworks` | Vesszővel elválasztott CIDR-hálózatok, ahonnan az API elfogadja az `X-Forwarded-For` és az `X-Forwarded-Proto` fejlécet (a TLS-proxy hálózata); üresen ki van kapcsolva. Az élő példányon a `docker-compose.prod.yml` állítja be | üres |
| `KAMRA_DOMAIN`, `ACME_EMAIL` | Csak az élő példányhoz (`docker-compose.prod.yml`): a nyilvános név, amelyre a Caddy tanúsítványt kér, és a tanúsítványkiadók értesítési címe | üres |
| `COMPOSE_FILE` | Csak az élő példány `.env`-jében: `docker-compose.yml:docker-compose.prod.yml`, így minden `docker compose` parancs a prod felülíró fájllal fut | – |

Hiányzó kötelező beállítással az alkalmazás induláskor hibával leáll (fail-fast).

### Fejlesztés és tesztek

| Feladat | Parancs |
|---|---|
| Backend build (figyelmeztetés = hiba) | `dotnet build -warnaserror` |
| Formázás ellenőrzése | `dotnet format --verify-no-changes` |
| Backend tesztek (unit + integrációs, Dockerrel futó PostgreSQL-lel) | `dotnet test` |
| Lefedettség (Cobertura, `TestResults/`) | `dotnet test --coverlet --coverlet-output-format cobertura` |
| Csak az adatbázis indítása helyi fejlesztéshez | `docker compose up -d db` |
| Migrációk alkalmazása helyben | `dotnet ef database update -p src/backend/KamraApp.Infrastructure -s src/backend/KamraApp.Api` |
| Backend helyben | `dotnet run --project src/backend/KamraApp.Api` (http://localhost:5083) |
| API-leírás fejlesztésben (Scalar, csak `Development`) | http://localhost:5083/scalar – módosító kéréshez előbb kérj tokent a `GET /api/v1/auth/antiforgery`-vel, és add meg `X-XSRF-TOKEN` fejlécként |
| Frontend fejlesztői szerver (az `/api`-t a backendre proxyzza) | `cd src/frontend && npm ci && npm run dev` |
| Frontend lint, teszt, build | `cd src/frontend && npm run lint && npm test && npm run build` |
| Frontend API-típusok újragenerálása az `openapi.json`-ból | `cd src/frontend && npm run gen:api` |
| E2E (futó stack ellen; a mondatos bevitelhez az LLM-csonkkal: `docker compose -f docker-compose.yml -f docker-compose.e2e.yml up -d --build`, majd `E2E_BASE_URL=http://localhost:8080`) | `cd tests/e2e && npm ci && npx playwright install chromium && npx playwright test` |

Az e2e tesztekhez a tesztelt Api-t emelt bejelentkezési limittel érdemes indítani (`RateLimiting__Auth__PermitLimit=1000`), különben a gyorsan ismételt futások elérik az alapértelmezett 10 kérés/perc limitet.

### Gyakori hibák

| Tünet | Megoldás |
|---|---|
| `Set POSTGRES_PASSWORD in .env` | Hiányzik a `.env`: `cp .env.example .env` |
| `port is already allocated` (5432 vagy 8080) | Más program használja a portot: állítsd át a `.env`-ben a `POSTGRES_PORT`-ot vagy az `API_PORT`-ot |
| `Cannot connect to the Docker daemon` | Indítsd el a Docker Desktopot, és várd meg, amíg fut |
| A böngésző nem tart meg bejelentkezést, ha nem `localhost`-on nyitod meg | A biztonságos (`Secure`) cookie-t a böngészők HTTP-n csak `localhost`-ra engedik; más gépnévhez vagy IP-címhez HTTPS kell |
| Az integrációs tesztek nem indulnak (`Docker is either not running…`) | A tesztek Testcontainersszel PostgreSQL-konténert indítanak: futó Docker kell |

## Fejlesztési roadmap

| Szakasz | Tervezett tartalom | Állapot |
|---|---|---|
| Alapok | Repository, CI, architektúra, walking skeleton (autentikáció, Docker Compose) | Kész (2026-10-04) |
| 1. lépcső | Determinisztikus készlet-, recept-, főzés- és bevásárlólista-funkciók | Kész (v0.3.0, 2026-10-24; az UAT előtti javítások: v0.3.1, 2026-10-31; új felület: v0.4.0, 2026-11-01); a felhasználói kipróbálás okt. 26-tól |
| 2. lépcső | AI-alapú egy mondatos készletbevitel | Kész (`v0.5.0`, nov. 8.; eredeti cél: nov. 3.) |
| 3. lépcső | Olvasási célú chat és mérési funkciók | Kész (`v0.6.0`, nov. 12.) |
| Bővítések | Receptötlet a chatből (Stretch 1), kinézet és kezelhetőség (Stretch 3), a mérőszámok lekérdezése | Kész (`v0.7.0`, nov. 16.; `v0.8.0`, nov. 17–19.) |
| Lezárás | Teljesítménymérés, demóforgatókönyv, önértékelés; élő, publikus HTTPS-kitelepítés; a felhasználói kipróbálás 2. köre; javított dolgozat és alkalmazás | Kész (nov. 20.: az első teljes dolgozat; nov. 22.: az élő példány, `v0.9.0`; nov. 30.: a felhasználói kipróbálás 2. köre; dec. 4.: a javított dolgozat; dec. 16.: a végleges változat, `v1.0.0`) |

## Biztonsági és minőségi alapelvek

- A felhasználói adatokat kezelő végpontoknak tényleges autentikációt kell használniuk.
- A háztartások adatai egymástól el vannak különítve.
- Minden bemenetet validálni kell, mielőtt a domain- vagy adatbázisrétegbe kerül.
- Az AI-kimenetet séma és DTO-validáció után lehet csak felhasználni.
- Az AI nem adhat jogosultságot, és nem hajthat végre ellenőrizetlen írási műveletet.
- Tesztkörnyezetben nem fut valódi LLM-hívás; az LLM-et mockolni kell.
- Naplóba nem kerülhet személyes adat, prompt vagy API-kulcs.
- Titkok, valódi jelszavak és API-kulcsok nem kerülhetnek a repositoryba.

## Repository

https://github.com/toldor/kamra

## Licenc

MIT, lásd [LICENSE](LICENSE).
