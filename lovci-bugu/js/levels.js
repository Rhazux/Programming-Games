/* Lovci bugů – zakázky deratizační firmy Hmyz & syn.
 * Každá zakázka má 3 bugy. bug: { code: [řádky], bad: index chybného řádku, fix: [přijatelné opravy], why, hint }
 * Opravy se porovnávají bez mezer, takže na mezerách nezáleží. */
(function (W) {
  'use strict';
  W.LANGS = {
    html: { name: 'HTML', icon: '🧱' }, css: { name: 'CSS', icon: '🎨' }, python: { name: 'Python', icon: '🐍' },
    php: { name: 'PHP', icon: '🐘' }, java: { name: 'Java', icon: '☕' }
  };
  W.JOBS = [
    {
      id: 1, lang: 'html', client: 'Cukrárna U Věnečku', title: 'Rozbitý jídelní lístek', icon: '🧁',
      story: 'Paní Věnečková volá v panice: na webu se jí seznam dortů rozsypal a obrázek věnečku zmizel. Někde tam lezou bugy!',
      tools: { html: ['<ul>', '<li>', '<img>', 'src', 'alt', '<a>', 'href'] },
      bugs: [
        { code: ['<h1>Cukrárna U Věnečku</h1>', '<ul>', '  <li>Věneček</li>', '  <li>Laskonka<li>', '  <li>Špička</li>', '</ul>'], bad: 3,
          fix: ['<li>Laskonka</li>'], why: 'Položka se zavírá `</li>` – s lomítkem. Bez něj prohlížeč začne další, prázdnou položku.', hint: 'Podívej se na zavírací značky položek seznamu. Jedné chybí lomítko.' },
        { code: ['<p>Náš nejslavnější zákusek:</p>', '<img scr="venecek.jpg" alt="Věneček se šlehačkou">', '<p>Cena 35 Kč</p>'], bad: 1,
          fix: ['<img src="venecek.jpg" alt="Věneček se šlehačkou">'], why: 'Adresa obrázku je v atributu `src` (source). Přehozená písmena `scr` prohlížeč nezná.', hint: 'Jeden atribut obrázku má přeházená písmena.' },
        { code: ['<p>Objednávky:</p>', '<a href"tel:777123456">Zavolejte nám</a>', '<p>Otevřeno denně 8–18</p>'], bad: 1,
          fix: ['<a href="tel:777123456">Zavolejte nám</a>'], why: 'Mezi atributem a hodnotou je vždycky `=`: `href="…"`.', hint: 'Mezi jménem atributu a uvozovkami něco chybí.' }
      ]
    },
    {
      id: 2, lang: 'html', client: 'Půjčovna kol Šlapka', title: 'Formulář, který nikdo nevyplní', icon: '🚲',
      story: 'Pan Šlapka si stěžuje, že rezervační formulář je divný: kliknutí na popisek nic nedělá a tlačítko nefunguje. Bugy se usadily ve formuláři.',
      tools: { html: ['<form>', '<label>', 'for', '<input>', 'id', 'type', '<button>'] },
      bugs: [
        { code: ['<form>', '  <label for="jmeno">Jméno</label>', '  <input id="name" type="text">', '</form>'], bad: 2,
          fix: ['<input id="jmeno" type="text">'], why: '`for` u popisku musí mít stejnou hodnotu jako `id` políčka. Jinak se nepropojí.', hint: 'Porovnej hodnotu `for` u popisku a `id` u políčka.' },
        { code: ['<label for="datum">Datum</label>', '<input id="datum" type="datum">', '<button>Rezervovat</button>'], bad: 1,
          fix: ['<input id="datum" type="date">'], why: 'Typy políček jsou anglicky: `type="date"` ukáže kalendář.', hint: 'HTML mluví anglicky – i hodnota atributu `type`.' },
        { code: ['<label for="kola">Počet kol</label>', '<input id="kola" type="number" min="1">', '<button>Rezervovat</buton>'], bad: 2,
          fix: ['<button>Rezervovat</button>'], why: 'Otevírací a zavírací značka musí mít stejné jméno: `<button>` … `</button>`.', hint: 'Přečti pozorně zavírací značku tlačítka.' }
      ]
    },
    {
      id: 3, lang: 'css', client: 'Kadeřnictví Fóna', title: 'Vlasy jako z nočních můr', icon: '💇',
      story: 'Web kadeřnictví vypadá, jako by ho někdo načesal vidličkou. Barvy nefungují, tlačítko je obří. Najdi bugy v CSS!',
      tools: { css: ['color', 'background-color', 'padding', 'border-radius', 'font-size'] },
      bugs: [
        { code: ['h1 {', '  color: #8b1e5a;', '  font-size: 32px', '  text-align: center;', '}'], bad: 2,
          fix: ['font-size: 32px;'], why: 'Každá deklarace končí středníkem. Bez něj se slepí s další a obě přestanou platit.', hint: 'Jednomu řádku chybí znak na konci.' },
        { code: ['.tlacitko {', '  background-colour: #ffd1e8;', '  padding: 10px 20px;', '}'], bad: 1,
          fix: ['background-color: #ffd1e8;'], why: 'CSS používá americký pravopis: `color`, ne britské `colour`.', hint: 'Jedno slovo je napsané britsky.' },
        { code: ['.karta {', '  border-radius = 12px;', '  padding: 16px;', '}'], bad: 1,
          fix: ['border-radius: 12px;'], why: 'Mezi vlastností a hodnotou je dvojtečka `:`, nikdy `=`.', hint: 'V CSS se nepřiřazuje rovnítkem.' }
      ]
    },
    {
      id: 4, lang: 'css', client: 'Kino Hvězda', title: 'Plakáty se rozutekly', icon: '🎬',
      story: 'Kino Hvězda chtělo plakáty filmů vedle sebe a vycentrované. Místo toho se kupí v rohu. Ve flexboxu se zabydleli bugy.',
      tools: { css: ['display', 'justify-content', 'align-items', 'gap', ':hover', 'transform'] },
      bugs: [
        { code: ['.plakaty {', '  display: flexbox;', '  gap: 20px;', '}'], bad: 1,
          fix: ['display: flex;'], why: 'Flexbox se zapíná hodnotou `flex`. Slovo `flexbox` CSS nezná.', hint: 'Hodnota u `display` je o pár písmen kratší.' },
        { code: ['.plakaty {', '  justify-content: middle;', '  align-items: center;', '}'], bad: 1,
          fix: ['justify-content: center;'], why: 'Na střed se v CSS říká `center`, i u `justify-content`.', hint: 'Řádek pod ním ti napoví, jak se řekne „na střed“.' },
        { code: ['.plakat::hover {', '  transform: scale(1.05);', '}'], bad: 0,
          fix: ['.plakat:hover {'], why: 'Stav myši je pseudotřída s **jednou** dvojtečkou `:hover`. Dvě dvojtečky jsou pro `::before` a `::after`.', hint: 'Spočítej dvojtečky v selektoru.' }
      ]
    },
    {
      id: 5, lang: 'python', client: 'Zoo Hadí kopec', title: 'Krmení podle seznamu', icon: '🦎',
      story: 'Ošetřovatel Ondra napsal v Pythonu program na krmení zvířat. Jenže padá a zvířata mají hlad. Vyhubíš ty bugy dřív, než sežerou oběd?',
      tools: { python: ['for', 'in', 'print()', 'if', '==', 'len()', 'f""'] },
      bugs: [
        { code: ['zvirata = ["leguán", "krajta", "gekon"]', 'for zvire in zvirata', '    print("Krmím:", zvire)'], bad: 1,
          fix: ['for zvire in zvirata:'], why: 'Řádek s `for`, `if`, `def` v Pythonu vždycky končí dvojtečkou `:`.', hint: 'Python čeká na konci řádku s cyklem jeden znak.' },
        { code: ['hlad = "ano"', 'if hlad = "ano":', '    print("Nesu cvrčky!")'], bad: 1,
          fix: ['if hlad == "ano":', "if hlad == 'ano':"], why: 'Porovnání je `==`. Jedno `=` ukládá hodnotu do proměnné a v podmínce je to chyba.', hint: 'V podmínce se porovnává – kolik znaků `=` k tomu potřebuješ?' },
        { code: ['jmeno = "Kája"', 'vaha = 4', 'print(f"{jmeno} váží {vaha kg")'], bad: 2,
          fix: ['print(f"{jmeno} váží {vaha} kg")', "print(f'{jmeno} váží {vaha} kg')"], why: 'Ve f-řetězci musí mít každá `{` svou `}`. Uvnitř závorek je jen proměnná.', hint: 'Spočítej složené závorky ve f-řetězci.' }
      ]
    },
    {
      id: 6, lang: 'python', client: 'Knihovna Pod Lípou', title: 'Výpůjčky v nesnázích', icon: '📚',
      story: 'Knihovnice paní Lipová má program na počítání výpůjček. Výsledky jsou ale divné a funkce nic nevrací. Bugy se schovávají v odsazení a v závorkách.',
      tools: { python: ['def', 'return', 'for', 'in', '+=', 'len()', 'print()'] },
      bugs: [
        { code: ['def pozdrav(jmeno):', 'return "Ahoj " + jmeno', 'print(pozdrav("Eva"))'], bad: 1,
          fix: ['    return "Ahoj " + jmeno', "    return 'Ahoj ' + jmeno"], why: 'Tělo funkce musí být **odsazené** pod `def`. Neodsazený řádek do funkce nepatří.', hint: 'V Pythonu rozhoduje odsazení. Co patří do funkce?' },
        { code: ['knihy = ["Saturnin", "Bylo nás pět", "Malý princ"]', 'print("Počet knih:", len knihy)'], bad: 1,
          fix: ['print("Počet knih:", len(knihy))', "print('Počet knih:', len(knihy))"], why: 'Funkce se volá se závorkami: `len(knihy)`.', hint: 'Funkce `len` potřebuje závorky.' },
        { code: ['vypujcky = [3, 5, 2]', 'celkem = 0', 'for v in vypujcky:', '    celkem = v', 'print(celkem)'], bad: 3,
          fix: ['    celkem += v', '    celkem = celkem + v'], why: 'Na sčítání v cyklu potřebuješ `celkem += v`. `celkem = v` jen přepíše hodnotu posledním číslem.', hint: 'Program vypíše 2 místo 10. Co se v cyklu děje s proměnnou `celkem`?' }
      ]
    },
    {
      id: 7, lang: 'php', client: 'Pizzerie Slon', title: 'Účtenky bez dolarů', icon: '🍕',
      story: 'Pizzerie Slon tiskne účtenky přes PHP. Dnes ale ukazují nesmysly a server hlásí chyby. Bugy se zahryzly do proměnných.',
      tools: { php: ['<?php', '$promenna', ';', 'echo', '.', '"$x"'] },
      bugs: [
        { code: ['<?php', 'pizza = "Margherita";', 'echo "Pizza: $pizza";'], bad: 1,
          fix: ['$pizza = "Margherita";', "$pizza = 'Margherita';"], why: 'V PHP začíná **každá** proměnná znakem `$`.', hint: 'Proměnné v PHP mají na začátku jeden znak navíc.' },
        { code: ['<?php', '$cena = 189', 'echo "Celkem $cena Kč";'], bad: 1,
          fix: ['$cena = 189;'], why: 'Každý příkaz v PHP končí středníkem `;`.', hint: 'Na konci jednoho řádku chybí malý znak.' },
        { code: ['<?php', '$jmeno = "Ota";', 'echo "Dobrou chuť, " + $jmeno;'], bad: 2,
          fix: ['echo "Dobrou chuť, " . $jmeno;', 'echo "Dobrou chuť, $jmeno";'], why: 'Texty se v PHP spojují tečkou `.`, ne plusem. Plus je jen pro čísla.', hint: 'PHP spojuje texty jiným znakem než JavaScript.' }
      ]
    },
    {
      id: 8, lang: 'php', client: 'Farma Mlsná koza', title: 'Sýry, co se nespočítaly', icon: '🐐',
      story: 'Farma prodává sýry přes web. Seznam sýrů se nevypisuje a sleva se počítá špatně. Bugy se zavrtaly do cyklů a podmínek.',
      tools: { php: ['[]', 'foreach', 'if', 'else', 'count()', 'echo'] },
      bugs: [
        { code: ['<?php', '$syry = ["kozí", "ovčí", "kravský"];', 'foreach ($syr as $syry) {', '    echo "Sýr: $syr\\n";', '}'], bad: 2,
          fix: ['foreach ($syry as $syr) {'], why: 'Ve `foreach` je nejdřív **pole**, za `as` jméno pro jednu položku.', hint: 'Dvě proměnné ve `foreach` jsou prohozené.' },
        { code: ['<?php', '$kusu = 5;', 'if ($kusu > 3) {', '    echo "Sleva 10 %";', '} else ($kusu <= 3) {', '    echo "Bez slevy";', '}'], bad: 4,
          fix: ['} else {', '} elseif ($kusu <= 3) {'], why: '`else` nemá podmínku – platí, když neplatí nic předtím. Pro další podmínku je `elseif (…)`.', hint: 'Za `else` se podmínka nepíše.' },
        { code: ['<?php', '$kosik = ["sýr", "mléko", "tvaroh"];', 'echo "Položek: " . count[$kosik];'], bad: 2,
          fix: ['echo "Položek: " . count($kosik);'], why: 'Funkce se volají s kulatými závorkami: `count($kosik)`. Hranaté jsou pro pole.', hint: 'Jaké závorky patří k volání funkce?' }
      ]
    },
    {
      id: 9, lang: 'java', client: 'Letiště Kavka', title: 'Odletová tabule', icon: '✈️',
      story: 'Odletová tabule letiště Kavka je napsaná v Javě a nejde přeložit. Cestující bloudí! Bugy se usadily v typech a střednících.',
      tools: { java: ['int', 'String', ';', 'System.out.println()', '+', 'main'] },
      bugs: [
        { code: ['public class Tabule {', '    public static void main(String[] args) {', '        System.out.println("Let OK123 do Říma")', '    }', '}'], bad: 2,
          fix: ['System.out.println("Let OK123 do Říma");'], why: 'V Javě končí každý příkaz středníkem `;`.', hint: 'Java je přísná na konec příkazu.' },
        { code: ['int gate = "B12";', 'System.out.println("Gate: " + gate);'], bad: 0,
          fix: ['String gate = "B12";'], why: '`int` je jen pro celá čísla. Text v uvozovkách patří do `String`.', hint: 'Jaký typ má hodnota v uvozovkách?' },
        { code: ['String mesto = "Oslo";', 'int zpozdeni = 15;', 'System.out.println(mesto + " má zpoždění " + Zpozdeni + " min");'], bad: 2,
          fix: ['System.out.println(mesto + " má zpoždění " + zpozdeni + " min");'], why: 'Java rozlišuje velká a malá písmena: `zpozdeni` a `Zpozdeni` jsou dvě různá jména.', hint: 'Porovnej, jak je proměnná napsaná při vytvoření a při použití.' }
      ]
    },
    {
      id: 10, lang: 'java', client: 'Hrad Kostka', title: 'Finále: hradní pokladna', icon: '🏰',
      story: 'Poslední zakázka: hradní pokladna počítá vstupenky v Javě. Hejno bugů se tu usadilo ve smyčkách a porovnání textů. Vyhub je a staneš se mistrem lovců!',
      tools: { java: ['for', '++', 'if', '==', '.equals()', 'String', 'int'] },
      bugs: [
        { code: ['for (int i = 1; i <= 3; i++)', '    System.out.println("Prohlídka č. " + i);', '}'], bad: 0,
          fix: ['for (int i = 1; i <= 3; i++) {'], why: 'Blok cyklu se otevírá `{` a zavírá `}`. Zavírací závorka tu je, otevírací chybí.', hint: 'Dole je `}` – kde je jeho dvojče?' },
        { code: ['String vstupenka = "dětská";', 'if (vstupenka == "dětská") {', '    System.out.println("Cena 80 Kč");', '}'], bad: 1,
          fix: ['if (vstupenka.equals("dětská")) {', 'if ("dětská".equals(vstupenka)) {'], why: 'Texty (`String`) se v Javě porovnávají metodou `.equals()`. `==` porovnává, jestli jde o stejný objekt v paměti.', hint: 'Texty se v Javě neporovnávají pomocí `==`.' },
        { code: ['int navstevniku = 0;', 'for (int den = 1; den <= 7; den++) {', '    navstevniku + 120;', '}', 'System.out.println(navstevniku);'], bad: 2,
          fix: ['navstevniku += 120;', 'navstevniku = navstevniku + 120;'], why: '`navstevniku + 120` jen spočítá výsledek a zahodí ho. Uložit ho musíš: `navstevniku += 120;`.', hint: 'Výsledek sčítání se nikam neukládá.' }
      ]
    }
  ];
})(window);
