# Scope Contract

Ez a dokumentum rögzíti, mi épül meg a projekt keretén belül, és mi nem. A termék célja és személyei: [vision.md](vision.md).
Hatókörön kívüli fejlesztés csak explicit kérésre indulhat (lásd `AGENTS.md` 11. pont).

## 1. MVP user story-k

A story-k prioritási sorrendben, három lépcsőben készülnek. Minden lépcső végén a rendszer önmagában működő és demózható.

| Lépcső | Story-k |
|---|---|
| 1. Determinisztikus mag | US-1, US-3, US-4, US-5 |
| 2. AI-bevitel | US-2 |
| 3. Chat | US-6 |

**Keresztmetszeti követelmény – fiók és adatelkülönítés:** e-mail + jelszó alapú regisztráció és bejelentkezés; egy fiók = egy háztartás. Minden story feltételezi a bejelentkezett felhasználót. Az élő, nyilvános példányon a regisztrációhoz statikus meghívókód is kell (`Auth:InviteCode`; helyben és a tesztekben nincs kód; a fejlesztő javaslata, 2026-11-21, [ADR-0014](../02_architecture/adr/0014-elo-kitelepites-azure-caddy.md)).

- Bejelentkezés nélkül egyetlen adatvégpont sem érhető el (401).
- Egy felhasználó más háztartás adatait nem látja és nem módosíthatja, akkor sem, ha az azonosítót ismeri (404). Integrációs teszt ellenőrzi.

### US-1 – Készlet kezelése

*Felhasználóként rögzíteni, szerkeszteni és törölni akarom a készlettételeimet, és látni akarom, mi jár le hamarosan, hogy ne felejtsek el semmit.*

- Készlettétel mezői: hozzávaló, mennyiség, mértékegység (g, dkg, kg, ml, dl, l, db), kategória (fix lista), lejárat (opcionális).
- Ha nincs megadva lejárat, a rendszer a kategória alapértelmezett eltarthatóságából **becsült lejáratot** számol, amely becsültként jelölve látszik és szerkeszthető. Az „egyéb” kategóriánál a lejárat kötelező.
- Érvénytelen bevitel (0 vagy negatív mennyiség, ismeretlen vagy a hozzávaló dimenziójához nem illő egység, hiányzó hozzávaló) nem mentődik, és a hibaüzenet megmondja, mit kell javítani.
- A lista kereshető név szerint, szűrhető kategória szerint, és van **„hamarosan lejáró”** szűrő (lejárat ma, holnap vagy holnapután). A lejárt tételek külön jelölve látszanak.
- Kézi készletcsökkentésnél a **csökkenési ok** kötelező (elfogyott / kidobtam / hibás rögzítés), és minden változás a készletmozgás-naplóba kerül. Ez a törlésre és a mennyiség szerkesztéssel történő csökkentésére is vonatkozik: a törlés egy 0-ra csökkentés csökkenési okkal.
- Ha egy készlettételt a felhasználó által látott állapot óta máshol módosítottak (például egy másik böngészőfülön vagy főzéssel), a szerkesztés, a csökkentés és a törlés nem írja felül csendben a változást: a mentés nem fut le, a felület a friss adatokat mutatja a változás kiemelésével, és a felhasználó újra dönthet. Egyetlen sikeresen mentett változás sem vész el.

### US-2 – Egy mondatos bevitel

*Felhasználóként egy mondattal akarom rögzíteni a bevásárlásomat, hogy ne kelljen tételenként kitöltenem a formot.*

- A beküldött szövegből a rendszer **tételjavaslatokat** készít, amelyek szerkeszthető formában jelennek meg. Jóváhagyás nélkül semmi nem kerül a készletbe.
- Relatív dátumok a beküldés napjához képest: „ma”, „holnap”, „holnapután”; a hét napja a következő ilyen napot jelenti, és ha ma van, a mait. Abszolút dátum is elfogadott: év nélkül („okt. 3.”, „10.03”) a legközelebbi ilyen nap ma vagy később, évszámmal („2026.10.03.”) szó szerint. Minden más kifejezésnél becsült lejárat jön, becsültként jelölve.
- Nem átváltható egység („egy csomag tejföl”) vagy a hozzávalóhoz nem illő egység („3 darab paprika”, a paprikát tömegben tartjuk nyilván) esetén a tételjavaslatból hiányzik az egység, a mennyiség megmarad, és jóváhagyás előtt meg kell adni.
- LLM-időtúllépés (15 mp próbálkozásonként) vagy kiesés esetén egy automatikus újrapróbálás történik. Ha az is sikertelen, vagy a válasz nem felel meg a sémának, vagy egyetlen tétel sem nyerhető ki: magyar nyelvű hibaüzenet jelenik meg, a beírt szöveg megmarad, egy kattintással elérhető a kézi form, és semmi nem mentődik.
- Ha egy hozzávalóból már van készlet, a tételjavaslat tájékoztat róla („Már van otthon: tej 0,5 l, okt. 2-án jár le”; több tételnél az összeg és a legkorábbi lejárat), és jóváhagyáskor mindig új készlettétel jön létre (nincs összevonás).
- A jóváhagyás egy tételjavaslatra csak egyszer fut le (idempotens): dupla kattintás vagy a kérés újraküldése nem hoz létre duplikált készletet, hanem az első jóváhagyás eredményét adja vissza.
- A tételjavaslat beküldési és jóváhagyási időpontja tárolódik (G3 metrika, [metrics.md](metrics.md)).

### US-3 – Receptek és ajánlás

*Felhasználóként látni akarom, mit főzhetek abból, ami otthon van, elöl azzal, ami hamarosan lejáró alapanyagot használ fel.*

- Induló receptkészlet: 20–40 magyar hétköznapi recept, strukturált hozzávalókkal. Saját recept kézzel is felvihető (név, adagszám, hozzávalók mennyiséggel és egységgel, elkészítés). Bármely recept, az induló is, archiválható a saját háztartásban: az archivált recept nem jelenik meg az ajánlásban, és nem főzhető újra; a korábbi főzések megmaradnak, más háztartásban az induló recept változatlanul elérhető.
- A receptlista kereshető a recept nevében és hozzávalóiban, kis- és nagybetűtől és fölös szóközöktől függetlenül (ahogy a készlet).
- **Elkészíthető** a recept, ha minden hozzávaló megvan a szükséges mennyiségben. Rangsor: (1) a felhasznált hamarosan lejáró készlettételek száma szerint csökkenő, (2) a legkorábbi lejárat szerint, (3) név szerint.
- **Majdnem elkészíthető** a recept, ha legfeljebb 2 hozzávaló hiányzik vagy kevés. Hozzávalónként látszik a hiányzó mennyiség, valamint az, hogy mennyi van és mennyi kell (például „tejföl: 50 g hiányzik (150 g van, 200 g kell)”); a hiány a recept alapértelmezett adagszámára számolódik. A „Hiány a bevásárlólistára” gomb egy kattintással a hiányzó mennyiségeket teszi a listára.
- Minden ajánlás mellett indoklás áll: elkészíthető receptnél a felhasznált hamarosan lejáró hozzávalók (például „2 hamarosan lejáró hozzávalót használ fel: tejföl, paradicsom”), ennek hiányában „Minden hozzávaló megvan.”; majdnem elkészíthető receptnél a hiányzó mennyiségek.
- Az **alaphozzávalók** (víz, só, bors) nem számítanak bele az illesztésbe.
- A lejárt készlettétel is a készlet része: beleszámít az illesztésbe, de nem hamarosan lejáró; az ajánlásban lejártként jelölt.
- Azonos készletre és receptkészletre az ajánlás sorrendje mindig ugyanaz (determinisztikus, unit teszttel rögzítve).

### US-4 – Főzés és készletcsökkenés

*Felhasználóként jelezni akarom, hogy megfőztem egy receptet, és azt akarom, hogy a készlet ehhez igazodjon.*

- Főzéskor megadható az adagszám (alapértelmezés: a recept adagszáma). A levonandó mennyiség lineárisan skálázódik; darabnál felfelé kerekítünk egészre, g-nál és ml-nél egészre.
- A megerősítő képernyő hozzávalónként mutatja a **szükséges** mennyiséget (az adagszámmal skálázva) és a **felhasznált** mennyiséget, amely szerkeszthető, és alapértéke a szükséges mennyiség és a készlet közül a kisebb. A kettő különbsége **hiányként** látszik, és egy kattintással a bevásárlólistára tehető (US-5). A felhasznált mennyiség nem lehet több a készletnél.
- Levonás és készletmozgás-napló csak a ténylegesen felhasznált mennyiségre készül; a hiány nem könyvelődik. A levonás a legkorábban lejáró készlettételből indul (FEFO), a lejárt tételt is beleértve; a megerősítő képernyő a lejárt tételt jelöli, így a felhasználó módosíthatja a felhasznált mennyiséget, vagy előbb *kidobtam* okkal rögzítheti. Például 200 g korábban és 400 g később lejáró paradicsomnál egy 300 g-os felhasználás után 0 g és 300 g marad.
- Ha a megerősítéskor a készlet már kevesebb, mint a megadott felhasznált mennyiség (például egy másik fülön közben változott), a főzés nem mentődik: a képernyő a friss készlettel újraszámol, kiemeli az eltérést, és újra megerősítést kér. A rendszer soha nem vonja le csendben a megerősítettnél kevesebbet vagy többet.
- A főzés megerősítése egyszer fut le (idempotens): a kérésazonosító a megerősítő képernyő megnyitásakor jön létre, és az oldal frissítése, az újraküldés és a dupla kattintás során megmarad (a böngésző munkamenet-tárolójában), amíg a főzés sikeresen le nem zárul; az ugyanazzal az azonosítóval ismételten elküldött kérés nem von le újra, hanem az eredeti főzés eredményét adja vissza. Sikeres főzés után a felület az összegzésre lép, így a frissítés nem küld új kérést. Új azonosító csak új, szándékos főzésnél keletkezik.
- A megerősítés után egy összegző sor jelzi, mely hozzávalók fogytak el, és közülük melyek kerültek a bevásárlójavaslatok közé (US-5). Az a hozzávaló, amely pipa nélkül már a bevásárlólistán van, nem lesz javaslat.
- Minden levonás *elfogyott* okkal kerül a készletmozgás-naplóba, a főzés-esemény pedig tárolódik (időpont, recept, adagszám, hozzávalónként a szükséges és a felhasznált mennyiség; North Star metrika).

### US-5 – Bevásárlólista

*Felhasználóként olyan bevásárlólistát akarok, amely abból áll, ami tényleg hiányzik, és amiről én döntök.*

- Bevásárlójavaslat keletkezik, ha (a) egy hozzávaló összes készlettétele *elfogyott* okkal 0-ra csökken, vagy (b) a hozzávaló összmennyisége *elfogyott* okkal az opcionálisan megadott **minimumszint** alá esik, vagy a minimumszintet a már alacsonyabb készlet fölé állítják be. *Kidobtam* és *hibás rögzítés* ok nem vált ki javaslatot. Nem keletkezik javaslat, ha a hozzávaló pipa nélkül már a bevásárlólistán van.
- A bevásárlójavaslatok a bevásárlólista felületén jelennek meg, és ott elfogadhatók (felkerülnek a listára) vagy elutasíthatók. Minden javaslat megmutatja, miért keletkezett („Elfogyott”, illetve „A minimumszint (500 ml) alá csökkent: 400 ml van”), és a gombok megmondják, mi történik. Elfogadáskor a mennyiség megadható; minimumszintnél előre kitöltve azzal, ami a minimumig hiányzik, elfogyott hozzávalónál üresen, ilyenkor a tétel mennyiség nélkül kerül a listára.
- Elutasított javaslat addig nem jelenik meg újra, amíg a hozzávaló a feltétel fölé nem kerül, majd újra alá nem esik.
- A lista kézzel is bővíthető, és a „majdnem elkészíthető” receptből (US-3) és a főzés hiányából (US-4) is. A tételek kipipálhatók és törölhetők. Ugyanaz a hozzávaló nem szerepel kétszer: a mennyiségek összeadódnak, de a már kipipált (megvett) tétel újbóli felvételekor a pipa törlődik, és a mennyiség az új mennyiség lesz.
- A lista tételei név szerint kereshetők, ugyanezzel a szabállyal.

### US-6 – Chat asszisztens

*Felhasználóként élő nyelven akarom megkérdezni, mi van otthon, mi jár le hamarosan, és mit főzhetek.*

- A chat négy, csak olvasó MCP toolt használhat: készlet lekérdezése, hamarosan lejáró tételek, ajánlás (ugyanaz a logika, mint a US-3-ban), bevásárlólista megtekintése.
- A chat semmilyen adatot nem módosít. Módosítást kérő üzenetre elmondja, hogy ezt a felületen lehet megtenni.
- A toolok csak a bejelentkezett felhasználó háztartásának adatait érik el.
- LLM-kiesés esetén magyar hibaüzenet jelenik meg; a felület többi része működik tovább.

## 2. Stretch (ha az MVP kész és stabil)

Sorrendben, az MVP Definition of Done teljesülése után:

1. **AI-receptötlet mentése:** az AI által generált recept szerkeszthető űrlapon jelenik meg, és jóváhagyás után „AI-javasolt” forrásjelöléssel a receptek közé menthető. Mentés után az ajánlásban ugyanúgy szerepel, mint bármely más recept. **Megvalósítva (`v0.7.0`, 2026-11-16):** a receptötletet a Kérdezz oldalon lehet kérni; a modell a `propose_recipe` függvénnyel adja (nem MCP-eszköz, nem olvas, nem ír), a „Szerkesztés és mentés” gomb az „Új recept” űrlapra viszi, a mentett recept „AI-javasolt” címkét kap ([ADR-0010](../02_architecture/adr/0010-mcp-integracio.md) 9., [P-28](../07_ai/prompt_log.md)).
2. **Kipipált tételből készletbevitel:** a bevásárlólistán a „Pipáltak készletre vétele” gomb a kipipált tételekből tételjavaslatokat készít (hozzávaló, mennyiség és egység a listáról, a lejárat a kategória becslése), és leveszi őket a listáról; a javaslatokat a Készlet oldalon a mondatos bevitel jóváhagyó panelje mutatja, ahol a hiányzó mennyiség és a lejárat pótolható. A „Pipáltak törlése” megerősítés után törli a kipipált tételeket. **Megvalósítva (`v1.0.0`, 2026-12-15, a feature freeze utáni kivétel, lásd 3. Korlátok / Idő)**; az eredeti terv (egy előre kitöltött űrlap tételenként) helyett a meglévő jóváhagyó panel, mert egyszerre több tételt kezel, és LLM nélkül is működik.
3. **Kinézet és kezelhetőség** (a fejlesztő kérésére, 2026-11-17; **megvalósítva, `v0.8.0`**): Profilom panel és oldal, sötét téma, ragadós fejléc és 1024 px alatt alsó menüsáv, ikonok és saját lapikon, oldalcímek, „Nincs ilyen oldal”, lejárati csík, helykitöltő sorok, üres állapot ikonok, nyomtatható bevásárlólista, kategóriánkénti rendezés, asztalon összegző sáv, összecsukható beviteli kártyák, receptrács és kétoszlopos bevásárlólista, valamint egy élénkebb Kérdezz oldal ([ADR-0013](../02_architecture/adr/0013-vizualis-rendszer.md) módosítás, [P-29](../07_ai/prompt_log.md)).
4. **Heti e-mail** (a fejlesztő kérésére, 2026-11-18; **2026-11-21-én visszavonva, nem készül el**): opcionális vasárnap esti levél a jövő héten lejáró tételekről, receptötletekkel. A továbbfejlesztési lehetőségek közé került (lásd lent).

## 3. Korlátok

### Idő

Kapacitás: kb. 20 óra/hét, okt. 17. és nov. 13. között kb. 25 óra/hét; összesen kb. 200 óra. Az ütemezés a témavezetővel egyeztetett mérföldkövekhez igazodik, belső céldátumként a kurzus-kiírás korábbi dátumaival, így minden témavezetői mérföldkő előtt marad tartalék.

| Időszak | Tartalom | Mérföldkő |
|---|---|---|
| szept. 28 – okt. 4. | Alapok: repo, Docker Compose, CI, regisztráció és bejelentkezés, tervezési dokumentumok | Kész: v0.1.0 |
| okt. 5 – okt. 16. | Az 1. lépcső tervezési dokumentumai; US-1; ajánlás és főzés 3–5 recepttel (US-3, US-4 alapútja) | okt. 16.: működő készletkezelés és bemutatható ajánlás–főzés folyamat, kézzel ellenőrzött mennyiségekkel |
| okt. 17 – okt. 22. | US-5; US-3 és US-4 hibás esetei; saját recept és hozzávaló; az induló lista bővítése; az első dokumentált telepítés; a dolgozat 1–4. fejezete és az 5. fejezet első része | okt. 22. (témavezetői: okt. 23.): a készlet–recept–főzés–bevásárlás teljes útja (1. lépcső kész) |
| okt. 23 – nov. 13. | 2. lépcső: felhasználói kipróbálás 1. köre (okt. 26. – nov. 1., 4 fő) és javítások; LLM-mérés (PoC, nov. 2–7.); US-2 | nov. 13.: kipróbálható MI-bevitel (`v0.5.0`); az eredeti nov. 3-i céldátum csúszott (2026-11-07-i átütemezés) |
| nov. 14 – nov. 20. | 3. lépcső: US-6 (`v0.6.0`, nov. 12. – a 2026-11-09-i gyorsítás szerint); mérések; a dolgozat teljes első változata | nov. 20. (témavezetői határidő): a vállalt funkciók lezárása, a teljes dolgozat és projektcsomag |
| nov. 21 – dec. 4. | Hibajavítás; élő, publikus HTTPS-kitelepítés (a témavezető 2026-11-21-i kérése; **kész nov. 22.**: Azure VM, Caddy, [ADR-0014](../02_architecture/adr/0014-elo-kitelepites-azure-caddy.md), MT-05, MT-06 – ez az „ellenőrzött telepítés másik gépen” is); felhasználói kipróbálás 2. köre az élő példányon (nov. 30., 3 fő); a dolgozat javítása | dec. 4.: javított dolgozat és alkalmazás, élő példány |
| dec. 5 – dec. 11. | Végső ellenőrzés; az UAT 2. kör észrevételeinek (K1–K3) javítása és újratesztelése; végleges verzió (`v1.0.0`) az élő példányon | dec. 11.: végső belső ellenőrzési csomag (a témavezetőnek dec. 12-ig: élő URL és tesztfiók, végleges PDF, CooSpace-melléklet); az élő példány 2027. jan. 22-ig fut |

- **Feature freeze: nov. 20.** (2026-11-17-én nov. 18-ról áthelyezve a kinézet bővítése miatt, a fejlesztő döntése; a témavezetői határidő nov. 20.). Utána csak javítás és dokumentáció kerül be. A heti e-mailre (Stretch 4) tervezett kivételt a fejlesztő 2026-11-21-én visszavonta. **Kivétel (a fejlesztő döntése, 2026-12-15): a Stretch 2 (kipipált tételből készletbevitel) a freeze után, a `v1.0.0` kiadás előtt készült el.** Indok: a dolgozat a felhasználói kör (készlet → recept → főzés → bevásárlás → készlet) bezárására épít, és a bevásárlás → készlet lépéshez eddig a megvett tételt kézzel újra rögzíteni kellett. A kivétel nem hoz új adatmodellt, migrációt vagy függőséget; tesztekkel, kódreview-val és e2e teszttel ment be ([P-42](../07_ai/prompt_log.md), [V-117](../07_ai/verification_log.md)).
- **Hivatalos határidők** (a témavezető tájékoztatása szerint a TTIK kari naptára alapján, egyedileg ellenőrizendő): jelentkezés a januári záróvizsgára okt. 31., dolgozatbeadás dec. 19.
- **Döntési pont – okt. 22–23.:** az 1. lépcső eredménye alapján a témavezetővel döntünk a januári záróvizsga tarthatóságáról; csúszás esetén későbbi záróvizsga.
- A dolgozat a fejlesztéssel párhuzamosan készül: minden lépcső végén a hozzá tartozó fejezet.
- Stretch csak akkor, ha a 3. lépcső a freeze előtt kész és zöld. A jelenlegi ütemezés alapján valószínűleg nem fér bele.
- **Vágási szabály:** ha a US-2 nov. 3-ig nem kész, a US-6 szűkül (például kevesebb MCP-toollal), **előzetesen egyeztetve a témavezetővel**. Az 1. és a 2. lépcső védett. *Alkalmazás (2026-11-07):* a US-2 nov. 3-ig nem készült el. A fejlesztő döntése: a US-6 nem szűkül, az ütemezés csúszik (US-2: nov. 13., US-6: nov. 18., minden vállalt funkció és a teljes első dolgozat: nov. 20.); a témavezetőt a fejlesztő a nov. 20-i levélben tájékoztatja. A nov. 3-i jelzés elmaradt ([P-26](../07_ai/prompt_log.md)).

### Adat

- **Induló receptkészlet:** 20–40 saját szöveggel írt magyar recept, így nincs licenckérdés.
- **Induló hozzávaló-lista:** kb. 150–250 magyar hozzávaló alapértelmezett kategóriával. A felhasználó háztartásonként saját hozzávalót is létrehozhat. A hozzávalók között nincs hierarchia („trappista sajt” ≠ „sajt”): az új hozzávaló csak a saját receptekben illeszkedik.
- **Kategóriák:** fix lista, alapértelmezett eltarthatósággal; a napértékek forrása az adatmodell-dokumentációban szerepel.
- **Tesztadat:** kizárólag szintetikus. Valós személyes adat csak a tesztfelhasználók e-mail-címe.

### Platform

- Reszponzív webalkalmazás; támogatott böngészők: Chrome, Edge és Firefox aktuális verziója, asztalon és mobilon.
- Legkisebb támogatott képernyőszélesség: 360 px, vízszintes görgetés nélkül.
- A felület nyelve kizárólag magyar.
- Az e2e tesztek asztali Chrome-on és 360 px-es mobil nézetben futnak.

### Külső API

- Egy külső LLM-szolgáltató, az Application rétegben definiált interfész mögött, cserélhetően. A szolgáltató kiválasztása és indoklása: [ADR-0009](../02_architecture/adr/0009-llm-szolgaltato.md) (Google Gemini API).
- CI-ban és automatizált tesztekben soha nincs valódi LLM-hívás (mock).
- Az LLM a mondatos bevitelnél (US-2) csak a felhasználó beírt szövegét és a háztartás által látható hozzávalók nevét kapja meg; a „Már van otthon” tájékoztatót a backend számolja az adatbázisból. A chatnél (US-6) a kérdést, a korábbi üzeneteket és az MCP-eszközök eredményét kapja: a saját háztartás készletét, ajánlását és bevásárlólistáját ([ADR-0010](../02_architecture/adr/0010-mcp-integracio.md)). Fiókadatot (e-mail, jelszó) és belső azonosítót egyik funkció sem küld.
- Havi költségkeret a fejlesztés alatt: legfeljebb 10 000 Ft. Átlépés esetén az AI-funkciók kikapcsolhatók, a kézi form és a determinisztikus funkciók működnek tovább.
- Időtúllépés: 15 mp próbálkozásonként, egy újrapróbálással (US-2).

## 4. Kész definíciója (Definition of Done) a leadásra

A projekt akkor leadható, ha az alábbiak **mind** teljesülnek:

**Funkció**

- A US-1–US-6 minden elfogadási kritériuma teljesül. A [capability_map.md](capability_map.md) minden MVP- és Productization-sora „Done” státuszú, evidence- és tesztlinkkel.

**Tesztek és minőségi kapuk (CI-ban, zölden)**

- Build, formázás (`dotnet format`), lint (frontend) és minden teszt zöld a `main` ágon.
- Legalább 30 automatizált teszt: ≥ 18 unit, ≥ 6 integrációs (valódi Postgres, Testcontainers), ≥ 6 e2e vagy contract; ebből ≥ 5 negatív eset.
- Minden US-hez legalább egy e2e vagy integrációs teszt. A scope_contract determinisztikus szabályaihoz (becslés, relatív dátum, illesztés és rangsor, FEFO, adagskálázás, bevásárlójavaslat-szabályok) unit tesztek tartoznak.
- Sorlefedettség a Domain és az Application rétegben ≥ 80%, CI-ban mérve. A többi réteg lefedettsége riportolva, küszöb nélkül.
- Az adatelkülönítést (más háztartás adata nem érhető el) integrációs teszt ellenőrzi.
- A CI-ban nincs valódi LLM-hívás.
- A metrika-lekérdezések a szintetikus seed-adaton tesztekkel ellenőrzöttek ([metrics.md](metrics.md)).

**Futtathatóság és biztonság**

- A rendszer a README alapján, `docker compose up` paranccsal, 15 percen belül elindul egy tiszta gépen.
- A repóban nincs secret; minden környezeti változó szerepel a `.env.example`-ben, érték nélkül. A CI-ban függőség-sérülékenységi vizsgálat fut.

**Dokumentáció**

- A [00_index.md](../00_index.md) minden kötelező dokumentuma kész, TODO és üres szekció nélkül. A meg nem valósult elemek „Ismert korlátok” alatt szerepelnek.
- Legalább 8 ADR, köztük az LLM-szolgáltató és az authentikáció választása.
- AI-dokumentáció: [ai_manifest.md](../07_ai/ai_manifest.md) kitöltve; [prompt_log.md](../07_ai/prompt_log.md) 10–20 bejegyzéssel; [verification_log.md](../07_ai/verification_log.md) legalább 10 bejegyzéssel, amelyek közül legalább 3 tesztet eredményezett, és legalább 2 mérésen vagy PoC-n alapul.

**Demó**

- Egy 5–7 perces demóforgatókönyv, amely a fő flow-t (bevitel → ajánlás → főzés → bevásárlólista) és egy hibakezelési esetet stabilan végigvisz.

## Technikai hatókör

- REST API (ASP.NET Core) + React frontend
- Docker Compose-alapú fejlesztői és éles környezet; az élő példány egy Azure VM-en, Caddy TLS-proxyval ([ADR-0014](../02_architecture/adr/0014-elo-kitelepites-azure-caddy.md))
- Metrika-lekérdezések a [metrics.md](metrics.md) szerint (North Star + 3 guardrail), szintetikus seed-adaton tesztekkel ellenőrizve

## Hatókörön kívül

- Mobil natív alkalmazás (iOS / Android)
- Vonalkód-/QR-kód olvasó
- Bolti árak vagy kedvezmények integrálása
- Valós idejű többfelhasználós kollaboráció (websocket sync)
- Gépi tanulású saját modell betanítása
- E-mail / push értesítések
- Jelszó-visszaállítás és e-mail-megerősítés
- A chat asszisztens nem módosít adatot; receptötletet adhat, amelyet a felhasználó az új recept űrlapján átnéz, és ő ment el (Stretch 1, a fejlesztő kérésére, 2026-11-12)
- Szerepkör-alapú hozzáférés-kezelés (RBAC) több felhasználó részére
- Táplálkozás- és kalóriakövetés
- Egyéni ízlés- és allergiaprofilok
- Online rendelés, bolti vagy webshop-integráció

## Későbbi továbbfejlesztési lehetőségek

Tudatosan kihagyott, de a jelenlegi tervezéssel összeegyeztethető bővítések (nem stretch, ebben a scope-ban nem készülnek el):

- **AI-os helyettesítés és adagjavaslat:** egy receptnél az AI magyarázattal javasolna helyettesítő hozzávalót („nincs tejföl → görög joghurt”) és adagarányt. A témavezetővel egyeztetett szűkítés (2026. okt.) szerint továbbfejlesztési lehetőség; a szabályalapú adagszámítás (US-4), a jóváhagyott mondatos bevitel (US-2) és a csak olvasó chat (US-6) a vállalás része.
- **Heti e-mail:** opcionális vasárnap esti levél a jövő héten lejáró tételekről, receptötletekkel a lejáró készletből. A fejlesztő kérésére Stretch 4-ként merült fel (2026-11-18), a freeze előtt nem készült el (2026-11-21). Ehhez e-mail-küldés kellene, ami most hatókörön kívül van (lásd fent).
- **Saját „mindig otthon van” lista:** az alaphozzávalók (víz, só, bors) felhasználói bővítése.
- **Kategóriafüggő „hamarosan lejáró” küszöb:** a fix 2 nap helyett kategóriánként eltérő küszöb.
- **A kategória-eltarthatóság felhasználói felülírása** a háztartás saját szokásaihoz.
- **Hozzávaló-hierarchia és helyettesíthetőség** („trappista sajt” ⊂ „sajt”), lásd [ADR-0003](../02_architecture/adr/0003-kanonikus-hozzavalo-lista.md).
- **Tömeg–térfogat és darab–tömeg átváltás** hozzávalónkénti sűrűséggel, illetve darabtömeggel (a darab–tömeg átváltást az UAT 2. körében egy résztvevő kérte), lásd [ADR-0002](../02_architecture/adr/0002-fix-atvalthato-mertekegysegek.md).
- **„Csak az elkészíthetők” szűrő és elkészíthetőségi címke a Receptek oldalon:** a receptlista szűrése arra, ami a készletből most elkészíthető, és receptenként egy címke, hogy minden hozzávaló megvan-e (az UAT 1. körében egy résztvevő kérte); az ajánlás adataiból, a backend számolja.
- **A bevásárlólista-tétel forrása:** minden tételnél látszana, honnan került a listára (melyik receptből vagy kézzel); ehhez a tétel a forrását is tárolná.
- **Automatizált akadálymentesség-ellenőrzés** az e2e tesztekben (axe-core); jelenleg Lighthouse-audit és kézi bejárás.
