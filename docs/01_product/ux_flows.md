# UX flow-k

A három fő felhasználói útvonal, a hibahelyzetek, az üres állapotok és az akadálymentességi minimum. A flow-k Tomi személyére épülnek ([vision.md](vision.md)), és együtt adják a demó fő flow-ját: bevitel → ajánlás → főzés → bevásárlólista. A szabályok forrása: [scope_contract.md](scope_contract.md).

## 1. Első indulás és bevásárlás rögzítése (US-1, US-2)

- **Cél:** Tomi a bevásárlás után egy mondattal rögzíti, amit vett.
- **Előfeltétel:** regisztrált, bejelentkezett felhasználó.
- **Lépések:**
  1. Bejelentkezés után a kezdőképernyő a készlet. Üres készletnél ezt látja: *„Még üres a kamrád. Írd le egy mondatban, mit vettél – például: »vettem 2 liter tejet, 10 tojást és fél kiló paradicsomot, a tej pénteken jár le«.”* Alatta a mondatos beviteli mező, és egy másodlagos gomb: „Inkább tételenként rögzítem”.
  2. Tomi beírja a mondatot és elküldi („Feldolgozom”; a kérés alatt „Feldolgozás…”). A rendszer tételjavaslatokat mutat szerkeszthető kártyákon (hozzávaló, mennyiség, egység, lejárat; a becsült lejárat „becsült” jelöléssel); asztali nézetben a lista fölött, és a fókusz a „Javaslatok (n)” címre kerül. Amit a rendszer nem ismert fel, azt a kártya megmondja (*„Nem találtam a hozzávalók között: »egy üveg pesztó«. Válassz egyet, vagy vegyél fel újat.”*).
  3. Ha egy hozzávalóból már van készlet, a kártyán tájékoztató jelenik meg: *„Már van otthon: tej 0,5 l, nov. 12-én jár le.”* – több tételnél: *„Már van otthon: tej 1,5 l, a legkorábbi nov. 12-én jár le.”*
  4. Tomi szükség esetén javít, a fölösleges kártyát a „Kihagyom” gombbal elveti (*„Kihagytam: tej.”*), majd a „Jóváhagyom (n)” gombbal menti: *„Felvettem a kamrádba: tej 2 l, tojás 10 db.”* Új készlettételek jönnek létre. Ami nem ment át, a kártyáján marad a hibájával (*„Felvettem 1 tételt. Egynél javítás kell, lásd a kártyán.”*), és a fókusz az első javítandó mezőre kerül. *Megvalósítva* ([quick-entry-360.png](../assets/quick-entry-360.png), [quick-entry-1280.png](../assets/quick-entry-1280.png), [quick-entry.spec.ts](../../tests/e2e/quick-entry.spec.ts), [QuickEntry.test.tsx](../../src/frontend/src/QuickEntry.test.tsx)).
- **Sikerkritérium:** a jóváhagyott tételek a készletben vannak; a hamarosan lejárók a kezdőképernyő tetején látszanak.
- **Edge case – dupla jóváhagyás:** a gomb a kérés idejére letiltódik, és a jóváhagyás egy tételjavaslatra csak egyszer fut le (idempotens), így dupla kattintás vagy újraküldés nem hoz létre duplikált készletet. *Megvalósítva:* jóváhagyás közben a „Jóváhagyom” és a „Kihagyom” gomb is letiltva; a szerveren öt egyidejű jóváhagyásból egy készlettétel lesz ([ItemProposalApiTests.cs](../../tests/KamraApp.Integration.Tests/ItemProposalApiTests.cs)).
- **Edge case – másik fülön módosított tétel:** ha Tomi egy készlettételt szerkeszt, amelyet közben egy másik fülön módosított, a mentés nem fut le; a képernyő a friss adatokat mutatja a változás kiemelésével, és Tomi újra dönthet. *Megvalósítva:* *„Közben változott – mennyiség: 20 dkg → 15 dkg”* ([PantryPage.test.tsx](../../src/frontend/src/PantryPage.test.tsx)).

## 2. „Mit főzzek?” – főzés és a készlet frissítése (US-3, US-4)

- **Cél:** Tomi este gyorsan kiválaszt egy receptet abból, ami otthon van, elsősorban a hamarosan lejáró alapanyagokból.
- **Előfeltétel:** van készlet.
- **Lépések:**
  1. Tomi megnyitja a „Mit főzzek?” oldalt. Elöl az elkészíthető receptek állnak, mindegyik egy mondatos indoklással (*„2 hamarosan lejáró hozzávalót használ fel: tejföl, paradicsom”*), alattuk a majdnem elkészíthetők a hiányzó mennyiségekkel (*„tejföl: 50 g hiányzik (150 g van, 200 g kell)”*). *Megvalósítva* ([recommendations-360.png](../assets/recommendations-360.png)); a lejárt tételt felhasználó receptnél: *„Lejárt tételt is felhasznál: …”*.
  2. Kiválaszt egy receptet, a „Recept megtekintése” gombbal megnyitja a recept főzés-oldalát, és ott megadja az adagszámot (Betti négyfős családnál nagyobb adagot ad meg). *Megvalósítva.*
  3. A megerősítő képernyő hozzávalónként mutatja a szükséges és a felhasznált mennyiséget, és azt, hogy melyik készlettételből vonódik le (a legkorábban lejárótól): *„Levonás (lejárat – mennyiség): okt. 12. – 200 g, …”*. A felhasznált mennyiség itt módosítható; ha valamiből kevesebb van, a hiány külön látszik, és egy kattintással a bevásárlólistára tehető. *Megvalósítva* ([cooking-360.png](../assets/cooking-360.png)), a hiány listára tételével együtt ([shopping.spec.ts](../../tests/e2e/shopping.spec.ts)).
  4. A megerősítés után a készlet frissül. Ha közben valami elfogyott, egy összegző sor jelzi: *„Elfogyott: tej, tojás. Felvettem a bevásárlójavaslatok közé: tej, tojás.”*, „Megnézem” linkkel. *Megvalósítva* ([cooking-done-360.png](../assets/cooking-done-360.png)); a bevásárlójavaslat-mondat és a „Megnézem” link a US-5-tel (okt. 23.), addig: *„Elfogyott: tej, tojás.”*
- **Sikerkritérium:** a felhasznált mennyiségek levonódtak, a főzés rögzült, és Tomi tudja, mi fogyott el.
- **Edge case – közben változott készlet:** ha a megerősítéskor valamiből már kevesebb van, mint a megadott felhasznált mennyiség, a főzés nem mentődik; a képernyő a friss készlettel újraszámol, kiemeli az eltérést (*„tejföl: már csak 150 g van, 200 g helyett”*), és újra megerősítést kér. Most: üzenet és „Újraszámolás” gomb; a kiemelés okt. 23-ig.
- **Edge case – dupla kattintás vagy újraküldés:** a főzés megerősítése egyszer fut le; az ismételt kérés nem von le újra, hanem az eredeti főzés összegzését mutatja. *Megvalósítva* ([cooking.spec.ts](../../tests/e2e/cooking.spec.ts)).

## 3. Bevásárlójavaslattól a listáig (US-5)

- **Cél:** a bevásárlólista abból álljon, ami tényleg kell, és Tomi döntsön róla.
- **Előfeltétel:** egy hozzávaló elfogyott, vagy a minimumszintje alá esett.
- **Lépések:**
  1. A főzés vagy a kézi levonás megerősítése után Tomi az összegző sorban látja, mi került a javaslatok közé, és a „Megnézem” linkkel a bevásárlólistára lép.
  2. A lista fölött a *„Javaslatok (2)”* blokk soronként „Hozzáadom” és „Nem kell” gombbal.
  3. A „Hozzáadom” a listára teszi a tételt; a „Nem kell” eltünteti, és addig nem jön vissza, amíg Tomi újra nem vesz belőle.
  4. A „Majdnem elkészíthető” receptnél a „Hiány a bevásárlólistára” gomb a hiányzó mennyiségeket közvetlenül a listára teszi.
  5. A boltban Tomi kipipálja a megvett tételeket.
  6. Hazaérve a „Pipáltak készletre vétele” gombbal a kipipált tételek a Készlet oldalra kerülnek tételjavaslatként (*„A kipipált tételekből tételjavaslatok lettek. Pótold a hiányzó mennyiséget, és hagyd jóvá őket.”*); a mennyiség nélküli tételnél Tomi pótolja a mennyiséget, majd jóváhagyja őket. A „Pipáltak törlése” megerősítés után (*„Törlöd a kipipált tételeket a listáról (n db)?”*) csak törli őket.
- **Sikerkritérium:** a lista csak a Tomi által elfogadott vagy kézzel felvett tételeket tartalmazza, és egy hozzávaló nem szerepel rajta kétszer.
- **Megvalósítva** ([shopping-360.png](../assets/shopping-360.png), [shopping.spec.ts](../../tests/e2e/shopping.spec.ts), P13). A javaslat sora megmondja, miért és mennyit javasol (*„Elfogyott (okt. 18., főzés: Lecsó).”*, *„A minimumszint (500 ml) alá csökkent: 400 ml van.”*), és a gombok alatt azt is, mi lesz a döntés következménye. A lista fölött: *„Amíg egy hozzávaló pipa nélkül a listán van, nem javaslom újra.”* A minimumszinteket ugyanezen az oldalon lehet megadni és törölni. A Készlet oldal a szűrők alatt ide mutat: *„Minimumszintet a Bevásárlólista oldalon állíthatsz be: ha a készlet az alá csökken, felveszem a bevásárlójavaslatok közé.”* A lista tételei között a „Keresés” mezővel lehet keresni. A két gomb a szabály alatt és a keresés fölött áll; amíg nincs kipipált tétel, le vannak tiltva.

## 4. Saját recept és archiválás (US-3)

- **Cél:** Tomi felveszi a saját receptjét a saját hozzávalóival, és kiveszi az ajánlásból azt, amit nem főz.
- **Előfeltétel:** bejelentkezett felhasználó.
- **Lépések:**
  1. A „Receptek” oldalon az induló és a saját receptek állnak, a saját „Saját recept” jelöléssel; mindegyiknél „Megnyitás” és „Archiválás”. A lista fölötti „Keresés” mező a recept nevében és hozzávalóiban keres.
  2. Az „Új recept” űrlapon megadja a nevet, az adagszámot, a hozzávalókat mennyiséggel és egységgel, és ha akarja, az elkészítést. Ha egy hozzávaló nincs a listán, a mező alatt „Új hozzávaló: *név*”: megadja, mivel méri és melyik kategória, és a hozzávaló csak az ő háztartásában jelenik meg. Ugyanez a készletűrlapon is működik.
  3. Ha közben frissít vagy újra be kell jelentkeznie, a félbehagyott recept visszatöltődik: *„Visszatöltöttem a félbehagyott receptet.”*
  4. Mentés után: *„Elmentettem a receptet: Zabtejes kakaó.”* A recept a készletből ugyanúgy ajánlható és főzhető, mint az induló.
  5. Archiválás a böngésző megerősítő ablakával: *„Archiválod ezt a receptet: Lecsó? Nem ajánlom többé, és nem főzhető. A korábbi főzéseid megmaradnak. Ezt nem lehet visszavonni.”* Az induló recept archiválása csak az ő háztartására hat.
- **Sikerkritérium:** a saját recept megjelenik az ajánlásban, ha a készlet kiadja; az archivált nem.
- **Megvalósítva** ([recipes-360.png](../assets/recipes-360.png), [recipes-form-360.png](../assets/recipes-form-360.png), [recipes.spec.ts](../../tests/e2e/recipes.spec.ts), P17, P18).

## 5. Kérdezz a kamráról (US-6)

- **Cél:** Tomi egy kérdéssel megtudja, mi jár le, mit főzhet, vagy mi van a listán, anélkül hogy végignézné az oldalakat.
- **Előfeltétel:** bejelentkezett felhasználó, bekapcsolt chat (a „Kérdezz” menüpont csak ekkor látszik).
- **Lépések:**
  1. A „Kérdezz” oldalon: *„Kérdezd meg, mi van otthon, mi jár le hamarosan, mit főzhetsz, vagy mi van a bevásárlólistán. A válaszhoz csak a saját adataidat nézem meg, és semmit nem módosítok.”* Alatta: *„A beszélgetést nem mentjük el: másik oldalra lépve megmarad, de az oldal újratöltésekor vagy kijelentkezéskor újrakezdődik.”* és négy ikonos példakérdés, köztük a receptkérés (*„Adj egy receptet abból, ami otthon van.”*); fölöttük üdvözlés: *„Szia! Miben segíthetek a kamrával kapcsolatban?”*.
  2. Tomi kérdez (Enter küld, Shift+Enter új sor); a kérdése azonnal látszik, a gomb „Gondolkodom…”.
  3. A válasz sima szövegként jelenik meg, alatta: *„Megnéztem: a hamarosan lejáró tételeket és az ajánlást.”* A következő kérdés az előzménnyel (legfeljebb 10 üzenet) megy; az „Új beszélgetés” gomb törli az előzményt.
  4. Ha módosítást kér („Töröld a joghurtot”), a válasz megmondja, melyik oldalon teheti meg; semmi nem módosul.
  5. Ha receptet kér („Adj egy palacsintareceptet.”), a válasz alatt a receptötlet összefoglalója (név, adag, hozzávalók) és a „Szerkesztés és mentés” gomb. A gomb az „Új recept” űrlapra visz, kitöltve, felül: *„Átvettem a chat receptötletét. Mentés előtt nézd át, és javítsd, amit kell.”* Ha már van félbehagyott recept, a böngésző előbb rákérdez: *„A félbehagyott új recepted helyére a chat receptötlete kerül. Folytatod?”* (korábbi ötletnél: *„A korábban átvett receptötlet helyére ez kerül. Folytatod?”*). A hozzávalóhoz nem illő mértékegység mezőhibát kap (*„A chat ötletében 2 db szerepelt, de a(z) kakaópor tömegben mérhető. Válaszd ki a mértékegységet, és írd át a mennyiséget.”*). A Mentés után a recept a Receptek között „AI-javasolt” címkével jelenik meg.
- **Sikerkritérium:** a válasz a saját, aktuális adatokból jön; egy hamarosan lejáró tétel a nevével és a dátumával szerepel.
- **Hibák:** kiesésnél *„Most nem tudok válaszolni, mert a szövegfeldolgozó nem válaszol. A kérdésed megmaradt: próbáld újra pár perc múlva.”*; értelmezhetetlen válasznál *„Erre most nem sikerült válaszolnom. Kérdezd meg másképp, vagy nézd meg közvetlenül a Készlet, a Mit főzzek? vagy a Bevásárlólista oldalon.”*; túl sok kérdésnél *„Most túl sok kérdést küldtél egymás után. Várj néhány percet.”* A kérdés a mezőben marad, és nem kerül az előzménybe.
- **Megvalósítva** ([ChatPage.test.tsx](../../src/frontend/src/ChatPage.test.tsx), [chat.spec.ts](../../tests/e2e/chat.spec.ts)).

## Keret és navigáció (`v0.8.0`)

- A fejsáv görgetéskor fent marad. 1024 px alatt a menü a képernyő alján álló sáv (ikon + teljes név, a „Bevásárló­lista” két sorban); fölötte a fejsáv egy sor: „Kamra” és „Profilom”.
- A „Profilom” gomb lenyíló panelt nyit: *„Bejelentkezve: {e-mail}”*, „Profilom” link, „Téma” (*Rendszer szerint · Világos · Sötét*), „Kijelentkezés”. Bezárul Escape-re (a fókusz a gombra kerül), kívülre kattintásra, ha a fókusz a panelen kívüli vezérlőre kerül, és oldalváltáskor.
- A Profilom oldal (`#/profil`): az e-mail-cím, a téma, *„A téma ebben a böngészőben marad meg.”*, *„A kijelentkezés minden eszközödön kiléptet.”* és „Kijelentkezés”.
- Ismeretlen cím: *„Nincs ilyen oldal”*, *„A megnyitott cím nem létezik a Kamrában.”*, „Ugrás a Készlethez”. A böngészőfül címe az oldal neve („Receptek – Kamra”).
- A Készleten a tételek bal szélén csík jelzi a sürgősséget (lejárt, hamarosan lejár, becsült lejárat); „Rendezés: Lejárat szerint · Kategóriák szerint” – kategóriánként becsukható csoportok, a csoporton belül lejárat szerint. A Bevásárlólista „Nyomtatás” gombja fejléc, menü és gombok nélküli lapot nyomtat, sötét témában is sötét szöveggel.
- A Készlet tetején összegző sáv a teljes készletből: *„{n} lejárt”* és *„{n} hamarosan lejár”* szűrőgomb (kizárják egymást; 0-nál nem aktív) és *„{n} tétel”*; a szűrők (keresés, kategória, rendezés) a lista tetején. A „Mondatos bevitel” és az „Új tétel” összecsukható kártya (a mondatos bevitel nyitva, az „Új tétel” csukva; az „Inkább tételenként rögzítem” kinyitja). Asztalon a bal oszlop görgetéskor fent marad, ha elfér.
- Asztalon a Receptek kártyarácsban (3 / 2 / 1 oszlop), a Bevásárlólistán „A listád” bal oldalt, a „Javaslatok” jobb oldalt, alattuk a teljes szélességű „Minimumszintek”; 1440 px-től szélesebb tartalom.
- A Kérdezz oldalon: lekerekített doboz és buborékok, a Kamra válaszai mellett befőttesüveg, várakozás közben három pötty, a „Megnéztem:” sor ikonos címkékkel (a felolvasott mondat változatlan), a legutolsó válasz alatt folytató gomb (*„Másik ötlet”* receptötlet után, *„Mit főzzek ezekből?”* a lejáró tételek után), karakterszámláló (*„{n} / 500”*), és ikonos másológomb (*„Válasz másolása”*; hibánál *„Nem sikerült”*).

## Üres állapotok

| Hol | Helyzet | Amit a felhasználó lát | Következő lépés |
|---|---|---|---|
| Készlet | Üres készlet | *„Még üres a kamrád. Írd le egy mondatban, mit vettél – …”* | Mondatos bevitel vagy „Inkább tételenként rögzítem” |
| „Mit főzzek?” | Üres készlet | *„Még nincs mit ajánlanom, mert üres a kamrád. Rögzítsd, mit vettél, és megmutatom, mit főzhetsz belőle.”* | „Készlet rögzítése” |
| „Mit főzzek?” | Csak majdnem elkészíthető recept van | *„Most egyik receptedhez sincs meg minden hozzávaló.”* – alatta a majdnem elkészíthetők | „Hiány a bevásárlólistára” |
| „Mit főzzek?” | Semmi nem illeszkedik | *„A kamrád alapján most nem találtam receptet. Vegyél fel saját receptet, vagy rögzíts további hozzávalókat.”* | „Új recept”, „Bevásárlás rögzítése” |
| Receptek | Minden recept archiválva | *„Nincs recepted. Vegyél fel egyet az „Új recept” gombbal.”* | „Új recept” |
| Receptek | Nincs találat a keresésre | *„Nincs a keresésnek megfelelő recept.”* | A keresőszó módosítása |
| Bevásárlólista | Üres lista | *„A listád üres. Vegyél fel tételt alább.”* – ha van javaslat: *„A listád üres. Fogadj el egy javaslatot, vagy vegyél fel tételt alább.”* | Kézi felvétel vagy „Hozzáadom” |
| Bevásárlólista | Nincs találat a keresésre | *„Nincs a keresésnek megfelelő tétel a listádon.”* | A keresőszó módosítása |

## Hibakezelés

A hibaüzenetek magyarok, nem tartalmaznak technikai kifejezést vagy HTTP-kódot, és megmondják, mi a következő lépés.

| # | Helyzet | Mikrocopy | Helyreállítás |
|---|---|---|---|
| H1 | Az AI nem elérhető, időtúllépés, vagy értelmezhetetlen válasz | Kiesésnél: *„Most nem tudom feldolgozni a mondatot, mert a szövegfeldolgozó nem válaszol. A szöveged megmaradt: próbáld újra pár perc múlva, vagy rögzítsd tételenként.”* Értelmezhetetlen válasznál: *„Nem sikerült értelmezni a mondatot. A szöveged megmaradt: próbáld újra, fogalmazd át, vagy rögzítsd tételenként.”* | A beírt szöveg megmarad; „Inkább tételenként rögzítem” gomb (a fókusz a kézi űrlapra kerül) |
| H2 | Hiányzó, nem átváltható vagy nem illő egység | Hiányzó vagy nem átváltható: *„Add meg a mértékegységet.”* Nem illő (például „3 darab paprika”): *„A(z) paprika tömegben mérhető: g, dkg vagy kg. Add meg így a mennyiséget.”* | A kártya addig nem megy el, amíg meg nem adja; a többi kártya jóváhagyható |
| H3 | Hálózati hiba mentéskor | *„Nem sikerült menteni, mert megszakadt a kapcsolat. Semmi nem veszett el – próbáld újra.”* | A kitöltött adatok megmaradnak; „Újra” gomb |
| H4 | Hibás bejelentkezési adatok | *„Hibás e-mail-cím vagy jelszó.”* (nem árulja el, melyik volt rossz) | Az e-mail mező kitöltve marad |
| H5 | Zárolt fiók (5 sikertelen bejelentkezés után) | *„Túl sok sikertelen próbálkozás. Várj 5 percet, és próbáld újra.”* | Az e-mail mező kitöltve marad; 5 perc múlva újra próbálható |
| H6 | Hiányzó vagy hibás meghívókód a regisztrációnál (csak az élő példányon, ahol kód kell) | A „Meghívókód” mező alatt: *„Hibás vagy hiányzó meghívókód. Kérd el attól, aki a címet adta.”* | A kitöltött mezők megmaradnak, a fókusz a kódmezőre ugrik. A mező akkor látszik, ha a példány kódot kér (alatta: *„Az élő bemutató példányon a regisztrációhoz meghívókód kell.”*), vagy ha a szerver erre a mezőre adott hibát ([App.test.tsx](../../src/frontend/src/App.test.tsx), [ADR-0014](../02_architecture/adr/0014-elo-kitelepites-azure-caddy.md)) |

**További edge case-ek:**

- **Lejárt munkamenet:** *„Biztonsági okból kiléptettünk. Jelentkezz be újra, és folytathatod.”* Bejelentkezés után ugyanarra az oldalra kerül vissza.
- **Közben törölt tétel:** *„Ez a tétel már nincs a kamrádban. Frissítettem a listát.”* *Megvalósítva:* a szerkesztőablak bezárul, a lista frissül ([PantryPage.test.tsx](../../src/frontend/src/PantryPage.test.tsx)).
- **Közben eldöntött vagy eltűnt javaslat, törölt listatétel:** *„Erről a javaslatról már másképp döntöttél, például egy másik ablakban. Frissítettem a listát.”* (illetve *„Ez a javaslat már nem érhető el. Frissítettem a listát.”*, *„Ez a tétel már nincs a bevásárlólistán. Frissítettem a listát.”*). *Megvalósítva:* a lista magától frissül ([ShoppingListPage.test.tsx](../../src/frontend/src/ShoppingListPage.test.tsx)).
- **Közben fogyott készlet a főzésnél:** a sor a friss mennyiséget mutatja, a hibás mező alatt: *„Már csak 150 g van, 200 g helyett.”*; az „Újraszámolás” megtartja a beírt értékeket. *Megvalósítva* ([CookingPage.test.tsx](../../src/frontend/src/CookingPage.test.tsx)).
- **Közben archivált recept a főzésnél** (például egy másik ablakban): *„Ezt a receptet archiváltad, ezért már nem főzhető.”* és a „Vissza a receptekhez” link, az előnézetnél és a megerősítésnél is; a korábban elküldött főzés ismétlése ugyanazt az eredményt adja. *Megvalósítva* ([CookingPage.test.tsx](../../src/frontend/src/CookingPage.test.tsx), [RecipesApiTests.cs](../../tests/KamraApp.Integration.Tests/RecipesApiTests.cs) P18a).
- **Foglalt hozzávalónév:** *„Ilyen nevű hozzávaló már van. Válaszd ki a listából.”* A kis- és nagybetű és a szóközök nem számítanak. *Megvalósítva.*

## Akadálymentesség (minimum)

- Kontraszt legalább 4,5:1 normál szövegnél (WCAG 2.1 AA).
- Minden beviteli mezőnek látható címkéje van.
- A három fő flow csak billentyűzettel is végigvihető, és a fókusz mindig látható.
- A hibaüzenetek képernyőolvasóval is felolvasódnak (`aria-live`), és a hibás mezőhöz kapcsolódnak.
- Az ikonos gomboknak szöveges neve van.
- Mobilon legalább 16 px-es alap betűméret, és legalább 44×44 px-es érintési felület.
- A színek kontrasztját teszt őrzi ([tokens.test.ts](../../src/frontend/src/tokens.test.ts)); a sötét fejsávon a fókuszkeret a fejsáv világos szövegszíne.
- Készlettétel mentése után a fókusz a „Hozzávaló” mezőre kerül, és az élő régió kimondja: *„Felvettem a kamrádba: tejföl 20 dkg.”* (L1, [PantryPage.test.tsx](../../src/frontend/src/PantryPage.test.tsx)).
- A főzés összegzésének fókuszt kapó címe leírásként a levonás, az elfogyott tételek és a bevásárlójavaslat mondatait is felolvastatja (L2, [CookingPage.test.tsx](../../src/frontend/src/CookingPage.test.tsx)); a chat üzenetlistája `role="log"`, a két oldal „Te:” / „Kamra:” rejtett címkével.
- A ragadós fejsáv és az alsó sáv nem takarja a fókuszt: a görgetési margó legalább akkora (WCAG 2.4.11, [frame.spec.ts](../../tests/e2e/frame.spec.ts)).
- A menüpontok neve mobilon is a teljes név (WCAG 2.5.3).
- Csökkentett mozgás beállításnál nincs animáció.
- A sötét téma ugyanazokat a kontrasztpárokat teljesíti ([tokens.test.ts](../../src/frontend/src/tokens.test.ts)).

**Ellenőrzés:** a Chrome Lighthouse akadálymentességi auditja a készlet, a „Mit főzzek?” és a bevásárlólista oldalon (legalább 90 pont), valamint egy kézi billentyűzetes bejárás. Opcionális bővítés: automatizált axe-core ellenőrzés az e2e tesztekben (új függőség, jóváhagyás kell).

## Bizonyítékok

| Flow | Screenshot / GIF | E2E teszt |
|---|---|---|
| 1. Első indulás és bevásárlás rögzítése | Kézi ág: [pantry-360.png](../assets/pantry-360.png) (360 px), [pantry-1280.png](../assets/pantry-1280.png) (asztali); mondatos ág: [quick-entry-360.png](../assets/quick-entry-360.png), [quick-entry-1280.png](../assets/quick-entry-1280.png) | Kézi ág: [pantry.spec.ts](../../tests/e2e/pantry.spec.ts) (rögzítés becsült lejárattal, csökkentés okkal, törlés, fókusz-visszaadás); mondatos ág: [quick-entry.spec.ts](../../tests/e2e/quick-entry.spec.ts) (mondat → kártyák → kihagyás → jóváhagyás, az LLM-csonkkal) |
| 2. „Mit főzzek?” – főzés | Ajánlás: [recommendations-360.png](../assets/recommendations-360.png) (P7), [recommendations-1280.png](../assets/recommendations-1280.png) (asztali, mindkét csoporttal); főzés: [cooking-360.png](../assets/cooking-360.png), [cooking-done-360.png](../assets/cooking-done-360.png) (P2) | [cooking.spec.ts](../../tests/e2e/cooking.spec.ts) (a fő flow a P2-vel, dupla kattintás); [RecommendationsPage.test.tsx](../../src/frontend/src/RecommendationsPage.test.tsx), [CookingPage.test.tsx](../../src/frontend/src/CookingPage.test.tsx) |
| 3. Bevásárlójavaslattól a listáig | [shopping-360.png](../assets/shopping-360.png) (P13), [shopping-1280.png](../assets/shopping-1280.png) (asztali) | [shopping.spec.ts](../../tests/e2e/shopping.spec.ts) (P13 a teljes úton: ugyanaz a hiány az ajánlásban, az előnézeten és a listán); [ShoppingListPage.test.tsx](../../src/frontend/src/ShoppingListPage.test.tsx) |
| 4. Saját recept és archiválás | [recipes-360.png](../assets/recipes-360.png), [recipes-form-360.png](../assets/recipes-form-360.png) | [recipes.spec.ts](../../tests/e2e/recipes.spec.ts) (saját recept saját hozzávalóval, a piszkozat túléli az újratöltést, ajánlásban megjelenik, archiválás után eltűnik); [RecipesPage.test.tsx](../../src/frontend/src/RecipesPage.test.tsx) |
| Hibakezelés (H1, H2, H3) | Screenshot a hibaüzenettel és a helyreállítással | H1: [quick-entry.spec.ts](../../tests/e2e/quick-entry.spec.ts) (kiesés és értelmezhetetlen válasz az LLM-csonkkal: a szöveg megmarad, egy kattintással a kézi űrlap); H2: [QuickEntry.test.tsx](../../src/frontend/src/QuickEntry.test.tsx); H3: hálózati hiba |

## Ismert hiányosságok

- A 2., a 3. és a 4. flow kész. Lejárt munkamenet után a bejelentkezés ugyanarra az oldalra visz vissza (az útvonal az URL-ben marad), navigáláskor a fókusz az új oldal címére kerül. Az 1. flow mindkét ága kész ([pantry.spec.ts](../../tests/e2e/pantry.spec.ts), [quick-entry.spec.ts](../../tests/e2e/quick-entry.spec.ts)); kikapcsolt mondatos bevitelnél (`Llm:Enabled = false`) a panel nem jelenik meg, és az üres készlet szövege: *„Még üres a kamrád. Rögzítsd az első tételt az »Új tétel« űrlappal.”* A bejelentkezés, a regisztráció és a H4 hibaüzenet a walking skeleton óta él ([auth.spec.ts](../../tests/e2e/auth.spec.ts)).
- A javaslatkártyák csak a böngészőfülben élnek: az oldal újratöltése vagy elhagyása után a döntés nélkül hagyott javaslatok nem jelennek meg újra (a mondatot újra kell küldeni). A kipipált tételekből készült javaslatok ugyanígy csak a memóriában jutnak át a Készlet oldalra: ha Tomi a jóváhagyás előtt újratölti az oldalt, a javaslatok eltűnnek a nézetből, a tételek pedig már nincsenek a listán. A „Már van otthon” tájékoztató a beküldés pillanatának készletét mutatja.
- Az „Új hozzávaló” csak a készlet- és a receptűrlapon érhető el, a bevásárlólistán és a minimumszintnél nem. A saját hozzávaló és a saját recept nem szerkeszthető, az archiválás nem vonható vissza (data_model, Ismert hiányosságok).
- A „Hiány a bevásárlólistára” gomb (a „Mit főzzek?” oldalon és a főzés előnézetén) a sikeres felvétel után eltűnik az adott képernyőről. Ha az oldal újratöltése után újra megnyomod, a mennyiségek összeadódnak, a lista egy sor marad. Ha a főzés előnézetén a felvétel után módosítod a mennyiségeket, a különbséget kézzel veheted fel a listára.
- Telefonon a Készlet összegző sávja és 1024 px alatt a Bevásárlólista javaslatai vizuálisan máshol állnak, mint a felolvasási (Tab) sorrendben – a telefonos nézet változatlanul hagyásának ára (WCAG 2.4.3). A másológomb csak biztonságos (HTTPS vagy localhost) oldalon jelenik meg.
- A receptötlet hozzávalónevei eltérhetnek a listáétól (például „liszt” a „finomliszt” helyett); ilyenkor a felhasználó a listából választ, vagy az „Új hozzávaló” gombbal felveszi. A piszkozat a böngészőfül tárolójában él (M14): ha a böngésző nem engedi a tárolást, a gomb üres űrlapra visz; kijelentkezéskor a piszkozat megmarad (az M14 szerint).
- A keresés a böngészőben szűr; az ékezet számít (a „lecso” nem találja a „Lecsó”-t), ahogy a készletnél.
- A szerkesztőablak bezárásakor a fókusz visszakerül a megnyitó „Módosítás” gombra ([V-28](../07_ai/verification_log.md)); törléskor a gomb megszűnik, ilyenkor a fókusz a lap elejére kerül.
