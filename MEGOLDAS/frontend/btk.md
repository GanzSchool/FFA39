Ez a kód a Bootstrap hamburger menü gombját hozza létre. Ez a gomb csak kisebb képernyőkön (például mobilon vagy tableten) jelenik meg, és a menüpontok lenyitásáért, illetve összecsukásáért felel.
Az egyes részek jelentése a következő:

1. Kinézet és alapműködés

• class="navbar-toggler": Ez a Bootstrap saját stílusosztálya, amely megformázza a gombot (keretet, lekerekítést ad neki), és gondoskodik róla, hogy nagy képernyőn automatikusan eltűnjön.
• type="button": Megmondja a böngészőnek, hogy ez egy egyszerű kattintható gomb, nem pedig egy űrlapküldő (submit) gomb.
• <span class="navbar-toggler-icon"></span>: Ez rajzolja ki magát a három vízszintes vonalból álló „hamburger” ikont a gomb belsejébe.

2. Működés (JavaScript kapcsolatok)

Ezek a data-bs-* attribútumok kötik össze a gombot a Bootstrap JavaScript kódjával, hogy programozás nélkül működjön a lenyitás:
• data-bs-toggle="collapse": Ez adja ki a parancsot a Bootstrapnek, hogy kattintáskor egy összecsukható/lenyitható (collapse) elemet kell működtetnie.
• data-bs-target="#navbarNavAltMarkup": Ez mutatja meg, hogy mit kell lenyitni. A # jel egy id-re utal – pontosan arra a <div id="navbarNavAltMarkup"> dobozra, amelyben a gombjaid (Főoldal, Lekérdezés stb.) vannak.

3. Akadálymentesítés (aria-* attribútumok)

Ezek a látássérült felhasználók képernyőolvasó programjainak segítenek értelmezni a gombot (a kinézetet nem befolyásolják):
• aria-controls="navbarNavAltMarkup": Jelzi a képernyőolvasónak, hogy ez a gomb melyik HTML elemet vezérli.
• aria-expanded="false": Megmutatja, hogy a menü jelenleg nyitva (true) vagy zárva (false) van-e. Kattintáskor a Bootstrap ezt automatikusan átírja.
• aria-label="Toggle navigation": Mivel a gombon nincs szöveg (csak egy ikon), ez a felirat olvassa fel a felhasználónak, mire való a gomb (magyarul ezt nyugodtan átírhatod erre: aria-label="Navigáció váltása").
Szeretnéd, hogy megnézzük a kódod többi részét is (például a navbar-expand-lg vagy a ms-auto osztályok működését), hogy teljesen tiszta legyen a Bootstrap logikája?

bootsrap kisokos menühöz
