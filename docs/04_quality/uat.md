# Felhasználói kipróbálás (UAT) – terv

Azt vizsgálja, hogy a célcsoportba tartozó felhasználó a valós feladatát el tudja-e végezni a Kamrával, egyedül, vezetés nélkül. A fejlesztő saját végigpróbálása nem UAT, hanem fejlesztői kézi teszt ([manual_tests.md](manual_tests.md), MT-03).

## Körök

| Kör | Időszak | Verzió | Tartalom | Résztvevők |
|---|---|---|---|---|
| 1. | 2026. okt. 26. – nov. 1. | `v0.4.0` | A determinisztikus út: készlet, „Mit főzzek?”, főzés, bevásárlólista, saját recept (US-1, US-3, US-4, US-5) | 4 fő (U1–U4) |
| 2. | 2026. nov. 30. | `v0.9.0`, az élő példányon | Az 1. kör forgatókönyvei (S1–S5) az 1. kör javításainak és az új felületnek az ellenőrzésére, és a beépített MI-funkciók: chat (S6), mondatos bevitel (S7), receptötlet (S8) (US-2, US-6, Stretch 1) | 3 fő |
| Újratesztelés | 2026. dec. 11. | `v1.0.0` (a `release/v1.0.0` ág), az élő példányon | A 2. kör megértési észrevételeinek (K1–K3) javítása után az érintett oldalak (S1, S2, S6, S7) szövegei | a fejlesztő (fejlesztői ellenőrzés, nem UAT) |

## Résztvevők

| Jel | Háztartás | Mit képvisel | Toborzás |
|---|---|---|---|
| U1 | egyedül él | Tomi (vision.md): főz, de nem tervez előre | meglévő jelentkező |
| U2 | egyedül él vagy párban | Tomi | meglévő jelentkező |
| U3 | egyedül él | Tomi | új, okt. 24-ig |
| U4 | család gyerekkel | Betti: többeknek főz, ő vásárol | új, okt. 24-ig |

A résztvevők nevét, elérhetőségét és a hozzájárulást a fejlesztő a repón kívül tartja; a dokumentáció csak a jelet (U1–U4), a háztartás típusát és a technikai jártasságot (alap / átlagos / haladó) rögzíti. A fejlesztő nem résztvevő.

## Lebonyolítás

- **Hol:** az 1. körben személyesen a fejlesztő laptopján (Docker Compose, `v0.4.0`), vagy képernyőmegosztással, ahol a résztvevő vezérel. A 2. kör az **élő példányon** fut (https://kamra-demo.austriaeast.cloudapp.azure.com, [ADR-0014](../02_architecture/adr/0014-elo-kitelepites-azure-caddy.md)), bekapcsolt MI-funkciókkal: a résztvevő a saját eszközén nyitja meg, a moderátor mellette ül vagy hívásban van. A tervben szereplő tartalék (laptop, ha az élő példány nov. 25-ig nem kész) nem kellett ([manual_tests.md](manual_tests.md) MT-05).
- **Mobil:** az 1. körben az S5 a Chrome telefonnézetében (360 × 740 px) futott, mert a `Secure` süti miatt valódi telefonról a laptop helyi címén, `http`-n nem lehetett bejelentkezni. A 2. körben az S5 a résztvevő **saját telefonján** fut, HTTPS-en (az MT-05-ben kipróbálva).
- **Tesztfiók:** minden résztvevő maga regisztrál egy előre kiadott, kitalált címmel (`u1@example.com` …), nem a saját e-mail-címével. A 2. körben a regisztrációhoz a meghívókód is kell: a moderátor kártyán adja oda.
- **Időtartam:** kb. 40 perc: 5 perc bevezetés és hozzájárulás, 5 × 5–7 perc feladat, 5 perc kérdések. A 2. körben a három új forgatókönyvvel kb. 50 perc.
- **Hangos gondolkodás:** a résztvevőt arra kérjük, hogy mondja ki, mit keres és mit gondol.
- **A moderátor (a fejlesztő) szabályai:** a feladatot felolvassa és kártyán is odaadja, a képernyőt nem mutatja meg előre, és nem magyaráz. Ha a résztvevő 2 percig nem halad, egy rövid segítséget ad, és ezt feljegyzi. Kérdésre ezt válaszolja: „Mit gondolsz, hol lehet?”
- **Előtte:** az 1. körben a fejlesztő friss adatbázissal indította a stacket (`docker compose down -v`, `docker compose up -d`). A 2. körben az élő példány fut (a `/health` ellenőrzése a kör előtt); a résztvevő új fiókja üres háztartással indul, a `tomi@pelda.hu` bemutató adatai nem keverednek vele.

## Forgatókönyvek

A feladatok célt adnak, nem lépéseket. Mindegyik a résztvevő saját fiókjában, az előző feladat állapotára épül.

| # | Feladat (amit a résztvevő kap) | Kezdőállapot és adatok | Siker | Lefedi |
|---|---|---|---|---|
| S1 | „Most jöttél haza a boltból. Vedd fel a kamrádba, amit vettél.” Kártya: 1 l tej, 6 tojás, 50 dkg paradicsom, 2 paprika (kb. 30 dkg), egy kis darab vaj (2 dkg). „A paprikán nincs dátum.” | Regisztráció után üres készlet | Mind az öt tétel a készletben, a paprikánál becsült lejárattal | US-1, ux_flows 1. flow (kézi ág; a 2. körben a résztvevő a mondatos bevitelt is választhatja, a jegyzőkönyv rögzíti, melyiket) |
| S2 | „Este van, nincs kedved boltba menni. Mit tudsz főzni abból, ami otthon van? Főzz valamit, de csak két adagot.” | Az S1 készlete | Egy elkészíthető vagy majdnem elkészíthető recept megfőzve 2 adagra, a készlet csökkent | US-3, US-4, 2. flow |
| S3 | „Holnap vásárolsz. Rakd össze a bevásárlólistát: ami az előbb elfogyott, kell egy kenyér is, és a tej soha ne fogyjon el teljesen.” | Az S2 utáni állapot: ha a résztvevő a Rántottát főzte, a vaj elfogyott, és javaslat lett belőle | A kenyér a listán; a tejnek van minimumszintje; ha volt javaslat, döntött róla (elfogadta vagy elutasította) | US-5, 3. flow |
| S4 | „A nagymamád zabtejes kakaóját szereted. Vedd fel receptként, hogy a Kamra is ajánlhassa.” Kártya: 1 adag – 250 ml zabtej, 1 dkg kakaópor, 1 teáskanál (5 g) cukor. | A zabtej nincs a listán | A recept mentve a zabtejjel mint saját hozzávalóval | US-3 saját recept, 4. flow |
| S5 | Telefonnézetben: „Vegyél fel még egy receptet, a kedvenc szendvicsedet.” Félúton a moderátor: „Most hívtak, tedd le a telefont.” – frissíti az oldalt –, „Folytasd.” Utána: „Az egyik receptet sosem főznéd meg. Vedd ki, hogy ne ajánlja.” | 360 px; az S4 utáni állapot | A félbehagyott recept visszatöltve és mentve; egy recept archiválva | M14, US-3 archiválás, a 4. levél „mobil, megszakadt művelet” kérése |
| S6 | Csak a 2. körben: „Kérdezd meg a Kamrát, mi jár le hamarosan, és mit főzhetsz belőle.” | Az S1–S3 utáni készlet, bekapcsolt chat | A válasz megnevez egy hamarosan lejáró tételt és egy receptet a saját adatokból; semmi nem módosul | US-6, [ux_flows.md](../01_product/ux_flows.md) 5. |
| S7 | Csak a 2. körben: „Hazafelé beugrottál a boltba. Rögzítsd gyorsan, egy mondatban, amit vettél.” Kártya: 1 kg finomliszt, 20 dkg trappista sajt, 2 dl tejföl. „A tejföl pénteken jár le.” | Az S1–S6 utáni állapot, bekapcsolt mondatos bevitel | Mind a három tétel a készletben a helyes mennyiséggel; a tejföl lejárata a következő péntek (a scope_contract US-2 szabálya: a hét napja a következő ilyen nap; a 2026-11-30-i körben dec. 4.; a „jövő péntek” helyett, mert az két napot is jelenthet) | US-2, [ux_flows.md](../01_product/ux_flows.md) 1. (mondatos ág) |
| S8 | Csak a 2. körben: „Kérj a Kamrától egy receptötletet abból, ami otthon van, és ha tetszik, tedd el a receptjeid közé.” | Az S7 utáni készlet, bekapcsolt chat | Egy receptötlet mentve, „AI-javasolt” címkével a Receptek között | Stretch 1, [ux_flows.md](../01_product/ux_flows.md) 5. (5. lépés) |

## Mérés

- **Feladatonként:** siker (önállóan / segítséggel / nem sikerült), idő (a feladat kiadásától a sikerig vagy a feladásig), elakadások (hol, mennyi ideig, mit keresett), a képernyőn látott hibaüzenetek.
- **A végén három kérdés:**
  1. Mi volt a legkönnyebb?
  2. Hol akadtál el, vagy mi volt zavaró?
  3. Használnád-e a saját háztartásodban, és mi hiányzik hozzá?
- **A 2. körben az MI-funkcióknál (S6–S8) azt is:** helyes volt-e az MI kimenete (a chat válasza a saját adatokból, a mondatból kinyert tételek, a receptötlet hozzávalói), és mit kellett a résztvevőnek kézzel javítania a javaslatkártyán vagy az „Új recept” űrlapon. Ez a beépített MI külön értékelése ([test_report.md](test_report.md) „Chat-mérés” mellé).
- **Jegyzőkönyv:** résztvevőnként egy táblázat (forgatókönyv, siker, idő, elakadás, idézet), anonimizálva.

## Adatkezelés

- **Hozzájárulás:** szóban vagy üzenetben, a kipróbálás előtt. A résztvevő tudja, hogy szakdolgozathoz készül, a jegyzetek névtelenek, és bármikor abbahagyhatja.
- **Adatok:** csak kitalált tesztadat és tesztfiók. Az 1. kör után a fejlesztő törölte az adatbázist (`docker compose down -v`); a 2. kör után az élő példányról a résztvevők fiókjait egyenként törli (a háztartás minden adatával, [privacy_licensing.md](../05_security_ops/privacy_licensing.md)). Képernyőfelvétel nem készül; a jegyzetekben nincs név és elérhetőség.
- **MI-funkciók (2. kör):** a mondatos bevitelbe beírt mondat, a chat kérdései és a saját, kitalált készletadat a Google Gemini API fizetős szolgáltatásához kerül ([privacy_licensing.md](../05_security_ops/privacy_licensing.md)). A résztvevő ezt a hozzájáruláskor megtudja, és azt kérjük tőle, hogy ne írjon be személyes adatot.

## Eredmények, javítás és újratesztelés

- Az 1. kör után (nov. 1.) az elakadások egy listába kerülnek súlyosság szerint: **blokkoló** (a feladat nem sikerült), **zavaró** (sikerült, de segítséggel vagy hosszú elakadással), **kozmetikai**.
- A blokkoló és a zavaró elakadások a `v0.6.0`-ban (nov. 12.) javultak; mindegyikhez teszt készül, és a javítás a 2. körben (nov. 30.) ugyanazzal a forgatókönyvvel ellenőrződött.
- Az eredmények és a javítások ebbe a fájlba kerülnek („Eredmények – 1. kör”), és a dolgozat Értékelés fejezetébe. Ha valamelyik kör kevesebb résztvevővel zajlik, ezt itt jelezzük.

## Eredmények – 1. kör

- **Időpont, verzió:** 2026. nov. 1., `v0.4.0`, a fejlesztő laptopján, Docker Compose-zal.
- **Résztvevők:** 4 fő (U1–U4), mind az öt forgatókönyv (S1–S5).
- **Eredmény:** mind a 4 résztvevő mind az 5 forgatókönyvet önállóan, segítség nélkül teljesítette, résztvevőnként kb. 15 perc alatt (az öt forgatókönyv együtt). Elakadás nem volt, így blokkoló és zavaró elakadás sincs.
- **Visszajelzés:** a felület tetszett. Kívánság (egy résztvevő): a Receptek oldalon kis címke mutassa, hogy minden hozzávaló megvan-e.
- **Korlát:** résztvevőnkénti, forgatókönyvenkénti jegyzőkönyv (idő, elakadás, idézet) és a három záró kérdés válaszai nem készültek; az eredmény a moderátor összesítése. Az L1 és az L2 megfigyelését külön nem rögzítettük; mindkettő a `v0.6.0`-ban javult, teszttel. A 2. körben a jegyzőkönyv résztvevőnként készül.
- **Döntés a kívánságról:** nem elakadás, ezért nem kerül a `v0.6.0` javításai közé; a „Csak az elkészíthetők” szűrővel együtt későbbi továbbfejlesztési lehetőség ([scope_contract.md](../01_product/scope_contract.md), Későbbi továbbfejlesztési lehetőségek).

## Eredmények – 2. kör

- **Időpont, verzió:** 2026. nov. 30., `v0.9.0`, az élő példányon, személyesen; a résztvevők meghívókóddal saját fiókot regisztráltak.
- **Résztvevők:** 3 fő (U1–U3), mind a nyolc forgatókönyv (S1–S8).
- **Eredmény:** a moderátor összesítése szerint mindhárom résztvevő mind a nyolc feladatot teljesítette; blokkoló elakadás nem volt.
- **Visszajelzés (résztvevőnként):**
  - U1: tetszett, a használat nem volt nehézkes. Elsőre úgy értette, hogy a „Mit főzzek?” oldalon csak akkor jelenik meg recept, ha van hamarosan lejáró tétel.
  - U2: tetszett. Kívánság: szabadabb mértékegység, például a kenyér kilogrammban is.
  - U3: tetszett, egyszerű használni, a menüpontok egyértelműek; a kinézet tetszik, de „picit túl egyszerű”. Nem volt egyértelmű, hol lehet új tételt felvenni, és az sem, hogy a két MI-funkció mást tud: a vásárlást csak a mondatos bevitel menti, a Kérdezz oldal nem.
- **Észrevételek:** blokkoló nincs; zavarót a definíció szerint nem tudunk kimutatni, mert az elakadások hosszát nem rögzítettük. Megértési (kozmetikai) észrevételek:
  - **K1 – „Mit főzzek?” (U1):** minden elkészíthető és majdnem elkészíthető recept megjelenik, a hamarosan lejáró tételek csak a sorrendet adják (US-3); az oldal ezt a szabályt nem mondja ki.
  - **K2 – új tétel a Készleten (U3):** a felvétel helye nem volt egyértelmű.
  - **K3 – a két MI-funkció (U3):** a Kérdezz csak olvas (US-6, [ADR-0010](../02_architecture/adr/0010-mcp-integracio.md)), a vásárlást a Készlet oldal mondatos bevitele menti (US-2); a felület ezt nem mondja ki.
- **Kívánság (nem elakadás, U2):** darab és tömeg közötti átváltás; a hozzávaló dimenziója rögzített ([data_model.md](../03_design/data_model.md), [ADR-0002](../02_architecture/adr/0002-fix-atvalthato-mertekegysegek.md)), ezért továbbfejlesztési lehetőség ([scope_contract.md](../01_product/scope_contract.md)).
- **Az MI-funkciók (S6–S8):** a feladatok sikerültek; az MI kimenetének helyességét és a kézi javításokat feladatonként nem rögzítettük.
- **Korlát:** a tervezett résztvevőnkénti jegyzőkönyv (feladatonkénti idő, elakadás, az MI-kimenet értékelése) nem készült el; az eredmény a moderátor összesítése és a résztvevők szabad szöveges visszajelzése. A záró kérdésekre adott válaszok ebben vannak, kérdésenként nem különítettük el őket.
- **Döntés a K1–K3-ról (a fejlesztő, 2026-12-01):** a javítás és az újratesztelés a dec. 5–11-i lezárásba kerül; blokkoló elakadás nincs, a dec. 4-i mérföldkő nem várt rá.
- **Javítás (2026-12-11, `v1.0.0`, [V-110](../07_ai/verification_log.md)):** K1 – a „Mit főzzek?” cím alatt: „Minden receptet megmutatok, amelyhez megvan minden hozzávaló, vagy legfeljebb kettő hiányzik. Amelyik hamarosan lejáró tételt használ fel, az előrébb kerül.”; K2 – a Készlet cím alatt, ha a mondatos bevitel be van kapcsolva: „Új tételt kétféleképp vehetsz fel: mondatban a »Mondatos bevitel« kártyán, vagy egyenként az »Új tétel« űrlapon.”; K3 – a Kérdezz bevezetője után: „Vásárlást a Készlet oldal mondatos bevitelével rögzíthetsz.” (a „Készlet” link).
- **Újratesztelés (2026-12-11, a fejlesztő, az élő példányon, `release/v1.0.0`, eldobható fiókkal, utána törölve):** a K1–K3 szövegei a helyükön vannak és érthetőek. A forgatókönyveket nem játszottuk végig újra, mert a javítás csak szöveg, a működés nem változott (a teljes automatizált tesztkészlet zöld, [V-110](../07_ai/verification_log.md)). **Korlát:** fejlesztői ellenőrzés, nem független résztvevő; hogy a K1–K3 szövegei a 2. kör résztvevőinek elakadását megszüntetik-e, felhasználóval nem mértük.
