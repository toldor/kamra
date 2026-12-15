# AI Ellenőrzési Napló

Ha az AI biztonsági, teljesítménybeli, helyességi vagy licencelési állítást tesz, ide kerül egy bejegyzés (lásd `AGENTS.md` 10. pont).

## Formátum

```
### V-XX – [állítás rövid leírása]
- **Dátum:** ÉÉÉÉ-HH-NN
- **Állítás:** ...
- **Kockázat:** Alacsony / Közepes / Magas
- **Ellenőrzési módszer:** ...
- **Eredmény:** ...
- **Következtetés:** ...
```

---

### V-01 – A termék megkülönböztető értéke a meglévő appokhoz képest
- **Dátum:** 2026-09-26
- **Állítás:** A vision.md értékajánlatához az AI (Claude Code) két megkülönböztető állítást javasolt: (1) a versenytársak fotóval, vonalkóddal, blokkszkenneléssel vagy tételenkénti listával dolgoznak, nálunk viszont egy szabad szöveges, magyar mondat több tételt, mennyiséget és lejáratot tartalmazhat; (2) a determinisztikus, indoklással ellátott receptajánlás a meglévő appokban nincs meg.
- **Kockázat:** Magas. A bíráló egy keresés után megcáfolhatja a termék fő pozicionálását, ez pedig az egész vision hitelességét rontja.
- **Ellenőrzési módszer:** Forrásellenőrzés: webkeresés és a versenytársak saját oldalainak, illetve összehasonlító cikkeinek átnézése (Samsung Food, KitchenPal, NoWaste.ai, SuperCook, Pantryfy, Recipy, Pantry Vault AI).
- **Eredmény:** **FAIL.** (1) A szabad szöveges, több tételes bevitel létezik: a [Pantry Vault AI](https://github.com/hardijain26/pantry_vault_ai) README-je szerint *„paste a shopping list and Gemini splits it into items with quantities and expiry dates”*, a [Pantryfy](https://www.pantryfy.ai/blog/best-pantry-inventory-apps) pedig szabad szöveges bevitelt ír. (2) Az átlátható ajánlásra és a magyar nyelvre vonatkozó állítás negatív állítás („más appban nincs”), amit nem lehet ellenőrizni. Mellékeredmény: a lejárat szerint rangsorolt receptajánlás és a főzés utáni levonás a [Samsung Food](https://support.samsungfood.com/hc/en-us/articles/30251599415956-How-to-Search-for-Recipes-Using-Your-Available-Ingredients)-ban is megvan, ezért ezt már korábban sem állítottuk egyedinek.
- **Következtetés:** A „meglévő alkalmazásokhoz képest” rész kikerült a [vision.md](../01_product/vision.md)-ből. Az értékajánlat csak a felhasználó jelenlegi helyzetéhez (státusz quo) mér, a G3 guardrail szövegét is ehhez igazítottuk. Tanulság: az AI által javasolt „csak nálunk van” típusú állítás alapból gyanús. Versenytárs-összehasonlítást csak funkciónkénti, forrásolt táblázatban teszünk, egyediséget nem állítunk.

### V-02 – Háztartási élelmiszer-pazarlási adatok a vision problémaleírásához
- **Dátum:** 2026-09-24
- **Állítás:** Az AI (Claude Code) a vision.md problémaleírásához számszerű adatot javasolt: egy magyar háztartásban fejenként évi 60,7 kg élelmiszer-hulladék keletkezik, ebből 20,8 kg elkerülhető, a fő okok a megfeledkezés és a túlvásárlás; az uniós háztartási átlag 69 kg/fő.
- **Kockázat:** Közepes. Téves vagy forrás nélküli szám a vision hitelességét rontja, és sérti az evidence-szabályt.
- **Ellenőrzési módszer:** Forrásellenőrzés az elsődleges forrásokon: NÉBIH Maradék nélkül program közleménye (2025-ös mérés, megjelent 2026-06-29) és az Eurostat 2023-as adatközlése.
- **Eredmény:** **PASS.** [NÉBIH](https://portal.nebih.gov.hu/-/mennyi-elelmiszerhulladek-keletkezik-a-haztartasokban-a-nebih-felmeresebol-kiderul): 60,7 kg/fő/év, ebből 20,8 kg/fő/év (34,3%) elkerülhető; minta: 151 háztartás; a kidobás okai: *„megfeledkezünk róluk, túl sokat vásárlunk, vagy a szükségesnél nagyobb mennyiséget készítünk el”*. [Eurostat](https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20251016-2): a háztartások 69 kg/fő élelmiszer-hulladékot termeltek 2023-ban.
- **Következtetés:** Az adatok forrásmegjelöléssel kerültek a [vision.md](../01_product/vision.md) problémaleírásába. A harmadik okot (túl sok elkészített étel) a termék nem célozza, ezért a vision csak az első kettőre épít.

### V-03 – A Definition of Done követelmény-küszöbei (Gemini konzulensi felülvizsgálat)
- **Dátum:** 2026-09-27
- **Állítás:** A Gemini (P-06) szerint a scope_contract DoD-ja pontlevonást kockáztat: (1) 5 helyett legalább 8 ADR kell; (2) a verification logban legalább 3 tesztet eredményező és 2 mérésen/PoC-n alapuló bejegyzés kell (2 és 1 helyett); (3) a capability map kötelezően 5 oszlopos, Value/Productization kategóriával.
- **Kockázat:** Magas. Ha igaz, a DoD teljesítése mellett is pontveszteség érné a C és a H kategóriában; ha hamis, feleslegesen nő a scope.
- **Ellenőrzési módszer:** Forrásellenőrzés a v1.2 követelmény-dokumentumban (Claude Code, szövegkereséssel).
- **Eredmény:** **PASS.** (1) 5.3.3 fejezet: *„Minimum 8 ADR a kritikus döntésekhez”*, és a scorecard is 8 ADR-t pontoz (a 3.E fejezet minimuma 5). (2) A scorecard H sora: *„legalább 10 verifikáció, ebből minimum 3 teszttel és 2 méréssel/PoC-val”* (a 3.J fejezet 2-t és 1-et ír; a scorecard a szigorúbb). (3) 3.C fejezet, a kötelező oszlopok: Capability, Kategória (Value/Productization), Evidence, Teszt, Státusz (Done/Partial/Planned), legalább 3 Value és 3 Productization sorral.
- **Következtetés:** A [scope_contract.md](../01_product/scope_contract.md) DoD-ja 8 ADR-re és 3/2 verifikációs arányra módosult; a [capability_map.md](../01_product/capability_map.md) az 5 oszlopos szerkezetre állt át 6 Productization-sorral. Tanulság: a követelmény-dokumentum fejezetei és a scorecard eltérhetnek; mindig a szigorúbbat vesszük.

### V-04 – „Fiktív” modellnevek az AI-dokumentációban (Gemini audit)
- **Dátum:** 2026-09-28
- **Állítás:** A Gemini dokumentációs auditja szerint az ai_manifest.md és a prompt_log.md nem létező, kitalált modellneveket tartalmaz (`claude-sonnet-4-6`, `claude-opus-5-5`), és ezeket 2024-es azonosítókra (például `claude-3-5-sonnet-20241022`) kellene cserélni.
- **Kockázat:** Közepes. Ha a nevek tényleg hamisak, az AI-dokumentáció hiteltelen; ha a javaslatot vakon elfogadjuk, épp így kerülne hamis adat a manifestbe.
- **Ellenőrzési módszer:** Összevetés a Claude Code munkamenet által jelentett, ténylegesen használt modellazonosítóval (a P-02–P-05 munkamenetek `claude-opus-5-5` modellen futottak; a P-01 munkamenet a `claude-sonnet-4-6` azonosítót jelentette).
- **Eredmény:** **FAIL** (az audit állítása hibás). A két azonosító valós, a munkamenetek ténylegesen ezeken a modelleken futottak. A reviewer tudása a modell-kiadásokról elavult, és a javasolt csere a saját „ne találj ki” szabályát sértette volna meg.
- **Következtetés:** A modellnevek változatlanok maradnak. Tanulság: a reviewer AI állításai is ellenőrizendők; a keresztvalidáció eltérése nem jelenti automatikusan, hogy a reviewernek van igaza. A modellverziókat a futtató eszköz által jelentett azonosító alapján rögzítjük, nem egy másik modell tudása alapján.

### V-05 – A quality_attributes.md tervezetének konzisztenciája (GitHub Copilot review)
- **Dátum:** 2026-10-02
- **Állítás:** A GitHub Copilot (gpt-5.6-luna) reviewja szerint a Claude Code által készített quality_attributes.md tervezetben öt pont pontosítandó: (1) az S-2 „végpontok 100%-a” végpontleltár nélkül nem mérhető; (2) az S-1 „legkésőbb 31 mp” nem következik a 15 mp + egy újrapróbálás szabályból, mert nem definiált, hogy a 15 mp próbálkozásonként vagy a teljes műveletre értendő; (3) a QA-4 „nem vész el levonás” célértéke korai, mert a konkurenciakezelés nyitott; (4) az ajánlás-végpont p95 ≤ 300 ms célértéke nem szerepel a scope-ban és a metrics.md-ben, mégis meglévő követelményként van hivatkozva; (5) a ≥ 80% lefedettség nem bizonyít karbantarthatóságot, a reflexiós rétegszabály-teszt pedig nincs elfogadott megoldásként rögzítve.
- **Kockázat:** Közepes. Pontatlan mérőszám vagy forrás mellett a scenario nem igazolható, és a bíráló a C kategóriában kifogásolhatja; a téves pontok vak elfogadása viszont feleslegesen bővítené a dokumentumot.
- **Ellenőrzési módszer:** Összevetés a tervezettel, a [scope_contract.md](../01_product/scope_contract.md) (US-2, US-4, Külső API), a [metrics.md](../01_product/metrics.md), a prompt log P-06, P-10, P-11 bejegyzései és a kikérdezés döntései (Q3, Q5–Q7) alapján (Claude Code).
- **Eredmény:** **Vegyes.** (1) Részben PASS: a viszonyítási alap hiányzott, de leltár már van (api.md, mcp_tools.md). (2) PASS: a „próbálkozásonként” sem a tervezetben, sem a scope_contractban nem volt kiírva. (3) FAIL: a QA az elvárást rögzíti, a mechanizmust az ADR; a nyitott kérdés csak a mechanizmus volt, és mindkét jelölt teljesíti az elvárást. (4) Részben PASS: a forrásoszlop félrevezető volt, a mérési módszer viszont már szerepelt az S-3-ban. (5) Részben PASS: a reflexiós tesztet a kikérdezés Q7-ben elfogadtuk (a reviewer ezt nem láthatta), a lefedettség azonban valóban csak tesztelhetőséget támaszt alá.
- **Következtetés:** A [quality_attributes.md](../02_architecture/quality_attributes.md)-ben az S-2 mérőszáma az api.md és a mcp_tools.md leltárára hivatkozik; a 15 mp próbálkozásonkénti értelmezése a quality_attributes.md-be és a scope_contract.md-be is bekerült; a QA-5 forrása új elvárásként jelölt; a QA-6 neve „Modularitás és tesztelhetőség” lett. A QA-4 változatlan. Tanulság: a reviewer csak a fájlokat látja, a munkamenetben hozott, még le nem írt döntéseket nem, ezért a review előtt a döntéseket rögzíteni kell.

### V-06 – Minimális jelszóhossz a NIST szerint (Gemini vak trianguláció)
- **Dátum:** 2026-10-02
- **Állítás:** Az authentikációs döntés vak triangulációjában az Antigravity (Gemini 3.1 Pro) a NIST modern irányelveire hivatkozva legalább 8 karakteres jelszót javasolt, összetételi szabályok nélkül.
- **Kockázat:** Közepes. Ha a 8 karakteres minimum kerül be, a jelszószabály egy már nem érvényes szabványváltozatra hivatkozna, és a G kategóriában (security) a bíráló kifogásolhatja.
- **Ellenőrzési módszer:** Forrásellenőrzés a NIST SP 800-63B-4 hivatalos szövegében (Claude Code, webkeresés).
- **Eredmény:** **FAIL** (részben). Az összetételi szabályok tilalma helyes, a hossz nem: a [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) szerint egyfaktoros jelszónál *„a minimum of 15 characters in length”* kötelező; a 8 karakteres minimum csak többfaktoros hitelesítés részeként használt jelszóra vonatkozik. A 8 karakter a szabvány korábbi változatának szabálya.
- **Következtetés:** Az [ADR-0006](../02_architecture/adr/0006-cookie-auth-identity.md) jelszószabálya marad legalább 15 karakter, összetételi szabályok nélkül. Tanulság: a reviewer szabvány- és verzióállításai is elavultak lehetnek (lásd V-04); szabványra hivatkozó javaslatot a szabvány aktuális szövegével vetünk össze.

### V-07 – A FluentAssertions 8.x licence nem Apache-2.0 (walking skeleton tesztcsomagjai)
- **Dátum:** 2026-10-03
- **Állítás:** A walking skeleton tervezésekor a Claude Code azt állította, hogy az AGENTS.md-ben megnevezett FluentAssertions a 8.0-tól kereskedelmi (Xceed) licencű, a 7.x pedig még Apache-2.0, ezért a 7.x rögzítését javasolta.
- **Kockázat:** Közepes. Ha a 8.x kerül be, a projekt olyan licencű függőséget használ, amely kereskedelmi célra fizetős; ez a G kategóriában (licenc) kifogásolható, és a későbbi felhasználást korlátozza.
- **Ellenőrzési módszer:** Forrásellenőrzés: az [Inedo cikke a licencváltásról](https://blog.inedo.com/proget/fluent-assertions-license-changes), a [FluentAssertions 8.3.0 NuGet licencoldala](https://packages.nuget.org/packages/FluentAssertions/8.3.0/License), valamint a 7.2.0 és a 7.2.2 csomag nuspec fájljának `license` mezője a NuGet API-ból (Claude Code).
- **Eredmény:** **PASS.** A 8.x az Xceed Community License Agreement for Non-Commercial Use alá tartozik, kereskedelmi használatra fizetős licenc kell; a 7.2.0 és a 7.2.2 nuspec-je `Apache-2.0` licenckifejezést tartalmaz.
- **Következtetés:** A [Directory.Packages.props](../../Directory.Packages.props) a FluentAssertionst `[7.2.2,8.0)` tartománnyal rögzíti, így véletlen frissítés sem emelheti 8.x-re. Az AGENTS.md stacktáblája változatlan.

### V-08 – A `global.json` `test.runner` beállítása „hallucinált” (Gemini szakasz-review)
- **Dátum:** 2026-10-03
- **Állítás:** A walking skeleton S1 szakaszának reviewjában az Antigravity (Gemini 3.1 Pro) a `global.json` `"test": { "runner": "Microsoft.Testing.Platform" }` csomópontját vélhetően hallucináltnak nevezte, és helyette a `<TestingPlatformDotnetTestSupport>` MSBuild-tulajdonságot javasolta (a .NET 8/9 tudására hivatkozva, elavultsági figyelmeztetéssel).
- **Kockázat:** Közepes. Ha elfogadjuk, a `dotnet test` a .NET 10 SDK-n nem futtatja az xUnit v3 teszteket.
- **Ellenőrzési módszer:** Forrásellenőrzés ([Microsoft Learn – unit testing with dotnet test](https://learn.microsoft.com/nb-no/dotnet/core/testing/unit-testing-with-dotnet-test), [.NET blog](https://devblogs.microsoft.com/dotnet/?p=57713)) és kísérlet (Claude Code).
- **Eredmény:** **FAIL.** A .NET 10 SDK-ban a `TestingPlatformDotnetTestSupport` elavult, a `global.json` `test.runner` a dokumentált mód. A beállítás nélkül a `dotnet test` „Testing with VSTest target is no longer supported by Microsoft.Testing.Platform on .NET 10 SDK and later” hibával leáll, vele a 4 teszt zöld.
- **Következtetés:** A [global.json](../../global.json) változatlan. Tanulság: a reviewer keretrendszer-verziós állítását kísérlettel ellenőrizzük (vö. V-04, V-06).

### V-09 – Az adatbázis-hiba részletei alapból nem kerülnek a kivételbe (Npgsql)
- **Dátum:** 2026-10-03
- **Állítás:** A Claude Code az ADR-0011-ben és az S2 Gemini-reviewjának szétválogatásában azt állította, hogy az Npgsql a PostgreSQL-hibák részleteit (amelyekben sor- és mezőértékek, így személyes adat is lehet) alapból nem teszi a kivételbe, csak az `Include Error Detail` kapcsolati beállítással; ezért elég ezt (és az EF Core `EnableSensitiveDataLogging`-ot) kikapcsolva tartani, külön napló-tisztító nem kell.
- **Kockázat:** Közepes. Ha nem igaz, egy egyedi index megsértésekor (például foglalt e-mail-cím) az e-mail-cím a váratlan kivétel üzenetével a naplóba kerülhet, ami sérti az AGENTS.md 5. és 7. pontját.
- **Ellenőrzési módszer:** Forrásellenőrzés: [Npgsql – Connection String Parameters](https://www.npgsql.org/doc/connection-string-parameters) (Claude Code, webkeresés).
- **Eredmény:** **PASS.** A dokumentáció szerint az `Include Error Detail` bekapcsolásakor kerülnek a részletek a `PostgresException.Detail`-be, és ezek „can contain sensitive data”; az alapértelmezés `false`.
- **Következtetés:** A [DependencyInjection.cs](../../src/backend/KamraApp.Infrastructure/DependencyInjection.cs) egyik beállítást sem kapcsolja be, a szabály az [ADR-0011](../02_architecture/adr/0011-serilog-strukturalt-naplozas.md) „Figyelni kell” részében szerepel. A foglalt e-mail esetét a kód amúgy is kezelt `EMAIL_ALREADY_REGISTERED` hibává alakítja, így az nem jut el a váratlan-kivétel naplóig.

### V-10 – A fiókzárolás párhuzamos kérésekkel nem kerülhető meg (ellenséges teszt)
- **Dátum:** 2026-10-03
- **Állítás:** Az [ADR-0006](../02_architecture/adr/0006-cookie-auth-identity.md) és a Claude Code implementációja szerint az ASP.NET Core Identity lockoutja (5 sikertelen próbálkozás → 5 perc) megvédi a fiókot a jelszópróbálgatástól; a soros teszt ezt igazolta is.
- **Kockázat:** Magas. Ha a küszöb megkerülhető, a lockout nem véd a brute force ellen, csak az IP-alapú rate limit marad.
- **Ellenőrzési módszer:** Ellenséges teszt: az Antigravity (Gemini 3.1 Pro) által írt `Lockout_threshold_is_enforced_under_concurrent_requests_and_is_case_insensitive` ([AdversarialAuthTests.cs](../../tests/KamraApp.Integration.Tests/AdversarialAuthTests.cs)) 10 párhuzamos hibás bejelentkezést küld egy bejelentkezett kliensről; diagnózis ideiglenes próbatesztekkel (Claude Code).
- **Eredmény:** **FAIL**, két okkal. (1) Mind a 10 válasz 401 volt, és utána a 11. sem zárolt: a cookie security-stamp ellenőrzése a kérés elején betöltötte a felhasználót a kérés DbContextjébe, a bejelentkezés ezt az elavult példányt kapta vissza, és a számláló frissítése optimista ütközés miatt csendben elveszett. (2) A friss olvasás után is elbukott a teszt zár nélkül: valódi párhuzamosságnál az Identity számlálónövelései elvesznek (ezt a zár ideiglenes kivételével igazoltuk).
- **Következtetés:** Az [IdentityService.cs](../../src/backend/KamraApp.Infrastructure/Identity/IdentityService.cs) a jelszó-ellenőrzést egy folyamaton belüli zár mögött futtatja, és előtte üríti a DbContext követett entitásait; a teszt zöld (háromszor egymás után). Korlát (`ponytail:` komment): egy Api-példányra érvényes; több példánynál adatbázis-szintű atomikus számlálás kellene. Tanulság: a soros teszt zöld volt, a hibát csak a párhuzamos, ellenséges teszt mutatta meg.

### V-11 – A kijelentkezés utáni régi cookie érvényes marad (ellenséges teszt)
- **Dátum:** 2026-10-03
- **Állítás:** Az [ADR-0006](../02_architecture/adr/0006-cookie-auth-identity.md) maradó kockázatként rögzítette, hogy a kijelentkezés csak az adott eszközön törli a cookie-t, egy ellopott cookie a lejáratig érvényes.
- **Kockázat:** Közepes. Egy ellopott cookie-val a támadó a felhasználó kijelentkezése után is hozzáfér a háztartás adataihoz, legfeljebb 14 napig.
- **Ellenőrzési módszer:** Ellenséges teszt: `Reusing_a_cookie_after_logout_is_rejected` ([AdversarialAuthTests.cs](../../tests/KamraApp.Integration.Tests/AdversarialAuthTests.cs)), amely a regisztrációkor kapott cookie-t a kijelentkezés után egy másik kliensről küldi vissza.
- **Eredmény:** **FAIL** (a dokumentált viselkedés szerint): a régi cookie-val a `/auth/me` 200-at adott.
- **Következtetés:** A fejlesztő a kockázat csökkentése mellett döntött: a kijelentkezés új security stampet ad (`UpdateSecurityStampAsync`), és a cookie-t minden kérésnél a stamp alapján ellenőrizzük (`SecurityStampValidatorOptions.ValidationInterval = 0`), így a kijelentkezés minden eszközön érvényteleníti a sessiont. Ára kérésenként egy felhasználó-lekérdezés. Az ADR-0006 Consequences szakasza dátummal kiegészítve; a teszt zöld.

### V-12 – Az antiforgery cookie `Secure = Always` beállítása biztonságosabb (hibás AI-javaslat)
- **Dátum:** 2026-10-03
- **Állítás:** Az S3 elő-reviewjának szétválogatásában a Claude Code javasolta (J1), hogy az antiforgery cookie is kapjon `SecurePolicy = Always`-t, mint a session-cookie; a fejlesztő jóváhagyta, és a 43 integrációs teszt zöld maradt.
- **Kockázat:** Magas (működés). Ha a beállítás hibás, a sima HTTP-n futó telepítésben (helyi Docker Compose) senki nem tud bejelentkezni vagy regisztrálni.
- **Ellenőrzési módszer:** Az S4 Playwright e2e tesztje ([auth.spec.ts](../../tests/e2e/auth.spec.ts)) valódi Chrome-ban, `http://localhost`-on; az Api naplójának elemzése.
- **Eredmény:** **FAIL.** Minden e2e futás elbukott: az ASP.NET Core antiforgery-rendszere `SecurePolicy = Always` mellett szerveroldalon elutasítja a tokenkiadást nem-HTTPS kérésnél („the current request is not an SSL request”), így a `GET /auth/antiforgery` 500-at adott. Az integrációs tesztek ezt nem láthatták, mert HTTPS-címmel futnak.
- **Következtetés:** Az antiforgery cookie visszakerült a keretrendszer alapértelmezésére (`SameAsRequest`: HTTPS alatt Secure), a [AuthenticationSetup.cs](../../src/backend/KamraApp.Api/Auth/AuthenticationSetup.cs) kommentje rögzíti az okot; új integrációs teszt (`Antiforgery_token_is_issued_over_plain_http`) és a 4 e2e futás zöld. Tanulság: a biztonsági „szigorítást” a valódi telepítési környezetben (HTTP, böngésző) is ellenőrizni kell; a HTTPS-es tesztkliens elfedte a hibát.

### V-13 – A `Secure` session-cookie `http://localhost`-on is működik a böngészőben
- **Dátum:** 2026-10-03
- **Állítás:** A walking skeleton tervezésekor a Claude Code azt állította, hogy a `Secure` jelzésű session-cookie-t a böngészők `http://localhost`-on is elfogadják (a localhost biztonságos kontextusnak számít), ezért a helyi, HTTP-s Docker Compose telepítéshez nem kell TLS.
- **Kockázat:** Magas (működés). Ha nem igaz, a helyi telepítésben a bejelentkezés után a cookie nem kerül vissza, és a felhasználó azonnal kijelentkezettnek látszik.
- **Ellenőrzési módszer:** Teszt: a Playwright e2e ([auth.spec.ts](../../tests/e2e/auth.spec.ts)) Chromiumban, `http://localhost:5083`-on: regisztráció, oldal-újratöltés után is bejelentkezett állapot, kijelentkezés, bejelentkezés (asztali és 360 px-es nézet).
- **Eredmény:** **PASS.** Mind a 4 futás zöld; a session az újratöltés után is megmaradt.
- **Következtetés:** A helyi telepítés HTTP-n marad. Korlát: a böngészők ezt csak a `localhost`-ra engedik; más gépnévvel vagy IP-címmel elért telepítéshez TLS kell (a deploy runbookban rögzítendő).

### V-14 – A bejelentkezés túléli az api konténer újraindítását (Data Protection kulcsok volume-on)
- **Dátum:** 2026-10-04
- **Állítás:** Az [ADR-0006](../02_architecture/adr/0006-cookie-auth-identity.md) szerint a Data Protection kulcsok (a cookie és az antiforgery token titkosítása) Docker volume-on vannak, ezért az api konténer újraindítása, deployja vagy rollbackje nem jelentkezteti ki a felhasználókat. A nem-root `app` felhasználó miatt a Claude Code a `/keys` mappát az image-ben előre létrehozta az `app` tulajdonában, hogy az új named volume írható legyen.
- **Kockázat:** Közepes. Ha nem igaz, minden újraindítás kijelentkezteti a felhasználókat (G2 megtartás), és a régi antiforgery tokenek érvénytelenek lesznek.
- **Ellenőrzési módszer:** PoC a Docker Compose stacken (Claude Code): Playwright-szkripttel regisztráció, `docker compose restart api`, oldal-újratöltés; a `/keys` tartalmának és az api naplójának ellenőrzése.
- **Eredmény:** **PASS.** Újraindítás után a felhasználó bejelentkezve maradt; a `/keys`-ben egy kulcsfájl van az `app` tulajdonában, és újraindításkor nem generálódott új kulcs. (Egy első próbaszkript hamis negatív eredményt adott, mert az újratöltés után nem várta meg az oldal betöltését; ezt javítottuk.)
- **Következtetés:** A [Dockerfile](../../Dockerfile) és a [docker-compose.yml](../../docker-compose.yml) beállítása marad. Maradó kockázat: a kulcsok titkosítatlan XML-ként vannak a volume-on (a keretrendszer erre figyelmeztet: „No XML encryptor configured”); a volume-hoz hozzáférő ember a cookie-kat visszafejtheti. A threat modelbe kerül.

### V-15 – A repóban nincs titok (secret hygiene)
- **Dátum:** 2026-10-04
- **Állítás:** A walking skeleton végén a Claude Code azt állította, hogy a repóban (a teljes git-historyban is) nincs token, jelszó vagy API-kulcs: a titkok csak a gitignore-olt `.env`-ben vannak, a `.env.example` és a kód csak helykitöltőket és szándékos, nem valódi tesztértékeket tartalmaz.
- **Kockázat:** Magas. A v1.2 szerint a repóban talált titok miatt a leadás elfogadhatatlan a javításig (kapufeltétel).
- **Ellenőrzési módszer:** (1) [gitleaks](https://github.com/gitleaks/gitleaks) v8.30.1 a push előtt a 36 új commitra, majd a teljes historyra (56 commit); (2) kézi ellenőrzés: követett titok-jellegű fájlok (`.env`, `appsettings.Development.json`, kulcsfájlok), jelszó- és kulcsmintázatok a hozzáadott sorokban, helyi útvonalak és személyes adat a diffben (Claude Code); (3) a GitHub Secret Protection és Push protection bekapcsolása ([képernyőkép](../assets/secret-protection.png)); (4) a CI `secrets` jobja minden pushnál a teljes historyt szkenneli ([ci.yml](../../.github/workflows/ci.yml)).
- **Eredmény:** **PASS.** gitleaks: „no leaks found” (36, illetve 56 commit). A jelszómintázatok mind kódra (mezőnevek, validáció) vagy szándékos tesztértékre mutatnak: a `Password=hunter2` egy csali, amelynek a hibaválaszból való hiányát teszt ellenőrzi; a `correct horse battery staple` tesztjelszó. A `.env` és az `appsettings.Development.json` a `.gitignore` szerint kimarad.
- **Következtetés:** A secret hygiene három rétegű: helyi ellenőrzés push előtt, GitHub push protection (ismert szolgáltatói kulcsminták), gitleaks a CI-ban (a teljes history minden pushnál; a `develop`/`main` ágon kötelező check a `protect-develop-main` rulesetben). Korlát: a gitleaks és a GitHub is mintázat-alapú; egy egyedi, ismert formátum nélküli jelszót csak a kézi review fog meg.

### V-16 – Friss klónból 15 percen belül elindul (QA-7)
- **Dátum:** 2026-10-04
- **Állítás:** A [quality_attributes.md](../02_architecture/quality_attributes.md) QA-7 és a v1.2 futtathatósági kapufeltétele szerint a rendszer tiszta gépen, a README alapján, `docker compose up` paranccsal 15 percen belül elindul.
- **Kockázat:** Magas. Ha nem teljesül, a v1.2 szerint a pontszám plafonja 40.
- **Ellenőrzési módszer:** Mérés (Claude Code, Windows 11, Docker Desktop 29.4): `git clone` a GitHubról egy üres ideiglenes mappába → `cp .env.example .env` → `docker compose build --no-cache --pull` → `docker compose up -d` → időmérés a `/health` első 200-as válaszáig; utána a Playwright regisztrációs e2e tesztje a mért stack ellen.
- **Eredmény:** **PASS.** Klónozás 2 mp, cache nélküli build 114 mp, a `/health` 200 a kezdéstől számítva **122 mp** alatt; a regisztráció → üres készlet e2e teszt zöld. Korlát: az alap-image-ek (`dotnet/sdk:10.0`, `dotnet/aspnet:10.0`, `node:24-alpine`, `postgres:18`) a gépen már korábban le voltak töltve, így a mérés nem tartalmazza az első letöltést; ez a hálózati sávszélességtől függően néhány perccel növelheti az időt, ami a 15 perces kereten belül marad.
- **Következtetés:** A README „Gyors indítás” lépései változatlanok. A leadás előtti végső ellenőrzést egy másik, tiszta gépen (vagy a bíráló környezetéhez hasonló környezetben) érdemes megismételni.

### V-17 – Üres `AllowedUserNameCharacters` minden felhasználónevet elutasít (Copilot PR-review)
- **Dátum:** 2026-10-04
- **Állítás:** A walking skeleton PR-jának GitHub Copilot reviewja (lite) magas súlyossággal azt állította, hogy az ASP.NET Core Identity `User.AllowedUserNameCharacters = ""` beállítása egy üres engedélylista, ezért minden nem üres felhasználónevet (így az e-mail-címet is) elutasít, és a regisztráció nem működik.
- **Kockázat:** Magas. Ha igaz, senki nem tud regisztrálni.
- **Ellenőrzési módszer:** Az Identity `UserValidator` forráskódja (a karakterellenőrzés csak akkor fut, ha a lista nem üres: `!string.IsNullOrEmpty(manager.Options.User.AllowedUserNameCharacters)`) és a meglévő tesztek: a regisztrációs integrációs tesztek ([AuthTests.cs](../../tests/KamraApp.Integration.Tests/AuthTests.cs)), az unicode- és határérték-ellenséges teszt ([AdversarialAuthTests.cs](../../tests/KamraApp.Integration.Tests/AdversarialAuthTests.cs)) és a böngészős e2e ([auth.spec.ts](../../tests/e2e/auth.spec.ts)), mind valódi regisztrációval (Claude Code).
- **Eredmény:** **FAIL.** Az üres lista kikapcsolja a karakterkorlátozást; a regisztráció működik, minden említett teszt zöld (CI is).
- **Következtetés:** A beállítás marad (az e-mail formátumát a use case validálja, [AuthRequests.cs](../../src/backend/KamraApp.Application/Auth/AuthRequests.cs)). Tanulság: a review ugyanabban a körben két valós hibát is talált (folyamatszintű zár, eldobott security-stamp eredmény), de egy magabiztosan téves „High” megállapítást is tett; a súlyosság nem helyettesíti a forrás- vagy tesztellenőrzést.

### V-18 – A kategóriák alapértelmezett eltarthatósága forrásból (USDA FoodKeeper)
- **Dátum:** 2026-10-08
- **Állítás:** A Claude Code a becsült lejárathoz 14 kategóriát és napértékeket javasolt a USDA FSIS FoodKeeper adataiból, azzal a szabállyal, hogy a napérték a kategória jellemző termékei FoodKeeper-minimumai közül a legkisebb ([data_model.md](../03_design/data_model.md), Kategórialista).
- **Kockázat:** Közepes. A túl késői becslés miatt a felhasználó későn veszi észre a romló tételt (G1 pazarolt arány), és a becslés igazolt eltarthatóságnak tűnhet.
- **Ellenőrzési módszer:** A hivatalos `foodkeeper.json` letöltése „Access Denied” választ adott, ezért a FoodKeeper XLS GitHub-tükrét ([FoodKeeperResearch](https://github.com/BrandonChenze/FoodKeeperResearch), adatverzió 108, 662 termék) szkript dolgozta fel; a kategóriák jellemző termékeinek tartományait egyenként kigyűjtöttem. Szúrópróba a hivatalos FSIS hűtési táblázattal ([FoodSafety.gov](https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts)): darált hús 1–2 nap, steak 3–5 nap, héjas tojás 3–5 hét, bontott felvágott 3–5 nap (Claude Code).
- **Eredmény:** **PASS.** A szúrópróba négy értéke egyezik a tükörrel; a napértékek a táblázatban szereplő termékekből a szabály szerint visszaszámolhatók.
- **Következtetés:** A napértékek forrással a data_model.md-ben vannak. Korlátok: a tükör a 108-as adatverzió, nem a legfrissebb hivatalos fájl; a FoodKeeper amerikai termékekre és tárolási szokásokra készült (például a kifli helyett a bagel a közelítés); a tejnél és a tejfölnél a FoodKeeper a csomagon lévő dátumot tekinti mérvadónak, ezért a felület a csomag dátumának megadására biztat. A becsült lejárat szervezési segédadat, nem igazolt eltarthatóság.

### V-19 – Az `xmin` háttérműveletekre is változik (vak trianguláció, ADR-0008)
- **Dátum:** 2026-10-08
- **Állítás:** Az ADR-0008 vak triangulációjában az Antigravity (Gemini 3.1 Pro) azt állította, hogy a PostgreSQL `xmin` rendszeroszlopa „bármilyen (akár háttérbeli, technikai) módosításra” változik, ezért optimista zárolási tokenként indokolatlan 409-et okozhat, és helyette saját `Version` oszlopot javasolt.
- **Kockázat:** Közepes. Ha igaz, a két fül elleni védelem véletlenszerűen elutasítana jogos módosításokat; ha téves és elfogadjuk, felesleges oszlop és kézi verzióléptetés kerül a kódba.
- **Ellenőrzési módszer:** Hivatalos dokumentáció (Claude Code): a [PostgreSQL 18 – Routine Vacuuming](https://www.postgresql.org/docs/18/routine-vacuuming.html) szerint a 9.4 előtti verziókban a fagyasztás felülírta az `xmin`-t, „az újabb verziók csak egy jelzőbitet állítanak, megőrizve a sor eredeti `xmin`-jét”; az [Npgsql EF Core – Concurrency Tokens](https://www.npgsql.org/efcore/modeling/concurrency.html) az `xmin`-t ajánlja tokennek (`uint` property, `IsRowVersion()`), mert „minden alkalommal frissül, amikor a sor megváltozik”.
- **Eredmény:** **FAIL.** A háttérbeli VACUUM/fagyasztás PostgreSQL 9.4 óta nem változtatja az `xmin` látható értékét; az `xmin` csak a sor `UPDATE`-jére változik, vagyis pontosan akkor, amikor egy saját `Version` oszlopot is léptetni kellene. A reviewer által említett `UseXminAsConcurrencyToken` helyett a dokumentáció a `uint` + `IsRowVersion()` formát mutatja.
- **Következtetés:** Az ADR-0008 az `xmin`-t használja; a saját `Version` oszlop az Alternatives 1. pontjába került. A reviewer másik eltérő javaslatát (optimista zárolás a főzésnél is) elfogadtam. Korlát: az ellenőrzés dokumentáción alapul; a megvalósítást az ADR-0008 integrációs tesztje (elavult verzióval küldött szerkesztés → 409) igazolja.

### V-20 – A `coverlet.MTP` lefedettségi küszöbe (dokumentáció vs. mérés)
- **Dátum:** 2026-10-09
- **Állítás:** A coverlet hivatalos dokumentációja ([Coverlet.MTP.Integration.md](https://github.com/coverlet-coverage/coverlet/blob/master/Documentation/Coverlet.MTP.Integration.md)) szerint a Microsoft Testing Platform-bővítmény elfogadja a `--coverlet-threshold` kapcsolót, de a küszöb érvényesítése „még nem támogatott”; erre alapozva a Claude Code először saját Cobertura-feldolgozó szkriptet tervezett a CI-kapuhoz.
- **Kockázat:** Közepes. Ha a küszöb nem érvényesül, a „Domain + Application ≥ 80%” DoD-kapu csak papíron létezik; ha érvényesül, a saját szkript felesleges kód.
- **Ellenőrzési módszer:** PoC-mérés a projektben használt `coverlet.MTP` 10.1.0-val (Claude Code, helyben): `dotnet test --project tests/KamraApp.Unit.Tests --coverlet --coverlet-output-format cobertura --coverlet-include "[KamraApp.Domain]*" --coverlet-include "[KamraApp.Application]*" --coverlet-threshold <N> --coverlet-threshold-type line`, N = 80 és N = 95, a kilépési kód és a Cobertura-riport csomagonkénti `line-rate` értéke (Domain 1,0, Application 0,889).
- **Eredmény:** **FAIL** (a dokumentáció állítására). N = 80-nál a futás sikeres, N = 95-nél „Failed!” 14-es kilépési kóddal, miközben mind a 24 teszt zöld; szűrő nélkül már 1%-os küszöb is elbukik, mert az Infrastructure lefedettsége 0%. A küszöb tehát a 10.1.0-ban érvényesül, a dokumentáció elavult.
- **Következtetés:** A CI a beépített kapcsolókkal érvényesíti a kaput, saját szkript nélkül ([ci.yml](../../.github/workflows/ci.yml), [test_strategy.md](../04_quality/test_strategy.md)). Korlát: a 14-es kilépési kód nem mondja meg, melyik csomag bukott el; ehhez a feltöltött Cobertura-riportot kell megnézni. Tanulság: a hivatalos dokumentáció is lehet elavult, a verziófüggő állítást mérni kell.

### V-21 – A főzéskérés tételverziók nélkül „vak” (kapu-review, ADR-0008)
- **Dátum:** 2026-10-09
- **Állítás:** A B1 kapu-reviewjában az Antigravity (Gemini 3.1 Pro) kritikus súlyossággal azt állította, hogy mivel a `POST /cookings` kérés nem tartalmazza az érintett készlettételek verzióját, a szerver nem tudja észlelni a közbeni állapotváltozást, ezért a „két fülből indított műveletnél nem vész el változás” követelmény csak részben teljesül; javaslata a tételverziók elküldése.
- **Kockázat:** Magas. Ha igaz, a főzés felülírhat egy másik fülön mentett változást (QA-4).
- **Ellenőrzési módszer:** Az ADR-0008 mechanizmusának végigvezetése a lehetséges közbeékelődésekre (Claude Code): a szerver a főzés tranzakcióján belül olvassa be a tételeket, és a mentést az `xmin` védi az olvasás és az írás között; a kliens hozzávalónként erősít meg mennyiséget (US-4), a FEFO-felosztás a friss készleten történik. Megvizsgált esetek: másik fül csökkenti az egyik tételt (elégtelen → `INSUFFICIENT_STOCK`, elegendő → helyes levonás a friss értékből), másik fül a szerver olvasása után módosít (`PANTRY_ITEM_MODIFIED`), másik fül új tételt vesz fel (a FEFO a friss készletből számol; a javasolt verziólista ezt nem is fogná meg).
- **Eredmény:** **FAIL** a „vak szerver, elvesző változás” állításra: elveszett módosítás egyik esetben sem keletkezik. Valós rész: az ADR nem mondta ki, hogy a megerősítés hozzávalónként, nem készlettételenként történik; ez pótolva (ADR-0008, 2. pont és Alternatives 7). A gyakorlati bizonyítékot az ADR-0008 Verification integrációs tesztje (két egyidejű főzés) adja az implementációval.
- **Következtetés:** A kérés nem kap tételverziókat. Ugyanez a review egy valós hiányt is talált (a bevásárlójavaslat egyidejű elfogadása és elutasítása), ez az ADR-0008 4. pontjába került. Tanulság: a súlyosság itt is túlzó volt; a mechanizmust lépésenként kell végigvezetni, nem a mezőlistából következtetni.

### V-22 – Null-mennyiség a bevásárlólista upsertjében (Copilot PR-review)
- **Dátum:** 2026-10-09
- **Állítás:** A B1 PR GitHub Copilot-reviewja azt állította, hogy ha egy elfogyott-javaslatból `Quantity = null` listatétel keletkezik, akkor az azonos hozzávaló későbbi, ismert mennyiségű felvétele az összeadó upsertben (`Quantity = Quantity + excluded.Quantity`) elvész, mert a PostgreSQL-ben a null-lal végzett összeadás null.
- **Kockázat:** Magas. A felhasználó által megadott mennyiség csendben eltűnne a bevásárlólistáról.
- **Ellenőrzési módszer:** Mérés PostgreSQL 18.6-on (`postgres:18` image, ugyanaz, mint a Compose-ban és a Testcontainersben; Claude Code): `SELECT (NULL::numeric + 5) IS NULL` → `t`; a `numeric_add` függvény `proisstrict = t` (null bemenetre null az eredmény); a javasolt `CASE WHEN mindkettő null THEN NULL ELSE COALESCE(a,0) + COALESCE(b,0) END` kifejezés `NULL` és 5 esetén 5-öt ad. A `COALESCE` viselkedése: [PostgreSQL 18 – Conditional Expressions](https://www.postgresql.org/docs/18/functions-conditional.html) („az első nem null argumentumát adja vissza”).
- **Eredmény:** **PASS.** A null + ismert összeadás null; a sima összeadó upsert valóban elvesztené az ismert mennyiséget.
- **Következtetés:** A data_model.md rögzíti az összevonási szabályt (ismert + ismert = összeg; ismeretlen + ismert = ismert; ismeretlen + ismeretlen = ismeretlen), az ADR-0008 5. pontja erre hivatkozik; integrációs teszt mindkét beszúrási sorrendre a US-5-tel készül.

### V-23 – A „ma” Budapest szerint a konténerben is számolható (időzóna-adat)
- **Dátum:** 2026-10-10
- **Állítás:** Az AI (az 1. lépcső tervének Q4 döntésénél) azt állította, hogy a `Europe/Budapest` IANA-időzóna a futtató `mcr.microsoft.com/dotnet/aspnet:10.0` image-ben és a Windows-os fejlesztői gépen is feloldható, így a „ma” (hamarosan lejáró, becsült lejárat) gépfüggetlenül, fix időzónával számolható.
- **Kockázat:** Közepes. Hiányzó időzóna-adatnál a `TimeZoneInfo.FindSystemTimeZoneById` kivételt dob; UTC-re visszaesve éjfél és 1–2 óra között rossz napot kapnánk.
- **Ellenőrzési módszer:** Mérés (Claude Code): `docker run --rm --entrypoint ls mcr.microsoft.com/dotnet/aspnet:10.0 -l /usr/share/zoneinfo/Europe/Budapest` → a fájl létezik (az image Ubuntu 24.04.5 LTS-alapú). Teszt: `Today_is_the_calendar_day_in_Budapest` ([ExpiryTests.cs](../../tests/KamraApp.Unit.Tests/ExpiryTests.cs); UTC okt. 9. 23:30 → okt. 10., dec. 31. 23:30 UTC → jan. 1., nyári és téli idő) Windowson és a Linuxos CI-runneren ([run 38069303341](https://github.com/toldor/kamra/actions/runs/38069303341)).
- **Eredmény:** **PASS.**
- **Következtetés:** A „ma” egyetlen helyen számolódik ([Today.cs](../../src/backend/KamraApp.Application/Common/Today.cs)); az egy időzóna korlátja a [data_model.md](../03_design/data_model.md) ismert hiányosságai között szerepel.

### V-24 – A `numeric(12,3)` oszlop kerekít és túlcsordul (elő-review)
- **Dátum:** 2026-10-10
- **Állítás:** Az S1 elő-reviewja (Claude Code `/code-review`, spec-tengely) azt állította, hogy a Domain bármilyen decimalt elfogad, a PostgreSQL viszont a `numeric(12,3)` oszlopban a 3. tizedes után kerekít, így a memóriabeli mennyiség és napló eltérhet a tárolttól, és 10^9 fölött a mentés elbukik.
- **Kockázat:** Közepes. A napló-invariáns (mennyiség = a mozgások összege) csendben sérülhetne.
- **Ellenőrzési módszer:** Mérés PostgreSQL 18.6-on (`postgres:18` image, Claude Code): `SELECT 1.2345::numeric(12,3)` → `1.235`; `SELECT 1000000000::numeric(12,3)` → `ERROR: numeric field overflow`. Teszt: `More_than_three_decimals_in_base_units_is_rejected`, `A_quantity_above_the_column_capacity_is_rejected` ([PantryItemTests.cs](../../tests/KamraApp.Unit.Tests/PantryItemTests.cs)).
- **Eredmény:** **PASS.** Az állítás igaz volt; a Domain most alapegységben legfeljebb 3 tizedest és 999 999 999,999-et fogad el.
- **Következtetés:** A korlát a [data_model.md](../03_design/data_model.md) PantryItems szakaszában; a felhasználóbarát validáció (400) a US-1 API-val készül.

### V-25 – A Domain invariáns-kivételei 500-ként érnének el a felhasználóig (Gemini-review)
- **Dátum:** 2026-10-10
- **Állítás:** Az S1 Gemini-reviewja (Antigravity, Gemini 3.1 Pro) azt állította, hogy a Domain `ArgumentException`-jei a későbbi végpontokon kezeletlenül, 500-as hibaként jutnának el a felhasználóig; javaslata saját `DomainException` vagy validáció az Application rétegben.
- **Kockázat:** Közepes. Hibás bemenetre a felhasználó „Váratlan hiba” üzenetet kapna, és a hibaarány torzulna.
- **Ellenőrzési módszer:** Kódvizsgálat (Claude Code): [AppExceptionHandler.cs](../../src/backend/KamraApp.Api/ErrorHandling/AppExceptionHandler.cs) – az `AppException`-ön és a `BadHttpRequestException`-ön kívül minden kivétel 500 `INTERNAL_ERROR`. A reviewer által megadott sor (`PantryItem.cs:219`) nem létezik (a fájl 125 soros), a megállapítás tartalma ettől független.
- **Eredmény:** **PASS.**
- **Következtetés:** A `DomainException` helyett a már tervezett megoldás marad: a használati eset validál a Domain hívása előtt (ADR-0004: validáció az Application rétegben; a Domain nem hivatkozhat az `AppException`-re). A US-1 API negatív integrációs tesztjei minden Domain-invariánsra 400 `VALIDATION_FAILED`-et ellenőriznek.

### V-26 – Az OpenAPI-generátor nem az MVC JSON-beállításait olvassa (mérés)
- **Dátum:** 2026-10-10
- **Állítás:** Az AI az S2 piros fázisában azt feltételezte, hogy a build közben generált `openapi.json` azért írja le a `Unit`/`Category` enumot `integer`-ként, mert a `JsonStringEnumConverter` csak az MVC JSON-beállításaiban (`AddJsonOptions`) szerepel, a `Microsoft.AspNetCore.OpenApi` pedig a minimal API (`Microsoft.AspNetCore.Http.Json.JsonOptions`) beállításait használja; futás közben viszont az MVC stringeket küld.
- **Kockázat:** Közepes. A generált frontend-típusok számot várnának ott, ahol a szerver szöveget küld, és a contract-ellenőrzés ezt nem venné észre.
- **Ellenőrzési módszer:** Mérés (Claude Code) a buildelt `openapi.json`-on: csak `AddJsonOptions`-szel `Unit: {"type":"integer"}`; a `ConfigureHttpJsonOptions` hozzáadása után `Unit: {"enum":["g","dkg","kg","ml","dl","l","db"]}`. Ugyanígy a számkezelés: az alapértelmezett webes beállításokkal az `amount` sémája `number | string` mintával, a `JsonNumberHandling.Strict` után `number`. Futás közben: `"200"` mennyiség → 400 ([PantryApiTests.cs](../../tests/KamraApp.Integration.Tests/PantryApiTests.cs) `Invalid_input_returns_400_not_500`).
- **Eredmény:** **PASS.** A feltételezés igazolódott.
- **Következtetés:** Mindkét JSON-beállítás ugyanazt a konvertert és számkezelést kapja ([Program.cs](../../src/backend/KamraApp.Api/Program.cs)); a CI contract-diffje azóta a string enumokat és a szigorú számokat őrzi.

### V-27 – A Scalar API-felület működik-e a szigorú CSP mellett (mérés)
- **Dátum:** 2026-10-10
- **Állítás:** Az AI (a Q7 döntésénél) azt állította, hogy a `Scalar.AspNetCore` 2.17.14 (MIT, net10.0, NuGet-függőség nélkül) a felületét a csomagba ágyazva, CDN nélkül szolgálja ki, de a beágyazott `<script type="module">` miatt a jelenlegi `default-src 'self'` CSP-vel csak lazítással működik.
- **Kockázat:** Közepes. Túl tág lazítás az egész alkalmazás XSS-védelmét gyengítené; lazítás nélkül a fejlesztői felület nem használható.
- **Ellenőrzési módszer:** Forrás: a letöltött csomag tartalma és XML-dokumentációja (`WithNonce()`: kérésenkénti nonce a `HttpContext.Items`-ben; `DisableDefaultFonts()`: a CDN-betűk kikapcsolása). Mérés (Claude Code): az Api `Development`-ben, a `/scalar/` oldal Chromiumban (Playwright) – (1) csak script-nonce-szal: 7 CSP-sértés (inline stílusok), a felület nem jelenik meg; (2) `style-src 'self' 'unsafe-inline'`-nal, csak a Scalar-oldalon: 0 CSP-sértés, 0 külső kérés, a végpontok megjelennek. Integrációs teszt: az API-válaszok CSP-je `default-src 'self'`, a Scalaré nonce-os, `script-src 'unsafe-inline'` nélkül; `Production`-ben a `/scalar` és az `/openapi/v1.json` 404 ([PantryApiTests.cs](../../tests/KamraApp.Integration.Tests/PantryApiTests.cs), [AdversarialPantryApiTests.cs](../../tests/KamraApp.Integration.Tests/AdversarialPantryApiTests.cs)).
- **Eredmény:** **PASS, korláttal.** A scriptek nonce-szal védettek; az inline stílusokra nonce nem alkalmazható (style-attribútumok), ezért ott `'unsafe-inline'` kell.
- **Következtetés:** A lazítás csak a Scalar-oldal válaszára és csak `Development`-ben érvényes; az ADR-0007 16. alternatívája rögzíti.

### V-28 – Bezárás nélkül megszüntetett modális dialog után elvész a fókusz (Gemini-review)
- **Dátum:** 2026-10-11
- **Állítás:** Az S3 Gemini-reviewja (Antigravity, Gemini 3.1 Pro) azt állította, hogy ha a `<dialog>`-ot (`showModal`) a React a `close()` hívása nélkül távolítja el, a böngésző nem adja vissza a fókuszt a megnyitó „Módosítás” gombra, így a billentyűzetes használat megtörik (ux_flows: „a fókusz mindig látható”). A reviewer súlyossága „Kritikus” volt.
- **Kockázat:** Közepes. A flow billentyűzettel végigvihető, de mentés után a fókusz a lap elejére ugrik.
- **Ellenőrzési módszer:** Mérés valódi böngészőben (Claude Code): Playwright, Chromium, asztali és 360 px-es nézet, Docker Compose stack ellen. A teszt (`returns the focus to the edit button after saving`, [pantry.spec.ts](../../tests/e2e/pantry.spec.ts)) a javítás előtt elbukott (`toBeFocused` – „Received: inactive”); a javítás után (`close()` a dialog eltávolítása előtt, [PantryItemEditor.tsx](../../src/frontend/src/PantryItemEditor.tsx)) három egymás utáni futásban zöld. A jsdom ezt nem tudja ellenőrizni, ezért e2e teszt készült.
- **Eredmény:** **PASS.** Az állítás igaz volt; a súlyosság túlzó (nem akadályozza a használatot).
- **Következtetés:** A szerkesztőablak mentésnél, „Mégse”-nél és közben törölt tételnél is előbb bezárul; törléskor a megnyitó gomb megszűnik, ezért ott a fókusz a lap elejére kerül (ux_flows, Ismert hiányosságok). Megjegyzés: a Spec-elő-review korábban a lecsatoláskori `close()` eltávolítását javasolta; az a hívás amúgy is későn, a dialog eltávolítása után futott volna.

### V-29 – A magyar névsorrend a futtató konténerben is működik (ICU)
- **Dátum:** 2026-10-11
- **Állítás:** Az AI az S4-ben a receptek névsorát magyar kollációval (`StringComparer.Create(CultureInfo.GetCultureInfo("hu-HU"))`) rendezi, és azt állította, hogy ez a futtató `mcr.microsoft.com/dotnet/aspnet:10.0` konténerben is működik, nem csak a fejlesztői gépen.
- **Kockázat:** Közepes. Invariáns globalizációs módban (vagy ICU nélkül) a `hu-HU` kultúra kivételt dob vagy ordinális rendezésre esik vissza, és az „Ágyas” a „Bableves” mögé kerülne.
- **Ellenőrzési módszer:** Mérés (Claude Code): `docker run --rm --entrypoint sh mcr.microsoft.com/dotnet/aspnet:10.0 -c 'ls /usr/lib/x86_64-linux-gnu | grep icu; env | grep GLOBALIZATION'` → `libicudata.so.74`, `libicui18n.so.74`, nincs `DOTNET_SYSTEM_GLOBALIZATION_INVARIANT`. Teszt: `Equal_soon_expiring_counts_rank_by_the_earliest_expiry_then_by_Hungarian_name` ([RecommenderTests.cs](../../tests/KamraApp.Unit.Tests/RecommenderTests.cs)) Windowson és a Linuxos CI-runneren ([run 38138477380](https://github.com/toldor/kamra/actions/runs/38138477380)).
- **Eredmény:** **PASS.**
- **Következtetés:** A magyar névsor a konténerben is érvényes; ha a projekt valaha invariáns globalizációs módra váltana, ez a teszt jelezné.

### V-30 – Egy szabályváltozás után az elkülönítő teszt elvesztette az erejét (Gemini-review)
- **Dátum:** 2026-10-11
- **Állítás:** Az S4 Gemini-reviewja (Antigravity, Gemini 3.1 Pro) azt állította, hogy a `More_soon_expiring_items_used_rank_first_even_against_an_earlier_expiry_and_name` teszt zöld, de nem azt ellenőrzi, amit a neve állít: az E1 javítás (a lejárt tétel nem számít a rangsor 2. kulcsánál) után a versengő recept lejárt tétele már nem ad korábbi dátumot, így a teszt a 2. kulcs szerint is átmenne, az 1. kulcsot nem különíti el.
- **Kockázat:** Közepes. Az 1. kulcs (a felhasznált hamarosan lejáró tételek száma) hibája észrevétlen maradna – ez a pazarlás csökkentésének fő rangsorszabálya.
- **Ellenőrzési módszer:** Mutációs mérés (Claude Code): az 1. kulcsot ideiglenesen kivettük a `Recommender`-ből – a **régi** teszt zöld maradt (igazolva, hogy nem ellenőrizte); a tesztet átírtuk (a versengő recept tétele ma jár le, így a 2. kulcs és a név is őt favorizálja) – az 1. kulcs nélkül az **új** teszt elbukik, vele zöld; a kód visszaállítva.
- **Eredmény:** **PASS.** A reviewer állítása igaz volt; sem az implementáló, sem az elő-review nem vette észre.
- **Következtetés:** Egy szabály módosítása után a szomszédos, ugyanazt a rangsort érintő tesztek elkülönítő erejét is újra kell ellenőrizni; a rangsor-kulcsok tesztjei azóta mutációval igazoltak. A független, más modellel végzett review itt valódi hibát talált a tesztekben (ai_manifest, Munkamódszer).

### V-31 – Az üres GUID kérésazonosító átment a validáción (Gemini-review)
- **Dátum:** 2026-10-11
- **Állítás:** Az S5 Gemini-reviewja (Antigravity, Gemini 3.1 Pro) szerint a `ConfirmCookingRequest.RequestId` `[Required]` attribútuma a `Guid?` típuson csak a null-t szűri, az üres GUID-ot (`00000000-0000-0000-0000-000000000000`) nem.
- **Kockázat:** Közepes. Egy hibás kliens, amely mindig üres azonosítót küld, az első főzés után minden azonos tartalmú főzést csendes ismétlésnek kapna (200 a régi eredménnyel), **levonás nélkül**; eltérő tartalomnál pedig `IDEMPOTENCY_CONFLICT`-ot.
- **Ellenőrzési módszer:** Teszt (Claude Code): új eset az `Invalid_input_is_rejected_with_a_field_error_and_nothing_is_saved` theoryban (`requestId: Guid.Empty`, [CookingUseCaseTests.cs](../../tests/KamraApp.Unit.Tests/CookingUseCaseTests.cs)) – a javítás előtt piros, az elutasítás (`RequestIdMessage`) után zöld; [CI run 38163897618](https://github.com/toldor/kamra/actions/runs/38163897618).
- **Eredmény:** **PASS.**
- **Következtetés:** A `[Required]` egy `Guid?` mezőn csak a hiányt szűri; ahol az azonosító tartalma számít (idempotencia), az üres értéket külön kell elutasítani. A többi végponton az üres azonosító nem létező erőforrásra mutat (404), ott nincs ilyen kockázat.

### V-32 – A kg-os recept alapértelmezett mennyiségét a szerver elutasította (Claude spec-review)
- **Dátum:** 2026-10-11
- **Állítás:** Az S5 `/code-review` spec-ügynöke (Claude Code subagent) szerint a `Units.FromBase` nem kerekít, így kg-os receptnél és 12,5 g készletnél az előnézet alapértelmezett felhasznált mennyisége 0,0125 kg; a megerősítés validációja viszont legfeljebb 3 tizedest fogadott el a recept egységében, ezért az alapértelmezett út is 400-zal bukott volna (a seedben a burgonya kg-ban van).
- **Kockázat:** Közepes. A felhasználó a felkínált értékkel sem tudná rögzíteni a főzést; ha felfelé kerekít, `INSUFFICIENT_STOCK`-ot kap.
- **Ellenőrzési módszer:** Mutációs mérés (Claude Code): a javítás (a pontosság ellenőrzése alapegységben, a recept betöltése után) mellé két új teszt került – [CookingUseCaseTests.cs](../../tests/KamraApp.Unit.Tests/CookingUseCaseTests.cs) (`The_preview_default_in_kg_from_grams_in_stock_is_accepted_as_it_is`) és [CookingApiTests.cs](../../tests/KamraApp.Integration.Tests/CookingApiTests.cs) (`The_preview_default_from_finer_stock_than_the_recipe_unit_can_be_confirmed`); a régi validációt ideiglenesen visszaállítva mindkettő piros, a javítással zöld.
- **Eredmény:** **PASS.**
- **Következtetés:** A pontossági szabályt a tárolás egységében (alapegység, `numeric(12,3)`, ADR-0002, V-24) kell megfogalmazni, nem a megjelenítés egységében. A kódolás közben ezt sem az implementáló, sem a tesztek nem vették észre; a spec szerinti review a valós adatkombinációt (kg-os recept, grammos készlet) végigkövetve találta meg.

### V-33 – Az adatbázis névsora nem a magyar ábécé (Gemini PR-review)
- **Dátum:** 2026-10-11
- **Állítás:** A PR-review (Antigravity, Gemini 3.1 Pro) szerint a hozzávaló- és a készletlista az adatbázisban (`OrderBy(Name)`) a PostgreSQL alapértelmezett kollációjával rendeződik, amelyben „az ékezetes karakterek a Z után” állnak, míg a memóriabeli listák a magyar `Collation.Hungarian` szerint.
- **Kockázat:** Alacsony. A felhasználó ugyanazokat a neveket különböző képernyőkön eltérő sorrendben látná.
- **Ellenőrzési módszer:** Mérés (Claude Code) egy friss `postgres:18` konténerben: `SELECT datcollate, datlocprovider FROM pg_database` → `en_US.utf8`, `c` (libc). Ugyanaz a névlista `ORDER BY n`-nel: *„ágy, Alma, ananász, …, olaj, őrölt pirospaprika, ostya, uborka, üdítő, …”*; `COLLATE "hu-x-icu"`-val: *„…, olaj, ostya, őrölt pirospaprika, uborka, üdítő, …”*.
- **Eredmény:** **Részben PASS.** Az eltérés valós: a magyarban az ö/ő és az ü/ű külön betű, az `en_US` az o és az u változatának tekinti őket. Az indoklás viszont téves: az `en_US.utf8` az ékezetes betűket nem a Z után, hanem az alapbetű mellé rendezi (az „ágy” az „Alma” előtt van).
- **Következtetés:** A felhasználónak szóló névsort egy helyen, az Application rétegben, a Domain kollációjával rendezzük (`ListIngredients`, `ListPantryItems`); a repositoryk nem rendeznek. Tesztek: [PantryUseCaseTests.cs](../../tests/KamraApp.Unit.Tests/PantryUseCaseTests.cs) (*olaj, ostya, őrölt pirospaprika*), a javítás előtt pirosak; [CI run 38174181800](https://github.com/toldor/kamra/actions/runs/38174181800).

### V-34 – A kis- és nagybetű nem változtat a magyar betűrendi helyen (Gemini PR-review)
- **Dátum:** 2026-10-11
- **Állítás:** A PR-review szerint a `Collation.Hungarian` `ignoreCase: false` beállítása miatt a nagy kezdőbetű megváltoztatná a nevek természetes betűrendi helyét, ezért `ignoreCase: true` kellene.
- **Kockázat:** Alacsony. Ha igaz lenne, a nagybetűs receptnevek a kisbetűsek elé vagy mögé csoportosulnának.
- **Ellenőrzési módszer:** Mérés (Claude Code, F#-szkript a `StringComparer.Create(CultureInfo.GetCultureInfo("hu-HU"), false)` összehasonlítóval): a „Paprikás krumpli, lecsó, Bableves, almás pite, Ágyas, Túrós csusza, ostya, őrölt pirospaprika” lista rendezve *„Ágyas, almás pite, Bableves, lecsó, ostya, őrölt pirospaprika, Paprikás krumpli, Túrós csusza”*; `Compare("alma", "Banán")` = −1.
- **Eredmény:** **FAIL.** A nyelvi összehasonlítás a kis- és nagybetűt csak harmadlagos különbségként, holtversenynél veszi figyelembe; a betűrendi helyet nem változtatja meg.
- **Következtetés:** Nincs változtatás. A reviewer nyelvi rendezésről szóló állítását is mérni kell, mert a kultúra-alapú összehasonlítás nem bájtsorrend.

### V-35 – Az egyidejű fogyás elnyelheti a bevásárlójavaslatot (saját tervezés)
- **Dátum:** 2026-10-17
- **Állítás:** READ COMMITTED mellett ha ugyanannak a hozzávalónak két utolsó tételét két kérés egyszerre fogyasztja el, mindkettő a másik tételt még meglévőnek látja, és egyik sem hoz létre bevásárlójavaslatot (write skew); a hozzávalónkénti tranzakciós zár ([ADR-0008](../02_architecture/adr/0008-konkurencia-es-idempotencia.md) 6. pont) ezt kizárja.
- **Kockázat:** Közepes. A javaslat csendben elmaradna, a lista nem tükrözné a valós hiányt.
- **Ellenőrzési módszer:** Teszt és mutáció: a P20 (két tétel egyidejű 0-ra csökkentése, ötször, [ShoppingListApiTests.cs](../../tests/KamraApp.Integration.Tests/ShoppingListApiTests.cs)) a zárral zöld, a zár SQL-jének eltávolításával piros.
- **Eredmény:** **PASS.**
- **Következtetés:** A zár marad; a P20 a regressziós teszt.

### V-36 – Az ismételt elfogadás nem bájtra azonos választ adott (saját teszt)
- **Dátum:** 2026-10-17
- **Állítás:** Az ismételt elfogadás a [ADR-0008](../02_architecture/adr/0008-konkurencia-es-idempotencia.md) szerint az első válasszal azonos törzset ad.
- **Kockázat:** Alacsony. Eltérő ismételt válasz megtörné az idempotencia ígéretét.
- **Ellenőrzési módszer:** Integrációs teszt: az első válasz a memóriából (`200`), az ismétlés az adatbázisból (`200.000`, `numeric(12,3)`) épült.
- **Eredmény:** **FAIL.** Javítva: a válasz mennyisége normalizált (záró nullák nélkül); a spec-review után az elfogadás 204 lett, így törzs sincs.
- **Következtetés:** Az ismételt kérés válaszát mindig ugyanabból a forrásból vagy normalizálva kell építeni.

### V-37 – A nullázható enum a közös OpenAPI-sémát is nullázhatóvá tette (mérés)
- **Dátum:** 2026-10-17
- **Állítás:** A bevásárlólista-válasz nullázható `Unit?` mezője csak a saját mezőjét teszi nullázhatóvá.
- **Kockázat:** Közepes. A generált frontend-típusokban minden egységmező nullázható lenne.
- **Ellenőrzési módszer:** Mérés: a generált `openapi.json` közös `Unit` sémája `null`-t kapott az enum értékei közé; a `npm run lint` (`tsc`) a `PantryItemForm.tsx`-ben hibát jelzett.
- **Eredmény:** **FAIL.** Javítva: a nem kötelező mennyiség a válaszban `{ value, unit }` objektum (`AmountResponse`), így a `Unit` séma változatlan.
- **Következtetés:** Nullázható enumot a válaszban kerülünk; a frontend-típusok újragenerálása minden API-változás után kapu.

### V-38 – „SQL-injekció az advisory lockban” (Claude Sonnet 4.6, Antigravity-review)
- **Dátum:** 2026-10-17
- **Állítás:** A reviewer szerint az `IngredientLocks` kulcsa „előre összerakott stringként szó szerint bekerül az SQL-be”, ezért kritikus SQL-injekció.
- **Kockázat:** Ha igaz lenne, magas (AGENTS.md 7. pont).
- **Ellenőrzési módszer:** Forrás és kód: az EF Core [SQL Queries – Passing parameters](https://learn.microsoft.com/en-us/ef/core/querying/sql-queries#passing-parameters) szerint a `FormattableString` minden lyuka `DbParameter`-ré alakul; az `IngredientLocks.cs`-ben a kulcs C#-változó, amely lyukként (`{key}`) kerül a lekérdezésbe, és két Guidból áll.
- **Eredmény:** **FAIL** (téves állítás).
- **Következtetés:** Nincs változtatás. A „Kritikus” címke nem bizonyíték.

### V-39 – A T1-review további téves állításai (Claude Sonnet 4.6)
- **Dátum:** 2026-10-17
- **Állítás:** A főzés „before” összege a levonás után számolódik; hiányzik a párhuzamos elfogadás/elutasítás, a kettős felvétel és a háztartásközi teszt; a javasolt mennyiség alapegységben jelenik meg.
- **Kockázat:** Közepes, ha igazak lennének.
- **Ellenőrzési módszer:** Kód (`ConfirmCooking.cs`: a `ToDictionary` a `Cooking.Create` előtt fut) és a meglévő tesztek (P13; `ShoppingListApiTests` párhuzamos és háztartásközi tesztjei; unit teszt dl-re).
- **Eredmény:** **FAIL** mind. A review egyetlen valós pontja (nyitott „minimumszint alatti” javaslat törölt minimum mellett mennyiség nélkül) javítva, teszttel.
- **Következtetés:** A reviewer állításait a kódon kell ellenőrizni, nem a diff összefoglalóján.

### V-40 – Ellenséges bevásárlólista-tesztek (Claude Sonnet 4.6, Antigravity)
- **Dátum:** 2026-10-17
- **Állítás:** A US-5 ellenáll az ismétlésnek, a versenynek, a határértékeknek, a kiváltás kijátszásának és a hibaválasz-szivárgásnak.
- **Kockázat:** Magas, ha nem állna ellen (adatkonzisztencia, információszivárgás).
- **Ellenőrzési módszer:** Teszt: 8 ellenséges integrációs teszt; 7 érvényes és zöld ([AdversarialShoppingListApiTests.cs](../../tests/KamraApp.Integration.Tests/AdversarialShoppingListApiTests.cs)), 1 érvénytelen (a közös rendszer-hozzávaló minimumának „törlésére” 404-et várt; háztartásonkénti minimumnál a 204 a helyes), nem felvéve.
- **Eredmény:** **PASS** a kódra.
- **Következtetés:** Új határeset (pontosan 100 000) és szivárgás-ellenőrzés került a tesztek közé.

### V-41 – A formázó teszteket törölt (saját folyamathiba)
- **Dátum:** 2026-10-17
- **Állítás:** A `dotnet format` csak formáz.
- **Kockázat:** Magas. Tesztek csendben eltűnhetnek.
- **Ellenőrzési módszer:** Tesztszám-összevetés: két új teszt mellett a unit tesztek száma 293-ról 291-re csökkent; a diff szerint egy szintaktikailag hibás fájlon (az `unchecked` kulcsszó változónévként) négy tesztmetódus tűnt el.
- **Eredmény:** **FAIL.** A fájl a HEAD-ből helyreállítva, a módosítás újra alkalmazva; minden eltávolított metódus ellenőrizve.
- **Következtetés:** Formázás csak forduló kódon; a tesztszámot minden futás után összevetjük az előzővel.

### V-42 – A spec-review két valós eltérése (Claude Code, spec-review)
- **Dátum:** 2026-10-17
- **Állítás:** Az ismételt elfogadás törölt sor után 404-et ad; a listatétel `{ checked }` PUT-ja törli a mennyiséget.
- **Kockázat:** Közepes. Az idempotencia ígérete sérül; kipipáláskor elveszne a mennyiség.
- **Ellenőrzési módszer:** Kód és teszt (a P13 csak azért volt zöld, mert a teszt újraküldte a mennyiséget).
- **Eredmény:** **PASS** (mindkettő valós). Javítva: az elfogadás 204, az ismétlés is (D-R1); a mennyiség nélküli PUT megtartja a mennyiséget (D-R3); mindkettő teszttel, mutációval ellenőrizve.
- **Következtetés:** A spec-review a teszt-hiányt is megfogta: a teszt az implementáció hibáját kerülte meg.

### V-43 – Az induló receptek saját szövegűek, a mennyiségek reálisak (az MI írta)
- **Dátum:** 2026-10-17
- **Állítás:** A 15 új induló recept elkészítési szövege saját, nem másolt; a mennyiségek 4 adagra reálisak; a 121 új hozzávaló neve, dimenziója és kategóriája helyes; az új receptek nem változtatják meg a kézzel számolt példák eredményét.
- **Kockázat:** Közepes. Másolt szöveg licenckérdést, hibás mennyiség rossz ajánlást és levonást okozna.
- **Ellenőrzési módszer:** A fejlesztő a tervezetet soronként átnézte, és változtatás nélkül jóváhagyta (`kamra_seed_atnezes.md`, 2026-10-17); a beépítés szkripttel, közvetlenül ebből a táblázatból történt, és a spec-review szkripttel karakterre egyezőnek találta. Automatizált teszt: minden receptben van nem alap hozzávaló, az adagszám 1 és 100 közé esik, a név egyedi, a lista mérete a vállalás szerinti ([SeedDataTests.cs](../../tests/KamraApp.Unit.Tests/SeedDataTests.cs)); a P5 és a P7 integrációs tesztje a bővített seeden is pontosan ugyanazt a „majdnem elkészíthető” listát adja.
- **Eredmény:** **PASS**, egy javítással: a tervezet „Tervezési szempontok” pontja azt állította, hogy egyik új recept sem „majdnem elkészíthető” a P1–P10 egyik készletéhez képest sem; a T4 spec-reviewja megmutatta, hogy a **Rizibizi** a rántotta-készlethez (tojás, vaj) képest az (2 hozzávaló hiányzik). Ez a készlet csak főzési példa (P3), ajánlási teszt nem használja, így eredmény nem változik. A fejlesztő döntése: a recept marad, az állítás a P5/P7 készletekre szűkült.
- **Következtetés:** Az AI által írt adatnál a saját tervezési állítást is ellenőrizni kell (itt a spec-review szkriptje tette meg); a védőháló a P5 és a P7 pontos listájú tesztje.

### V-44 – Az e2e két saját hibát talált a bevásárlólista felületén (Claude Code)
- **Dátum:** 2026-10-18
- **Állítás:** A bevásárlólista oldal kész: a Vitest-tesztek (72/72) zöldek.
- **Kockázat:** Közepes. A boltban a felhasználó azt látja, hogy a pipa nem marad meg, ezért újra kattint.
- **Ellenőrzési módszer:** E2E valódi böngészőben (`shopping.spec.ts`, P13), elkülönített stacken; utána regressziós Vitest-tesztek és mutáció.
- **Eredmény:** **FAIL**, két hibával.
  - (1) A jelölőnégyzet vezérelt volt, ezért a mentés válaszáig visszaugrott üresre („Clicking the checkbox did not change its state”). A Vitest nem vette észre, mert a végállapotra várt. Javítás: optimista pipa, sikertelen mentésnél visszaáll; két regressziós teszt (azonnal látszik; hálózati hibánál visszaáll), mutációval ellenőrizve.
  - (2) A javítás után a saját e2e-tesztem nem várt a mentésre, és a `page.reload()` hideg szervernél megszakította a `PUT`-ot. Javítás: a teszt a `PUT` válaszát várja meg; az API hideg újraindítása után 3 × 16/16.
- **Következtetés:** A komponensteszt az azonnali visszajelzést nem bizonyítja; ehhez az e2e és egy kattintás utáni, várakozás nélküli ellenőrzés kell. Optimista felületnél az e2e-nek a kérés végét kell megvárnia, nem a látható állapotot.

### V-45 – A T2 kódreviewja (Claude Code `/code-review`, Claude Opus 5.5)
- **Dátum:** 2026-10-18
- **Állítás:** A reviewer szerint
  - a fókusz elvész, amikor a megnyomott gomb eltűnik;
  - a sikerüzenet nem olvasódik fel;
  - a főzésnél a mennyiség duplán kerülhet a listára;
  - a gombok a frissítés vége előtt újra aktívak;
  - üzleti logika van a komponensekben.
- **Kockázat:** Közepes. Akadálymentesség és duplikált listatétel; azonos modellcsaládú reviewer, ezért a függetlenség gyenge.
- **Ellenőrzési módszer:** Minden állítás a kódon és forrással (ux_flows a11y, K10, AGENTS.md 3. pont); a valósaknál regressziós teszt a javítás előtt (piros), utána mutáció (14/14 elbukott).
- **Eredmény:** **PASS** a valós megállapításokra (fókusz, élő régió, duplikálás, `busy`, `keepUsed`, minimum-súgó, üres minimummennyiség); az „üzleti logika a komponensben” **téves** (meglévő számítás kiemelése, illetve a K1-ben jóváhagyott kliensvezérlés). Két jóváhagyott eltérés a spectől maradt (az azonosító ellenőrzése a P11-ben; a picker interfésze a lint-szabály miatt). Három új felhasználói szöveg jóváhagyással.
- **Következtetés:** A két tengely itt is mást talált: a Standards az akadálymentességet, a Spec a K10-et és a versenyhelyzetet. Az akadálymentességi állításokat (például hogy egy élő régió felolvasódik-e) a Vitest csak a DOM szintjén igazolja; a képernyőolvasós kézi próba a T5 kézi tesztjeibe kerül.

### V-46 – Saját hibák a T3-ban: a sémateszt, a várakozás és a 360 px (Claude Code)
- **Dátum:** 2026-10-23
- **Állítás:** A T3 tesztjei és felülete készen állnak: a piros fázis után az implementációval minden teszt zöld lesz.
- **Kockázat:** Közepes. Egy rossz teszt hamis biztonságot ad; a kilógó mező mobilon nehezen használható.
- **Ellenőrzési módszer:** Teljes futás minden szinten; e2e valódi böngészőben 360 px-en; szkript a kilógó elemekre; a képernyőkép átnézése.
- **Eredmény:** **FAIL**, négy saját hibával.
  - (1) A migráció sématesztje a `pg_constraint` minden sorát várta, de a PostgreSQL 18 a `NOT NULL` megkötéseket is ott tartja. Javítás: a lekérdezés a kulcsokra szűkül; az ellenőrzött tartalom (PK, CASCADE, NO ACTION) nem változott.
  - (2) Három Vitest-teszt a hozzávalósort az űrlap betöltése előtt kereste. Javítás: előbb megvárják az űrlapot.
  - (3) Az e2e kimutatta, hogy 360 px-en a hozzávalósor 8 px-szel kilógott: a `fieldset` alapértelmezett `min-width: min-content`-je, margója és térköze. A Vitest ezt nem látja (jsdom). Javítás CSS-sel; utána a szkript 0 kilógó elemet talált, az e2e 18/18.
  - (4) A képernyőképen a sorok címkéje a mező mellé került, és az elkészítés gépírásos betűvel jelent meg. Javítás CSS-sel.
- **Következtetés:** A sématesztet az adatbázis tényleges verzióján kell megírni. A mobil elrendezést csak az e2e és a képernyőkép mutatja meg, ezért a képernyőkép átnézése az ellenőrzés része, nem csak dokumentáció.

### V-47 – A T3 kódreviewja (Claude Code `/code-review`, Claude Opus 5.5)
- **Dátum:** 2026-10-23
- **Állítás:** A reviewer szerint
  - archivált receptnél a megerősítés hibája után az űrlap aktív marad, link nélkül;
  - az „Új hozzávaló” mérési módjának hibája és a recept szintű hiba nincs mezőhöz kötve;
  - a kis űrlap nyitásakor és zárásakor elvész a fókusz;
  - az élő régió már az első rendereléskor tartalmazza az értesítést;
  - két port van aggregátumonként, ami az AGENTS.md „aggregate-level repository interfaces” szabályába ütközhet.
- **Kockázat:** Közepes. Akadálymentesség és egy félrevezető hibaállapot; azonos modellcsaládú reviewer.
- **Ellenőrzési módszer:** Minden állítás a kódon és forrással (ux_flows a11y, AGENTS.md 63. sor); a valósaknál regressziós teszt a javítás előtt (7, mind piros).
- **Eredmény:** **PASS** a valós megállapításokra (C1, S1, S2, S3, S5, S7). Az S9-nél a két port marad (nincs generikus repository, a meglévő fake-ek érintetlenek; indok a kódkommentben), a „Válassz…” felirat jóváhagyva. Az S5-höz nincs Vitest-teszt, mert a jsdom nem mutatja meg, felolvas-e a képernyőolvasó; kódolvasással ellenőrizve.
- **Következtetés:** A Spec-tengely olyan hibát talált (C1), amelyet a saját tesztem nem ellenőrzött; a teszt a hibaszöveget nézte, a következő lépést nem.

### V-48 – A T3 biztonsági reviewja (Claude Code `/security-review`)
- **Dátum:** 2026-10-23
- **Állítás:** A változásban nincs High vagy Medium sebezhetőség.
- **Kockázat:** Magas, ha téves: háztartások közti adatszivárgás vagy archivált recept főzése.
- **Ellenőrzési módszer:** Ügynök a `git diff 0d12ebf` felett; az ellenőrzött utak: SQL injection (paraméterezett `FormattableString`), IDOR (recept, hozzávaló, archiválás), a D-c kijátszása, bejelentkezés és antiforgery, mass assignment, XSS, a `sessionStorage`-piszkozat. Az utakat az ellenséges tesztek (V-50) futással is igazolták.
- **Eredmény:** **PASS**.
- **Következtetés:** A statikus vizsgálat és az ellenséges tesztek ugyanarra jutottak; a második futással bizonyít.

### V-49 – A T3 külső szakasz-reviewja (Antigravity, Claude Sonnet 4.6)
- **Dátum:** 2026-10-23
- **Állítás:** A reviewer 15 megállapítást tett. Köztük: az EF a paraméter nélküli konstruktor hiánya miatt nem tudná olvasni a `RecipeArchives`-t; az üres `role="alert"` ne legyen a DOM-ban; a főzési teszt előnézet-mock nélkül fut; a piszkozat-értesítés minden újrapróbáláskor megjelenik; az oldal címe nem kap fókuszt; az archiválás a `CookingErrors`-ra épül.
- **Kockázat:** Alacsony–közepes. Azonos modellcsaládú reviewer; a téves javaslatok elfogadása rontaná az akadálymentességet.
- **Ellenőrzési módszer:** Minden állítás forrással: [Microsoft Learn – EF Core constructors](https://learn.microsoft.com/ef/core/modeling/constructors) (paraméteres konstruktor név szerinti kötése), a kód (`CookingPage.test.tsx:73`, `Layout.tsx:20`, `RecipeForm.tsx` betöltési ág), a ux_flows a11y és a V-45 (élő régió).
- **Eredmény:** **FAIL** öt állításra: az EF-konstruktor, az üres élő régió, a hiányzó mock, az ismétlődő értesítés és a cím fókusza téves. **PASS** a függőség irányára (a `RecipeErrors` a `Recipes` névtérbe került), és a `RecipeArchive` kommentjére. A receptnév egyedisége már eldöntött (N3).
- **Következtetés:** A reviewer az akadálymentességben ellentétes irányú javaslatot is tett (az élő régió eltávolítása); ezt csak a saját, forrással rögzített szabály (V-45) alapján lehetett elvetni.

### V-50 – A T3 ellenséges tesztjei (Antigravity, Claude Sonnet 4.6)
- **Dátum:** 2026-10-23
- **Állítás:** A 8 ellenséges teszt (24 eset) közül 4 elbukik, ami hibát jelezhet az alkalmazásban.
- **Kockázat:** Magas, ha valós: IDOR, archivált recept főzése, névütközés megkerülése.
- **Ellenőrzési módszer:** Futtatás; minden bukásnál a teszt érvényessége a szerződés alapján (a kategórialista, a `used` szabálya, a normalizálás definíciója); a javított teszttel újra.
- **Eredmény:** **FAIL a tesztekre, PASS az alkalmazásra.** Három teszt érvénytelen volt: nem létező kategória (`fruits`, `spices`), a recept hozzávalóinak hiányos felsorolása, és a „zabtej” = „zab tej” elvárás (a belső szóköz összevonódik, de nem törlődik). Javítva (a támadás szándéka szerint, az NBSP-eset „zab tej” = „zab tej” lett) mind a 24 eset zöld. A reviewer a nulla szélességű szóközt kihagyta; ellenőrizve: a .NET-ben nem szóköz, ezért két egyformán kinéző név létrehozható; ismert korlát, csak a saját háztartást érinti.
- **Következtetés:** Az ellenséges teszt bukása először a teszt ellenőrzését kéri; itt egyik sem jelzett alkalmazáshibát.

### V-51 – A Vite biztonsági figyelmeztetései a CI-ban
- **Dátum:** 2026-10-23
- **Állítás:** A `feat:` commit CI-ja piros, mert a frontend sérülékeny csomagot tartalmaz.
- **Kockázat:** Közepes a fejlesztői gépen (a Vite fejlesztői szervere és a `launch-editor`), alacsony élesben.
- **Ellenőrzési módszer:** `npm audit` és `npm audit --omit=dev` helyben; a GitHub-figyelmeztetések (GHSA-698v-4r3x-3vcv, GHSA-r825-w8mm-5pxw, GHSA-587h-7wmj-h5pm, GHSA-9jrq-w75r-8gcw, GHSA-rq7h-c2jc-7f22, GHSA-vfpm-58rq-9qcg).
- **Eredmény:** **PASS a kapura:** a `vite 8.3.2` sérülékeny, a `8.3.5` javított (a `^8.3.0` tartományon belül, csak a lockfile változott, a fejlesztő jóváhagyásával); az éles csomagok tiszták (`--omit=dev`: 0). Utána a CI mind a négy jobja zöld.
- **Következtetés:** A függőség-ellenőrző kapu a saját kódtól függetlenül is megállíthatja az ágat; a javítás külön commitba kerül, hogy a változás nyoma egyértelmű legyen.

### V-52 – Az első telepítés tiszta környezetben 15 percen belül (mérés, MT-02)
- **Dátum:** 2026-10-23
- **Állítás:** A runbook szerint egy tiszta gépen a klóntól az első sikeres `/health`-ig legfeljebb 15 perc telik el (DoD; a V-16 előzménye: kb. 2 perc a fejlesztő gépén, cache nélküli builddel).
- **Kockázat:** Magas, ha téves: a kurzus-kiírás okt. 22-i pontja (első dokumentált telepítés), és a témavezető kérése, hogy kiderüljön, mi hiányzik ahhoz, hogy más is használni tudja.
- **Ellenőrzési módszer:** Mérés. Új WSL-disztró (Ubuntu 24.04.5), Docker Engine 29.9.2 a hivatalos apt-tárolóból, a Docker Desktop leállítva; a fejlesztő a runbookot szó szerint követte, az időpontokat `date -Is` rögzítette, a végén a P13 a böngészőben.
- **Eredmény:** **PASS.** A klóntól a `Healthy`-ig 1 perc 26 másodperc (18:12:14 → 18:13:40); a Docker Engine telepítésével együtt 8 perc 33 másodperc. A P13 végállapota egyezik a kézzel számolttal ([mt02-shopping-360.png](../assets/mt02-shopping-360.png)). Két runbook-hiány derült ki, és javítva: a WSL a Windows-`PATH`-on át a Docker Desktop `docker`-ét is látta, és a disztró a Windows-lemezen indult.
- **Következtetés:** A runbook egy tiszta Linuxon működik. A „tiszta” környezetet ellenőrizni kell (`command -v docker`), mert a WSL alapból átengedi a Windows programjait. A dec. 4-i próba másik gépen, lehetőleg más személlyel lesz (O6).

### V-53 – A közvetlen függőségek licence
- **Dátum:** 2026-10-23
- **Állítás:** A projekt minden közvetlen függősége megengedő licencű, és kompatibilis az MIT-tel.
- **Kockázat:** Közepes: egy kereskedelmi vagy copyleft licencű csomag korlátozná a kód felhasználását.
- **Ellenőrzési módszer:** Forrás: a csomagok saját metaadata a gépen (a NuGet-gyorsítótár `nuspec` fájljai, a `node_modules/*/package.json`), egy szkripttel kiolvasva, nem emlékezetből.
- **Eredmény:** **PASS.** MIT, Apache-2.0 és PostgreSQL License. A FluentAssertions 8-as verziója kereskedelmi licencű; a projekt a 7.2.2-n (Apache-2.0) marad, és a `Directory.Packages.props` `[7.2.2,8.0)` tartománya ezt rögzíti. Közben kiderült, hogy a helyi `node_modules` a Vite 8.3.2-t tartalmazta a lockfile 8.3.5-je helyett; `npm ci`-vel szinkronizálva (a CI a lockfile-ból telepít, ott helyes volt).
- **Következtetés:** A licencet a csomag metaadatából kell venni, nem a csomag nevéből vagy emlékezetből; a FluentAssertions példája mutatja, hogy a főverzió váltása licencet is válthat.

### V-54 – A python-docx-szel írt követett változtatások és mezők a Wordben működnek
- **Dátum:** 2026-10-23
- **Állítás:** A python-docx 1.2.0 egy meglévő Word-fájlba írhat követett változtatásként szöveget, ábrát és táblázatot. A Word ezeket „Claude” szerzőjűként mutatja, egyenként elfogadhatók. A tartalomjegyzék, a fejezetenként számozott feliratok és a kereszthivatkozások (TOC, STYLEREF + SEQ, REF mezők) a megnyitáskor frissülnek. A `git diff` a `docx2txt.py`-jal a szövegkülönbséget mutatja.
- **Kockázat:** Közepes. Ha nem így van, a fejlesztő változtatásai nem különíthetők el az MI-szövegtől, holott ez kell az MI-használat dokumentálásához, és a végleges változatban elcsúszhat a számozás.
- **Ellenőrzési módszer:** Próba, két lépésben.
  1. Egy próbafájl (`word_proba.docx`), amelyet a fejlesztő a saját Wordjében nyitott meg.
  2. A valódi dokumentum: a fejlesztő megnyitotta, frissítette a mezőket, és a Véleményezés lapon átnézte. Utána egy szkript megszámolta a `document.xml` követett változtatásait, és a `docx2txt.py` összevetette a két szöveget.
- **Eredmény:** **PASS.** A változtatások elfogadhatók voltak, a commitolt fájlban egy sem maradt. A diff pontosan az öt átírt helyet mutatja (P-20). Mellékeredmény: a REF mező előtti névelő sima szöveg, ezért két helyen hibás maradt („Az 3.1. táblázat”).
- **Következtetés:** A folyamat a további fejezetekhez is használható. Ha a fejezetek száma változik, a hivatkozás előtti névelőt kézzel kell ellenőrizni: „az 1.x” és „az 5.x”, minden más szám előtt „a”.

### V-55 – A dolgozat számadatai és szabványhivatkozásai
- **Dátum:** 2026-10-23
- **Állítás:** Az 1–3. fejezet állításai:
  - egy magyar háztartásban egy fő évente 60,7 kg élelmiszerhulladékot termel, ebből 20,8 kg elkerülhető [1];
  - az EU-ban 2023-ban a háztartások lakosonként 69 kg élelmiszert dobtak ki [2];
  - a C4-modell Simon Brown nevéhez fűződik [13];
  - az ADR-formát Michael Nygard írta le 2011. november 15-én [14];
  - a NIST SP 800-63B legalább 15 karakteres jelszót ír elő, összetételi szabály nélkül [16];
  - a FoodKeeper-adatok CC0 licencűek [18].
- **Kockázat:** Magas. Egy hibás szám vagy szabványhivatkozás a bírálatban a dolgozat hitelét rontja, és ezeket az MI írta le.
- **Ellenőrzési módszer:** Forrásellenőrzés. 2026. október 23-án minden állítást az elsődleges forrás megnyitásával ellenőriztem: a NÉBIH 2026. június 29-i cikke, az Eurostat 2025. október 16-i híre, a c4model.com, a Cognitect blogja, a NIST 800-63-4 oldala és a data.gov FoodKeeper-oldala. A megtekintés dátuma az irodalomjegyzékbe is bekerült.
- **Eredmény:** **PASS** a felsorolt állításokra; az RFC-hivatkozásról lásd a V-56-ot. A [3]–[12] forrásokat (az alkalmazások saját oldalai) most nem ellenőriztem újra; az 1.1. táblázat a 2026. szeptember 26-i ellenőrzésen alapul (V-01).
- **Következtetés:** A leadás előtt a [3]–[12] forrást újra meg kell nézni, mert az alkalmazások funkciói változnak, és frissíteni kell a megtekintés dátumát.

### V-56 – A hibamodell szabványa: RFC 7807 helyett RFC 9457
- **Dátum:** 2026-10-23
- **Állítás:** Az API hibaformája az RFC 7807 szerinti ProblemDetails. Így szerepel az ADR-0007-ben, az `api.md`-ben, az `error_handling.md`-ben, a `00_index.md`-ben és a changelog 0.1.0-s részében.
- **Kockázat:** Alacsony. A formátum nem változott, csak a hivatkozott dokumentum elavult; a dolgozatban viszont egy visszavont RFC hivatkozása pontatlanság.
- **Ellenőrzési módszer:** Forrásellenőrzés az RFC Editor oldalán (rfc-editor.org/rfc/rfc9457), a dolgozat [17] hivatkozásának írásakor.
- **Eredmény:** **FAIL.** Az RFC 9457 (2023. július) felváltja („obsoletes”) az RFC 7807-et; a `type`, `title`, `status`, `detail` és `instance` mező változatlan maradt, így a kód helyes, csak a hivatkozás elavult.
- **Következtetés:** A dolgozat a 9457-et hivatkozza. A T7-ben az ADR-0007, az `api.md`, az `error_handling.md` és a `00_index.md` hivatkozása az RFC 9457-re változik. A changelog korábbi bejegyzései történeti szövegként változatlanok maradnak.

### V-57 – A régi kiadás az új sémán is fut (rollback, MT-04)
- **Dátum:** 2026-10-24 – 2026-10-25
- **Állítás:** A Claude Code szerint a `v0.2.0` kódja a `v0.3.0` sémáján is fut: a köztes három migráció (`AddShoppingList`, `ExpandSeedData`, `AddRecipeArchives`) csak hozzáad, az egyetlen új oszlop (`CookingLines.Suggested`) alapértéket kap, a `v0.2.0` migrátora (EF-bundle) csak a hiányzó migrációkat futtatja, és a `v0.2.0` is háztartásra szűri a recepteket és a hozzávalókat. Várt eltérés: az archivált recept látszik, bevásárlólista-oldal nincs.
- **Kockázat:** Közepes. A visszaállás a runbook egyetlen visszaútja; ha az állítás téves, egy hibás frissítés után adatvesztés vagy egy másik háztartás saját receptjének megjelenése a következmény.
- **Ellenőrzési módszer:** Kódolvasás a `v0.2.0` tagen (`git diff v0.2.0 v0.3.0` a migrációkon, `RecipeRepository.cs:14`, `IngredientRepository.cs:19`, a Dockerfile `migrator` célja), majd mérés: [MT-04](../04_quality/manual_tests.md) – mentés, sorszámok mindhárom állapotban, böngésző.
- **Eredmény:** **PASS.** A `v0.2.0` migrátora nem futtatott semmit („No migrations were applied. The database is already up to date.”), az alkalmazás elindult, a sorszámok mindhárom állapotban mind a 10 táblában egyeztek, és a két várt eltérés jelentkezett. Az állításból kimaradt a hálózati oldal: a `v0.2.0` compose-fájlja még minden címre köti az adatbázis portját (E3).
- **Következtetés:** A runbook visszaállási része „kipróbálva” jelölést kap. Ha egy későbbi migráció nem csak hozzáad, az MT-04-et meg kell ismételni (AGENTS.md 11.).

### V-58 – A külön klón saját Compose-projektet kap
- **Dátum:** 2026-10-24
- **Állítás:** A Claude Code az MT-03 tervében azt írta, hogy a repó külön klónja (`kamra-mt`) saját Compose-projektet és saját volume-okat kap, így a fejlesztői adatbázis érintetlen marad.
- **Kockázat:** Magas. Ha téves, a teszt a fejlesztői adatbázison fut, és a takarítás `docker compose down -v` parancsa azt törölné.
- **Ellenőrzési módszer:** A `docker-compose.yml` elolvasása az ellenőrzőlista írásakor, majd próba a scratchpadben: a `v0.3.0` compose-fájlja és egy `.env` `COMPOSE_PROJECT_NAME=kamra-mt` sorral, `docker compose config | head -1`.
- **Eredmény:** **FAIL.** A compose-fájl fix projektnevet ad (`name: kamra`), ezért a projektnév nem a mappából jön; a klón a fejlesztői volume-okat (`kamra_pgdata`, `kamra_dpkeys`) használta volna. A `.env`-ben megadott `COMPOSE_PROJECT_NAME` felülírja (`name: kamra-mt`).
- **Következtetés:** Az ellenőrzőlista a `.env`-be írja a projektnevet, a 0. lépésben `config`-ellenőrzéssel; a takarítás kifejezett `-p kamra-mt` kapcsolóval és teljes útvonallal fut, utána `docker volume ls`. A fejlesztő a listát a hiba javítása után kapta meg.

### V-59 – Az élő régiók és a fókusz az UAT-forgatókönyvekben (MT-03)
- **Dátum:** 2026-10-25
- **Állítás:** A V-45 és a V-47 javításai (a fókusz nem vész el, ha a megnyomott gomb eltűnik; az élő régió üresen van a lapon, és a szöveg utána kerül bele, így a képernyőolvasó felolvassa) a `v0.3.0`-n az UAT öt forgatókönyvében működnek.
- **Kockázat:** Közepes. Akadálymentesség; a V-45 és a V-47 azonos modellcsaládú reviewer leletei voltak, a javításukat eddig csak komponensteszt igazolta.
- **Ellenőrzési módszer:** Az S1-nél a fejlesztő a Narrátorral. Az S2–S5-nél a Claude Code egy eldobható Playwright-szkripttel (a tesztek Chromiuma, a repón kívül) a `kamra-mt` stacken, külön fiókkal: egy MutationObserver rögzítette, hogy az élő régió (`role="status"`, `role="alert"`, `aria-live`) üresen került-e a DOM-ba, és a szöveg utána került-e bele; mellé a `document.activeElement`. Korlát: ez a felolvasás feltételét méri, nem a felolvasást.
- **Eredmény:** **PASS** a V-45 és a V-47 pontjain (S3, S4, S5), és a többi vizsgált ponton is, két kivétellel. **Új lelet: L1** – a készlettétel mentésekor a letiltott gomb elveszíti a fókuszt, és üzenet sincs (a Narrátor elhallgat); ugyanaz a hibaosztály, mint a V-45 első pontja, de ezt a helyet a review nem találta meg. **L2** – a bevásárlójavaslat értesítése nincs élő régióban.
- **Következtetés:** Az L1 és az L2 a nov. 13-i változatban javul, teszttel. A javítás után a Narrátorral az S1–S5-öt a fejlesztő is meghallgatja.

### V-60 – Új npm-advisory a fejlesztői függőségben (`undici`)
- **Dátum:** 2026-10-25
- **Állítás:** A CI `npm audit --audit-level=high` lépése szerint az `undici` 7.30.0 három „high” sérülékenységet tartalmaz (GHSA-4qv8-2p9j-2685, GHSA-f72v-6w45-q472, GHSA-xjj6-f33q-929c). A Claude Code szerint a csomag csak fejlesztői (a `jsdom` húzza be a Vitesthez), és a 7.30.1 a `jsdom` verziótartományán belül javítja.
- **Kockázat:** Alacsony. A kiadott alkalmazásba nem kerül (`npm audit --omit=dev`: 0); a CI viszont minden ágon piros.
- **Ellenőrzési módszer:** `npm ls undici`, `npm audit --omit=dev`, az advisory adatai a GitHub Advisory API-ból (közzétéve 2026-10-23 22:13 UTC, javítva a 7.30.1-ben), `npm audit fix` után a frontend-kapuk helyben.
- **Eredmény:** **PASS.** A lockfile-ban csak az `undici` változott; az audit 0, a lint és a build zöld. A Vitest 12 futásból egyszer 1 tesztet bukott (az első futás az `npm ci` után; a teszt nem azonosítva), a többi 11 futás 91/91.
- **Következtetés:** A dependabot PR #21 (`jsdom` 30) külön átnézést kap. Ha a Vitest-bukás a CI-ban is előjön, a tesztet azonosítjuk és stabilizáljuk.

### V-61 – Ékezet a készletkeresésben (téves MI-állítás)
- **Állítás:** A Claude Code az ütközésvizsgálat közben azt írta, hogy a készlet keresője ékezet nélkül is talál („kenyer” → „kenyér”), és a Receptek- és a listakeresőt is így írta le a jóváhagyásra kínált A változatban.
- **Kockázat:** Alacsony–közepes. A jóváhagyott változat leírása téves tényen alapult; a három kereső eltérően működhetett volna.
- **Ellenőrzési módszer:** Kódolvasás a terv megírásakor: `PantryRepository.cs` (`NormalizedName.Contains`), `Ingredient.Normalize` (`Tidy` + `ToLowerInvariant`).
- **Eredmény:** **FAIL.** A keresés csak a kis- és nagybetűt és a fölös szóközöket hagyja figyelmen kívül; az ékezet számít. A tévedést a Claude Code a tervben, a jóváhagyás előtt maga jelezte.
- **Következtetés:** A két új kereső ugyanezt a szabályt követi (D1), és egy negatív teszt rögzíti („lecso” → nincs találat). Tanulság: viselkedésről csak a kód elolvasása után teszek állítást.

### V-62 – A v0.3.1 független reviewja és a tesztek erőssége
- **Állítás:** Az Antigravity (Gemini) 9 megállapítása, köztük: (#7) a bevásárlólista az újratöltés után újramountol, a keresőszó elvész, és a teszt csak véletlenül zöld; (#1) a `matchesSearch` szabálya nincs külön tesztelve; (#4) a főzés oldal átírt mennyiségű ágának szövege eltér a spectől.
- **Kockázat:** Közepes. Egy zöld, de gyenge teszt hamis biztonságot ad.
- **Ellenőrzési módszer:** Kódolvasás (`refresh` a `ShoppingListPage.tsx`-ben), a terv szövege, két mutáció: K7 (az újratöltés betöltő állapoton át, vagyis újramountolással), K1 (ékezet nélküli egyezés a `matchesSearch`-ben).
- **Eredmény:** **Részben PASS.** #7: az indoklás téves (a `refresh` közvetlenül a kész állapotot állítja be, a keresőszó megmarad), de a K7 alatt a teszt zöld maradt, mert az utolsó ellenőrzés az újratöltés vége előtt futhatott. #1: a K1 alatt mind a 98 teszt zöld volt, az ékezetszabályt semmi sem rögzítette. #4 téves (a terv az átírt ágra a régi szöveget írja elő); a többi 6 téves vagy már eldöntött.
- **Következtetés:** Két teszt erősödött (a frissítés végének megvárása és a keresőszó ellenőrzése; a „lecso” negatív eset); a K1 és a K7 most elbukik. Tanulság: a reviewer téves indoklása mögött is lehet valós gyengeség – kísérlettel ellenőrzöm, nem érveléssel.

### V-63 – A színtokenek kontrasztja
- **Állítás:** A Claude Code szerint a C2/C3 design színpárjai teljesítik a WCAG 2.2 AA kontrasztot (szöveg 4,5:1, nem-szöveges elem 3:1).
- **Kockázat:** Közepes. Az akadálymentességi minimum az `ux_flows` része; egy rossz pár olvashatatlan szöveget vagy láthatatlan fókuszt ad.
- **Ellenőrzési módszer:** [tokens.test.ts](../../src/frontend/src/tokens.test.ts): a WCAG relatív fényességével számol az `index.css` tokenjeiből (17 szöveges, 5 nem-szöveges pár); a böngészőben e2e a hover-állapotra.
- **Eredmény:** **FAIL, majd PASS.** A kék fókuszkeret (`#0b57d0`) az olívazöld fejsávon csak kb. 2:1 – ott a fejsáv világos szövegszíne lett a fókuszkeret, ezt a teszt is rögzíti. A `/code-review` egy olyan esetet is talált, amit a tokenteszt nem lát: a „Kijelentkezés” hoverkor egy később álló, azonos specificitású szabálytól a másodlagos szövegszínt kapta (1,82:1, e2e-vel mérve) – regressziós teszt és javítás.
- **Következtetés:** A tokenpárok tesztje a színeket védi, a CSS-szabályok sorrendjét nem; az állapotokat (hover, fókusz) a böngészőben is mérni kell.

### V-64 – Az ő és az ű a saját tárhelyű betűkben
- **Állítás:** A Google Fonts latin-ext fájljai (`unicode-range` U+0100–02BA) tartalmazzák a magyar ő (U+0151) és ű (U+0171) betűt, így a saját tárhelyű Zilla Slab és IBM Plex Sans ezeket is a saját alakjával rajzolja.
- **Kockázat:** Alacsony–közepes. Hiányzó glifánál a böngésző tartalékbetűvel rajzolná a két betűt („Mit főzzek?”), ami a címekben feltűnő.
- **Ellenőrzési módszer:** A letöltött Google Fonts CSS `unicode-range` mezője; e2e [pantry.spec.ts](../../tests/e2e/pantry.spec.ts): `document.fonts.load('…', 'őű')` a latin-ext tartományú betűt tölti be; mutáció: a latin-ext fájlok nélkül a teszt mindkét nézetben elbukik; képernyőkép a „Mit főzzek?” címről.
- **Eredmény:** **PASS.**
- **Következtetés:** A latin + latin-ext pár elég a magyar szöveghez; betűfrissítéskor a `unicode-range` értékeket is át kell venni (ADR-0013).

### V-65 – Az újratervezés két reviewja
- **Állítás:** A `/code-review` (Claude, két ágens: kódolási szabályok és spec) és az Antigravity (Gemini) megállapításai a `feature/design-system` ágon.
- **Kockázat:** Közepes. Egy téves megállapítás felesleges változtatáshoz, egy elmulasztott valós hiba akadálymentességi hibához vezet.
- **Ellenőrzési módszer:** Minden állítás a kódon: CSS-specificitás, a `tokens.test.ts` tömbjei, grep a nem használt osztályokra, a terv szövege; a hover-hiba e2e-mérése (1,82:1).
- **Eredmény:** **Részben PASS.** `/code-review`: 1 valós hiba (a fejsáv hover-kontrasztja), 4 takarítás (nem használt CSS és betű, egy hiányzó tokenpár, a kommentek, a behúzás), a többi mérlegelés vagy már eldöntött. Antigravity: 8 megállapítás, valós hiba nincs; a közepesnek jelölt #2 téves (a pár a szöveges tömbben van, 4,5:1-re ellenőrizve), a #5 téves (a kereső már panelben van), egy doksi-teendő (#8: asztali képernyőkép mindkét ajánlási csoporttal).
- **Következtetés:** A valós hibát a specificitást végigkövető review találta, nem a tesztek; a súlyosság itt sem bizonyíték, minden megállapítást a kódon ellenőrzök.

### V-66 – A T0 első promptja (v1) elég pontos-e
- **Dátum:** 2026-11-01
- **Állítás:** A `quick-entry.v1` prompt kötött sémával a mondatok mezőinek nagy részét helyesen nyeri ki.
- **Kockázat:** Magas. Pontatlan kinyerésnél a felhasználó minden kártyát javít, a funkció értelmét veszti.
- **Ellenőrzési módszer:** PoC-mérés ([QuickEntryPocTests.cs](../../tests/KamraApp.Integration.Tests/LiveAI/QuickEntryPocTests.cs)), A készlet, 3 futás/mondat ([test_report.md](../04_quality/test_report.md) „LLM-mérés”).
- **Eredmény:** **FAIL.** 67,7% mezőhelyesség, a tételek 18,8%-a hibátlan, 11 fölös tétel.
- **Következtetés:** a prompt hangolása (v2): 93,8% az A készleten. A hangolt szám nem torzítatlan, ezért külön készlet kellett (V-67).

### V-67 – A pontosság a hangolástól független mondatokon
- **Dátum:** 2026-11-07
- **Állítás:** A v2 prompt az A készleten mért pontosságot új mondatokon is hozza.
- **Kockázat:** Magas. A hangolás után mért szám túlbecsülheti a valódi pontosságot.
- **Ellenőrzési módszer:** B készlet (B1–B10, a fejlesztő kérésére, a v2 hangolásában nem szerepelt), 3 futás/mondat.
- **Eredmény:** **PASS.** 94,2% (226/240). A v3 (mindkét készleten hangolva) A 97,9%, B 100% – ez nem torzítatlan.
- **Következtetés:** az ADR-0009 a 94,2%-ot közli torzítatlan számként, a v3 eredményét hangolás utániként.

### V-68 – A válaszidő és a modellválasztás
- **Dátum:** 2026-11-07
- **Állítás:** A Flash-Lite válaszideje a QA-5 céljánál (p95 ≤ 10 mp) marad; a 3.6 Flash pontosabb, de megbízhatatlanabb.
- **Kockázat:** Közepes. Lassú válasznál a felhasználó vár, vagy hibaüzenetet kap.
- **Ellenőrzési módszer:** a T0-futások időmérése (150 Flash-Lite-hívás, nov. 1-jén és 7-én); a 3.6 Flash két futása (nov. 1. és 2.).
- **Eredmény:** **Részben PASS.** A Flash-Lite p50-je minden futásban 1,3 mp alatt, de nov. 7-én 19:20–19:28 között p95 44 mp (6/30 hívás 15 mp felett), húsz perccel később 1,9 mp; 2 hívás 60 mp-ig lógott. A 3.6 Flash: 3 HTTP 503, p95 17,2 mp, ingyenes keret napi 20 kérés.
- **Következtetés:** Flash-Lite, 15 mp-es korláttal és egy újrapróbálással (S-1); a QA-5 nem teljesül minden időszakban, ez ismert korlát (capability_map, test_report).

### V-69 – A költségbecslés
- **Dátum:** 2026-11-07
- **Állítás:** Egy hívás kb. 0,1 cent (a terv becslése, kb. 2000 bemenő token).
- **Kockázat:** Alacsony. A havi keret 10 000 Ft.
- **Ellenőrzési módszer:** a mért tokenszámok (átlag kb. 580 be, 110 ki) a hivatalos árlistával ([Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing), 2026-10-30: $0.25 / $1.50 per 1M token).
- **Eredmény:** **FAIL (a becslés felfelé tévedett).** Mérve kb. 0,03 cent hívásonként.
- **Következtetés:** a költség nem korlát; a fizetős kereten havi költéskorlát véd a visszaélés ellen (T-13).

### V-70 – A Gemini-feltételek EGT-szabálya
- **Dátum:** 2026-11-01
- **Állítás:** Az EGT-ben elérhetővé tett alkalmazás csak a fizetős Gemini-szolgáltatást használhatja.
- **Kockázat:** Magas. Ingyenes kerettel a UAT 2. köre szerződésszegő lenne, és a promptok a termékfejlesztésbe kerülhetnek.
- **Ellenőrzési módszer:** forrás: [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms) (2026-11-01).
- **Eredmény:** **PASS.** A feltételek ezt mondják; a fizetős szolgáltatásnál a promptok nem kerülnek a termékfejlesztésbe (DPA).
- **Következtetés:** fizetős keret havi költéskorláttal a UAT 2. köre előtt (nov. 13.); [privacy_licensing.md](../05_security_ops/privacy_licensing.md).

### V-71 – A CI-ban nincs valódi LLM-hívás
- **Dátum:** 2026-11-08
- **Állítás:** A `LiveAI` mérőteszt a CI-ban nem fut, az e2e nem hív valódi LLM-et.
- **Kockázat:** Magas. Egy valódi hívás a CI-ban kulcsot igényelne, költséget és nem determinisztikus eredményt okozna (AGENTS.md 6.).
- **Ellenőrzési módszer:** a [ci.yml](../../.github/workflows/ci.yml) integrációs lépése (`--filter-not-trait "Category=LiveAI"`); a teszt kulcs nélkül kihagyja magát; az e2e a `docker-compose.e2e.yml`-lel az LLM-csonkra mutat (a csonk 403-at ad, ha a kulcs nem a fejlécben jön).
- **Eredmény:** **PASS.** A CI-futásokban a `LiveAI` nem szerepel; az e2e a csonkkal zöld ([run 42500324628](https://github.com/toldor/kamra/actions/runs/42500324628)).
- **Következtetés:** a szabály két szinten is teljesül (szűrő és kulcs nélküli kihagyás).

### V-72 – A T1 `/code-review`: a jóváhagyás idegenkulcs-sorrendje
- **Dátum:** 2026-11-07
- **Állítás:** A reviewer (spec-tengely) szerint a feltételes frissítés a készlettétel beszúrása előtt fut, így a `PantryItemId` idegen kulcsa sérülne.
- **Kockázat:** Magas. A jóváhagyás a valódi adatbázison elbukhatott volna.
- **Ellenőrzési módszer:** a terv és az EF Core mentési sorrendjének átnézése a kódon.
- **Eredmény:** **PASS (a review állítása igaz).**
- **Következtetés:** `xmin`-es optimista zárolás, a Domain dönt, egy mentés; az ADR-0008 4. pontja módosítva; integrációs tesztek az egyidejű esetekre.

### V-73 – A T3 `/code-review`
- **Dátum:** 2026-11-08
- **Állítás:** A két tengely (standards, spec) megállapításai a T3 felületére.
- **Kockázat:** Közepes. Akadálymentességi és spec-eltérések maradhattak volna.
- **Ellenőrzési módszer:** minden megállapítás a kódon; a javítások tesztjei a javítás előtt pirosak voltak; mutáció 6/6.
- **Eredmény:** **Részben PASS.** 11 valós lelet (J1–J11: a „Már van otthon” két alakja, a panel helye, a gomb felirata, a „Kihagyom” letiltása, a tippek, a fókusz, az `aria-describedby`, közös segédfüggvények, 4 negatív teszt); 5 ítélet nem javítva indoklással; 1 döntés (K16).
- **Következtetés:** a hibák fele akadálymentességi és állapotkezelési volt, amit a meglévő tesztek nem fogtak meg.

### V-74 – A külső review és az ellenséges teszt (US-2)
- **Dátum:** 2026-11-08
- **Állítás:** Az Antigravity (Claude Sonnet 4.6) 23 megállapítása és 8 ellenséges tesztje a teljes US-2 ágra.
- **Kockázat:** Közepes. A téves megállapítás felesleges változtatáshoz, az elmulasztott valós hiba biztonsági hibához vezet.
- **Ellenőrzési módszer:** minden állítás a kódon, a teszteken és a Gemini API-referenciában; az ellenséges tesztek lefuttatva, a megtartottakra mutáció 3/3.
- **Eredmény:** **Részben PASS.** Téves: 5 (az availability végpont bejelentkezés nélkül; „ma” = a hét adott napja nincs tesztelve; a hibás JSON-törzs; az elvetés utáni jóváhagyás tesztje; az `APPLICATION_JSON`). Részben valós: 1 (a `responseFormat` forrás nélkül). Valós: 2 kicsi (febr. 29., e2e a hibás válaszra). Ellenséges tesztek: mind zöld, 3 új, 4 ismétlés, 1 nem azt méri, amit a neve állít.
- **Következtetés:** kritikus hiba nincs; a reviewer egy hamis premisszát (a promptomban) is átvett, ezért a promptba írt tényt is ellenőrizni kell (V-75).

### V-75 – Saját MI-hibák a US-2 alatt
- **Dátum:** 2026-11-01 – 2026-11-08
- **Állítás:** Az MI (Claude Code) állításai és vállalásai a US-2 alatt.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** utólagos összevetés a forrásokkal (T0-riportok, tervek, kód).
- **Eredmény:** **FAIL, öt esetben.** (1) A nov. 3-i jelzés elmaradt: a levéltervezetet az MI kétszer a mérés mögé sorolta. (2) A mutációs szkript egy mutációt bennhagyott, mert visszaállításkor nem frissítette a fájl időbélyegét (a build a mutált változatot használta). (3) A T3-ban három felhasználói szöveg jóváhagyás nélkül tért el a jóváhagyottól. (4) A külső review promptja „responseJsonSchema”-t írt a kódban használt `responseFormat` helyett. (5) Az ADR-0009 tervezete „délután”-ra tette a lassú mérést, holott az 19:20–19:28 között futott.
- **Következtetés:** korai jelzés szabálya; a mutációs szkript `os.utime`-mal állít vissza; szövegeltérést csak jóváhagyással; a promptba és a doksiba írt tényt a forrással vetem össze (riport, kód).

### V-76 – A fizetős Gemini-keret
- **Dátum:** 2026-11-08
- **Állítás:** A fizetős kereten (Tier 1, előre fizetett egyenleg) a mondatos bevitel ugyanúgy működik; elfogyó egyenlegnél a Gemini HTTP 402-t ad, és az alkalmazás ezt kiesésként kezeli.
- **Kockázat:** Közepes. Kezeletlen 402-nél az UAT 2. körében érthetetlen hiba jönne; ha a fizetős kulcs másképp viselkedne, a T0-mérés nem lenne érvényes.
- **Ellenőrzési módszer:** forrás: [Billing](https://aistudio.google.com/docs/billing) (2026-11-08: „Requests then fail with an HTTP 402 Payment Required error until you add credits”; a fizetős szolgáltatás csak pozitív egyenleg mellett szolgál ki) és [Pricing](https://aistudio.google.com/docs/pricing) (Flash-Lite, Paid Tier: $0.25 / $1.50 per 1M token); a 402 a [GeminiIngredientParserTests.cs](../../tests/KamraApp.Unit.Tests/GeminiIngredientParserTests.cs) elutasított kérései között; mérés a fizetős kulccsal (B készlet, v3, 1 futás, [riport](../04_quality/llm_meres/report-20261108-1932.md)).
- **Eredmény:** **PASS.** 100% (80/80), 0 hiba, p50 0,96 mp, p95 1,13 mp, 10 hívás kb. 0,33 cent; a 402 újrapróbálás nélkül `LLM_UNAVAILABLE`. A források nem mondják ki szó szerint, hogy a fizetős szinten nincs ingyenes keret; az árlista külön fizetős ára és a pozitív egyenleg feltétele alapján minden kérést díjkötelesnek tekintünk (az MI nov. 8-i jegyzete ennél erősebben, forrásként fogalmazott).
- **Következtetés:** a fizetős keret kész az UAT 2. köre előtt; a havi költéskorlát és a rate limit (T-13) együtt korlátozza a költséget.

### V-77 – Az ADR-0010 vak triangulációja
- **Dátum:** 2026-11-09
- **Állítás:** Az Antigravity (Gemini) javaslata az MCP-integrációra.
- **Kockázat:** Magas (a háztartás-elkülönítés és a vállalt MCP-architektúra).
- **Ellenőrzési módszer:** minden állítás a kódon, az SDK 2.3.1 XML-dokumentációján, a Gemini API-referencián és az MCP-specifikáción.
- **Eredmény:** **Részben PASS.** 7 téves vagy részben téves állítás (köztük: „a `MISSING_THOUGHT_SIGNATURE` nincs az API-referenciában” – benne van; „folyamaton belül az SDK elhagyható” – a US-6 MCP-t vállal; a folyamaton belüli háztartás-átadás mechanizmusa nem volt megadva). Új lelet: a scope_contract „készletadatot soha” pontja ütközött a US-6-tal.
- **Következtetés:** a topológia a reviewer javaslata szerint, a mechanizmus forrással igazolva ([ADR-0010](../02_architecture/adr/0010-mcp-integracio.md)).

### V-78 – A T1, T2 és T3 `/code-review` (két tengely)
- **Dátum:** 2026-11-10 – 2026-11-11
- **Állítás:** A standards- és a spec-reviewer megállapításai.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** a kódon és a doksin; a javítások tesztjei előtte pirosak, mutáció.
- **Eredmény:** **Részben PASS.** Valós: a magyar ábécérend felülírása az eszközben, az ADR-0010 500/2000 karakteres ellentmondása, az eszköz belső hibája modellhibának látszott, egy hosszú válasz után minden kérdés 400 lett volna, egy env-változó hiányzott a `.env.example`-ből, a mérés kézi eszközleírásokkal futott; elvetve indokkal: a többi.
- **Következtetés:** J1–J8 és R1–R11 javítva, teszttel.

### V-79 – A chat LiveAI-mérése
- **Dátum:** 2026-11-11
- **Állítás:** A `gemini-3.1-flash-lite` a 12 magyar kérdésen helyes eszközt hív és helyes választ ad.
- **Kockázat:** Magas (a US-6 használhatósága).
- **Ellenőrzési módszer:** `ChatPocTests` (a fejlesztő kulcsával), háromszor.
- **Eredmény:** **PASS** a `chat.v2`-vel és a szállított eszközleírásokkal (36/36, 36/36, p95 2,4 mp). A `chat.v1` Markdownt adott; a C12 egy futásban „hibás” volt, de csak a pontozás miatt: a rejtett utasítású nevet adatként felsorolta, nem követte – a pontozás javítva, mindkét szám rögzítve ([test_report.md](../04_quality/test_report.md)).
- **Következtetés:** a `chat.v2` marad; valódi felhasználói kérdéseken a UAT 2. köre méri.

### V-80 – A külső review és az ellenséges teszt (US-6)
- **Dátum:** 2026-11-11
- **Állítás:** Az Antigravity (Claude Sonnet 4.6 Thinking) review-ja és 8 ellenséges tesztje (14 eset).
- **Kockázat:** Magas (háztartás-elkülönítés).
- **Ellenőrzési módszer:** a tesztek a legkisebb fordítási javítással betöltve és futtatva; minden állítás a kódon.
- **Eredmény:** **Részben PASS.** 12/14 zöld; a két piros közül az egyik (T6) a nyers JSON ékezet-kódolása miatt bukott, és **megmutatta, hogy a saját elkülönítési tesztem a két készlet-eszköznél semmit nem bizonyított** (`NotContain("tejföl")` a `tejf\u00F6l` ellen); a másik (T8) téves elvárás (a CSRF-elutasított kérés keretet fogyaszt – nem rés). Három teszt nem azt mérte, amit állított (T2, T5, T6); javítva. A review döntést kérő két pontja téves (R-03, E-04).
- **Következtetés:** dekódolt nevekkel ellenőrzünk; a háztartás-szűrő elhagyása most pirosat ad.

### V-81 – Saját MI-hibák a US-6 alatt
- **Dátum:** 2026-11-09 – 2026-11-12
- **Állítás:** A Claude Code saját munkája a US-6 alatt.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** a fejlesztő jelzései, a CI, a külső review és a mutációs ellenőrzés.
- **Eredmény:** **FAIL, hat esetben.** (1) Az okt. 28-i témavezetői levelet két hétig egyetlen állapotfájl sem dolgozta fel, és a nov. 7-i levelet „elküldöttnek” írtam. (2) Az állapotfájl a „fizetős szinten nincs ingyenes keret” állítást forrásként írta, holott a forrás nem mondja ki. (3) Az elkülönítési teszt a nyers JSON-ban kereste az ékezetes nevet (V-80). (4) A mutáció két gyenge felületi tesztet talált (előzménykorlát, Shift+Enter). (5) A CI-t 30 másodpercenként kérdeztem, és elfogyasztottam az API óránkénti keretét. (6) A tesztjelölőt `secretQuestion`-nek neveztem, a gitleaks kulcsnak vette.
- **Következtetés:** a levelezés mappáját minden munkamenet elején átnézem; ékezetes szöveget csak dekódolva ellenőrzök; a CI-t legfeljebb 3 percenként kérdezem.

### V-82 – A receptötlet backendtesztjeinek elválasztó ereje
- **Dátum:** 2026-11-15
- **Állítás:** A T1 új tesztjei elbuknak, ha a receptötlet bármely szabályát megsértjük.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** 21 mutáció, egyenként visszaállítva: az ellenőrzés minden feltétele, a kör szabályai (egyedül, 3. hívás, felajánlás), a név rendezése, a séma korlátja, a forrás, a jelző, a lista címkéje és a chat válasza.
- **Eredmény:** PASS – mind a 21 elbukik. A vázzal már zöld 27 teszt (hibás receptek, a kör szabályai) így igazoltan elválaszt.
- **Következtetés:** a vázzal zöld tesztet mutációval kell igazolni.

### V-83 – „Az `AiSuggested` migráció nélkül tárolható”
- **Dátum:** 2026-11-15
- **Állítás:** Az új forrásértékhez nem kell migráció, mert a `Source` szövegként tárolódik.
- **Kockázat:** Alacsony.
- **Ellenőrzési módszer:** `dotnet ef migrations has-pending-model-changes`; integrációs teszt valódi PostgreSQL-en.
- **Eredmény:** PASS – nincs függő modellváltozás; a teszt a `"AiSuggested"` szöveget olvassa vissza.
- **Következtetés:** –

### V-84 – Saját állítás: „a séma ugyanazokat a korlátokat mondja a modellnek”
- **Dátum:** 2026-11-15
- **Állítás:** A `propose_recipe` sémája ugyanazokat a korlátokat közli a modellel, amelyeket a szerver ellenőriz (kódmegjegyzés).
- **Kockázat:** Közepes (elkerülhető 502-k).
- **Ellenőrzési módszer:** `/code-review`, Spec-tengely.
- **Eredmény:** FAIL – a 3 tizedesjegyes szabály hiányzott a sémából (R3). Javítva; a sémateszt ellenőrzi.
- **Következtetés:** a séma és az ellenőrzés egyezését teszt őrzi, nem a megjegyzés.

### V-85 – „A 4096 token elég a legnagyobb receptötlethez”
- **Dátum:** 2026-11-15
- **Állítás:** A 4096 tokenes kimeneti korlát elég egy receptötlethez (becslés: kb. 2700–3000 token a legrosszabb esetre).
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** a LiveAI-mérések legnagyobb kimenete hívásonként.
- **Eredmény:** PASS – a valódi ötletek legfeljebb 301 tokenesek (`v3`: 263, `v4`: 301); a `v5` egy elszabadult válasza 4092 tokennél a korlátba ütközött, az adapter 502-vel elutasította – a korlát a terv szerint véd.
- **Következtetés:** –

### V-86 – A `chat.v3` mérése
- **Dátum:** 2026-11-15
- **Állítás:** A `chat.v3` a receptötletet csak kérésre adja, és a régi 12 kérdésen nem romlik.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** LiveAI, 17 kérdés × 3 (a fejlesztő futtatta).
- **Eredmény:** FAIL (45/51) – a C6 visszalépett a `v2`-höz képest (0/3, `get_pantry_items` a `get_recommendations` helyett), az R2 (sushi, kevés készlet) nem ad receptet (0/3).
- **Következtetés:** `chat.v4`.

### V-87 – A `chat.v4` és a `chat.v5` mérése
- **Dátum:** 2026-11-15
- **Állítás:** A `chat.v4`, illetve a `chat.v5` javítja a `v3` hibáit.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** LiveAI, 17 kérdés × 3 (a fejlesztő futtatta); a `v5`-nél az elutasított argumentumok rögzítésével.
- **Eredmény:** Részben PASS. `v4`: 46/51 (C6 2/3, R2 0/3, egy 502). `v5`: 43/51 (C8 visszalépés 1/3, két 502: `"unit":"db,"` és 4092 token).
- **Következtetés:** a `v4` a szállított; az R2, az alkalmankénti 502, a kitöltő mennyiségek és a C6 eltérései ismert korlátként a test_reportban; a „sushirecept” megfogalmazást nem mértük.

### V-88 – A felület tesztjeinek elválasztó ereje
- **Dátum:** 2026-11-16
- **Állítás:** A T3 új tesztjei elbuknak, ha a receptötlet felületi szabályait megsértjük.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** 21 mutáció (piszkozat és jelző, a megerősítés és két szövege, a mértékegység-hiba, az összefoglaló formázása és elkészítés nélküli tartalma, az előzmény, a címke), egyenként visszaállítva.
- **Eredmény:** PASS – mind elbukik. A „sima válasz” és a „kézi piszkozat” teszt a vázzal is zöld volt (regresszióvédelem).
- **Következtetés:** –

### V-89 – Saját hiba: a nem illő mértékegység csendes cseréje
- **Dátum:** 2026-11-16
- **Állítás:** Az átvett receptötlet sorai helyesen jelennek meg az űrlapon.
- **Kockázat:** Közepes (hibás mennyiség menthető).
- **Ellenőrzési módszer:** `/code-review`, Spec-tengely (U1).
- **Eredmény:** FAIL – a meglévő `unitsFor` a nem illő egységet szó nélkül az első illőre cserélte, a mennyiség változatlan maradt (a mérésben valós eset: „vöröshagyma 1 db”, a vöröshagyma tömegben mérhető). Javítva: mezőhiba és teszt.
- **Következtetés:** modelltől jövő adatnál a meglévő űrlap csendes alapértékeit is végig kell gondolni.

### V-90 – A kinézet tesztjeinek elválasztó ereje
- **Dátum:** 2026-11-17
- **Állítás:** A `v0.8.0` új tesztjei elbuknak, ha a kinézet szabályait megsértjük.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** 40 mutáció (S1 9 + e2e 1, S1-review 3, S2 8, S3 7, S4 5, S2–S4-review 3), egyenként visszaállítva; az e2e-javításoknál (nyomtatás sötétben, csoportjelölő, `color-scheme`) a teszt a javítás előtt ugyanazon a stacken piros volt.
- **Eredmény:** PASS, négy erősítéssel: túlélt és erősítve H3 (az oldalváltás nem zár – a teszt a link kattintását nézte), L5 (tároló nélkül a választás nem látszott), M5 (a csoporton belüli sorrend – a tesztadatban egybeesett az ábécérenddel), és a fókusz-teszt (V-92); J1 egyenértékű (lejárt és hamarosan lejáró nem lehet egyszerre, `Expiry.cs`). A `tokens.test` „a becsült csík világosabb a mezőkeretnél” elvárása az S3-ban „elkülönül a felülettől”-re változott, mert sötét palettán a felület sötét (review T7).
- **Következtetés:** a vázzal már zöld vagy a valóságtól elszakadt tesztet mutációval kell igazolni.

### V-91 – Saját hiba: mutációs parancs, amely nem commitolt munkát dobott volna el
- **Dátum:** 2026-11-17
- **Állítás:** A mutációs parancs csak a mutációt vonja vissza.
- **Kockázat:** Magas (adatvesztés).
- **Ellenőrzési módszer:** a Claude Code automatikus védelme.
- **Eredmény:** FAIL – a parancs végén `git checkout -- index.css` állt, amely az összes nem commitolt CSS-munkát visszaállította volna; a védelem megállította, nem futott le.
- **Következtetés:** mutációt csak tárolás–visszaírás módszerrel.

### V-92 – Saját állítás: „a fókusz-teszt bizonyítja, hogy a fejsáv nem takarja a fókuszt”
- **Dátum:** 2026-11-17
- **Állítás:** Az e2e fókusz-teszt elbukik a görgetési margó nélkül.
- **Kockázat:** Közepes (WCAG 2.4.11).
- **Ellenőrzési módszer:** mutáció (görgetési margó 0).
- **Eredmény:** FAIL – a teszt margó nélkül is zöld volt, mert a Chrome a fókuszált elemet középre görgeti. Átírva: a görgetési margót méri a fejsáv és a sáv magasságához; utána a mutáció elbukik.
- **Következtetés:** a böngésző viselkedését nem szabad feltételezni; a mechanizmust kell mérni.

### V-93 – Saját hiba: a panel és a fejsáv viselkedése (az S1-review találta)
- **Dátum:** 2026-11-17
- **Állítás:** A Profilom panel és a ragadós fejsáv minden szélességen és billentyűzettel is jól működik.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** `/code-review` (Spec-tengely), mérés 760–1100 px-en.
- **Eredmény:** FAIL – a panel nyitva maradt, ha a fókusz Tabbal elhagyta (2.4.11), és 760–1000 px között a fejsáv 158 px magasra tört. Javítva: bezárás fókuszvesztéskor és Escape a dokumentumon; alsó sáv 1024 px alatt; tesztekkel.
- **Következtetés:** a köztes szélességeket (tablet) is mérni kell.

### V-94 – „Az első e2e-hullám hibája a lassú API”
- **Dátum:** 2026-11-17
- **Állítás:** Az API újraindítása utáni első futás asztali hibái a hideg API lassúságából jönnek.
- **Kockázat:** Alacsony.
- **Ellenőrzési módszer:** az API kérésnaplója a hibás futás alatt; 8 egyidejű hideg felhasználó mérése.
- **Eredmény:** Részben FAIL – egyik kérés sem tartott 1,7 mp-nél tovább, 8 hideg felhasználó kb. 1,9 mp; a késés a helyi környezetben van (valószínűleg a Docker Desktop porttovábbítása). A CI-ban (Linux) az e2e első futásra átment ([run 44160245178](https://github.com/toldor/kamra/actions/runs/44160245178) (#131, `ded39b8`)).
- **Következtetés:** a feltételezett okot mérni kell, mielőtt rá hivatkozunk.

### V-95 – Saját hiba: nyomtatás sötét témában és a csoportjelölő (az S2–S4-review találta)
- **Dátum:** 2026-11-17
- **Állítás:** A nyomtatás és a kategóriacsoportok minden témában helyesek.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** `/code-review` (Spec-tengely).
- **Eredmény:** FAIL – sötét témában világos szöveg került volna fehér papírra; a `summary` `display: flex` eltüntette a nyitás/zárás jelölőt; a témaválasztó gombjai szövegmező-stílust kaptak. Javítva, e2e- és Vitest-tesztekkel.
- **Következtetés:** új témánál a nyomtatást és a böngésző saját vezérlőit is végig kell nézni.

### V-96 – Az asztali elrendezés és a Kérdezz oldal tesztjeinek elválasztó ereje
- **Dátum:** 2026-11-17
- **Állítás:** Az S5, az S6 és a késői javítások új tesztjei elbuknak, ha a szabályaikat megsértjük.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** 19 mutáció (S5 P1–P7, S6 Q1–Q8, javítások R1–R4), egyenként visszaállítva; az e2e-javításoknál (az „Új tétel” kártya késő kapcsolónál, a receptrács, a nyomtatás, a gombméret) a teszt a javítás előtt piros volt.
- **Eredmény:** PASS, két erősítéssel: P2 (a két szűrőgomb kizárása csak az egyik irányban volt tesztelve), R3 (a fókusz a mezőn volt a teszt előtt is).
- **Következtetés:** –

### V-97 – Saját hibák az asztali elrendezésben (az S5-review találta)
- **Dátum:** 2026-11-17
- **Állítás:** Az összegző sáv, a kártyák és a receptrács a spec szerint működik.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** `/code-review` (két tengely, egy ügynök).
- **Eredmény:** FAIL – az „Új tétel” kártya a böngésző nyitáskor kiadott eseménye miatt nyitva ragadhatott (időzítésfüggő, e2e-vel reprodukálva), az utolsó receptkártya elvesztette az alsó keretét, 1440 px fölött 4 oszlopos lett a rács, a tiltott szűrőgomb elvette a fókuszt, a nyomtatáson és hibás lekérésnél felesleges vagy elavult elemek maradtak. Javítva, tesztekkel.
- **Következtetés:** natív elemeknél (`<details>`) a böngésző eseményeit is figyelembe kell venni; a régi CSS-szabályok (`:last-child`) új környezetben is hatnak.

### V-98 – Saját hibák a Kérdezz oldalon (az S6-review találta)
- **Dátum:** 2026-11-17
- **Állítás:** A Kérdezz oldal új vezérlői teljesítik a projekt akadálymentességi minimumát.
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** `/code-review`; mérés.
- **Eredmény:** FAIL – a kis gombok 36 px magasak voltak (a minimum 44 px), a megtagadott vágólap kezeletlen hibát adott, a gomb neve nem tartalmazta a látható szót (WCAG 2.5.3), a folytató gomb után elveszett a fókusz, és egy hibás válasz felülírta a beírt piszkozatot; sötét témában az avatar háttere eltűnt. Javítva (a másológomb a fejlesztő kérésére csak ikon, szöveges névvel), tesztekkel.
- **Következtetés:** új, kis vezérlőnél a projekt saját minimumát (44 px) is mérni kell, nem csak a WCAG-ét.

### V-99 – „A picomatch-figyelmeztetés nem érinti a felhasználókat”
- **Dátum:** 2026-11-17
- **Állítás:** A CI-t elbuktató `picomatch` ReDoS-hiba (GHSA-fc5q-39xc-vjpf, ≤ 4.0.7, javított változat nincs) csak a fejlesztői eszközökben van, a felhasználóhoz kerülő kódban nem.
- **Kockázat:** Alacsony (a build csak a projekt saját glob-mintáit dolgozza fel).
- **Ellenőrzési módszer:** `npm audit --omit=dev` (0 sérülékenység); `npm ls picomatch` (csak `vite`, `vitest`, `tinyglobby`, `fdir` alatt); az `npm audit fix --force` a `vitest`-et 3.1.4-re vinné vissza, ezért nem alkalmazható.
- **Eredmény:** PASS. A fejlesztő döntése (A): a frontend kapuja a futásidejű csomagokra blokkoló, a teljes ellenőrzés jelző (`continue-on-error`), dokumentált elfogadott kockázatként ([privacy_licensing.md](../05_security_ops/privacy_licensing.md) „Sérülékenységek”).
- **Következtetés:** a javított `picomatch` megjelenésekor a teljes ellenőrzést vissza kell állítani blokkolóra.

### V-100 – „A metrika-lekérdezések a definíció szerint számolnak”
- **Dátum:** 2026-11-19
- **Állítás:** A [metrics.sql](../01_product/metrics.sql) négy lekérdezése a [metrics.md](../01_product/metrics.md) definícióit valósítja meg (a hamarosan lejáró határ, a budapesti nap, az aktív háztartás, a G1 eredeti és pazarolt mennyisége, a mondatonkénti számolás, az ablakok határai).
- **Kockázat:** Közepes (a North Star és a guardrailek a dolgozat értékelésének alapjai; egy rossz határ csendben torzít).
- **Ellenőrzési módszer:** kézzel számolt értékek metrikánként külön, frissen migrált adatbázisban ([MetricsQueryTests.cs](../../tests/KamraApp.Integration.Tests/MetricsQueryTests.cs)); mutációs ellenőrzés a lefordított tesztkönyvtár SQL-másolatán (a forrás érintetlen), és a Domain `Expiry.SoonExpiringDays` állandóján tárolás–visszaírás módszerrel; két review (Claude, két külön ügynök: kódolási szabályok és spec).
- **Eredmény:** PASS a javítások után. Az első körben 25 SQL-mutációból 24 és az állandó elbukott; az „UTC-nap” mutáció túlélt (két eset egymást kompenzálta), a teszt erősítve. A spec-review további öt határ-mutációt talált, amely túlélt volna (az ablakok szűkítése), és egy valódi hibát: a G2 14 napja `interval '14 days'`-szel UTC-munkamenetben 336 óra, így a nyári időben regisztráltnál egy órát csúszott – javítva (budapesti falióra), tesztesettel. A végső kör: 36 SQL-mutáció és az állandó, 37/37 elbukott.
- **Következtetés:** az ablakhatárokat mindkét irányban (szűkítés és tágítás) kell mutálni; az elsőként megírt tesztadat csak a tágítást fogta meg.

### V-101 – „A futtatási parancsok a Compose-stacken működnek”
- **Dátum:** 2026-11-19
- **Állítás:** A `metrics.md` két parancsa (a mai nap és a `PGOPTIONS`-szal megadott nap) a helyi Docker Compose adatbázisán lefut, a `postgres:18` image ismeri az `Europe/Budapest` zónát, és a G3 naplós PowerShell-parancsa kiszámolja a p95-öt.
- **Kockázat:** Alacsony.
- **Ellenőrzési módszer:** futtatás a helyi stacken (`kamra`), a `kamra.as_of=2026-11-30` beállítással (a hetek nov. 16-ra és 23-ra léptek); a naplós parancs az elkülönített e2e-stacken a `quick-entry.spec.ts` után (LLM-csonk).
- **Eredmény:** PASS – a lekérdezések kilépési kódja 0; a dátum-felülírás hat; a naplóból 8 LLM-hívás, p95 95 ms (a csonk válaszideje).
- **Következtetés:** a parancsok a dokumentált formában használhatók; a valódi LLM-válaszidőt a tesztfelhasználói mérés adja.

### V-102 – „A G1 a mozgáskori lejárattal számol” (a data_model korábbi állítása)
- **Dátum:** 2026-11-19
- **Állítás:** A `data_model.md` (az MI javaslata egy PR-review nyomán, [P-14](prompt_log.md)): „a metrikák (megmentett főzés, G1) az `ExpiryDateAtMovement`-tel számolnak”.
- **Kockázat:** Közepes (téves pazarlási arány).
- **Ellenőrzési módszer:** a kód végigkövetése: a lejárat szerkesztése (`PantryItem.UpdateDetails`) nem ír mozgást, ezért egy mozgás nélkül javított lejárat a mozgáskori dátumon marad; teszteset: nov. 5-i tétel, mozgás nélkül nov. 20-ra javítva.
- **Eredmény:** **FAIL** a G1-re: a mozgáskori lejárat szerint a még jó tétel lejártnak és 100%-ban pazaroltnak látszana. A North Starra az állítás helyes. Javítva: a G1 a tétel aktuális lejáratával számol; a `data_model.md` és a `metrics.md` pontosítva, a teszt a javított lejáratú tételt ellenőrzi.
- **Következtetés:** egy „a múltat védő” mező csak azokra az adatokra véd, amelyek változását naplózzuk; a definíciót a tényleges írási utakkal kell összevetni.

### V-103 – „Az ajánlás-végpont p95-je 300 ms alatt van” (QA-5, S-3)
- **Dátum:** 2026-11-19
- **Állítás:** 10 párhuzamos felhasználónál, háztartásonként 50 készlettétellel az ajánlás p95 válaszideje legfeljebb 300 ms, hibás válasz nélkül.
- **Kockázat:** Alacsony.
- **Ellenőrzési módszer:** terheléses mérés a [recommendations.mjs](../../tests/perf/recommendations.mjs) szkripttel a Docker Compose stack ellen (külön projekt, 8091-es port): 50 bemelegítő és 500 mért kérés, háromszor; változatok: 300 tétel/háztartás, illetve 50 felhasználó 1000 kéréssel ([performance.md](../04_quality/performance.md)).
- **Eredmény:** PASS – p95 22,2, 21,1 és 18,0 ms, 0 hiba; 300 tételnél p95 24,7 ms; 50 felhasználónál p95 109,8 ms (a cél ekkor is teljesül). A válaszidő a párhuzamossággal nő, a készlet méretével alig, miközben a konténerek CPU-terhelése alacsony maradt.
- **Következtetés:** a cél bőven teljesül, javítás nem kell; a valószínű korlát a kérésenkénti adatbázis-körök száma (a biztonsági bélyeg ellenőrzése is), ezt egy későbbi mérés bonthatja tovább.

### V-104 – A tesztjelentés darabszámai a `v0.8.0` után
- **Dátum:** 2026-11-21
- **Állítás:** unit 616, integrációs 295 (+2 `LiveAI`) ([test_report.md](../04_quality/test_report.md)); az MI állapotfájlja (a repón kívül) 289 integrációs tesztet írt.
- **Kockázat:** Alacsony.
- **Ellenőrzési módszer:** teljes `dotnet test` a `docs/submission-prep` ágon.
- **Eredmény:** PASS a tesztjelentésre – 913 teszt, 911 sikeres, 2 kihagyott (`LiveAI`, kulcs nélkül). Az állapotfájl elavult volt: a 289 a CAP-12 előtti szám, a különbség a 6 metrika-teszt.
- **Következtetés:** a darabszámot a tesztjelentésből vagy egy futásból kell venni, nem az MI munkajegyzetéből.

### V-105 – „A konfigurált hálózat nélkül a továbbított fejlécet senki nem hamisíthatja” (T1, K1)
- **Dátum:** 2026-11-21
- **Állítás:** az MI első változata a `ForwardedHeaders` middleware-t bármilyen nem üres beállításnál bekapcsolta. Abból indult ki, hogy üres megbízható-lista esetén senkit nem bíz meg.
- **Kockázat:** Magas (az auth rate limit megkerülhető lett volna).
- **Ellenőrzési módszer:** mutációs ellenőrzés a `ForwardedHeadersTests`-en, 7 mutációval.
- **Eredmény:** **FAIL** az eredeti feltevésre: ha a `KnownProxies` és a `KnownIPNetworks` is üres, az ASP.NET Core **minden** proxyt megbíz. Egy `" , "` beállítás tehát bárkinek megengedte volna a cím hamisítását. Javítás: csak legalább egy érvényes hálózattal kapcsol be. Új teszteset (`null` és `" , "`), a hibát visszaállító mutáció (M3b) elbukik. Mellékeredmény, PASS: az IPv4-be ágyazott IPv6-címet a keretrendszer magától illeszti (F3).
- **Következtetés:** a „feltétel nélkül bekapcsolva is ártalmatlan” mutációt nem szabad egyenértékűnek tekinteni, amíg egy teszt nem bizonyítja.

### V-106 – „Az antiforgery-süti alapból a kérés sémáját követi (`SameAsRequest`)” (V-12, `AuthenticationSetup.cs`)
- **Dátum:** 2026-11-22
- **Állítás:** a kód megjegyzése (V-12 óta) és erre építve a T1 biztonsági reviewja szerint az antiforgery-süti alapértelmezett `SecurePolicy`-je `SameAsRequest`. Ezért a proxy mögött elég lenne az `X-Forwarded-Proto` átvétele.
- **Kockázat:** Közepes (az élő példányon `Secure` nélküli süti).
- **Ellenőrzési módszer:** integrációs teszt a sütifejlécre, a proxy mögött és közvetlen https-en.
- **Eredmény:** **FAIL:** az alapérték `None`, a süti közvetlen https-en sem kap `Secure` jelzést. Javítás: `SameAsRequest` kifejezetten, és a megbízható proxytól az `X-Forwarded-Proto` is átjön. 3 teszt, mutáció 3/3. A V-12 (sima HTTP-n is kiadott token) változatlan.
- **Következtetés:** a keretrendszer alapértékére vonatkozó megjegyzést teszttel kell igazolni. A review is a megjegyzésre épített, nem a viselkedésre.

### V-107 – A T1 reviewjai (Claude Code `/code-review`, `/security-review`; Antigravity, Claude Sonnet 4.6: szakasz-review és ellenséges teszt)
- **Dátum:** 2026-11-22
- **Állítás:** a reviewk megállapításai a T1 kódjára (`9331e39..HEAD`).
- **Kockázat:** Közepes.
- **Ellenőrzési módszer:** minden állítás a kóddal, teszttel vagy forrással összevetve; az ellenséges tesztek beillesztve és lefuttatva.
- **Eredmény:** **Részben PASS.**
  - `/code-review`: 2 valós (unit tesztek, végpont a szkript hibájában), 2 a T3-ba (ADR, README), 6 elvetve indokkal.
  - `/security-review`: magas vagy közepes sebezhetőséget nem talált. Egy keményítési javaslata a V-106-hoz vezetett.
  - Antigravity szakasz-review: 22 pontból 1 kódváltozás (SHA-256-os összehasonlítás), 3 a T3-ba, 2 téves (#1 rétegsértés, #11 `operationId`), a többi már benne volt vagy elvetve.
  - Antigravity ellenséges teszt: 14 eset, mind zöld, hibát nem talált; 2 gyenge teszt megerősítve, 2 duplikáció kihagyva.
- **Következtetés:** az azonos modellcsaládú reviewer (V-38) új hibát nem talált. A valódi hibákat (V-105, V-106) a mutáció és a teszt fogta meg.

### V-108 – „A Caddy mögött a bejelentkezés rate limitje kliensenként számol” (élő példány, T1 K1)
- **Dátum:** 2026-11-22
- **Állítás:** az élő példányon a továbbított `X-Forwarded-For` (a Caddy írja, az API a Compose-hálózatról fogadja el) külön rate-limit keretet ad minden kliensnek; enélkül a világ összes látogatója egy közös, percenként 10 kéréses kereten osztozna.
- **Kockázat:** Közepes (a témavezető kizárható lenne a belépésből).
- **Ellenőrzési módszer:** élő próba: a laptopról (otthoni wifi) 11 hibás belépés egy kitalált címmel egy percen belül, ugyanabban a percben belépés a `tomi@pelda.hu` fiókkal egy telefonról, mobilnetről ([manual_tests.md](../04_quality/manual_tests.md) MT-05, 11. lépés).
- **Eredmény:** **PASS** – a laptop a „Túl sok kérés érkezett” üzenetet kapta, a telefon közben be tudott lépni.
- **Következtetés:** a tesztekben (`ForwardedHeadersTests`) a kapcsolat címét egy tesztszűrő állítja be; az élő próba igazolja, hogy a valódi Caddy–API láncban is a kliens címe a kulcs.

### V-109 – A bővített tesztfiók-betöltő, az S7 várt dátuma és az UAT 2. kör észrevételei
- **Dátum:** 2026-11-30 – 2026-12-01
- **Állítás:** (1) a bővített `demo-seed.mjs` után az ajánló 8 elkészíthető és 10 majdnem elkészíthető receptet ad, a Lecsó csak a paradicsom miatt „majdnem” (a `demo_script.md` 4. lépése igaz marad), és a „legalább 5 elkészíthető” ellenőrzés elbukik, ha a feltétel nem teljesül; (2) a nov. 30-i (hétfői) körben a „pénteken” lejárat dec. 4.; (3) az UAT észrevételei mögött: az ajánló minden elkészíthető receptet mutat, a hamarosan lejárók csak a sorrendet adják (K1); a kenyér kilogrammban nem vihető fel, mert a hozzávaló dimenziója rögzített (U2 kívánsága).
- **Kockázat:** Közepes (a témavezető és a bírálók ezt az adatot látják; a dolgozat 9.4. táblázata ezekre épül).
- **Ellenőrzési módszer:** (1) eldobható helyi stacken (`docker compose -p kamra-seedcheck`, utána `down -v`) a szkript futása `teszt_1@pelda.hu`-ra, ismételt futás, mutáció (a küszöb 9-re emelve, tárolás–visszaírás módszerrel); előtte Python-szimuláció a `recipes.json` alapján; (2) kódolvasás: `ExpiryWords.cs:85` és `Today.cs` (budapesti nap); (3) kódolvasás: `Recommender.cs` (a besorolás csak a hiányok számától függ, a lejárat a rangsor kulcsa), `RecommendationsPage.tsx` (az oldal a szabályt nem írja ki), `data_model.md:252`, ADR-0002.
- **Eredmény:** (1) **PASS** – 0-s kilépés, a valódi ajánló pontosan a szimuláció listáit adta; ismételt futás: 2-es kód; mutáns: 1-es kód („Csak 8 elkészíthető recept …”), a fájl bájtra azonosan visszaírva. **FAIL (az MI saját számolása, javítva):** a régi betöltőt 11 tételesnek írta (9 volt), és a hamarosan lejárókat 6-nak (5: a küszöb a mai nap + 2 nap, `SoonExpiringDays = 2`, a +3 napos tételek nem számítanak). (2) **PASS** – hétfőről a következő péntek dec. 4. (3) **PASS** mindkettő.
- **Következtetés:** a runbook és a changelog a futás eredményét írja; a K1 megértési, nem működési hiba; a darab–tömeg átváltás továbbfejlesztési lehetőség lett a `scope_contract`-ban.

### V-110 – Az UAT 2. kör K1–K3 javítása: a három szöveg és a tesztek
- **Dátum:** 2026-12-11
- **Állítás:** a „Mit főzzek?” oldal kimondja a US-3 szabályát (minden elkészíthető és legfeljebb két hozzávalóval hiányos recept, a hamarosan lejárókat felhasználó elöl), a Készlet a cím alatt megnevezi a két felvételi módot, ha a mondatos bevitel be van kapcsolva, a Kérdezz bevezetője a Készlet oldalra küld a vásárlás rögzítéséhez; a meglévő működés nem változik.
- **Kockázat:** Alacsony (szöveg; a K2 helye az oldalsáv rögzítését érintheti).
- **Ellenőrzési módszer:** a szöveg összevetése a `scope_contract` US-3 pontjával és a `Recommender.cs` rangsorával; Vitest-állítás mindháromra; mutáció (a három forrásfájl egyenként visszaállítva a `develop` változatára, tárolás–visszaírás módszerrel); a teljes helyi kapu, e2e az izolált stacken (`-p kamra-e2e`, 8090).
- **Eredmény:** **PASS** – mindhárom mutánst egy-egy teszt elkapja. **FAIL (javítva):** (1) a K1 jóváhagyott szövege („amelyhez megvan vagy majdnem megvan minden hozzávaló … az kerül előre”) pontatlan volt: a majdnem elkészíthetők rangsorában a hiányok száma az első kulcs, ezért „legfeljebb kettő hiányzik” és „előrébb kerül”; (2) a K2 az oldalsávban a `desktop.spec.ts` „the side column stays in view” tesztjét pirosra fordította (az oldalsáv magasabb lett, és a `PantryPage` mérése szerint már nem fért ki, így nem `sticky`), ezért a tipp a cím alá került; (3) a Kérdezz oldalon a második „Készlet” link a menüre váró `findByRole('link', { name: 'Készlet' })` lekérdezéseket (két Vitest, egy e2e) kétértelművé tette, ezek a menüre szűkültek. *Helyesbítés (2026-12-12, V-115):* a `ChatPage.test.tsx` két lekérdezése akkor csak `findAllByRole`-ra változott (bármelyik „Készlet” linket elfogadta, a teszt gyengült); a menüre szűkítés a review után készült el. Ismert instabilitások előjöttek, kód nélkül tisztultak: a Vitest egy-egy tesztje terhelés alatt, az e2e asztali tesztjei az API újraindítása után (V-94).
- **Következtetés:** a felületi szöveg helyét is e2e méri, nem csak a tartalmát; az újratesztelés eredménye az `uat.md`-ben.

### V-111 – „A fiók törlése láncban törli a háztartás minden adatát”
- **Dátum:** 2026-12-11
- **Állítás:** (a `uat2_moderator.md`, a runbook 9. lépése, a `privacy_licensing.md` és a `KamraDbContext.cs` megjegyzése szerint) egyetlen `DELETE FROM "AspNetUsers"` a háztartást és minden adatát törli, mert a kulcsok `ON DELETE CASCADE`, illetve a `NO ACTION` a mondat végén ellenőriz.
- **Kockázat:** Közepes (a résztvevői adatok törlése és a tesztfiókok újratöltése ezen múlik; adatvédelmi ígéret).
- **Ellenőrzési módszer:** élő futás a három UAT-fiókra (előtte mentés), utána `pg_constraint` lekérdezés és a hivatkozó sorok keresése; integrációs teszt (`RecipesApiTests.The_account_deletion_script_removes_a_household_whose_own_ingredient_is_in_its_own_recipe`): két háztartás saját zabtejjel, saját receptben, készlettel; mutáció a szkripten (a `Recipes` sor törölve; a `Recipes` törlés minden háztartásra kiterjesztve).
- **Eredmény:** **FAIL** – az élő törlés `FK_RecipeIngredients_Ingredients_IngredientId` hibával megállt (két résztvevő saját „zabtej” hozzávalót vett fel, és saját receptben használta); a tranzakció visszagördült, adat nem veszett. A PostgreSQL a háztartás kaszkádágait egyenként futtatja, a `NO ACTION` ellenőrzés a hozzávaló-ág után, a recept-ág előtt fut. Javítás: `docs/05_security_ops/delete-account.sql` – sorrendben töröl (a hivatkozó sorok, a receptek, a hozzávalók, végül a fiók), a runbook ezt futtatja `psql -1`-gyel; az élő példányon így törlődött a három fiók (22 mozgás, 18 tétel, 2 recept, 2 saját hozzávaló), utána egy üres, ismeretlen fiók is (a fejlesztő döntése). A teszt: az egyetlen `DELETE` 23503-mal bukik, a szkript az egyik háztartást teljesen törli, a másikat érintetlenül hagyja; mindkét mutánst elkapja.
- **Következtetés:** a „cascade ellenőrizve” állítás a kulcsok listáján alapult, nem futáson; törlési eljárást valódi, hivatkozásokkal teli adaton kell kipróbálni. Migráció nem kellett (a séma a kiadás előtt nem változik).

### V-112 – „A `develop` buildje és a függőségi kapu zöld” (2026-12-11)
- **Dátum:** 2026-12-11
- **Állítás:** a dec. 5-i zöld CI után a `develop` változatlanul fordul.
- **Kockázat:** Magas (a `v1.0.0` buildje a VM-en ugyanezzel a kapuval fut).
- **Ellenőrzési módszer:** az e2e-stack buildje, `dotnet restore -warnaserror`, `dotnet list package --vulnerable --include-transitive`; a GitHub Advisory API (`/advisories/GHSA-47j5-f64q-w7xc`); a futtatókörnyezet változata a konténerben (`dotnet --list-runtimes`).
- **Eredmény:** **FAIL** – dec. 10-én megjelent a GHSA-47j5-f64q-w7xc (CVE-2026-136581, közepes, DoS az ASP.NET Core Identity passkey-feldolgozásában; a Kamra jelszavas belépést használ), a `NU1902` hibává válik, a build megáll. A 10.0.15 még érintett, a javítás a 10.0.16 (a NuGet-csomagok és a `Microsoft.AspNetCore.App` futtatókörnyezet). Javítás: az öt Microsoft-csomag és a `dotnet-ef` 10.0.16-ra (a dependabot-ág többi, minor verzióugrása nem, a kiadás előtti napon); a helyben gyorsítótárazott `aspnet:10.0` image 10.0.12-t futtatott, `docker pull` után 10.0.16; a runbook frissítése `docker compose build --pull`. Utána: sérülékeny csomag nincs, a teljes helyi kapu zöld, CI zöld ([run 48845093845](https://github.com/toldor/kamra/actions/runs/48845093845)).
- **Következtetés:** a zöld CI csak a futás napjára igaz; kiadás előtt a függőségi kaput újra kell futtatni, és az image-et `--pull`-lal kell építeni.

### V-113 – A helyi lefedettségi kapu
- **Dátum:** 2026-12-11
- **Állítás:** a CI lefedettségi parancsa (`--coverlet-threshold 80 --coverlet-threshold-type line`) helyben is zöld.
- **Kockázat:** Alacsony.
- **Ellenőrzési módszer:** a parancs helyben a javított ágon és egy `develop` worktree-ben (a `NU1902` miatt `-p:NuGetAudit=false`-szal fordítva); a cobertura riport csomagonként.
- **Eredmény:** **FAIL (helyi környezet, nem a változtatás)** – mindkét ágon 625/625 teszt zöld, de a futás `error: 1`-gyel zárul: helyben az `Api` és az `Infrastructure` is a riportba kerül (5%, 1%), a kapu tárgya, a Domain (96,8%) és az Application (97,5%) a küszöb fölött. A CI-ben ugyanez a parancs zöld.
- **Következtetés:** helyben a csomagonkénti értéket kell nézni; a mérvadó a CI-futás.

### V-114 – „A chat receptötletéből az űrlap a jóváhagyott mennyiségeket menti” (MT-08)
- **Dátum:** 2026-12-12
- **Állítás:** (a receptötlet terve, Review U1, Q8: A szerint) a chat ötletének a hozzávalóhoz nem illő egységét az űrlap nem váltja át: jelzi, és a felhasználó választ; a mentett recept mennyiségei a felhasználó által látottak.
- **Kockázat:** Közepes (hibás receptmennyiség a főzés levonásában; LLM-kimenet ellenőrzés nélküli felhasználása, AGENTS.md 5.).
- **Ellenőrzési módszer:** a fejlesztő kézi tesztje (MT-08, B10); az élő adatbázisban a mentett recept sorai (`Quantity`, `EnteredUnit`); kódolvasás (`RecipeForm.tsx`: `unitsFor`, `submit`); a javítás után Vitest-teszt és mutáció (a mentés tiltása kivéve), e2e, a fejlesztő újrapróbája az élőn.
- **Eredmény:** **FAIL (javítva, `dfefaba`)** – a tejföl 0,2 g-ként, a finomliszt 0,02 g-ként mentődött (a felület 0-nak mutatta), mert a nem illő egységű sor választója az első illő egységet (g) mutatta, a mentés pedig törölte a mezőhibát, és ezt az egységet küldte az eredeti számmal. A meglévő teszt csak a jelzést ellenőrizte, a mentést nem. Javítás: a sor egysége „Válassz…”, és amíg nem illő egység van, a mentés megáll a sor hibájával; a kézzel írt receptnél változatlanul az első illő egység az alapérték. Az új teszt a mutánson elbukik; az újrapróba élőben rendben.
- **Következtetés:** egy jelzett hiba csak akkor véd, ha a mentés is figyelembe veszi; a csendes alapérték egy LLM-kimenetnél adatot hamisít. A hasonló helyeken (a mondatos bevitel kártyái) a mezőhiba a jóváhagyást már eddig is megállította (`QuickEntry.tsx`, „Add meg a mértékegységet.”).

### V-115 – Kiadás előtti review: „a repó tiszta, és a `v0.9.0` óta csak a kért változások kerültek be”
- **Dátum:** 2026-12-12
- **Állítás:** a `v1.0.0` előtt a repóban nincs ott felejtett fájl, halott kód, fölösleges függőség vagy titok, és a `v0.9.0` óta változott kód a dokumentált szabályokat (AGENTS.md) és a specet (scope_contract, uat.md K1–K3, MT-08) követi.
- **Kockázat:** Közepes (a leadott, bírált változat).
- **Ellenőrzési módszer:** (1) gépi higiéniai átvizsgálás a teljes repóra: `git ls-files` a szemétre és a nagy fájlokra, hivatkozás nélküli képek, debug-maradék és `TODO`, a npm- és a NuGet-csomagok használata, a konfigurációs kulcsok olvasása, gitleaks a teljes történetre (278 commit); (2) `/code-review` skill a `v0.9.0...HEAD` diffre, két független al-ágenssel (Standards, Spec); (3) `/ponytail-audit` a teljes repóra (túlbonyolítás). A review-k állításait az MI a kódban ellenőrizte, és valós / téves / mérlegelés szerint sorolta.
- **Eredmény:** (1) **PASS** – szemét, halott kód, fölösleges függőség, halott konfiguráció és titok nincs. (3) **PASS** – a 14 backend-interfész a tesztek portja (ADR-0004), kézzel írt szabványos megoldás nincs; egyetlen kozmetikai észrevétel: öt, csak a saját fájlban használt típus fölösleges `export`-ja (nem javítva). (2) **FAIL (javítva):** P1 – az MT-08 javítása (`dfefaba`) a chatből jött piszkozathoz kézzel adott sort is a chat soraként kezelte (hamis „A chat ötletében 0 g szerepelt” üzenet, a régi alapegység helyett „Válassz…”); javítás: soronkénti `fromIdea` jelölés, új teszt, mutáció; S4 – a `ChatPage.test.tsx` két lekérdezése gyengült (`findAllByRole`), és a V-110 ezt pontatlanul írta le; javítás: a menüre szűkítve, a V-110 helyesbítve; S5 – a törlőszkript táblalistáját semmi nem védte egy új háztartás-tábla ellen; javítás: integrációs teszt, amely minden `HouseholdId` oszlopos táblát keres a szkriptben (mutáció: egy sor törlése → piros); S3 – az `NpgsqlCommand` példányok eldobása a tesztben (`await using`); P3, P5 – az `uat.md` K2 feltétele és a changelog hivatkozása. **Téves:** P2 (a K3 szövege kikapcsolt mondatos bevitelnél) – a chat és a mondatos bevitel ugyanazt a `Llm:Enabled` kapcsolót olvassa (`AskChat.cs:76`, `IIngredientParser.cs`). **Nem javítva (tudatosan):** S1 – hat commit tárgysora 72 karakternél hosszabb (AGENTS.md 8.; a pusholt történetet nem írjuk át); P4 – a K1 jóváhagyott mondata a majdnem elkészíthető csoportra egyszerűsít (ott a hiányok száma az első kulcs; a dolgozat 9.4. jelzi); S2, S6 – mérlegelési szagok (`as Unit` cast az őr után, a seed szkript három ciklusa).
- **Következtetés:** a független review a saját, előző napi javítás hibáját is megtalálta; a javítás után is kell review, nem csak a teszt.

### V-116 – A dolgozat v4: „a kommentekre adott válaszok és a beírt módosítások a kódot és a forrásokat követik”
- **Dátum:** 2026-12-15
- **Állítás:** a dolgozat kódra, mérésre és forrásra vonatkozó állításai, a fejlesztő kommentjeire adott válaszok és a követett változtatások a repó jelenlegi állapotát (`release/v1.0.0` @ `19ff797`) és a hivatkozott forrásokat követik; a terjedelem 46–49 oldal marad.
- **Kockázat:** Közepes (a bírált dolgozat szövege).
- **Ellenőrzési módszer:** minden válasz előtt a kód vagy a doksi elolvasása (pl. `Recommender.cs`, `ConfirmCooking.cs`, `IngredientLocks.cs`, `SuggestionRules.cs`, `KamraTools.cs`, `quick-entry.v3.txt`, `AuthenticationSetup.cs`, `Dockerfile`, `test_report.md`, `data_model.md`, ADR-0006/0008/0009/0010); a források ([1] Nébih, [2] Eurostat, [5] KitchenPal) szó szerinti egyeztetése; a beírt szöveg visszaolvasása a PDF-ből; oldalmérés `pdftotext`-tel; a docx XML-jében a revíziók és a kommentek szerzőjének és dátumának ellenőrzése.
- **Eredmény:** **PASS** – a válaszok állításai a kódban és a forrásokban megtalálhatók, a terjedelem 49 oldal. **FAIL (javítva):** (1) az első beíró szkript az új bekezdéseket a következő címsor stílusával szúrta be (a fejezetszámozás elcsúszott) – visszaállítás mentésből, új beszúrási mód; (2) a #18 cseréje az első előfordulásra (a Bevezetés bekezdésére) került, nem a kommentelt helyre, és dupla „és” lett belőle – mindkét hely egységesen javítva; (3) a #88 javaslatában az MI „23 kérdést” írt, amit a prompt-napló nem igazol – a beírt mondat a P-05 22 kérdésére hivatkozik; (4) a követett változtatások és a válaszkommentek a bejelentkezett Office-fiók miatt a fejlesztő nevén kerültek be a „Claude” helyett – a szerző az XML-ben időbélyeg alapján javítva (a fejlesztő saját kommentjei korábbiak), a szkriptekben `Options.UseLocalUserInfo = $true`.
- **Következtetés:** a Word-automatizálás eredményét is vissza kell olvasni (PDF-szöveg, XML-szerző); egy keresés-csere csak akkor biztonságos, ha a keresett szöveg egyedi.

### V-117 – Stretch 2: „a kipipált sor egyszer lesz javaslat, a pipa nélküli a listán marad, és a felület csak megerősítés után töröl”
- **Dátum:** 2026-12-15
- **Állítás:** a `POST /item-proposals/from-shopping-list` csak a háztartás kipipált sorait veszi le, két egyidejű kérésnél is csak egyszer; a zár alatt pipa nélkülivé vált vagy törölt sor kimarad; a kivezetett hozzávaló sora nem okoz 500-at; a „Pipáltak törlése” megerősítés nélkül nem küld kérést.
- **Kockázat:** Közepes (adatvesztés vagy duplikált készlet a bevásárlólista és a készlet határán).
- **Ellenőrzési módszer:** spec-first unit és integrációs tesztek (a piros futás a `NotImplementedException`-vázzal), köztük két egyidejű kérés valódi PostgreSQL-en; mutációs próbák tárolás–visszaírás módszerrel (backend 7, frontend 5); `/code-review` két független alágenssel (Standards, Spec), a találatok szétválogatása forrással; e2e a teljes úton két nézetben.
- **Eredmény:** **PASS** – minden mutáció elbukik. **FAIL (javítva):** (1) a „nincs megerősítés” mutáció (F2) elsőre túlélte: a teszt a kattintás után szinkron nézte a kéréseket, mielőtt az aszinkron törlés elindult volna – a teszt most a gomb tiltatlanságát és egy várakozás utáni állapotot is nézi; (2) a „nincs zár” mutáció elsőre fordítási hibát adott (olvasatlan paraméter), ezt a szkript túlélésnek számolta – üres zárlistával újrafuttatva elbukik; (3) a review mindkét ágon megtalálta, hogy a kivezetett (`RetiredAt`) hozzávaló sora `KeyNotFoundException` → 500 lett volna – javítva, teszttel (R1); (4) az első végpont-útvonal a generált OpenAPI-ban a közös `Dimension` sémát nullázhatóvá tette – az útvonal az `item-proposals` alá került, az OpenAPI-diff csak az új utat mutatja.
- **Következtetés:** a mutációs szkript a fordítási hibát külön jelezze; egy közös OpenAPI-séma nullázhatóságát az első használat dönti el, ezért új végpontnál a generált diffet is át kell nézni.

### V-118 – „Az élő példány a `b1caefa`-t futtatja, és a képernyőképek ugyanerről a kódról, a bemutatófiók adataival készültek”
- **Dátum:** 2026-12-15
- **Állítás:** az élő példányon a Stretch 2 kint van, a biztonsági beállítások változatlanok; a `docs/assets/v100-*.png` képek a `release/v1.0.0` kódjáról készültek, ugyanazzal a mintaadattal, amelyet a témavezető az élő példányon lát.
- **Kockázat:** Alacsony (a dolgozat és a README képei nem a leadott verziót mutatnák).
- **Ellenőrzési módszer:** élő: `/health`, HSTS és `secure` süti, 308-as átirányítás, zárt 8080/5432, az új végpont bejelentkezés nélkül 401, a kiszolgált JS-csomagban az új gomb szövege, az API naplójában nincs hiba. Képek: a helyi stack a `b1caefa`-val azonos fáról épült (a különbség csak a `manual_tests.md`); a `demo-seed.mjs` kimenete helyben és élesben ugyanaz (35 tétel, 8 elkészíthető és 10 majdnem elkészíthető recept); minden képet az MI és a fejlesztő is átnézett.
- **Eredmény:** **PASS.** Javítva a képek átnézésekor: az egér a menüpont fölött állt (aláhúzás az asztali képen), és a bevásárlólista képén a két új gomb tiltott volt (nem volt kipipált tétel) – a szkript most a fejléc üres részére viszi az egeret, és két tételt kipipál.
- **Következtetés:** a képeket szkript készíti, így egy újabb felületváltozás után ugyanazokkal a lépésekkel újra elkészíthetők.
