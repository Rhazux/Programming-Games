/* Toolbox – „Co můžeš použít“: z řešení levelu vytáhne vlastnosti, značky, funkce a klíčová slova
 * a ukáže je hráči s krátkým vysvětlením a obecným příkladem (ne s hodnotou z řešení).
 * Slovník popisů je v toolbox-dict.js; tento soubor jen hledá, co se v řešení používá. */
(function (global) {
  'use strict';
  const uniq = a => [...new Set(a)];
  const strip = (s, re) => s.replace(re, ' ');

  const X = {};

  X.css = src => {
    const s = strip(src, /\/\*[\s\S]*?\*\//g);
    const out = [];
    // at-pravidla
    (s.match(/@(media|keyframes|supports|container)\b/g) || []).forEach(a => out.push(a));
    // selektory: pseudotřídy a pseudoelementy
    const sel = s.replace(/\{[^{}]*\}/g, '{}');
    (sel.match(/::?[a-z-]+(?=[\s,{(:.#\[>~+)]|$)/g) || []).forEach(p => out.push(p));
    // deklarace
    const bodies = s.match(/\{[^{}]*\}/g) || [];
    for (const b of bodies) {
      (b.match(/(^|[;{\s])(--)?[a-z-]+\s*:(?!:)/g) || []).forEach(m => {
        const p = m.replace(/^[;{\s]/, '').replace(/\s*:$/, '').trim();
        out.push(p.startsWith('--') ? '--promenna' : p);
      });
      (b.match(/\b(repeat|minmax|linear-gradient|radial-gradient|conic-gradient|calc|var|rgba?|hsla?|translate[XY]?|rotate|scale|clamp|min|max|fit-content|cubic-bezier|steps|drop-shadow|blur)\(/g) || [])
        .forEach(f => out.push(f.replace('(', '()')));
      (b.match(/!important/g) || []).forEach(() => out.push('!important'));
    }
    return uniq(out);
  };

  const ATTRS = ['href', 'src', 'alt', 'id', 'class', 'for', 'type', 'name', 'value', 'placeholder', 'required', 'lang', 'role', 'tabindex',
    'title', 'target', 'rel', 'width', 'height', 'loading', 'colspan', 'rowspan', 'scope', 'autocomplete', 'disabled', 'checked', 'hidden',
    'action', 'method', 'download', 'controls', 'datetime', 'open', 'min', 'max', 'step', 'pattern', 'style', 'srcset', 'sizes', 'inputmode', 'onclick'];
  X.html = src => {
    const s = strip(src, /<!--[\s\S]*?-->/g);
    const out = [];
    (s.match(/<([a-z][a-z0-9]*)\b/gi) || []).forEach(t => out.push('<' + t.slice(1).toLowerCase() + '>'));
    (s.match(/\s(aria-[a-z]+|data-[a-z-]+|[a-z]+)(?==|[\s>])/g) || []).forEach(a => {
      a = a.trim();
      if (a.startsWith('aria-')) out.push(a);
      else if (a.startsWith('data-')) out.push('data-*');
      else if (ATTRS.includes(a)) out.push(a);
    });
    return uniq(out).filter(x => !['<html>', '<head>', '<meta>', '<link>', '<title>', '<body>'].includes(x) || /<body\b/.test(src) === false);
  };

  // obecné hledání v kódu: klíčová slova, vestavěné funkce, metody, operátory – jen to, co zná slovník
  const codeTokens = (src, lang) => {
    const D = (global.ToolboxDict || {})[lang] || {};
    const noStr = src.replace(/(["'`])(?:\\.|(?!\1)[^\\\n])*\1/g, m => (/^f["']/.test(m) ? 'f""' : '""'))
      .replace(lang === 'python' ? /#.*$/gm : /\/\/.*$/gm, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ');
    const fstr = lang === 'python' && /\bf["']/.test(src);
    const tmpl = lang === 'js' && /`[^`]*\$\{/.test(src);
    const out = [];
    for (const key of Object.keys(D)) {
      let re;
      if (key.startsWith('.')) re = new RegExp('\\.' + key.slice(1).replace(/[()]/g, '') + '\\s*\\(');
      else if (key.endsWith('()')) re = new RegExp('(^|[^.\\w$])' + key.slice(0, -2).replace(/\./g, '\\.') + '\\s*\\(');
      else if (/^[\w$]+$/.test(key)) re = new RegExp('(^|[^.\\w$])' + key + '(?![\\w$])');
      else if (key === 'f""') { if (fstr) out.push(key); continue; }
      else if (key === '`${}`') { if (tmpl) out.push(key); continue; }
      else re = new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/^(\w)/, '(^|[^\\w])$1'));
      if (re.test(lang === 'python' ? noStr.replace(/f""/g, '""') : noStr)) out.push(key);
    }
    // funkce z této hry (volané, ale nedefinované v řešení a neznámé slovníku)
    const defined = new Set((noStr.match(lang === 'python' ? /def\s+(\w+)/g : /(function\s+|const\s+|let\s+|var\s+)(\w+)/g) || [])
      .map(m => m.split(/\s+/).pop()));
    const called = uniq((noStr.match(/(^|[^.\w$])([a-zA-Z_áčďéěíňóřšťúůýž][\wáčďéěíňóřšťúůýž]*)\s*\(/g) || []).map(m => m.replace(/^[^a-zA-Z_áčďéěíňóřšťúůýž]/, '').replace(/\s*\($/, '')));
    const game = called.filter(n => !defined.has(n) && !D[n + '()'] && !D[n] && !['if', 'for', 'while', 'switch', 'return', 'function', 'catch', 'elif', 'print', 'and', 'or', 'not', 'in'].includes(n));
    return { known: out, game };
  };
  X.python = src => codeTokens(src, 'python');
  X.js = src => codeTokens(src, 'js');
  X.bajt = src => codeTokens(src, 'bajt');

  global.ToolboxCore = X;
})(typeof window !== 'undefined' ? window : globalThis);
/* Slovník pro „Co můžeš použít“: klíč → [co to dělá, obecný příklad zápisu] */
(function (global) {
  'use strict';
  global.ToolboxDict = {
    css: {
      'color': ['barva textu', 'color: navy;'],
      'background': ['pozadí – barva, přechod nebo obrázek', 'background: #ffd166;'],
      'background-color': ['barva pozadí', 'background-color: tomato;'],
      'width': ['šířka prvku', 'width: 200px;'],
      'height': ['výška prvku', 'height: 120px;'],
      'max-width': ['největší povolená šířka', 'max-width: 600px;'],
      'min-width': ['nejmenší šířka', 'min-width: 0;'],
      'min-height': ['nejmenší výška', 'min-height: 44px;'],
      'margin': ['vnější odsazení (mezera kolem prvku)', 'margin: 10px 20px;'],
      'margin-top': ['vnější mezera nahoře', 'margin-top: 16px;'],
      'margin-bottom': ['vnější mezera dole', 'margin-bottom: 16px;'],
      'margin-left': ['vnější mezera vlevo', 'margin-left: auto;'],
      'margin-right': ['vnější mezera vpravo', 'margin-right: 8px;'],
      'padding': ['vnitřní odsazení (mezi okrajem a obsahem)', 'padding: 12px 16px;'],
      'padding-bottom': ['vnitřní mezera dole', 'padding-bottom: 8px;'],
      'padding-right': ['vnitřní mezera vpravo', 'padding-right: 8px;'],
      'border': ['rámeček: tloušťka, styl, barva', 'border: 2px solid black;'],
      'border-top': ['rámeček jen nahoře', 'border-top: 3px solid red;'],
      'border-bottom': ['rámeček jen dole', 'border-bottom: 1px dashed gray;'],
      'border-left': ['rámeček jen vlevo', 'border-left: 4px solid teal;'],
      'border-right': ['rámeček jen vpravo', 'border-right: 4px solid teal;'],
      'border-color': ['barva rámečku', 'border-color: gold;'],
      'border-radius': ['zaoblené rohy (50 % = kruh)', 'border-radius: 12px;'],
      'box-shadow': ['stín kolem prvku: posun x, y, rozmazání, barva', 'box-shadow: 0 4px 10px rgba(0,0,0,.3);'],
      'box-sizing': ['jestli se do šířky počítá padding a rámeček', 'box-sizing: border-box;'],
      'display': ['jak se prvek skládá: block, inline, flex, grid, none', 'display: flex;'],
      'flex': ['jak moc se položka ve flexu roztáhne', 'flex: 1;'],
      'flex-wrap': ['zalamování položek flexu na další řádek', 'flex-wrap: wrap;'],
      'justify-content': ['zarovnání podél hlavní osy (vodorovně)', 'justify-content: space-between;'],
      'align-items': ['zarovnání napříč (svisle)', 'align-items: center;'],
      'place-items': ['zarovná do středu v obou směrech (grid)', 'place-items: center;'],
      'gap': ['mezery mezi položkami flexu nebo gridu', 'gap: 12px;'],
      'order': ['pořadí položky ve flexu nebo gridu', 'order: -1;'],
      'grid-template-columns': ['sloupce mřížky', 'grid-template-columns: 1fr 2fr;'],
      'grid-template-rows': ['řádky mřížky', 'grid-template-rows: 80px 1fr;'],
      'grid-column': ['přes které sloupce se položka roztáhne', 'grid-column: 1 / 3;'],
      'grid-row': ['přes které řádky se položka roztáhne', 'grid-row: 2 / 4;'],
      'position': ['způsob umístění: relative, absolute, fixed, sticky', 'position: absolute;'],
      'top': ['vzdálenost od horního okraje (s position)', 'top: 20px;'],
      'bottom': ['vzdálenost od spodního okraje', 'bottom: 0;'],
      'left': ['vzdálenost od levého okraje', 'left: 50px;'],
      'right': ['vzdálenost od pravého okraje', 'right: 10px;'],
      'inset': ['top, right, bottom, left najednou', 'inset: 0;'],
      'z-index': ['co je víc navrchu (vyšší číslo = výš)', 'z-index: 10;'],
      'overflow': ['co s obsahem, který přetéká', 'overflow: hidden;'],
      'opacity': ['průhlednost 0 až 1', 'opacity: .5;'],
      'visibility': ['skryje prvek, ale nechá jeho místo', 'visibility: hidden;'],
      'transform': ['posun, otočení, zvětšení', 'transform: rotate(45deg);'],
      'transition': ['plynulá změna vlastnosti', 'transition: transform .3s;'],
      'animation': ['spustí animaci z @keyframes', 'animation: skok 1s infinite;'],
      'animation-duration': ['jak dlouho animace trvá', 'animation-duration: 2s;'],
      'animation-direction': ['směr animace (alternate = tam a zpět)', 'animation-direction: alternate;'],
      'font': ['písmo najednou: tloušťka, velikost, rodina', 'font: 700 20px sans-serif;'],
      'font-family': ['rodina písma', 'font-family: Georgia, serif;'],
      'font-size': ['velikost písma', 'font-size: 1.5rem;'],
      'font-weight': ['tloušťka písma (400 normální, 700 tučné)', 'font-weight: 700;'],
      'font-style': ['kurzíva', 'font-style: italic;'],
      'text-align': ['zarovnání textu', 'text-align: center;'],
      'text-decoration': ['podtržení a přeškrtnutí', 'text-decoration: underline;'],
      'letter-spacing': ['mezery mezi písmeny', 'letter-spacing: .1em;'],
      'line-height': ['výška řádku', 'line-height: 1.5;'],
      'list-style': ['odrážky seznamu', 'list-style: none;'],
      'outline': ['obrys (třeba pro zaměření klávesnicí)', 'outline: 3px solid orange;'],
      'cursor': ['podoba kurzoru myši', 'cursor: pointer;'],
      'content': ['text pro ::before / ::after', "content: '★';"],
      'clip-path': ['ořízne prvek do tvaru', 'clip-path: polygon(50% 0, 100% 100%, 0 100%);'],
      'object-fit': ['jak obrázek vyplní svůj rámeček', 'object-fit: cover;'],
      'appearance': ['vypne výchozí vzhled formulářových prvků', 'appearance: none;'],
      'user-select': ['jestli jde text označit myší', 'user-select: none;'],
      '--promenna': ['vlastní CSS proměnná', '--hlavni: #0a6;'],
      'var()': ['použije CSS proměnnou', 'color: var(--hlavni);'],
      'calc()': ['výpočet z různých jednotek', 'width: calc(100% - 40px);'],
      'repeat()': ['opakuje sloupce v gridu', 'grid-template-columns: repeat(3, 1fr);'],
      'minmax()': ['velikost od–do v gridu', 'minmax(150px, 1fr)'],
      'linear-gradient()': ['lineární přechod barev', 'background: linear-gradient(red, blue);'],
      'radial-gradient()': ['kruhový přechod barev', 'background: radial-gradient(white, navy);'],
      'rgba()': ['barva s průhledností', 'rgba(0, 0, 0, .5)'],
      'rotate()': ['otočení v transform', 'transform: rotate(30deg);'],
      'translateX()': ['posun vodorovně', 'transform: translateX(40px);'],
      'translateY()': ['posun svisle', 'transform: translateY(-10px);'],
      'steps()': ['animace po skocích místo plynule', 'animation-timing-function: steps(4);'],
      '@keyframes': ['popis animace krok po kroku', '@keyframes skok { from { … } to { … } }'],
      '@media': ['styly jen pro určitou šířku obrazovky', '@media (max-width: 600px) { … }'],
      ':hover': ['když je nad prvkem myš', 'a:hover { color: red; }'],
      ':focus': ['když je prvek zaměřený', 'input:focus { … }'],
      ':focus-visible': ['zaměření z klávesnice', 'button:focus-visible { outline: … }'],
      ':checked': ['zaškrtnutý checkbox nebo přepínač', 'input:checked + label { … }'],
      ':nth-child': ['vybere n-tého potomka', 'li:nth-child(2) { … }'],
      '::before': ['vloží obsah před prvek', ".x::before { content: '→'; }"],
      '::after': ['vloží obsah za prvek', ".x::after { content: ''; }"],
      '!important': ['vynutí deklaraci (používej výjimečně)', 'color: red !important;']
    },
    html: {
      '<h1>': ['hlavní nadpis stránky', '<h1>Pekárna</h1>'], '<h2>': ['nadpis 2. úrovně', '<h2>Menu</h2>'],
      '<h3>': ['nadpis 3. úrovně', '<h3>Dorty</h3>'], '<h4>': ['nadpis 4. úrovně', '<h4>…</h4>'],
      '<p>': ['odstavec textu', '<p>Ahoj!</p>'], '<a>': ['odkaz', '<a href="kontakt.html">Kontakt</a>'],
      '<img>': ['obrázek (vždy s alt)', '<img src="pes.jpg" alt="Hnědý pes">'],
      '<ul>': ['seznam s odrážkami', '<ul><li>…</li></ul>'], '<ol>': ['číslovaný seznam', '<ol><li>…</li></ol>'],
      '<li>': ['položka seznamu', '<li>Rohlík</li>'], '<div>': ['obecný blok (bez významu)', '<div class="karta">…</div>'],
      '<span>': ['obecný kus textu v řádku', '<span class="cena">25 Kč</span>'],
      '<b>': ['tučně (bez důrazu)', '<b>…</b>'], '<i>': ['kurzívou (bez důrazu)', '<i>…</i>'],
      '<strong>': ['důležitý text', '<strong>Pozor!</strong>'], '<em>': ['důraz', '<em>opravdu</em>'],
      '<button>': ['tlačítko', '<button type="button">Uložit</button>'],
      '<form>': ['formulář', '<form action="/odeslat">…</form>'], '<input>': ['políčko formuláře', '<input type="email" id="mail">'],
      '<label>': ['popisek políčka', '<label for="mail">E-mail</label>'], '<select>': ['rozbalovací výběr', '<select id="v">…</select>'],
      '<option>': ['volba v select', '<option>Praha</option>'], '<textarea>': ['víceřádkové políčko', '<textarea></textarea>'],
      '<fieldset>': ['skupina políček', '<fieldset>…</fieldset>'], '<legend>': ['nadpis skupiny políček', '<legend>Doprava</legend>'],
      '<header>': ['hlavička stránky', '<header>…</header>'], '<nav>': ['navigace', '<nav><a href="#">…</a></nav>'],
      '<main>': ['hlavní obsah', '<main>…</main>'], '<section>': ['oddíl s vlastním nadpisem', '<section>…</section>'],
      '<article>': ['samostatný článek', '<article>…</article>'], '<footer>': ['patička', '<footer>…</footer>'],
      '<table>': ['tabulka', '<table>…</table>'], '<tr>': ['řádek tabulky', '<tr>…</tr>'], '<td>': ['buňka', '<td>…</td>'], '<th>': ['buňka záhlaví', '<th scope="col">…</th>'],
      '<svg>': ['vektorová grafika', '<svg viewBox="0 0 24 24">…</svg>'], '<path>': ['tvar uvnitř svg', '<path d="M0 0L10 10"/>'],
      '<script>': ['JavaScript ve stránce', '<script src="app.js"></script>'],
      'href': ['kam odkaz vede', 'href="#kontakt"'], 'src': ['soubor obrázku nebo skriptu', 'src="logo.png"'],
      'alt': ['popis obrázku pro čtečku (ozdoba: alt="")', 'alt="Logo pekárny"'], 'id': ['jedinečné jméno prvku', 'id="kontakt"'],
      'class': ['třída pro CSS a JS', 'class="karta"'], 'for': ['spojí label s políčkem (id)', 'for="mail"'],
      'type': ['druh políčka nebo tlačítka', 'type="email"'], 'name': ['jméno políčka ve formuláři', 'name="mesto"'],
      'value': ['hodnota políčka', 'value="10"'], 'placeholder': ['šedá nápověda v políčku', 'placeholder="jan@seznam.cz"'],
      'required': ['políčko je povinné', '<input required>'], 'lang': ['jazyk stránky', '<html lang="cs">'],
      'role': ['role prvku pro čtečku', 'role="alert"'], 'tabindex': ['pořadí a zaměřitelnost klávesnicí', 'tabindex="0"'],
      'title': ['bublina s popisem', 'title="Zavřít"'], 'target': ['kde se odkaz otevře', 'target="_blank"'],
      'rel': ['vztah odkazu', 'rel="noopener"'], 'width': ['šířka obrázku', 'width="300"'], 'height': ['výška obrázku', 'height="200"'],
      'autocomplete': ['nápověda prohlížeči pro vyplnění', 'autocomplete="email"'], 'inputmode': ['jakou klávesnici ukázat na mobilu', 'inputmode="numeric"'],
      'min': ['nejmenší hodnota', 'min="1"'], 'max': ['největší hodnota', 'max="10"'], 'checked': ['předem zaškrtnuto', '<input type="checkbox" checked>'],
      'style': ['CSS přímo na prvku', 'style="color: red"'], 'data-*': ['vlastní data pro JavaScript', 'data-cena="25"'],
      'aria-label': ['název pro čtečku, když není vidět text', 'aria-label="Zavřít"'], 'aria-hidden': ['čtečka prvek přeskočí', 'aria-hidden="true"'],
      'aria-expanded': ['jestli je rozbalené', 'aria-expanded="false"'], 'aria-controls': ['které části prvek ovládá', 'aria-controls="menu"'],
      'aria-describedby': ['odkaz na popis (třeba chybu)', 'aria-describedby="chyba-mail"'], 'aria-invalid': ['políčko má chybu', 'aria-invalid="true"'],
      'aria-live': ['čtečka ohlásí změny obsahu', 'aria-live="polite"'], 'aria-current': ['aktuální položka navigace', 'aria-current="page"']
    },
    python: {
      'def': ['definice funkce', 'def pozdrav(jmeno):'], 'return': ['vrátí výsledek z funkce', 'return vysledek'],
      'if': ['podmínka', 'if x > 5:'], 'elif': ['další podmínka', 'elif x == 5:'], 'else': ['jinak', 'else:'],
      'for': ['cyklus přes položky', 'for znak in text:'], 'while': ['cyklus, dokud platí podmínka', 'while x < 10:'],
      'in': ['je v / projdi položky', 'if "a" in slovo:'], 'and': ['a zároveň', 'if x > 0 and x < 10:'], 'or': ['nebo', 'if a or b:'],
      'not': ['negace', 'if not hotovo:'], 'True': ['pravda', 'hotovo = True'], 'False': ['nepravda', 'hotovo = False'], 'None': ['nic / žádná hodnota', 'return None'],
      'break': ['ukončí cyklus', 'break'], 'continue': ['přeskočí na další kolo cyklu', 'continue'],
      'f""': ['f-řetězec: vloží proměnné do textu', 'f"Ahoj {jmeno}!"'],
      'print()': ['vypíše text', 'print("Ahoj")'], 'len()': ['délka textu nebo seznamu', 'len(seznam)'], 'range()': ['řada čísel pro cyklus', 'for i in range(5):'],
      'int()': ['převede na celé číslo', 'int("42")'], 'str()': ['převede na text', 'str(42)'], 'abs()': ['absolutní hodnota', 'abs(-3)'],
      'min()': ['nejmenší hodnota', 'min(a, b)'], 'max()': ['největší hodnota', 'max(seznam)'], 'round()': ['zaokrouhlí', 'round(3.14159, 2)'],
      'sorted()': ['seřazená kopie seznamu', 'sorted(cisla)'], 'enumerate()': ['projde seznam i s pořadím', 'for i, x in enumerate(s):'],
      'zip()': ['projde dva seznamy najednou', 'for a, b in zip(x, y):'], 'ord()': ['číselný kód znaku', 'ord("A")  # 65'], 'chr()': ['znak z kódu', 'chr(65)  # "A"'],
      'format()': ['formátuje číslo nebo text', 'format(5, "08b")'], 'sum()': ['součet', 'sum(cisla)'],
      '.append()': ['přidá na konec seznamu', 'seznam.append(x)'], '.get()': ['hodnota ze slovníku (s výchozí)', 'pocty.get(k, 0)'],
      '.join()': ['spojí seznam do textu', '", ".join(slova)'], '.split()': ['rozdělí text na části', 'text.split(".")'],
      '.zfill()': ['doplní text nulami zleva', '"7".zfill(3)  # "007"'], '.lower()': ['malými písmeny', 'text.lower()'], '.upper()': ['velkými písmeny', 'text.upper()'],
      '%': ['zbytek po dělení', '10 % 3  # 1'], '//': ['celočíselné dělení', '10 // 3  # 3'], '**': ['mocnina', '2 ** 8'], '+=': ['přičti k proměnné', 'x += 1'],
      '==': ['rovná se?', 'if a == b:'], '!=': ['nerovná se?', 'if a != b:']
    },
    js: {
      'const': ['proměnná, která se nepřepíše', 'const cena = 25;'], 'let': ['proměnná, která se mění', 'let pocet = 0;'],
      'function': ['definice funkce', 'function secti(a, b) { … }'], 'return': ['vrátí výsledek', 'return a + b;'],
      'if': ['podmínka', 'if (x > 5) { … }'], 'else': ['jinak', 'else { … }'], 'for': ['cyklus', 'for (const x of seznam) { … }'],
      'of': ['projde hodnoty pole', 'for (const x of pole)'], 'while': ['cyklus, dokud platí', 'while (x < 10) { … }'],
      'switch': ['větvení podle hodnoty', 'switch (den) { case 1: … }'], 'case': ['jedna větev switch', "case 'po':"], 'break': ['ukončí cyklus nebo case', 'break;'],
      'default': ['větev switch pro ostatní případy', 'default: …'],
      'async': ['funkce, která umí čekat (await)', 'async function nacti() { … }'], 'await': ['počká na výsledek Promise', 'const data = await nacti();'],
      'try': ['zkus kód…', 'try { … }'], 'catch': ['…a zachyť chybu', 'catch (e) { … }'], 'throw': ['vyhodí chybu', "throw new Error('…');"],
      'true': ['pravda', 'hotovo = true;'], 'false': ['nepravda', 'hotovo = false;'], 'null': ['žádná hodnota', 'let x = null;'],
      '`${}`': ['šablona: vloží hodnotu do textu', '`Celkem ${cena} Kč`'], '=>': ['šipková funkce', 'x => x * 2'],
      '===': ['přesně se rovná?', 'if (a === b)'], '!==': ['nerovná se?', 'if (a !== b)'], '&&': ['a zároveň', 'if (a && b)'], '||': ['nebo', 'if (a || b)'], '!': ['negace', 'if (!hotovo)'],
      'Promise.all()': ['počká na všechny Promise najednou', 'await Promise.all([a(), b()])'], 'Promise.race()': ['vezme tu, co doběhne první', 'await Promise.race([a, b])'],
      'Math.round()': ['zaokrouhlí', 'Math.round(2.6)'], 'Math.max()': ['největší číslo', 'Math.max(a, b)'], 'Math.min()': ['nejmenší číslo', 'Math.min(a, b)'],
      'Number()': ['převede na číslo', 'Number("42")'], 'console.log()': ['vypíše do konzole', "console.log('ahoj');"],
      'document.querySelector()': ['najde první prvek podle selektoru', "document.querySelector('#menu')"],
      'document.querySelectorAll()': ['najde všechny prvky', "document.querySelectorAll('.karta')"],
      'document.createElement()': ['vytvoří nový prvek', "document.createElement('li')"],
      '.addEventListener()': ['reakce na událost (klik, psaní…)', "tl.addEventListener('click', () => { … })"],
      '.textContent': ['text uvnitř prvku', "el.textContent = 'Hotovo';"], '.innerHTML': ['HTML uvnitř prvku', "el.innerHTML = '<b>…</b>';"],
      '.classList': ['třídy prvku: add, remove, toggle', "el.classList.toggle('otevreno');"], '.hidden': ['skryje prvek', 'el.hidden = true;'],
      '.dataset': ['data-* atributy', 'el.dataset.cena'], '.value': ['hodnota políčka', 'input.value'],
      '.appendChild()': ['vloží prvek dovnitř', 'seznam.appendChild(li);'], '.push()': ['přidá na konec pole', 'pole.push(x);'], '.shift()': ['vezme první z pole', 'const prvni = fronta.shift();'],
      '.map()': ['z každé položky udělá novou', 'pole.map(x => x * 2)'], '.forEach()': ['projde každou položku', 'pole.forEach(x => …)'],
      '.filter()': ['nechá jen položky, co splní podmínku', 'pole.filter(x => x > 0)'], '.sort()': ['seřadí pole', 'pole.sort((a, b) => a - b)'],
      '.includes()': ['obsahuje?', "text.includes('@')"], '.trim()': ['ořízne mezery', 'text.trim()'], '.toLowerCase()': ['malými písmeny', 'text.toLowerCase()'],
      '.test()': ['otestuje text regulárním výrazem', '/^\\d+$/.test(psc)'], '.then()': ['co udělat, až Promise doběhne', 'nacti().then(d => …)'],
      '.toLocaleString()': ['číslo s mezerami po tisících', "(12500).toLocaleString('cs-CZ')"], '.length': ['délka pole nebo textu', 'pole.length']
    },
    bajt: {
      'krok()': ['Bajt udělá jeden krok dopředu', 'krok();'], 'vlevo()': ['otočí se doleva', 'vlevo();'], 'vpravo()': ['otočí se doprava', 'vpravo();'],
      'seber()': ['sebere bit, na kterém stojí', 'seber();'], 'laser()': ['vystřelí laser před sebe', 'laser();'], 'zap()': ['zapne terminál', 'zap();'],
      'cekej()': ['chvíli počká', 'cekej();'], 'ohlas()': ['ohlásí zprávu', "ohlas('hotovo');"],
      'jeZed()': ['je přede mnou zeď? (true/false)', 'if (jeZed()) { … }'], 'jeBit()': ['stojím na bitu?', 'if (jeBit()) seber();'],
      'jeBug()': ['je přede mnou bug?', 'if (jeBug()) laser();'], 'jeCil()': ['jsem v cíli?', 'while (!jeCil()) { … }'],
      'vlevoVolno()': ['je vlevo volno?', 'if (vlevoVolno()) vlevo();'], 'vpravoVolno()': ['je vpravo volno?', 'if (vpravoVolno()) …'],
      'for': ['opakuj přesně n-krát', 'for (let i = 0; i < 4; i++) { … }'], 'while': ['opakuj, dokud platí', 'while (!jeCil()) { krok(); }'],
      'if': ['podmínka', 'if (jeZed()) { vpravo(); }'], 'else': ['jinak', 'else { krok(); }'], 'let': ['proměnná', 'let s = 0;'],
      'function': ['vlastní příkaz', 'function obejdi() { … }'], '!': ['negace (ne)', 'while (!jeZed())'], '&&': ['a zároveň', 'if (a && b)'], '||': ['nebo', 'if (a || b)']
    }    ,
    php: {
      '<?php': ['začátek PHP kódu', '<?php … ?>'], 'echo': ['vypíše text na stránku', 'echo "Ahoj";'],
      '$promenna': ['proměnná – vždy začíná znakem $', '$jmeno = "Ema";'], ';': ['každý příkaz končí středníkem', '$x = 5;'],
      '.': ['spojí dva texty', '"Ahoj " . $jmeno'], '"$x"': ['v uvozovkách "…" se proměnná sama dosadí', 'echo "Máš $body bodů";'],
      'if': ['podmínka', 'if ($x > 5) { … }'], 'elseif': ['další podmínka', 'elseif ($x == 5) { … }'], 'else': ['jinak', 'else { … }'],
      'foreach': ['projde všechny položky pole', 'foreach ($pole as $polozka) { … }'], 'for': ['cyklus s počítadlem', 'for ($i = 0; $i < 3; $i++) { … }'],
      'function': ['vlastní funkce', 'function pozdrav($kdo) { … }'], 'return': ['vrátí výsledek', 'return $a + $b;'],
      '[]': ['pole (seznam)', '$ovoce = ["jablko", "hruška"];'], '=>': ['klíč => hodnota v poli', '["cena" => 25]'],
      'count()': ['počet položek pole', 'count($pole)'], 'strlen()': ['délka textu', 'strlen("ahoj")'], 'strtoupper()': ['VELKÁ PÍSMENA', 'strtoupper($t)'],
      'implode()': ['spojí pole do textu', 'implode(", ", $pole)'], 'round()': ['zaokrouhlí', 'round(3.7)'],
      '==': ['rovná se?', 'if ($a == $b)'], '===': ['rovná se i typem?', 'if ($a === $b)'], '\\n': ['nový řádek v textu', 'echo "řádek\\n";']
    },
    java: {
      'public class': ['každý program v Javě žije ve třídě', 'public class Hra { … }'], 'main': ['tady program začíná', 'public static void main(String[] args) { … }'],
      'System.out.println()': ['vypíše řádek', 'System.out.println("Ahoj");'], ';': ['každý příkaz končí středníkem', 'int x = 5;'],
      'int': ['celé číslo', 'int body = 10;'], 'double': ['desetinné číslo', 'double cena = 9.5;'], 'String': ['text', 'String jmeno = "Ema";'],
      'boolean': ['pravda / nepravda', 'boolean hotovo = false;'], '+': ['sčítá čísla, spojuje texty', '"Body: " + body'],
      'if': ['podmínka', 'if (x > 5) { … }'], 'else': ['jinak', 'else { … }'], 'for': ['cyklus s počítadlem', 'for (int i = 0; i < 3; i++) { … }'],
      'while': ['cyklus, dokud platí', 'while (x < 10) { … }'], 'return': ['vrátí výsledek z metody', 'return a + b;'],
      'static': ['metoda patří třídě, volá se bez objektu', 'static int dvakrat(int x) { … }'], 'int[]': ['pole celých čísel', 'int[] cisla = {1, 2, 3};'],
      '.length': ['délka pole', 'cisla.length'], '.length()': ['délka textu', 'jmeno.length()'], '.equals()': ['porovná texty', 'heslo.equals("sezam")'],
      '==': ['rovná se? (čísla)', 'if (x == 3)'], '++': ['zvýší o 1', 'i++'], '+=': ['přičte', 'soucet += x;'], '%': ['zbytek po dělení', '7 % 2  // 1'],
      '{ }': ['blok kódu: co patří k if, for, metodě', 'if (a) { … }']
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
/* Toolbox – vykreslení karty „Co můžeš použít“ */
(function (global) {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NAMES = { css: 'CSS', html: 'HTML', python: 'Python', js: 'JavaScript', bajt: 'Bajtův jazyk', php: 'PHP', java: 'Java' };
  const KEY = 'toolbox.open';

  const Toolbox = {};
  /* parts: { css: '…', html: '…', python: '…', js: '…', bajt: '…' }  nebo hotový seznam items: [[kód, popis, příklad], …] */
  Toolbox.items = parts => {
    const D = global.ToolboxDict, X = global.ToolboxCore, groups = [];
    for (const [lang, src] of Object.entries(parts || {})) {
      if (!src || !X[lang]) continue;
      const r = X[lang](src);
      const known = Array.isArray(r) ? r : r.known;
      const items = known.map(k => {
        const d = (D[lang] || {})[k];
        return [k, d ? d[0] : (lang === 'css' ? 'CSS vlastnost (viz Tahák)' : ''), d ? d[1] : ''];
      });
      const game = Array.isArray(r) ? [] : r.game;
      if (items.length || game.length) groups.push({ lang, items, game });
    }
    return groups;
  };

  /* ruční seznam: { php: ['echo', '$promenna'], css: ['width'] } → skupiny pro Toolbox.html(null, { groups }) */
  Toolbox.fromKeys = map => Object.entries(map).map(([lang, keys]) => ({ lang, game: [], items: keys.map(k => {
    const d = ((global.ToolboxDict || {})[lang] || {})[k]; return [k, d ? d[0] : '', d ? d[1] : ''];
  }) }));

  Toolbox.html = (parts, opts = {}) => {
    const groups = opts.groups || Toolbox.items(parts);
    if (!groups.length) return '';
    const n = groups.reduce((s, g) => s + g.items.length + g.game.length, 0);
    let open = !(global.innerWidth < 720); try { const v = localStorage.getItem(KEY); if (v) open = v !== '0'; } catch (e) { /* ignore */ }
    const body = groups.map(g => `
      ${groups.length > 1 ? `<h3 class="tb-lang">${NAMES[g.lang] || g.lang}</h3>` : ''}
      <ul class="tb-list">${g.items.map(([k, d, ex]) => `<li><code class="tb-k">${esc(k)}</code><span class="tb-d">${esc(d)}</span>${ex ? `<code class="tb-ex">${esc(ex)}</code>` : ''}</li>`).join('')}</ul>
      ${g.game.length ? `<p class="tb-game"><b>Funkce, které ti dává hra:</b> ${g.game.map(f => `<code>${esc(f)}()</code>`).join(' ')}</p>` : ''}`).join('');
    return `<details class="toolbox"${open ? ' open' : ''} ontoggle="try{localStorage.setItem('${KEY}',this.open?'1':'0')}catch(e){}">
      <summary><span aria-hidden="true">🧰</span> Co můžeš použít <small>${n} ${n === 1 ? 'věc' : n < 5 ? 'věci' : 'věcí'} · ${opts.note || 'pod každou věcí je příklad zápisu'}</small></summary>
      <div class="tb-body">${body}</div></details>`;
  };

  global.Toolbox = Toolbox;
})(typeof window !== 'undefined' ? window : globalThis);
