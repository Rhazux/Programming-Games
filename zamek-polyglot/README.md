# 🏰 Zámek Polyglot

**Skládej rozsypaný kód v pěti jazycích a odemykej dveře nočního zámku.**

[▶ Hrát online](https://rhazux.github.io/Programming-Games/zamek-polyglot/) · [← Zpět na všechny hry](../README.md)

![Skládání kódu v Pythonu](screenshots/skladani-python.png)

## O co jde

Zabloudil(a) jsi v noci do zámku, kde každé dveře hlídá kódový zámek. Na zemi leží rozsypané řádky kódu. Slož je ve správném pořadí a dveře se otevřou. Pět pater, pět jazyků:

| Patro | Jazyk | Co procvičíš |
|---|---|---|
| 🚪 Vstupní hala | HTML | nadpis, odstavec, seznam, formulář s propojeným popiskem |
| 🪞 Zrcadlový sál | CSS | rozměry, pozadí, zaoblení, flexbox, `:hover` a `transform` |
| 🐍 Hadí knihovna | Python | cyklus `for`, odsazení, funkce, `if` / `else`, `==` |
| 🐘 Sloní kuchyně | PHP | proměnné s `$`, středníky, `echo`, pole a `foreach` |
| ☕ Kávová věž | Java | třída, `main`, typy, `System.out.println`, `for` a `if` |

## Proč je to zábava a proč to učí

- **Falešné dílky.** Mezi správnými řádky leží řádky s typickou chybou začátečníků: `=` místo `==`, chybějící dvojtečka, `$` nebo středník, `colour` místo `color`. Když falešný dílek použiješ, hra přesně řekne, co je na něm špatně.
- **Odsazení v Pythonu** nastavuješ šipkami ⇤ ⇥ – a hra pozná, když `print` omylem patří do cyklu.
- **Živý náhled** u HTML a CSS se mění při každém přesunu dílku. U Pythonu, PHP a Javy se po odemčení vypíše výstup programu.
- **🧰 Co můžeš použít**: u každých dveří seznam značek, vlastností a příkazů s vysvětlením a příkladem.
- **Tři hvězdy**: odemknout, nejvýš 2 pokusy, bez nápovědy. Dveře se otevřou s animací a cvaknutím zámku.

## Ovládání

Klikni na dílek – přesune se do zámku. Kliknutím na řádek v zámku ho vrátíš. Pořadí měníš šipkami ↑ ↓ nebo přetažením myší. `Ctrl+Enter` zámek zkusí odemknout. Vše jde ovládat i klávesnicí.

## Testy

Otevři `tests/test.html`: 158 kontrol ověří, že každá místnost má jazyk svého patra, falešné dílky se liší od správných a mají vysvětlení, Python má u každého řádku odsazení, závorky jsou spárované a karta „Co můžeš použít“ zná všechny položky.
