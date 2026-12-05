/* Lovci bugů – najdi řádek s bugem, oprav ho a vyhub všechny bugy v zakázce */
(function () {
  'use strict';
  const { $, $$, esc } = Kit;
  const JOBS = window.JOBS, LANGS = window.LANGS;
  const KEY = 'lovciBugu.v1';
  const TIME_STAR = 150; // sekund na třetí hvězdu
  const app = $('#app');
  const MAXS = JOBS.length * 3;
  let P = Kit.read(KEY, null) || { jobs: {}, started: false, score: 0 };
  let S = null;
  let timer = null, wander = null;

  const save = () => Kit.write(KEY, P);
  const J = id => (P.jobs[id] = P.jobs[id] || { done: false, stars: [false, false, false], best: 0 });
  const stars = () => JOBS.reduce((s, j) => s + J(j.id).stars.filter(Boolean).length, 0);
  const unlocked = i => i === 0 || J(JOBS[i - 1].id).done || J(JOBS[i].id).done;
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const announce = t => { const a = $('#announcer'); if (a) { a.textContent = ''; setTimeout(() => { a.textContent = t; }, 30); } };
  // porovnání oprav: na mezerách nezáleží, v Pythonu ale ano na odsazení
  const norm = (s, lang) => {
    const lead = lang === 'python' ? Math.floor(s.replace(/\t/g, '    ').match(/^ */)[0].length / 4) : 0;
    return lead + '|' + s.replace(/\s+/g, '').replace(/'/g, '"');
  };

  function topbar(crumb) {
    $('#crumb').innerHTML = crumb || '';
    $('#topStars').innerHTML = `<span class="ico" aria-hidden="true">★</span>${stars()}/${MAXS}`;
    $('#topScore').innerHTML = `<span class="ico" aria-hidden="true">💥</span>${P.score.toLocaleString('cs-CZ')}`;
    $('#mapBtn').hidden = !P.started;
    $$('[data-action="map"]', $('#crumb')).forEach(b => b.addEventListener('click', showMap));
  }
  function stopTimers() { clearInterval(timer); clearInterval(wander); timer = wander = null; }

  /* ---------------- úvod ---------------- */
  function showIntro() {
    leave(); topbar('');
    app.innerHTML = `<section class="screen"><div class="intro">
      <div class="intro-copy">
        <h1>Lovci bugů</h1>
        <p class="lead">Vítej ve firmě <b>Hmyz &amp; syn</b>. Zákazníkům se do webů a programů nastěhovali bugy – chyby, kvůli kterým nic nefunguje.</p>
        <p>V každé zakázce jsou <b>tři bugy</b>. Najdi řádek, kde se schovávají, klikni na něj a přepiš ho správně. Čím rychleji a s menším počtem omylů, tím víc bodů a hvězd.</p>
        <ul class="lang-row" aria-label="Jazyky ve hře">${Object.values(LANGS).map(l => `<li>${l.icon} ${l.name}</li>`).join('')}</ul>
        <div class="btn-row"><button class="btn primary big" id="startBtn">${P.started ? '🧰 Zpátky do práce' : '🪲 Nastoupit do firmy'}</button></div>
      </div>
      <div class="intro-visual van" aria-hidden="true">
        <div class="van-body"><span class="van-logo">🪲 HMYZ &amp; SYN</span><span class="van-sub">deratizace kódu · non-stop</span></div>
        <div class="wheels"><i></i><i></i></div>
        <span class="bug b1">🐞</span><span class="bug b2">🪳</span><span class="bug b3">🐛</span>
      </div>
    </div></section>`;
    $('#startBtn').addEventListener('click', () => { P.started = true; save(); Kit.sound('click'); showMap(); });
  }

  /* ---------------- mapa zakázek ---------------- */
  function showMap() {
    leave();
    if (!P.started) return showIntro();
    topbar('Zakázky');
    const done = JOBS.filter(j => J(j.id).done).length;
    const next = JOBS.find((j, i) => unlocked(i) && !J(j.id).done);
    app.innerHTML = `<section class="screen">
      <div class="map-hero card">
        <div><h1>Nástěnka zakázek</h1>
          <p>Hotovo ${done} z ${JOBS.length} zakázek · ★ ${stars()}/${MAXS} · ${P.score.toLocaleString('cs-CZ')} bodů.</p>
          <div class="meter-line"><span class="bar" role="progressbar" aria-label="Hotové zakázky" aria-valuemin="0" aria-valuemax="${JOBS.length}" aria-valuenow="${done}"><span class="post" style="width:${Kit.pct(done, JOBS.length)}%"></span></span></div>
        </div>
        ${next ? `<button class="btn primary big" data-j="${next.id}">🚐 Vyrazit: ${esc(next.client)}</button>` : '<button class="btn primary big" id="finBtn">🏆 Mistr lovců</button>'}
      </div>
      <div class="jobs">${JOBS.map((j, i) => {
        const st = J(j.id), ok = unlocked(i), L = LANGS[j.lang];
        return `<button class="job ${st.done ? 'done' : ''}" data-j="${j.id}" ${ok ? '' : 'disabled'}>
          <span class="pin" aria-hidden="true"></span>
          <span class="j-ico" aria-hidden="true">${ok ? j.icon : '🔒'}</span>
          <span class="j-lang">${L.icon} ${L.name}</span>
          <b>${j.id}. ${esc(j.client)}</b>
          <small>${esc(j.title)}</small>
          <span class="j-foot"><span class="rs" aria-label="${st.stars.filter(Boolean).length} ze 3 hvězd">${st.stars.map(s => `<span class="${s ? 'on' : ''}">★</span>`).join('')}</span>
          ${st.done ? '<span class="stamp">VYHUBENO</span>' : ok ? '<span class="j-st">3 bugy čekají</span>' : '<span class="j-st">zamčeno</span>'}</span>
        </button>`;
      }).join('')}</div>
    </section>`;
    $$('[data-j]').forEach(b => b.addEventListener('click', () => { Kit.sound('click'); openJob(+b.dataset.j); }));
    const fb = $('#finBtn'); if (fb) fb.addEventListener('click', showFinal);
    app.focus({ preventScroll: true }); window.scrollTo(0, 0);
  }

  /* ---------------- zakázka ---------------- */
  function openJob(id) {
    leave();
    const j = JOBS.find(x => x.id === id), i = JOBS.indexOf(j);
    if (!j || !unlocked(i)) return showMap();
    const L = LANGS[j.lang];
    S = { j, b: 0, mistakes: 0, hints: 0, hintShown: false, score: 0, combo: 0, t0: performance.now(), sec: 0, editing: false, wrongFix: 0, done: false };
    topbar(`<button class="link" data-action="map">Zakázky</button> › ${esc(j.client)}`);
    app.innerHTML = `<section class="lvl">
      <div class="lvl-head">
        <span class="num" aria-hidden="true">${j.icon}</span>
        <div><div class="where">Zakázka ${j.id} · ${L.icon} ${L.name}</div><h1 tabindex="-1" id="lvlTitle">${esc(j.client)}: ${esc(j.title)}</h1></div>
        <ul class="goals" id="goals" aria-label="Hvězdy"></ul>
      </div>
      <div class="lvl-grid">
        <div class="panel brief">
          <div class="order"><span class="o-tag">Objednávka</span><p>${esc(j.story)}</p></div>
          <div class="bugbar" id="bugbar" aria-label="Bugy v zakázce"></div>
          <div class="hud">
            <span><small>Body</small><b id="hudScore">0</b></span>
            <span><small>Kombo</small><b id="hudCombo">×1</b></span>
            <span><small>Čas</small><b id="hudTime">0:00</b></span>
            <span><small>Omyly</small><b id="hudMiss">0</b></span>
          </div>
          ${Toolbox.html(null, { groups: Toolbox.fromKeys(j.tools) })}
          <div class="brief-actions"><button class="btn" id="hintBtn">💡 Nápověda k bugu</button></div>
          <div class="hints" id="hints" aria-live="polite"></div>
        </div>
        <div class="panel hunt">
          <h2 class="pz-h">🔦 Kód zákazníka <small id="bugNo"></small></h2>
          <p class="how">1. Klikni na řádek, kde je bug. 2. Přepiš ho správně a zmáčkni <kbd>Enter</kbd>.</p>
          <div class="codebox" id="codebox"><ol id="code"></ol><span class="crawler" id="crawler" aria-hidden="true">🐞</span></div>
          <div class="status" id="status" style="margin-top:.7rem"></div>
          <div class="explain" id="explain" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    $('#hintBtn').addEventListener('click', hint);
    document.addEventListener('keydown', onKey);
    timer = setInterval(tick, 1000);
    renderBug(); goals();
    $('#lvlTitle').focus({ preventScroll: true });
  }
  function leave() { stopTimers(); document.removeEventListener('keydown', onKey); S = null; }
  function onKey(e) { if (e.key === 'Escape' && S && S.editing) { S.editing = false; renderBug(); } }
  function tick() {
    if (!S || S.done) return;
    S.sec = Math.floor((performance.now() - S.t0) / 1000);
    const t = $('#hudTime'); if (t) t.textContent = `${Math.floor(S.sec / 60)}:${String(S.sec % 60).padStart(2, '0')}`;
    if (S.sec === TIME_STAR) goals();
  }
  function goals() {
    const st = J(S.j.id).stars;
    $('#goals').innerHTML = Kit.goals([
      { got: st[0], text: 'Vyhubit 3 bugy' },
      { got: st[1], text: 'Nejvýš 1 omyl', val: `${S.mistakes}/1` },
      { got: st[2], text: `Do ${Kit.fmt(TIME_STAR / 60)} min bez nápovědy` }
    ]);
  }
  function hud() {
    $('#hudScore').textContent = S.score.toLocaleString('cs-CZ');
    $('#hudCombo').textContent = '×' + (1 + S.combo);
    $('#hudMiss').textContent = S.mistakes;
    $('#bugbar').innerHTML = S.j.bugs.map((b, k) => `<span class="bb ${k < S.b ? 'dead' : k === S.b ? 'now' : ''}" title="Bug ${k + 1}">${k < S.b ? '💥' : '🐞'}</span>`).join('')
      + `<span class="bb-txt">${S.b < 3 ? `Bug ${S.b + 1} ze 3` : 'Všechny vyhubené'}</span>`;
  }

  function renderBug() {
    const bug = S.j.bugs[S.b];
    $('#bugNo').textContent = `bug ${S.b + 1} ze 3`;
    $('#code').innerHTML = bug.code.map((ln, k) => S.editing && k === bug.bad
      ? `<li class="editing"><form class="fixform" id="fixForm"><label class="sr-only" for="fixIn">Opravený řádek ${k + 1}</label>
          <input id="fixIn" class="fix-in" spellcheck="false" autocomplete="off" value="${esc(ln)}">
          <button class="btn go small">🧴 Postříkat</button></form></li>`
      : `<li><button class="ln" data-k="${k}" aria-label="Řádek ${k + 1}: ${esc(ln)}">${esc(ln) || ' '}</button></li>`).join('');
    $$('#code [data-k]').forEach(b => b.addEventListener('click', () => pick(+b.dataset.k)));
    const f = $('#fixForm');
    if (f) {
      f.addEventListener('submit', e => { e.preventDefault(); tryFix($('#fixIn').value); });
      const inp = $('#fixIn'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
      Kit.status($('#status'), 'run', 'Bug je zahnaný do kouta! Přepiš řádek správně a zmáčkni Enter.', 'Esc vrátí řádek zpátky.');
    } else if (!S.done) Kit.status($('#status'), 'idle', 'Kde se bug schovává? Klikni na řádek s chybou.', 'Brouček, co se plazí po kódu, jen mate – hledej chybu v zápisu.');
    hud(); startWander();
  }

  function startWander() {
    clearInterval(wander);
    const c = $('#crawler'); if (!c) return;
    if (reduced()) { c.hidden = true; return; }
    const move = () => {
      const box = $('#codebox'); if (!box) return;
      c.style.left = (10 + Math.random() * (box.clientWidth - 50)) + 'px';
      c.style.top = (10 + Math.random() * (box.clientHeight - 40)) + 'px';
      c.style.transform = `rotate(${Math.round(Math.random() * 360)}deg)`;
    };
    move(); wander = setInterval(move, 1600);
  }

  function pick(k) {
    if (!S || S.done || S.editing) return;
    const bug = S.j.bugs[S.b];
    if (k === bug.bad) {
      S.editing = true; Kit.sound('jump'); renderBug();
    } else {
      S.mistakes++; S.combo = 0; Kit.sound('error');
      const li = $(`#code [data-k="${k}"]`).parentElement; li.classList.add('clean');
      setTimeout(() => li.classList.remove('clean'), 700);
      Kit.status($('#status'), 'bad', `Řádek ${k + 1} je čistý – bug se ti směje.`, 'Omyl se počítá. Čti řádky pozorně znak po znaku.');
      announce(`Řádek ${k + 1} je bez chyby.`); hud(); goals();
    }
  }

  function tryFix(val) {
    const bug = S.j.bugs[S.b], lang = S.j.lang;
    if (bug.fix.some(f => norm(f, lang) === norm(val, lang))) return kill();
    S.wrongFix++; S.mistakes++; S.combo = 0; Kit.sound('fail'); hud(); goals();
    const same = norm(val, lang) === norm(bug.code[bug.bad], lang);
    Kit.status($('#status'), 'bad', same ? 'Řádek je pořád stejný – bug žije dál.' : 'Bug přežil! Tahle oprava ještě nesedí.', S.wrongFix >= 2 && !S.hintShown ? `Tip: ${md(bug.hint)}` : 'Zkus to znovu, nebo si vezmi nápovědu.');
    const inp = $('#fixIn'); if (inp) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); inp.focus(); }
  }

  function kill() {
    const bug = S.j.bugs[S.b];
    const speed = Math.max(0, 60 - Math.floor((performance.now() - (S.bugT0 || S.t0)) / 1000));
    const gain = (100 + speed * 2) * (1 + S.combo);
    S.score += gain; S.combo = Math.min(S.combo + 1, 4); S.editing = false; S.wrongFix = 0; S.hintShown = false; S.bugT0 = performance.now();
    Kit.sound('coin');
    // splash efekt na opraveném řádku
    const box = $('#codebox');
    const sp = document.createElement('span'); sp.className = 'splat'; sp.textContent = `💥 +${gain}`;
    const li = $('#code li.editing'); if (li) sp.style.top = li.offsetTop + 'px';
    box.appendChild(sp); setTimeout(() => sp.remove(), 1100);
    $('#explain').innerHTML = `<p class="why"><b>Co bylo špatně:</b> ${md(bug.why)}</p><pre class="diff"><span class="d-del">− ${esc(bug.code[bug.bad])}</span>\n<span class="d-add">+ ${esc(bug.fix[0])}</span></pre>`;
    announce('Bug vyhuben.');
    S.b++;
    $('#hints').innerHTML = '';
    if (S.b >= S.j.bugs.length) return finish();
    Kit.status($('#status'), 'ok', `Bug vyhuben! +${gain} bodů.`, 'Další bug už leze…');
    setTimeout(() => { if (S && !S.done) renderBug(); }, reduced() ? 300 : 900);
    hud();
  }

  function hint() {
    if (!S || S.done) return;
    const bug = S.j.bugs[S.b];
    S.hints++; S.hintShown = true;
    $('#hints').innerHTML = `<p class="hint"><b>Nápověda:</b> ${md(bug.hint)}</p>`;
    goals();
  }

  function finish() {
    const j = S.j, st = J(j.id);
    S.done = true; stopTimers(); hud();
    const sec = Math.floor((performance.now() - S.t0) / 1000);
    const got = [true, S.mistakes <= 1, sec <= TIME_STAR && S.hints === 0];
    const fresh = got.map((g, k) => g && !st.stars[k]);
    st.stars = st.stars.map((s, k) => s || got[k]);
    if (S.score > st.best) { P.score += S.score - st.best; st.best = S.score; }
    st.done = true; save();
    topbar(`<button class="link" data-action="map">Zakázky</button> › ${esc(j.client)}`); goals();
    Kit.status($('#status'), 'ok', 'Zakázka vyčištěná!', 'Zákazník děkuje.');
    Kit.sound('win');
    const i = JOBS.indexOf(j), next = JOBS[i + 1];
    setTimeout(() => {
      Kit.confetti(['💥', '🪲', '★'], ['#c6f24e', '#ffd23f', '#7fe0ff', '#ff9ec7']);
      const m = Kit.modal(`<div class="victory">
        <div class="big-stars">${got.map((g, k) => `<i class="${g ? 'on' : ''} ${fresh[k] ? 'new' : ''}" style="animation-delay:${k * .15}s">★</i>`).join('')}</div>
        <h2>${esc(j.client)}: vyhubeno!</h2>
        <p class="score-line"><b>${S.score.toLocaleString('cs-CZ')}</b> bodů · čas ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} · omyly ${S.mistakes}</p>
        <ul class="starlist">
          <li class="ok">★ Všechny 3 bugy vyhubené</li>
          <li class="${got[1] ? 'ok' : ''}">★ Nejvýš 1 omyl <small>(${S.mistakes})</small></li>
          <li class="${got[2] ? 'ok' : ''}">★ Do ${Kit.fmt(TIME_STAR / 60)} minut bez nápovědy</li>
        </ul>
        <div class="btn-row center">
          ${next ? `<button class="btn primary big" data-next>Další zakázka: ${esc(next.client)} →</button>` : '<button class="btn primary big" data-fin>🏆 Mistr lovců</button>'}
          <button class="btn" data-again>↺ Zkusit znovu</button>
          <button class="btn ghost" data-map>Zakázky</button>
        </div></div>`, { cls: 'win' });
      const on = (s, fn) => { const b = $(s, m); if (b) b.addEventListener('click', () => { Kit.closeModal(); fn(); }); };
      on('[data-next]', () => openJob(next.id)); on('[data-fin]', showFinal); on('[data-map]', showMap); on('[data-again]', () => openJob(j.id));
    }, reduced() ? 200 : 1100);
  }

  /* ---------------- konec ---------------- */
  function showFinal() {
    leave();
    topbar('<button class="link" data-action="map">Zakázky</button> › Mistr lovců');
    const done = JOBS.filter(j => J(j.id).done).length;
    app.innerHTML = `<section class="screen"><div class="card narrow final-card">
      <div class="big" aria-hidden="true">🏆</div>
      <h1>${done === JOBS.length ? 'Mistr lovců bugů!' : 'Ještě zbývají zakázky'}</h1>
      <p class="lead">${done}/${JOBS.length} zakázek · ★ ${stars()}/${MAXS} · ${P.score.toLocaleString('cs-CZ')} bodů.</p>
      <p>Vyhubil(a) jsi bugy v HTML, CSS, Pythonu, PHP a Javě. Nejčastější bugy? Chybějící středník nebo dvojtečka, <code>=</code> místo <code>==</code>, překlep ve jménu a špatné závorky. Teď je poznáš na první pohled.</p>
      <div class="btn-row center"><button class="btn primary big" data-action="map">Zakázky</button><button class="btn ghost" id="resetAll">Začít znovu</button></div>
    </div></section>`;
    $$('[data-action="map"]').forEach(b => b.addEventListener('click', showMap));
    $('#resetAll').addEventListener('click', () => Kit.confirm('Smaže se všechen postup a body.', 'Začít znovu', () => { P = { jobs: {}, started: false, score: 0 }; save(); showIntro(); }));
    if (done === JOBS.length) Kit.confetti(['🏆', '💥', '★'], ['#c6f24e', '#ffd23f', '#7fe0ff', '#ff9ec7']);
  }

  /* ---------------- start ---------------- */
  Kit.soundOn = Kit.read('lovciBugu.sound', true);
  const sb = $('#soundBtn');
  const paintSound = () => { sb.textContent = Kit.soundOn ? '🔊' : '🔇'; sb.setAttribute('aria-pressed', String(Kit.soundOn)); };
  sb.addEventListener('click', () => { Kit.soundOn = !Kit.soundOn; Kit.write('lovciBugu.sound', Kit.soundOn); paintSound(); });
  paintSound();
  $('#homeBtn').addEventListener('click', showIntro);
  $('#mapBtn').addEventListener('click', showMap);
  window.__lovci = {
    P: () => P, openRoom: openJob, openJob, showMap,
    solveOne: () => { if (!S || S.done) return; const bug = S.j.bugs[S.b]; pick(bug.bad); $('#fixIn').value = bug.fix[0]; tryFix(bug.fix[0]); }
  };
  if (P.started) showMap(); else showIntro();
})();
