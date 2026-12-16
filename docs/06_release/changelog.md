# Changelog

A kiadások a [Semantic Versioning](https://semver.org/) szerint számozódnak; a `1.0.0` előtti változatok fejlesztési mérföldkövek. Minden kiadás git taggel jelölt.

## [1.0.0] – 2026-12-12 – Végleges, leadott változat

A leadott, azonosítható változat: az UAT 2. kör megértési észrevételeinek (K1–K3) javítása, a fióktörlő szkript és az ASP.NET Core biztonsági frissítése, valamint a feature freeze alóli egyetlen kivétel, a kipipált tételek készletre vétele (Stretch 2, a fejlesztő döntése). Részletek: [uat.md](../04_quality/uat.md) „Eredmények – 2. kör”, [P-40](../07_ai/prompt_log.md), [V-110 – V-115](../07_ai/verification_log.md).

### Hozzáadva
- Bevásárlólista: „Pipáltak készletre vétele” – a kipipált tételekből tételjavaslatok lesznek a Készlet oldal jóváhagyó paneljén (mennyiség a listáról, becsült lejárat), és lekerülnek a listáról; „Pipáltak törlése” – megerősítés után törli a kipipált tételeket. Új végpont: `POST /api/v1/item-proposals/from-shopping-list`. A feature freeze alóli kivétel indoka: [scope_contract.md](../01_product/scope_contract.md) 3. Korlátok / Idő ([P-42](../07_ai/prompt_log.md), [V-117](../07_ai/verification_log.md)).

### Javítva
- „Mit főzzek?”: az oldal kimondja az ajánlás szabályát – minden elkészíthető és legfeljebb két hozzávalóval hiányos recept megjelenik, a hamarosan lejáró tételeket felhasználók előrébb kerülnek (UAT 2. kör, K1).
- Készlet: a cím alatt a két felvételi mód (mondatos bevitel, „Új tétel” űrlap), ha a mondatos bevitel be van kapcsolva (K2).
- Kérdezz: a bevezető megmondja, hogy vásárlást a Készlet oldal mondatos bevitele rögzít, linkkel (K3).
- „Új recept” a chat receptötletéből: a nem illő egységű sor (például a tejföl literben) egysége „Válassz…”, és a recept csak az egység kiválasztása után menthető; korábban az űrlap csendben grammal mentette az eredeti számot (MT-08, [V-114](../07_ai/verification_log.md)).
- A bevásárlólista nyomtatási képén csak a lista szerepel, a javaslatok és a minimumszintek nem (MT-08).
- Fióktörlés az üzemeltetőnek: `docs/05_security_ops/delete-account.sql` sorrendben törli a fiókot, a háztartást és minden adatát; egyetlen `DELETE` elakadt, ha a háztartás saját hozzávalója a saját receptjében szerepelt ([V-111](../07_ai/verification_log.md)). Integrációs teszt ellenőrzi.

### Biztonság
- ASP.NET Core 10.0.16: a `Microsoft.AspNetCore.*`, `Microsoft.EntityFrameworkCore.Design`, `Microsoft.Extensions.ApiDescription.Server` csomagok és a `dotnet-ef` 10.0.12-ről (GHSA-47j5-f64q-w7xc, CVE-2026-136581, [V-112](../07_ai/verification_log.md)); a futtatókörnyezet az image-ben van, ezért a runbook `docker compose build --pull`-lal épít.

### Módosítva
- A tesztfiók-betöltő (`tests/perf/demo-seed.mjs`) életszerű háztartást tölt be: 35 készlettétel, 3 minimumszint, 3 bevásárlólista-tétel; legalább 5 elkészíthető receptet ellenőriz. A `tomi@pelda.hu` mellett a bírálói `teszt_1@pelda.hu` fiókhoz is használható; az újratöltés a [deploy_runbook.md](../05_security_ops/deploy_runbook.md) „Élő példány” 9. lépésében.

## [0.9.0] – 2026-11-22 – Élő, nyilvános kitelepítés

Élő, nyilvános HTTPS-kitelepítés (a témavezető 2026-11-21-i kérése) és a hozzá kellő kódoldali feltételek. Részletek: [ADR-0014](../02_architecture/adr/0014-elo-kitelepites-azure-caddy.md), [deploy_runbook.md](../05_security_ops/deploy_runbook.md) „Élő példány (Azure)”, [manual_tests.md](../04_quality/manual_tests.md) MT-05, MT-06, [P-36 – P-37](../07_ai/prompt_log.md), [V-105 – V-108](../07_ai/verification_log.md).

### Hozzáadva
- Élő példány: https://kamra-demo.austriaeast.cloudapp.azure.com – Azure VM, ugyanaz a Docker Compose a `docker-compose.prod.yml` felülíró fájllal, Caddy TLS-proxy (Let's Encrypt, HSTS), napi mentés.
- Statikus meghívókód a regisztrációhoz (`Auth:InviteCode`; üresen kikapcsolva); `GET /api/v1/auth/registration`; „Meghívókód” mező a regisztrációs űrlapon.
- Továbbított fejlécek a megbízható proxytól (`ForwardedHeaders:KnownNetworks`): a bejelentkezés és a regisztráció rate limitje a proxy mögött is kliensenként számol.
- A tesztfiók betöltő szkriptje (`tests/perf/demo-seed.mjs`), a mérőszkripttel közös API-klienssel (`tests/perf/client.mjs`).

### Módosítva
- A feature freeze alól a heti e-mailre (Stretch 4) tervezett kivétel visszavonva; a funkció a továbbfejlesztési lehetőségek közé került.
- Az antiforgery-süti `SecurePolicy`-je kifejezetten `SameAsRequest`: https-en (és a proxy mögött) `Secure`, a helyi, sima HTTP-s telepítésen változatlan (V-106).

## [0.8.0] – 2026-11-19 – Kinézet, kezelhetőség és a siker mérése

A fejlesztő kérésére (Stretch 3.), a siker mérőszámainak lekérdezése (CAP-12) és a leadási dokumentáció. Részletek: [ADR-0013](../02_architecture/adr/0013-vizualis-rendszer.md) módosítás, [ux_flows.md](../01_product/ux_flows.md) „Keret és navigáció”, [metrics.md](../01_product/metrics.md), [P-29 – P-32](../07_ai/prompt_log.md), [V-90 – V-103](../07_ai/verification_log.md).

### Hozzáadva
- Profilom panel (e-mail, Profilom oldal, téma, kijelentkezés) és Profilom oldal.
- Sötét téma (Rendszer szerint / Világos / Sötét), a böngészőben megjegyezve.
- Ragadós fejsáv; 1024 px alatt alsó menüsáv; ikonok a menüben; saját lapikon; oldalcímek; „Nincs ilyen oldal”.
- Lejárati csík a készlettételeken, helykitöltő sorok betöltéskor, ikon az üres listáknál, nyomtatható bevásárlólista, kategóriánkénti rendezés a Készleten, mérsékelt animációk.
- Asztali elrendezés: összegző sáv és szűrőgombok a Készleten, összecsukható beviteli kártyák, ragadós bal oszlop, receptrács, kétoszlopos bevásárlólista, szélesebb tartalom nagy képernyőn.
- Élénkebb Kérdezz oldal: lekerekített doboz és buborékok, avatar, gépelő pöttyök, négy ikonos példa (receptkéréssel), folytató gombok, ikonos „Megnéztem” sor, karakterszámláló, másológomb.
- A North Star és a három guardrail metrika lekérdezése ([metrics.sql](../01_product/metrics.sql), CAP-12), szintetikus adaton, kézzel számolt értékekkel tesztelve; futtatás: [metrics.md](../01_product/metrics.md).
- Teljesítménymérés az ajánlás-végpontra ([performance.md](../04_quality/performance.md), mérőszkript: `tests/perf/recommendations.mjs`), demóforgatókönyv ([demo_script.md](demo_script.md)), önértékelés ([self_assessment.md](self_assessment.md)), post-mortem ([postmortem.md](../04_quality/postmortem.md)), három naplóalapú üzemeltetési metrika ([observability.md](../05_security_ops/observability.md)), rövid használati útmutató képernyőképekkel a README-ben.

### Módosítva
- A kijelentkezés a Profilom panelbe és a Profilom oldalra került; a feature freeze nov. 20-ra.
- A „Csak a hamarosan lejárók” jelölőnégyzet helyett az összegző sáv gombja szűr.
- A feature freeze (nov. 20.) alól egy kivétel: az opcionális heti e-mail (Stretch 4), ha a felhasználói kipróbálás 2. köréig elkészül.

### Javítva
- Sötét témában a menüpont hoverkor is olvasható.

## [0.7.0] – 2026-11-16 – Receptötlet a chatből

A Stretch 1: a Kérdezz oldalon receptet lehet kérni, és mentés előtt az „Új recept” űrlapon átnézni. Részletek: [ADR-0010](../02_architecture/adr/0010-mcp-integracio.md) 9., [test_report.md](../04_quality/test_report.md) („Chat-mérés”), [P-28](../07_ai/prompt_log.md), [V-82 – V-89](../07_ai/verification_log.md).

### Hozzáadva
- Receptötlet a Kérdezz oldalon: a válasz alatt név, adag és hozzávalók, „Szerkesztés és mentés” gombbal; a gomb kitölti az „Új recept” űrlapot, a mentett recept „AI-javasolt” címkét kap.
- `propose_recipe` függvény a chat körében (nem MCP-eszköz), a kézi recept korlátaival ellenőrizve; `recipe` a `POST /chat` válaszában, `aiSuggested` a `POST /recipes` kérésében és a `GET /recipes` válaszában.

### Módosítva
- A chat promptja `chat.v4` (receptötlet csak kérésre, a helyettesítést elhárítja); a kimeneti korlát 4096 token.
- A nem illő mértékegység a receptötletből átvett sorban mezőhibát kap.

## [0.6.0] – 2026-11-12 – Kérdezz a kamráról

A 3. lépcső: csak olvasó chat MCP-eszközökkel, és az UAT 1. kör két akadálymentességi javítása. Részletek: [ADR-0010](../02_architecture/adr/0010-mcp-integracio.md), [mcp_tools.md](../03_design/mcp_tools.md), [test_report.md](../04_quality/test_report.md) („Chat-mérés”), [P-27](../07_ai/prompt_log.md), [V-77 – V-81](../07_ai/verification_log.md).

### Hozzáadva
- „Kérdezz” oldal (US-6): kérdés a saját készletről, a hamarosan lejáró tételekről, az ajánlásról és a bevásárlólistáról; példakérdések, „Megnéztem: …” sor, a beszélgetés nem tárolódik; módosítást nem végez.
- MCP-szerver (`KamraApp.McpServer`) az API folyamatában, négy csak olvasó eszközzel (`ModelContextProtocol.Core` 2.3.1); Gemini-függvényhívás legfeljebb 3 modellhívással kérdésenként, `chat.v2` prompt.
- Rate limit a chatre (háztartásonként 30 kérdés / 10 perc); `Llm__ChatModel` beállítás; e2e a chatre az LLM-csonk bővítésével.

### Javítva
- A készlettétel mentése után a fókusz visszakerül a „Hozzávaló” mezőre, és az élő régió kimondja, mi került a kamrába (L1).
- A főzés összegzésének címe felolvastatja a levonást, az elfogyott tételeket és a bevásárlójavaslatot (L2).
- A mondatos bevitel és a Kérdezz szövegdoboza nem méretezhető kézzel, és a példakérdések nem érnek a doboz tetejéhez (L3, L4).
- A Kérdezz beszélgetése megmarad, ha másik oldalra lépsz; kijelentkezéskor és az oldal újratöltésekor újrakezdődik (L5).

### Módosítva
- ADR-0004: az MCP-szerver nem külön host, hanem az API folyamatában fut (ADR-0010); a két Gemini-adapter közös HTTP-segédet használ.

## [0.5.0] – 2026-11-08 – Egy mondatos bevitel

A 2. lépcső: a bevásárlás egy mondattal rögzíthető, az AI javaslatait a felhasználó hagyja jóvá. Részletek: [ADR-0009](../02_architecture/adr/0009-llm-szolgaltato.md), [test_report.md](../04_quality/test_report.md) („LLM-mérés”), [P-26](../07_ai/prompt_log.md), [V-66 – V-76](../07_ai/verification_log.md).

### Hozzáadva
- Mondatos bevitel (US-2) a Készlet oldalon: a mondatból szerkeszthető javaslatkártyák (hozzávaló, mennyiség, egység, lejárat; becsült jelöléssel), „Már van otthon” tájékoztató, „Kihagyom” kártyánként és „Jóváhagyom (n)”; jóváhagyás nélkül semmi nem kerül a készletbe.
- Gemini-adapter (`gemini-3.1-flash-lite`) kötött JSON-sémával, 15 mp-es korláttal és egy újrapróbálással; a dátumot és az egységet a Domain számolja.
- Hibakezelés: kiesésnél és értelmezhetetlen válasznál a szöveg megmarad, a kézi űrlap egy kattintásra; rate limit háztartásonként.
- Végpontok: `GET /item-proposals/availability`, `POST /item-proposals`, `…/{id}/approve`, `…/{id}/reject`; migráció: `AddItemProposals`.
- `Llm:Enabled` kapcsoló (alapból kikapcsolva); e2e LLM-csonkkal (`docker-compose.e2e.yml`), valódi LLM-hívás a tesztekben nincs.
- Fizetős Gemini-keret havi költéskorláttal (az EGT-szabály, [privacy_licensing.md](../05_security_ops/privacy_licensing.md)).

### Módosítva
- A tételjavaslat döntése optimista zárolással (`xmin`), az ADR-0008 4. pontjának módosítása szerint.

## [0.4.0] – 2026-11-01 – Új felület

A fejlesztő által választott „Piaci tábla” design (a „Kamra stílusirányok” vászon C2 és C3 táblái) az egész alkalmazásban. A működés és az API nem változott. Részletek: [ADR-0013](../02_architecture/adr/0013-vizualis-rendszer.md), [P-24](../07_ai/prompt_log.md), [V-63 – V-65](../07_ai/verification_log.md).

### Hozzáadva
- Saját vizuális rendszer: színek, betűk és térközök CSS-változóként; saját tárhelyű betűk (Zilla Slab, IBM Plex Sans, OFL 1.1) a magyar ő és ű betűvel.
- Asztali elrendezés: fejsáv a menüvel, két oszlop (a szűrők és az űrlapok mellett a lista); 760 px alatt egymás alatt.
- Kontrasztteszt a színekre; e2e a betűkre, az elrendezésre és két javított hibára (hosszú nevű minimumszint, a fejsáv hover-kontrasztja).

### Módosítva
- A Készlet oldal címe „Készlet” (a „Kamra” a fejsáv logója), a lista szakasza „Tételek”, a kereső az „Új tétel” fölött.
- A Receptek oldalon a gomb felirata „Megnyitás”.

## [0.3.1] – 2026-10-31 – Az UAT előtti javítások

A fejlesztő UAT előtti kipróbálásából: érthetőbb feliratok és kereső. A backend és az API nem változott. Részletek: [ADR-0012](../02_architecture/adr/0012-bongeszos-kereses.md), [P-23](../07_ai/prompt_log.md), [V-61](../07_ai/verification_log.md), [V-62](../07_ai/verification_log.md).

### Hozzáadva
- Kereső a Receptek oldalon (a recept nevében és hozzávalóiban) és a Bevásárlólista oldalon (a tétel nevében), a készletkereső szabályával.
- A Készlet oldalon tájékoztató: a minimumszint a Bevásárlólista oldalon állítható be, linkkel.

### Módosítva
- „Megfőztem” → „Recept megtekintése”; „Bevásárlólistára” → „Hiány a bevásárlólistára”; a főzés oldalon „Levonás (lejárat – mennyiség): …”.

## [0.3.0] – 2026-10-24 – Bevásárlólista, saját recept és az első dokumentált telepítés

Az 1. lépcső okt. 22-i mérföldköve: a készlettől a főzésen át a bevásárlólistáig végig működő folyamat, saját recepttel, 20 induló recepttel, és egy tiszta környezetben kipróbált telepítési leírás. Részletek és bizonyítékok: [test_report.md](../04_quality/test_report.md) (P11–P20), [manual_tests.md](../04_quality/manual_tests.md), [P-16 – P-20](../07_ai/prompt_log.md).

### Hozzáadva
- Bevásárlólista (US-5): kézi felvétel mennyiséggel vagy anélkül, összevonás azonos hozzávalónál, kipipálás, törlés (P12, P16).
- Bevásárlójavaslat indokkal és mennyiséggel: elfogyott tételből és a minimumszint alá csökkent készletből; „Nem kell” elutasítás, amelyet új tétel felold (P14, P15, P19); egyidejű fogyásnál pontosan egy javaslat ([V-35](../07_ai/verification_log.md), P20).
- A recept és a főzés bekötése: „Bevásárlólistára” a hiányból az ajánlásban és a főzés előnézetében (P11, P13); a közben fogyott készlet kiemelése; összegző mondat a főzés után keletkezett javaslatokról.
- Saját recept (US-3): létrehozás a háztartás saját hozzávalójával is, piszkozattal; bármely recept archiválása a háztartásban (kikerül az ajánlásból, új főzése `RECIPE_ARCHIVED`) (P17, P18).
- Saját hozzávaló (`POST /ingredients`), névütközés-ellenőrzéssel ([ADR-0003](../02_architecture/adr/0003-kanonikus-hozzavalo-lista.md)).
- Bővített induló adatok: 20 saját szövegű recept és 157 hozzávaló ([V-43](../07_ai/verification_log.md)).
- Telepítési és üzemeltetési leírás ([deploy_runbook.md](../05_security_ops/deploy_runbook.md)): mentés, frissítés, visszaállás, három incidens; tiszta környezetben kipróbálva, a klóntól a `/health`-ig 1 perc 26 másodperc ([V-52](../07_ai/verification_log.md), MT-02).
- Minőségi és biztonsági dokumentáció: kézi tesztjegyzőkönyv, UAT-terv, megfeleltetési táblázat, fenyegetésmodell, adatkezelés és licencek ([V-53](../07_ai/verification_log.md)), C4 komponensnézet.
- Ellenséges integrációs tesztek a bevásárlólistához, a saját recepthez és az archiváláshoz.

### Módosítva
- Az adatbázis portja csak a gépről érhető el (`127.0.0.1`).
- A projekt licence MIT ([LICENSE](../../LICENSE)).
- Vite 8.3.5 biztonsági frissítés ([V-51](../07_ai/verification_log.md)).
- A hibamodell hivatkozása RFC 9457, amely az RFC 7807-et felváltotta; a formátum nem változott ([V-56](../07_ai/verification_log.md)).

### Ismert korlátok
- A kipipált bevásárlólista-tételből nincs automatikus készletbevitel.
- Metrikák nincsenek (CAP-10 *Partial*); a felhasználói kipróbálás (UAT) okt. 26-án indul, a visszaállás próbája (MT-04) a kiadás után.
- Ha egy recept archiválása és első főzése pontosan egyszerre fut, a főzés még átmehet ([api.md](../03_design/api.md)).
- Az ajánlás lapozás nélkül adja vissza az összes illeszkedő receptet.

## [0.2.0] – 2026-10-11 – Készlet, ajánlás és főzés

Az 1. lépcső okt. 16-i mérföldköve: működő készletkezelés és ajánlás–főzés folyamat öt saját recepttel, kézzel ellenőrzött mennyiségekkel. Részletek és bizonyítékok: [test_report.md](../04_quality/test_report.md) (P1–P10), [P-15](../07_ai/prompt_log.md).

### Hozzáadva
- Készlet (US-1): rögzítés, szerkesztés, csökkentés okkal, törlés; becsült lejárat 14 kategóriából ([V-18](../07_ai/verification_log.md)); keresés, kategória- és „hamarosan lejáró” szűrő; alapegységű tárolás ([ADR-0002](../02_architecture/adr/0002-fix-atvalthato-mertekegysegek.md)); csak hozzáfűzhető készletmozgás-napló; optimista zárolás `xmin`-nel ([ADR-0008](../02_architecture/adr/0008-konkurencia-es-idempotencia.md)).
- Induló hozzávaló-lista (36) és 5 saját szövegű recept seed-adatként ([ADR-0003](../02_architecture/adr/0003-kanonikus-hozzavalo-lista.md), [ADR-0005](../02_architecture/adr/0005-postgresql-ef-core-migraciok.md)).
- „Mit főzzek?” (US-3): elkészíthető és majdnem elkészíthető receptek indoklással és „van / kell” hiánnyal; determinisztikus rangsor magyar névsorral.
- Főzés (US-4 alapút): előnézet adagszám-skálázással és FEFO-felosztással; szerkeszthető felhasznált mennyiség, élő hiány; idempotens megerősítés kérésazonosítóval, `INSUFFICIENT_STOCK`, konkurens főzések kezelése; összegzés az elfogyott hozzávalókkal.
- Felület: navigáció, hash-alapú útvonalak, fókuszkezelés, 360 px-es nézet.
- Scalar API-felület fejlesztői környezetben ([V-27](../07_ai/verification_log.md)).
- Ellenséges integrációs tesztek a készlethez és a főzéshez; kézzel számolt ellenőrző példák (P1–P10).

### Ismert korlátok
- Okt. 23-ig: bevásárlólista és bevásárlójavaslat (US-5); a főzésnél a hiány bevásárlólistára tétele és a közben változott készlet kiemelése; saját recept és archiválás; saját hozzávaló.
- Az ajánlás lapozás nélkül adja vissza az összes illeszkedő receptet.
- A „ma” a budapesti naptári nap ([V-23](../07_ai/verification_log.md)).

## [0.1.0] – 2026-10-04 – Walking skeleton

Végponttól végpontig futó rendszer üzleti funkció nélkül. Részletek és bizonyítékok: [test_report.md](../04_quality/test_report.md), [P-13](../07_ai/prompt_log.md).

### Hozzáadva
- Clean Architecture rétegek (Domain, Application, Infrastructure, Api) rétegszabály-tesztekkel ([ADR-0004](../02_architecture/adr/0004-clean-architecture-retegek.md)).
- PostgreSQL 18 EF Core 10-zel, első migráció (`InitialIdentityAndHousehold`), külön migrator-szolgáltatás ([ADR-0005](../02_architecture/adr/0005-postgresql-ef-core-migraciok.md)).
- Regisztráció, bejelentkezés, kijelentkezés cookie-alapú sessionnel (ASP.NET Core Identity): antiforgery, fiókzárolás, IP-alapú rate limit, kijelentkezéskor minden session visszavonása ([ADR-0006](../02_architecture/adr/0006-cookie-auth-identity.md)).
- REST API `/api/v1` alatt, RFC 7807 ProblemDetails stabil hibakódokkal és magyar üzenetekkel, build közben generált OpenAPI-leírás ([ADR-0007](../02_architecture/adr/0007-rest-api-hibamodell.md)).
- Strukturált JSON-naplózás Seriloggal, szerver által generált `correlationId`, `/health` adatbázis-ellenőrzéssel ([ADR-0011](../02_architecture/adr/0011-serilog-strukturalt-naplozas.md)).
- React 19 + TypeScript SPA: bejelentkezés, regisztráció, üres készlet; az Api szolgálja ki ugyanarról az originről.
- Docker Compose stack (`db`, `migrator`, `api`), Data Protection kulcsok volume-on.
- GitHub Actions CI: secret-szkennelés, build, formázás, lint, unit-, integrációs (Testcontainers) és e2e (Playwright) tesztek, OpenAPI-szerződés, függőség-sérülékenység; dependabot; branch-védelem a `develop` és `main` ágon.

### Ismert korlátok
- Nincs még üzleti funkció (készlet, receptek, főzés, bevásárlólista, AI-bevitel, chat).
- A háztartások közötti adatelkülönítés tesztje (S-2) az első háztartáshoz kötött végponttal (US-1) készül.
- A Data Protection kulcsok titkosítatlanul vannak a volume-on ([V-14](../07_ai/verification_log.md)).
