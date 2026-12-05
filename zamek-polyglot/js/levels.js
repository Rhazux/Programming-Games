/* Zámek Polyglot – patra a místnosti.
 * Každá místnost je zámek: řádky kódu se rozsypaly a hráč je skládá zpátky.
 * lines: [text, odsazení (jen Python), skupina] – řádky se stejnou skupinou smí být v libovolném pořadí.
 * decoys: falešné dílky [text, proč nepatří] – do zámku nepatří, mají chybu. */
(function (W) {
  'use strict';
  W.FLOORS = [
    { id: 1, lang: 'html', name: 'HTML', title: 'Vstupní hala', icon: '🚪', desc: 'Značky, ze kterých je každá stránka' },
    { id: 2, lang: 'css', name: 'CSS', title: 'Zrcadlový sál', icon: '🪞', desc: 'Barvy, rozměry a rozložení' },
    { id: 3, lang: 'python', name: 'Python', title: 'Hadí knihovna', icon: '🐍', desc: 'Cykly, podmínky a funkce s odsazením' },
    { id: 4, lang: 'php', name: 'PHP', title: 'Sloní kuchyně', icon: '🐘', desc: 'Proměnné s dolarem a výpis na web' },
    { id: 5, lang: 'java', name: 'Java', title: 'Kávová věž', icon: '☕', desc: 'Třídy, typy a složené závorky' }
  ];

  W.ROOMS = [
    /* ---------- HTML ---------- */
    {
      id: 1, floor: 1, lang: 'html', title: 'Uvítací cedule',
      story: 'Brána zámku se zabouchla. Na dveřích visí prázdný rám a vedle hromádka rozsypaných značek. Strážný duch šeptá: „Slož ceduli a pustím tě dál.“',
      task: 'Slož ceduli: nahoře **nadpis** `Zámek Polyglot`, pod ním **odstavec** a nakonec **seznam** dvou místností – nejdřív Hala, pak Sál.',
      lines: [['<h1>Zámek Polyglot</h1>'], ['<p>Vítej, poutníku. Dveře se otevřou chytrým.</p>'], ['<ul>'], ['<li>Hala</li>'], ['<li>Sál</li>'], ['</ul>']],
      decoys: [['<li>Hala</li', 'Chybí zavírací `>` – značka `</li` není dokončená.'], ['<ul>Sál</ul>', 'Položka seznamu patří do `<li>`, ne rovnou do `<ul>`.']],
      tools: { html: ['<h1>', '<p>', '<ul>', '<li>'] },
      hints: ['Stránka se čte shora dolů: nadpis, odstavec, seznam.', 'Seznam je obal `<ul>` … `</ul>` a uvnitř položky `<li>`.', 'Pořadí: `<h1>`, `<p>`, `<ul>`, `<li>Hala</li>`, `<li>Sál</li>`, `</ul>`. Falešné dílky mají rozbitou značku.'],
      learn: 'Každý prvek má otevírací a zavírací značku. Seznam `<ul>` obaluje položky `<li>`.'
    },
    {
      id: 2, floor: 1, lang: 'html', title: 'Heslo u mříže',
      story: 'Mříž do hlavní chodby otevře jen formulář s heslem. Duch je ale přísný: popisek musí patřit ke správnému políčku, jinak ho čtečka nepřečte.',
      task: 'Slož **formulář**: popisek `Heslo` propojený s políčkem (`for` = `id`), políčko typu `password` a tlačítko `Odemknout`.',
      lines: [['<form>'], ['<label for="heslo">Heslo</label>'], ['<input id="heslo" type="password">'], ['<button>Odemknout</button>'], ['</form>']],
      decoys: [['<input for="heslo" type="password">', 'Políčko potřebuje `id`, atribut `for` patří popisku `<label>`.'], ['<label id="heslo">Heslo</label>', 'Popisek se k políčku připojuje přes `for`, ne `id`.']],
      tools: { html: ['<form>', '<label>', 'for', '<input>', 'id', 'type', '<button>'] },
      hints: ['Formulář obaluje všechno ostatní: začni `<form>`, skonči `</form>`.', 'Popisek a políčko se spojí: `<label for="heslo">` a `<input id="heslo">` – stejné slovo.', 'Uvnitř formuláře: popisek, políčko, tlačítko.'],
      learn: 'Atribut `for` u `<label>` ukazuje na `id` políčka. Kliknutí na popisek pak zaměří políčko a čtečka ví, co do něj patří.'
    },
    /* ---------- CSS ---------- */
    {
      id: 3, floor: 2, lang: 'css', title: 'Dveře v zrcadle',
      story: 'V Zrcadlovém sále stojí rám bez dveří. Kouzlo nakreslí dveře, jen když jim dáš správné rozměry, barvu a zaoblený vršek.',
      task: 'Slož pravidlo pro `.dvere`: šířka `120px`, výška `200px`, hnědé pozadí a zaoblený vršek. Deklarace uvnitř `{ }` můžou být v libovolném pořadí.',
      html: '<div class="dvere"></div>',
      lines: [['.dvere {'], ['width: 120px;', 0, 'd'], ['height: 200px;', 0, 'd'], ['background: #7a4a1f;', 0, 'd'], ['border-radius: 60px 60px 0 0;', 0, 'd'], ['}']],
      decoys: [['background-colour: brown;', 'CSS je americky: `color`, ne `colour`. Prohlížeč neznámou vlastnost ignoruje.'], ['width = 120px;', 'Mezi vlastností a hodnotou je dvojtečka `:`, ne `=`.']],
      tools: { css: ['width', 'height', 'background', 'border-radius'] },
      hints: ['Pravidlo = selektor `.dvere {`, deklarace, `}`.', 'Deklarace se píše `vlastnost: hodnota;` – dvojtečka a středník.', 'Zaoblený vršek: `border-radius: 60px 60px 0 0;` (levý horní, pravý horní, pravý dolní, levý dolní).'],
      learn: 'Deklarace v pravidle jsou ve tvaru `vlastnost: hodnota;`. Na jejich pořadí uvnitř `{ }` většinou nezáleží.'
    },
    {
      id: 4, floor: 2, lang: 'css', title: 'Klíč uprostřed',
      story: 'Uprostřed sálu leží zlatý klíč – jenže je přilepený v rohu zrcadla. Vycentruj ho flexboxem a přidej mu kouzlo: když na něj najedeš myší, pootočí se.',
      task: 'V `.mistnost` zapni **flexbox** a klíč vycentruj vodorovně i svisle. Druhé pravidlo `.klic:hover` klíč pootočí o `20deg`.',
      html: '<div class="mistnost"><div class="klic">🗝️</div></div>',
      base: '.mistnost { height: 180px; border: 3px solid #b8925a; border-radius: 12px; background: #2a2440; } .klic { font-size: 56px; transition: transform .3s; }',
      lines: [['.mistnost {'], ['display: flex;', 0, 'm'], ['justify-content: center;', 0, 'm'], ['align-items: center;', 0, 'm'], ['}'], ['.klic:hover {'], ['transform: rotate(20deg);'], ['}']],
      decoys: [['align-items: middle;', '`middle` CSS nezná. Svislý střed je `center`.'], ['.klic::hover {', 'Stav myši je pseudotřída s jednou dvojtečkou: `:hover`. Dvě dvojtečky mají pseudoelementy jako `::before`.']],
      tools: { css: ['display', 'justify-content', 'align-items', ':hover', 'transform', 'rotate()'] },
      hints: ['Nejdřív celé pravidlo `.mistnost { … }`, potom `.klic:hover { … }`.', 'Flexbox: `display: flex;` a pak zarovnání ve dvou směrech.', '`justify-content: center;` vodorovně, `align-items: center;` svisle.'],
      learn: '`display: flex` udělá z rodiče flexbox. `justify-content` zarovnává v hlavním směru, `align-items` napříč.'
    },
    /* ---------- Python ---------- */
    {
      id: 5, floor: 3, lang: 'python', title: 'Hlasité čtení',
      story: 'Knihovnu hlídá had Pythonek. Pustí tě, když mu přečteš názvy všech knih na polici – a nakonec řekneš „Hotovo“. Jenže ne po každé knize!',
      task: 'Slož program, který projde seznam `knihy` a každou vypíše. `Hotovo` se vypíše **jednou**, až po cyklu. Odsazení nastavíš šipkami ⇤ ⇥.',
      out: 'Čtu: Babička\nČtu: Krakatit\nČtu: R.U.R.\nHotovo',
      lines: [['knihy = ["Babička", "Krakatit", "R.U.R."]', 0], ['for kniha in knihy:', 0], ['print("Čtu:", kniha)', 1], ['print("Hotovo")', 0]],
      decoys: [['for kniha in knihy', 'Chybí dvojtečka na konci. `for` i `if` v Pythonu končí `:`.']],
      tools: { python: ['for', 'in', 'print()'] },
      hints: ['Nejdřív musí existovat seznam, teprve pak ho můžeš procházet.', 'Co je odsazené pod `for`, opakuje se pro každou knihu.', '`print("Hotovo")` nech bez odsazení – pak proběhne jen jednou, po cyklu.'],
      learn: 'V Pythonu rozhoduje **odsazení**: řádky odsazené pod `for` tvoří tělo cyklu. Řádek zpátky vlevo už do cyklu nepatří.'
    },
    {
      id: 6, floor: 3, lang: 'python', title: 'Kouzelné slovo',
      story: 'Tajná chodba za regálem se otevře jen na kouzelné slovo. Napiš funkci, která slovo zkontroluje – a pak ji rovnou vyzkoušej.',
      task: 'Slož funkci `otevri(heslo)`: když je heslo `"sezam"`, vrátí `Dveře se otevírají`, jinak `Špatné heslo`. Nakonec ji zavolej a vypiš výsledek.',
      out: 'Dveře se otevírají',
      lines: [['def otevri(heslo):', 0], ['if heslo == "sezam":', 1], ['return "Dveře se otevírají"', 2], ['else:', 1], ['return "Špatné heslo"', 2], ['print(otevri("sezam"))', 0]],
      decoys: [['if heslo = "sezam":', 'Porovnání se píše `==`. Jedno `=` do proměnné ukládá.'], ['def otevri(heslo)', 'Za hlavičkou funkce chybí dvojtečka `:`.']],
      tools: { python: ['def', 'if', 'else', '==', 'return', 'print()'] },
      hints: ['Funkce začíná `def`, všechno uvnitř je odsazené o jednu úroveň.', '`return` je odsazený ještě víc – patří pod `if` nebo `else`.', '`else:` je na stejné úrovni jako `if`. Volání `print(...)` je úplně vlevo, mimo funkci.'],
      learn: 'Funkce `def` může vracet různé hodnoty podle podmínky. `==` porovnává, `=` přiřazuje.'
    },
    /* ---------- PHP ---------- */
    {
      id: 7, floor: 4, lang: 'php', title: 'Kuchařův pozdrav',
      story: 'V kuchyni vládne slon Elefantýn. Pozdraví tě, jen když mu PHP řekne tvé jméno a kolik máš klíčů. A pozor: v PHP začíná každá proměnná dolarem!',
      task: 'Slož PHP skript: ulož jméno `Ema` do `$jmeno`, číslo `3` do `$klice` a vypiš pozdrav se `echo`.',
      out: 'Ahoj Ema, máš 3 klíče.',
      lines: [['<?php'], ['$jmeno = "Ema";', 0, 'v'], ['$klice = 3;', 0, 'v'], ['echo "Ahoj $jmeno, máš $klice klíče.";'], ['?>']],
      decoys: [['jmeno = "Ema";', 'Proměnná v PHP vždy začíná `$`: `$jmeno`.'], ['$klice = 3', 'Chybí středník. Každý příkaz v PHP končí `;`.']],
      tools: { php: ['<?php', '$promenna', ';', 'echo', '"$x"'] },
      hints: ['PHP kód je mezi `<?php` a `?>`.', 'Proměnné vytvoř dřív, než je použiješ v `echo`.', 'V dvojitých uvozovkách se `$jmeno` samo nahradí hodnotou.'],
      learn: 'V PHP má každá proměnná `$` a každý příkaz končí `;`. V textu v `"…"` se proměnné dosadí samy.'
    },
    {
      id: 8, floor: 4, lang: 'php', title: 'Palačinky pro ducha',
      story: 'Duch má hlad. Elefantýn napsal recept do pole, ale kuchařský stroj neví, jak ho projít. Nauč ho to cyklem `foreach`.',
      task: 'Projdi pole `$recept` cyklem `foreach` a u každé suroviny vypiš `Přidávám …`. Na konci jednou vypiš `Palačinky hotové!`.',
      out: 'Přidávám mouka\nPřidávám vejce\nPřidávám mléko\nPalačinky hotové!',
      lines: [['<?php'], ['$recept = ["mouka", "vejce", "mléko"];'], ['foreach ($recept as $surovina) {'], ['echo "Přidávám $surovina\\n";'], ['}'], ['echo "Palačinky hotové!";'], ['?>']],
      decoys: [['foreach ($surovina as $recept) {', 'Obráceně: nejdřív pole, za `as` jméno pro jednu položku.'], ['for ($recept as $surovina) {', 'Klíčové slovo `as` patří k `foreach`, ne k `for`.']],
      tools: { php: ['[]', 'foreach', 'echo', '\\n'] },
      hints: ['Pole se zapisuje do hranatých závorek `[ … ]`.', '`foreach ($pole as $polozka) { … }` – co je ve `{ }`, opakuje se.', '`Palačinky hotové!` je až za zavírací `}` – vypíše se jednou.'],
      learn: '`foreach` projde všechny položky pole. Za `as` si položku pojmenuješ a uvnitř `{ }` s ní pracuješ.'
    },
    /* ---------- Java ---------- */
    {
      id: 9, floor: 5, lang: 'java', title: 'Hlášení z věže',
      story: 'Kávová věž je nejvyšší místo zámku. Strážný robot Duke mluví jen Javou: chce vidět celou třídu s metodou `main`, jinak tě nepustí ani o schod.',
      task: 'Slož program `Vez`: v metodě `main` vytvoř celé číslo `patra` s hodnotou `5` a vypiš větu o počtu pater.',
      out: 'Věž má 5 pater.',
      lines: [['public class Vez {'], ['public static void main(String[] args) {'], ['int patra = 5;'], ['System.out.println("Věž má " + patra + " pater.");'], ['}'], ['}']],
      decoys: [['System.out.println("Věž má " + patra + " pater.")', 'Chybí středník – v Javě končí každý příkaz `;`.'], ['int patra = "5";', '`int` je číslo, ne text. Uvozovky dělají z 5 text.'], ['public static main(String[] args) {', 'Chybí `void` – metoda `main` nic nevrací.']],
      tools: { java: ['public class', 'main', 'int', 'System.out.println()', '+', ';', '{ }'] },
      hints: ['Všechno je uvnitř třídy `public class Vez { … }`.', 'Uvnitř třídy je metoda `main`, uvnitř ní tvůj kód.', 'Na konci zavři dvě složené závorky: nejdřív `main`, pak třídu.'],
      learn: 'Program v Javě je třída a začíná v `main`. Každá proměnná má typ (`int`, `String`…) a každý příkaz `;`.'
    },
    {
      id: 10, floor: 5, lang: 'java', title: 'Tři šálky do rána',
      story: 'Poslední dveře! Duke nalije tři šálky kávy, u posledního zavolá „poslední!“ – a brána zámku se otevře. Slož mu cyklus s podmínkou.',
      task: 'Cyklus `for` počítá šálky od 1 do 3. U třetího vypiš `Šálek 3: poslední!`, u ostatních jen `Šálek 1`, `Šálek 2`.',
      out: 'Šálek 1\nŠálek 2\nŠálek 3: poslední!',
      lines: [['public class Kava {'], ['public static void main(String[] args) {'], ['for (int salek = 1; salek <= 3; salek++) {'], ['if (salek == 3) {'], ['System.out.println("Šálek " + salek + ": poslední!");'], ['} else {'], ['System.out.println("Šálek " + salek);'], ['}'], ['}'], ['}'], ['}']],
      decoys: [['if (salek = 3) {', 'Porovnání je `==`. Jedno `=` je přiřazení a Java ho v podmínce nedovolí.'], ['for (salek = 1; salek <= 3; salek++) {', 'Proměnná `salek` musí mít typ: `int salek = 1`.']],
      tools: { java: ['for', '++', 'if', '==', 'else', 'System.out.println()', '{ }'] },
      hints: ['Kostra je stejná jako minule: třída, `main`, a uvnitř cyklus.', 'Uvnitř `for` je `if (salek == 3) { … } else { … }`.', 'Na konci zavíráš čtyřikrát `}`: `for`, `main`, třídu… a jedna `}` patří před `else`.'],
      learn: '`for (int i = 1; i <= 3; i++)` opakuje kód pro i = 1, 2, 3. `if … else` vybere, co se stane v daném kole.'
    }
  ];
})(window);
