# 🪲 Lovci bugů

**Najdi řádek s chybou, přepiš ho správně a vyhub všechny bugy – v HTML, CSS, Pythonu, PHP a Javě.**

[▶ Hrát online](https://rhazux.github.io/Programming-Games/lovci-bugu/) · [← Zpět na všechny hry](../README.md)

![Vyhubený bug a vysvětlení chyby](screenshots/vyhubeno.png)

## O co jde

Pracuješ v deratizační firmě **Hmyz & syn**. Zákazníkům – cukrárně, kinu, zoo, pizzerii nebo letišti – se do kódu nastěhovali bugy. Každá zakázka má tři. Klikni na řádek, kde se bug schovává, přepiš ho správně a zmáčkni `Enter`.

| Jazyk | Zakázky | Typické bugy |
|---|---|---|
| 🧱 HTML | Cukrárna U Věnečku, Půjčovna kol Šlapka | neuzavřená značka, `scr` místo `src`, `for` ≠ `id` |
| 🎨 CSS | Kadeřnictví Fóna, Kino Hvězda | chybějící `;`, `colour`, `=` místo `:`, `::hover` |
| 🐍 Python | Zoo Hadí kopec, Knihovna Pod Lípou | chybějící `:`, `=` v podmínce, odsazení, `len` bez závorek |
| 🐘 PHP | Pizzerie Slon, Farma Mlsná koza | proměnná bez `$`, `+` místo `.`, prohozený `foreach` |
| ☕ Java | Letiště Kavka, Hrad Kostka | chybějící `;`, `int` pro text, velká písmena, `==` u textu |

## Proč je to zábava a proč to učí

- **Arkádové body**: rychlá oprava dává víc bodů a opravy bez omylu za sebou zvyšují kombo až na ×5.
- **Po každém bugu vysvětlení** – co bylo špatně a rozdíl řádku před a po opravě. Hráč si tak buduje „oko“ na nejčastější chyby.
- **Na mezerách nezáleží**, v Pythonu ale ano na odsazení – stejně jako ve skutečném Pythonu.
- **🧰 Co můžeš použít** u každé zakázky a nápověda ke každému bugu. Po dvou špatných opravách hra sama poradí.
- **Tři hvězdy**: vyhubit všechny 3 bugy, nejvýš 1 omyl, do 2,5 minuty bez nápovědy.

## Testy

Otevři `tests/test.html`: 205 kontrol ověří, že každá zakázka má 3 bugy, chybný řádek existuje, oprava se od chyby liší a nekoliduje s jiným řádkem, každý bug má vysvětlení a nápovědu a každý jazyk má právě dvě zakázky.
