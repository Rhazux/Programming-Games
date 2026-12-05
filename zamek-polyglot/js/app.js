/* Zámek Polyglot – hra: skládej rozsypané řádky kódu a odemykej dveře zámku */
(function () {
  'use strict';
  const { $, $$, esc } = Kit;
  const FLOORS = window.FLOORS, ROOMS = window.ROOMS;
  const KEY = 'zamekPolyglot.v1';
  const app = $('#app');
  const MAXS = ROOMS.length * 3;
  let P = Kit.read(KEY, null) || { rooms: {}, started: false };
  let S = null; // stav otevřené místnosti

  const save = () => Kit.write(KEY, P);
  const R = id => (P.rooms[id] = P.rooms[id] || { done: false, stars: [false, false, false], tries: 0 });
  const stars = () => ROOMS.reduce((s, r) => s + R(r.id).stars.filter(Boolean).length, 0);
  const unlocked = i => i === 0 || R(ROOMS[i - 1].id).done || R(ROOMS[i].id).done;
  const md = s => (window.Lesson && Lesson.md ? Lesson.md(s) : esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>'));
  const floorOf = r => FLOORS.find(f => f.id === r.floor);
  const announce = t => { const a = $('#announcer'); if (a) { a.textContent = ''; setTimeout(() => { a.textContent = t; }, 30); } };

  function topbar(crumb) {
    $('#crumb').innerHTML = crumb || '';
    $('#topStars').innerHTML = `<span class="ico" aria-hidden="true">★</span>${stars()}/${MAXS}`;
    $('#topKeys').innerHTML = `<span class="ico" aria-hidden="true">🗝️</span>${ROOMS.filter(r => R(r.id).done).length}/${ROOMS.length}`;
    $('#mapBtn').hidden = !P.started;
    $$('[data-action="map"]', $('#crumb')).forEach(b => b.addEventListener('click', showMap));
  }

  /* ---------------- úvod ---------------- */
  function showIntro() {
    leave();
    topbar('');
    app.innerHTML = `<section class="screen">
      <div class="intro">
        <div class="intro-copy">
          <h1>Zámek Polyglot</h1>
          <p class="lead">Zabloudil(a) jsi v noci do zámku, kde každé dveře hlídá kódový zámek. Na zemi leží rozsypané řádky kódu – slož je ve správném pořadí a dveře se otevřou.</p>
          <p>Pět pater, pět jazyků. Pozor na <b>falešné dílky</b>: vypadají skoro stejně, ale mají v sobě chybu. Ty do zámku nepatří.</p>
          <ul class="lang-row" aria-label="Jazyky ve hře">${FLOORS.map(f => `<li>${f.icon} ${f.name}</li>`).join('')}</ul>
          <div class="btn-row"><button class="btn primary big" id="startBtn">${P.started ? '🗝️ Pokračovat' : '🕯️ Vstoupit do zámku'}</button></div>
        </div>
        <svg class="castle" viewBox="0 0 400 320" aria-hidden="true">
          <circle cx="330" cy="60" r="34" fill="#f4efe4" opacity=".9"/><circle cx="318" cy="52" r="34" fill="#13141f"/>
          <path d="M40 300V120h40v-30h20v30h40V80h-20V50h80v30h-20v40h40v-30h20v30h40v180z" fill="#2a2c42" stroke="#4a4560" stroke-width="3"/>
          <path d="M60 120v-20h10v20M110 120v-20h10v20M260 120v-20h10v20M310 120v-20h10v20" stroke="#4a4560" stroke-width="6"/>
          <rect class="win" x="160" y="95" width="16" height="26" rx="8" fill="#e9b44c"/><rect class="win" x="224" y="95" width="16" height="26" rx="8" fill="#e9b44c"/>
          <rect class="win" x="80" y="160" width="14" height="22" rx="7" fill="#e9b44c"/><rect class="win" x="306" y="160" width="14" height="22" rx="7" fill="#e9b44c"/>
          <path d="M160 300v-70a40 40 0 0 1 80 0v70z" fill="#6b3f17" stroke="#b8925a" stroke-width="4"/>
          <circle cx="226" cy="262" r="5" fill="#e9b44c"/>
          <g transform="translate(130 210)"><rect x="-3" y="10" width="6" height="22" fill="#8a6a2c"/><path class="flame" d="M0 12c-9-6-6-16 0-24 6 8 9 18 0 24z" fill="#f5c95a"/></g>
          <g transform="translate(270 210)"><rect x="-3" y="10" width="6" height="22" fill="#8a6a2c"/><path class="flame" d="M0 12c-9-6-6-16 0-24 6 8 9 18 0 24z" fill="#f5c95a"/></g>
        </svg>
      </div>
    </section>`;
    $('#startBtn').addEventListener('click', () => { P.started = true; save(); Kit.sound('click'); showMap(); });
  }

  /* ---------------- mapa ---------------- */
  function showMap() {
    leave();
    if (!P.started) return showIntro();
    topbar('Plán zámku');
    const done = ROOMS.filter(r => R(r.id).done).length;
    const next = ROOMS.find((r, i) => unlocked(i) && !R(r.id).done);
    app.innerHTML = `<section class="screen">
      <div class="map-hero card">
        <div>
          <h1>Plán zámku</h1>
          <p>Odemčeno ${done} z ${ROOMS.length} dveří · ★ ${stars()}/${MAXS}. Každé patro mluví jiným jazykem.</p>
          <div class="meter-line"><span class="bar" role="progressbar" aria-label="Odemčené dveře" aria-valuemin="0" aria-valuemax="${ROOMS.length}" aria-valuenow="${done}"><span class="post" style="width:${Kit.pct(done, ROOMS.length)}%"></span></span></div>
        </div>
        ${next ? `<button class="btn primary big" data-r="${next.id}">🗝️ Další dveře: ${esc(next.title)}</button>` : '<button class="btn primary big" id="finBtn">🏰 Zámek je tvůj</button>'}
      </div>
      ${FLOORS.map(f => `<section class="floor" aria-labelledby="fl${f.id}">
        <div class="track-head"><span class="t-ico" aria-hidden="true">${f.icon}</span><div><h2 id="fl${f.id}">${f.id}. patro · ${esc(f.title)} <small>(${f.name})</small></h2><small>${esc(f.desc)}</small></div></div>
        <div class="rooms">${ROOMS.filter(r => r.floor === f.id).map(r => {
          const i = ROOMS.indexOf(r), st = R(r.id), ok = unlocked(i);
          return `<button class="room-btn ${st.done ? 'done' : ''}" data-r="${r.id}" ${ok ? '' : 'disabled'}>
            <span class="door" aria-hidden="true">${st.done ? '🗝️' : ok ? '🚪' : '🔒'}</span>
            <span><b>${r.id}. ${esc(r.title)}</b><small>${ok ? (st.done ? 'odemčeno' : 'čeká na tebe') : 'zamčeno – nejdřív předchozí dveře'}</small></span>
            <span class="rs" aria-label="${st.stars.filter(Boolean).length} ze 3 hvězd">${st.stars.map(s => `<span class="${s ? 'on' : ''}">★</span>`).join('')}</span>
          </button>`;
        }).join('')}</div>
      </section>`).join('')}
    </section>`;
    $$('[data-r]').forEach(b => b.addEventListener('click', () => { Kit.sound('click'); openRoom(+b.dataset.r); }));
    const fb = $('#finBtn'); if (fb) fb.addEventListener('click', showFinal);
    app.focus({ preventScroll: true }); window.scrollTo(0, 0);
  }

  /* ---------------- místnost ---------------- */
  const pyLang = r => r.lang === 'python';
  function autoIndent(texts) {
    // HTML podle značek, ostatní podle složených závorek
    let d = 0; const out = [];
    for (const t of texts) {
      const s = t.trim();
      if (/^<\//.test(s) || /^\}/.test(s)) d = Math.max(0, d - 1);
      out.push(d);
      if (/\{$/.test(s)) d++;
      else if (/^<([a-z0-9]+)[^>]*>$/i.test(s) && !/^<(input|img|br|meta|link|hr)\b/i.test(s) && !/^<\?php/.test(s)) d++;
    }
    return out;
  }

  function openRoom(id) {
    leave();
    const r = ROOMS.find(x => x.id === id), i = ROOMS.indexOf(r);
    if (!r || !unlocked(i)) return showMap();
    const tiles = r.lines.map(([t, ind, g], k) => ({ k, t, ind: ind || 0, g: g || null, decoy: false }))
      .concat(r.decoys.map(([t, why], k) => ({ k: r.lines.length + k, t, ind: 0, g: null, decoy: true, why })));
    S = { r, tiles, pool: Kit.shuffle(tiles.map(t => t.k)), placed: [], tries: 0, hints: 0, done: false, t0: performance.now() };
    const f = floorOf(r);
    topbar(`<button class="link" data-action="map">Plán zámku</button> › ${f.icon} ${esc(f.title)} › ${esc(r.title)}`);
    const showOut = !!r.out, showPrev = r.lang === 'html' || r.lang === 'css';
    app.innerHTML = `<section class="lvl">
      <div class="lvl-head">
        <span class="num" aria-hidden="true">${r.id}</span>
        <div><div class="where">${f.id}. patro · ${esc(f.title)} · jazyk <b>${f.name}</b></div><h1 tabindex="-1" id="lvlTitle">${esc(r.title)}</h1></div>
        <ul class="goals" id="goals" aria-label="Hvězdy"></ul>
      </div>
      <div class="lvl-grid">
        <div class="panel">
          <p class="story">${esc(r.story)}</p>
          <p class="task">${md(r.task)}</p>
          ${showOut ? `<div class="outbox-h">Co má program vypsat:</div><div class="outbox">${esc(r.out)}</div>` : ''}
          ${Toolbox.html(null, { groups: Toolbox.fromKeys(r.tools), note: 'pod každou věcí je příklad zápisu' })}
          <div class="brief-actions">
            <button class="btn" id="hintBtn">💡 Nápověda (${r.hints.length})</button>
            <button class="btn ghost" id="learnBtn">📜 Co se tu naučíš</button>
          </div>
          <div class="hints" id="hints" aria-live="polite"></div>
        </div>
        <div class="puzzle">
          <div class="panel">
            <h2 class="pz-h">🧩 Rozsypané dílky <small>klikni a dílek se přesune do zámku</small></h2>
            <div class="pool" id="pool" role="list" aria-label="Dílky kódu"></div>
          </div>
          <div class="panel">
            <h2 class="pz-h">🔐 Kódový zámek <small>${pyLang(r) ? 'odsazení měníš šipkami ⇤ ⇥' : 'odsazení se doplní samo'}</small></h2>
            <div class="lock" id="lock"><ol id="placed" aria-label="Složený kód"></ol><div class="doors" aria-hidden="true"><i></i><i></i></div><span class="keyhole" aria-hidden="true">🔒</span></div>
            <div class="runbar" style="margin-top:.7rem">
              <button class="btn go big" id="unlockBtn">🗝️ Odemknout <kbd>Ctrl+Enter</kbd></button>
              <button class="btn ghost" id="resetBtn">↺ Vrátit dílky</button>
            </div>
            <div class="status" id="status" style="margin-top:.7rem"></div>
          </div>
          ${showPrev ? `<div class="panel"><h2 class="pz-h">👁️ Živý náhled <small>mění se, jak skládáš</small></h2><iframe class="preview" id="preview" title="Náhled složeného kódu" sandbox="allow-same-origin"></iframe></div>` : ''}
          ${showOut ? `<div class="panel"><h2 class="pz-h">🖥️ Konzole</h2><div class="console-out" id="console"><span class="prompt">Až zámek odemkneš, uvidíš tu výstup programu.</span></div></div>` : ''}
        </div>
      </div>
    </section>`;
    Kit.status($('#status'), 'idle', 'Slož všechny správné dílky a stiskni Odemknout.', `${r.lines.length} správných řádků, ${r.decoys.length} ${r.decoys.length === 1 ? 'falešný dílek' : 'falešné dílky'}.`);
    $('#hintBtn').addEventListener('click', hint);
    $('#learnBtn').addEventListener('click', () => Kit.modal(`<h2>📜 Co se tu naučíš</h2><p>${md(r.learn)}</p><div class="btn-row"><button class="btn primary" data-close>Rozumím</button></div>`));
    $('#unlockBtn').addEventListener('click', check);
    $('#resetBtn').addEventListener('click', () => { S.pool = S.pool.concat(S.placed.map(p => p.k)); S.placed = []; renderPuzzle(); });
    document.addEventListener('keydown', onKey);
    goals();
    renderPuzzle();
    $('#lvlTitle').focus({ preventScroll: true });
  }

  function onKey(e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && S && !S.done) { e.preventDefault(); check(); } }
  function leave() { document.removeEventListener('keydown', onKey); S = null; }

  function goals() {
    const st = R(S.r.id).stars;
    $('#goals').innerHTML = Kit.goals([
      { got: st[0], text: 'Odemknout' },
      { got: st[1], text: 'Nejvýš 2 pokusy', val: S ? `${S.tries}/2` : '' },
      { got: st[2], text: 'Bez nápovědy' }
    ]);
  }

  function hint() {
    const r = S.r;
    if (S.hints >= r.hints.length) return;
    S.hints++;
    $('#hints').insertAdjacentHTML('beforeend', `<p class="hint"><b>${S.hints}.</b> ${md(r.hints[S.hints - 1])}</p>`);
    $('#hintBtn').textContent = S.hints < r.hints.length ? `💡 Další nápověda (${r.hints.length - S.hints})` : '💡 Víc nápověd není';
    $('#hintBtn').disabled = S.hints >= r.hints.length;
  }

  const tileOf = k => S.tiles[k];
  function renderPuzzle() {
    const r = S.r;
    $('#pool').innerHTML = S.pool.map(k => `<button class="tile" role="listitem" data-k="${k}" aria-label="Přidat řádek: ${esc(tileOf(k).t)}">${esc(tileOf(k).t)}</button>`).join('');
    const auto = pyLang(r) ? null : autoIndent(S.placed.map(p => tileOf(p.k).t));
    $('#placed').innerHTML = S.placed.map((p, i) => {
      const ind = pyLang(r) ? p.ind : auto[i];
      return `<li draggable="true" data-i="${i}">
        <button class="code-l" data-back="${i}" title="Kliknutím vrátíš dílek mezi rozsypané">${'    '.repeat(ind)}${esc(tileOf(p.k).t)}</button>
        <span class="ctl">
          ${pyLang(r) ? `<button data-out="${i}" aria-label="Odsadit méně">⇤</button><button data-in="${i}" aria-label="Odsadit více">⇥</button>` : ''}
          <button data-up="${i}" aria-label="Posunout nahoru" ${i ? '' : 'disabled'}>↑</button><button data-down="${i}" aria-label="Posunout dolů" ${i < S.placed.length - 1 ? '' : 'disabled'}>↓</button>
        </span></li>`;
    }).join('');
    $$('#pool [data-k]').forEach(b => b.addEventListener('click', () => {
      const k = +b.dataset.k; S.pool = S.pool.filter(x => x !== k);
      S.placed.push({ k, ind: guessIndent() }); Kit.sound('step'); renderPuzzle(); flash();
      const nb = $('#pool .tile'); if (nb) nb.focus({ preventScroll: true });
    }));
    const act = (sel, fn) => $$(`#placed [${sel}]`).forEach(b => b.addEventListener('click', () => { fn(+b.getAttribute(sel)); Kit.sound('click'); renderPuzzle(); const f = $(`#placed [${sel}="${b.getAttribute(sel)}"]`); if (f && !f.disabled) f.focus({ preventScroll: true }); }));
    act('data-back', i => { S.pool.push(S.placed[i].k); S.placed.splice(i, 1); });
    act('data-in', i => { S.placed[i].ind = Math.min(4, S.placed[i].ind + 1); });
    act('data-out', i => { S.placed[i].ind = Math.max(0, S.placed[i].ind - 1); });
    act('data-up', i => { if (i) [S.placed[i - 1], S.placed[i]] = [S.placed[i], S.placed[i - 1]]; });
    act('data-down', i => { if (i < S.placed.length - 1) [S.placed[i + 1], S.placed[i]] = [S.placed[i], S.placed[i + 1]]; });
    // přetahování
    let from = null;
    $$('#placed li').forEach(li => {
      li.addEventListener('dragstart', e => { from = +li.dataset.i; e.dataTransfer.effectAllowed = 'move'; });
      li.addEventListener('dragover', e => { e.preventDefault(); li.classList.add('drag-over'); });
      li.addEventListener('dragleave', () => li.classList.remove('drag-over'));
      li.addEventListener('drop', e => {
        e.preventDefault(); const to = +li.dataset.i;
        if (from !== null && from !== to) { const [m] = S.placed.splice(from, 1); S.placed.splice(to, 0, m); renderPuzzle(); }
      });
    });
    preview();
  }
  function guessIndent() {
    if (!pyLang(S.r) || !S.placed.length) return 0;
    const last = S.placed[S.placed.length - 1];
    return /:\s*$/.test(tileOf(last.k).t) ? last.ind + 1 : last.ind;
  }
  function flash() { const li = $('#placed li:last-child'); if (li) { li.classList.add('tile', 'fly'); setTimeout(() => li.classList.remove('tile', 'fly'), 260); } }

  function assembled() {
    const r = S.r, auto = pyLang(r) ? null : autoIndent(S.placed.map(p => tileOf(p.k).t));
    return S.placed.map((p, i) => '  '.repeat(pyLang(r) ? p.ind : auto[i]) + tileOf(p.k).t).join('\n');
  }
  function preview() {
    const fr = $('#preview'); if (!fr) return;
    const r = S.r, code = assembled();
    const baseCss = 'body{font-family:system-ui,sans-serif;margin:14px;color:#1a1a2e} h1{font-size:26px;margin:.2em 0} input,button{font:inherit;padding:4px 8px;margin:4px 0}';
    fr.srcdoc = r.lang === 'html'
      ? `<!doctype html><meta charset="utf-8"><style>${baseCss}</style>${code}`
      : `<!doctype html><meta charset="utf-8"><style>${baseCss} ${r.base || ''}\n${code}</style>${r.html || ''}`;
  }

  /* ---------------- kontrola ---------------- */
  function check() {
    if (!S || S.done) return;
    const r = S.r, pl = S.placed.map(p => ({ ...tileOf(p.k), uind: p.ind }));
    S.tries++;
    $$('#placed li').forEach(li => li.classList.remove('wrong', 'right'));
    const mark = (i, msg, sub) => {
      const li = $(`#placed li[data-i="${i}"]`); if (li) li.classList.add('wrong');
      Kit.status($('#status'), 'bad', msg, sub); Kit.sound('fail'); announce(msg.replace(/<[^>]+>/g, '')); goals();
    };
    const di = pl.findIndex(t => t.decoy);
    if (di >= 0) return mark(di, `Řádek ${di + 1} je falešný dílek.`, md(pl[di].why));
    if (!pl.length) { S.tries--; return Kit.status($('#status'), 'warn', 'Zámek je prázdný.', 'Klikni na dílky nahoře a slož z nich kód.'); }
    // porovnání po blocích (řádky se stejnou skupinou smí být v libovolném pořadí)
    let i = 0;
    while (i < r.lines.length) {
      const g = r.lines[i][2];
      let j = i + 1;
      if (g) while (j < r.lines.length && r.lines[j][2] === g) j++;
      const want = r.lines.slice(i, j), got = pl.slice(i, j);
      if (got.length < want.length) {
        const missing = r.lines.length - pl.length;
        return mark(pl.length - 1, `Ještě ${missing === 1 ? 'chybí 1 řádek' : `chybí ${missing} ${missing < 5 ? 'řádky' : 'řádků'}`}.`, 'V dílcích nahoře zbyl správný kus kódu. Falešné dílky tam nech.');
      }
      const ws = want.map(w => w[0]).sort().join('\u0000'), gs = got.map(t => t.t).sort().join('\u0000');
      if (ws !== gs) {
        const bad = got.findIndex(t => !want.some(w => w[0] === t.t));
        return mark(i + Math.max(0, bad), `Řádek ${i + Math.max(0, bad) + 1} je na špatném místě.`, 'Všechno nad ním sedí. Zamysli se, co musí v programu přijít dřív a co potom.');
      }
      if (pyLang(r)) {
        const bi = got.findIndex((t, k) => t.uind !== (want.find(w => w[0] === t.t)[1] || 0));
        if (bi >= 0) return mark(i + bi, `Řádek ${i + bi + 1} má špatné odsazení.`, 'V Pythonu odsazení říká, co patří pod <code>for</code>, <code>if</code> nebo <code>def</code>. Použij šipky ⇤ ⇥.');
      }
      i = j;
    }
    if (pl.length > r.lines.length) return mark(r.lines.length, 'Na konci přebývá řádek.', 'Program už je hotový – poslední dílek vrať mezi rozsypané.');
    win();
  }

  function win() {
    const r = S.r, st = R(r.id);
    S.done = true;
    $$('#placed li').forEach(li => li.classList.add('right'));
    Kit.status($('#status'), 'ok', 'Cvak! Zámek povolil.', 'Dveře se otevírají…');
    $('#lock').classList.add('open');
    Kit.sound('win');
    const con = $('#console');
    if (con && r.out) typeOut(con, r.out);
    const got = [true, S.tries <= 2, S.hints === 0];
    const fresh = got.map((g, k) => g && !st.stars[k]);
    st.stars = st.stars.map((s, k) => s || got[k]);
    st.done = true; st.tries += S.tries; save(); topbar($('#crumb').innerHTML); goals();
    $$('[data-action="map"]', $('#crumb')).forEach(b => b.addEventListener('click', showMap));
    const i = ROOMS.indexOf(r), next = ROOMS[i + 1];
    setTimeout(() => {
      Kit.confetti(['🗝️', '★', '✦'], ['#e9b44c', '#f6d38a', '#9fe0b0', '#ff9fb4']);
      const m = Kit.modal(`<div class="victory">
        <div class="big-stars">${got.map((g, k) => `<i class="${g ? 'on' : ''} ${fresh[k] ? 'new' : ''}" style="animation-delay:${k * .15}s">★</i>`).join('')}</div>
        <h2>Dveře „${esc(r.title)}“ jsou otevřené!</h2>
        <ul class="starlist">
          <li class="${got[0] ? 'ok' : ''}">★ Odemčeno</li>
          <li class="${got[1] ? 'ok' : ''}">★ Nejvýš 2 pokusy <small>(potřeboval(a) jsi ${S.tries})</small></li>
          <li class="${got[2] ? 'ok' : ''}">★ Bez nápovědy <small>(${S.hints ? `použito ${S.hints}` : 'ani jedna'})</small></li>
        </ul>
        <p class="learn">📜 ${md(r.learn)}</p>
        <div class="btn-row center">
          ${next ? `<button class="btn primary big" data-next>Další dveře: ${esc(next.title)} →</button>` : '<button class="btn primary big" data-fin>🏰 Zámek je tvůj!</button>'}
          <button class="btn ghost" data-map>Plán zámku</button>
        </div></div>`, { cls: 'win' });
      const on = (s, fn) => { const b = $(s, m); if (b) b.addEventListener('click', () => { Kit.closeModal(); fn(); }); };
      on('[data-next]', () => openRoom(next.id)); on('[data-fin]', showFinal); on('[data-map]', showMap);
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 200 : 1500);
  }

  function typeOut(el, text) {
    el.innerHTML = '';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = text; return; }
    let n = 0; const t = setInterval(() => { el.textContent = text.slice(0, ++n); if (n >= text.length) clearInterval(t); }, 18);
  }

  /* ---------------- konec ---------------- */
  function showFinal() {
    leave();
    topbar('<button class="link" data-action="map">Plán zámku</button> › Konec');
    const done = ROOMS.filter(r => R(r.id).done).length;
    app.innerHTML = `<section class="screen"><div class="card narrow final-card">
      <div class="big" aria-hidden="true">🏰</div>
      <h1>${done === ROOMS.length ? 'Ráno svítá a zámek je tvůj!' : 'Ještě nejsou otevřené všechny dveře'}</h1>
      <p class="lead">Odemčeno ${done}/${ROOMS.length} dveří a ★ ${stars()}/${MAXS}.</p>
      <p>Složil(a) jsi kód v pěti jazycích: HTML, CSS, Python, PHP a Java. Všimni si, co mají společné – proměnné, podmínky, cykly – a čím se liší: Python odsazuje, PHP má dolary, Java typy a středníky.</p>
      <div class="btn-row center"><button class="btn primary big" data-action="map">Plán zámku</button><button class="btn ghost" id="resetAll">Začít znovu od brány</button></div>
    </div></section>`;
    $$('[data-action="map"]').forEach(b => b.addEventListener('click', showMap));
    $('#resetAll').addEventListener('click', () => Kit.confirm('Smaže se veškerý postup v zámku.', 'Začít znovu', () => { P = { rooms: {}, started: false }; save(); showIntro(); }));
    if (done === ROOMS.length) Kit.confetti(['🏰', '🗝️', '★'], ['#e9b44c', '#f6d38a', '#9fe0b0', '#8fd8ff']);
  }

  /* ---------------- start ---------------- */
  Kit.soundOn = Kit.read('zamekPolyglot.sound', true);
  const sb = $('#soundBtn');
  const paintSound = () => { sb.textContent = Kit.soundOn ? '🔊' : '🔇'; sb.setAttribute('aria-pressed', String(Kit.soundOn)); };
  sb.addEventListener('click', () => { Kit.soundOn = !Kit.soundOn; Kit.write('zamekPolyglot.sound', Kit.soundOn); paintSound(); });
  paintSound();
  $('#homeBtn').addEventListener('click', showIntro);
  $('#mapBtn').addEventListener('click', showMap);
  window.__zamek = { P: () => P, openRoom, showMap, solve: () => { if (!S) return; S.pool = []; S.placed = S.r.lines.map((l, k) => ({ k, ind: l[1] || 0 })); renderPuzzle(); } };
  if (P.started) showMap(); else showIntro();
})();
