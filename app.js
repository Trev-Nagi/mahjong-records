{
const $ = q => document.querySelector(q), app = $('#app'), sheetEl = $('#sheet');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = n => { const r = Math.round(n * 100) / 100; return (r < 0 ? '−' : '') + Math.abs(r).toLocaleString('en'); };
const sgn = n => (n > 0 ? '+' : '') + fmt(n);
const cls = n => (n > 0 ? 'pos' : n < 0 ? 'neg' : '');
const WIND = ['東', '南', '西', '北'], WINDEN = ['East', 'South', 'West', 'North'];
const TYPE = { tw: 'Taiwanese', hk: 'Cantonese' }, TYPEZH = { tw: '台灣牌', hk: '廣東牌' };
const unit = m => (m.type === 'tw' ? 'tokens' : '番');
const day = t => new Date(t).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const copy = x => JSON.parse(JSON.stringify(x));

/* ---------- tiles ---------- */
const PIN = { 1: [[30, 40, 19]], 2: [[30, 22, 11], [30, 58, 11]], 3: [[15, 17, 9], [30, 40, 9], [45, 63, 9]], 4: [[17, 22, 10], [43, 22, 10], [17, 58, 10], [43, 58, 10]], 5: [[15, 18, 9], [45, 18, 9], [30, 40, 9], [15, 62, 9], [45, 62, 9]], 6: [[18, 17, 9], [42, 17, 9], [18, 42, 9], [42, 42, 9], [18, 64, 9], [42, 64, 9]], 7: [[14, 12, 7.5], [30, 20, 7.5], [46, 28, 7.5], [18, 47, 8], [42, 47, 8], [18, 66, 8], [42, 66, 8]], 8: [0, 1, 2, 3].flatMap(r => [[18, 13 + r * 18, 8], [42, 13 + r * 18, 8]]), 9: [0, 1, 2].flatMap(r => [0, 1, 2].map(c => [12 + c * 18, 16 + r * 24, 8])) };
const SOU = { 2: [[30, 22], [30, 58]], 3: [[30, 22], [17, 58], [43, 58]], 4: [[18, 22], [42, 22], [18, 58], [42, 58]], 5: [[14, 22], [46, 22], [30, 40], [14, 58], [46, 58]], 6: [0, 1].flatMap(r => [0, 1, 2].map(c => [13 + c * 17, 22 + r * 36])), 7: [[30, 14]].concat([0, 1].flatMap(r => [0, 1, 2].map(c => [13 + c * 17, 40 + r * 25]))), 8: [0, 1].flatMap(r => [0, 1, 2, 3].map(c => [10 + c * 13.3, 22 + r * 36])), 9: [0, 1, 2].flatMap(r => [0, 1, 2].map(c => [13 + c * 17, 15 + r * 25])) };
const NUMS = '一二三四五六七八九', G = '#1176bc', R = '#d8392b', B = '#1f1a5c'; // blue, red and navy
/* A pointy-top hexagon, the shape of the logo. */
const hex = (x, y, r) => [0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 3 * k - Math.PI / 2; return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const face = {};
function svg(t) {
  if (face[t]) return face[t];
  const n = +t[0], s = t[1]; let x = '';
  const tx = (c, y, size, col, xx = 30) => `<text x="${xx}" y="${y}" font-size="${size}" fill="${col}" text-anchor="middle" font-family="'Noto Serif TC','Songti TC','PMingLiU',serif" font-weight="900">${c}</text>`;
  if (s === 'm') x = tx(NUMS[n - 1], 35, 31, B) + tx('萬', 71, 32, R);
  else if (s === 'p') x = PIN[n].map(([a, b, r], i) => { const c = n === 1 ? R : (n === 5 && i === 2) || (n === 3 && i === 1) || (n >= 6 && n !== 8 && i >= (n === 9 ? 3 : n === 7 ? 3 : 2) && !(n === 9 && i > 5)) ? R : n === 8 ? B : G; return `<polygon points="${hex(a, b, r * 1.1)}" fill="${n === 1 ? B : c}"/><polygon points="${hex(a, b, r * .66)}" fill="#fff"/>${n === 1 ? `<path d="M${a} ${b}L${a} ${b - r * .56}L${a + r * .485} ${b - r * .28}V${b + r * .28}Z" fill="${R}"/><path d="M${a} ${b}L${a} ${b - r * .56}L${a - r * .485} ${b - r * .28}V${b + r * .28}Z" fill="${G}"/><path d="M${a} ${b}L${a + r * .485} ${b + r * .28}L${a} ${b + r * .56}L${a - r * .485} ${b + r * .28}Z" fill="${B}"/>` : `<polygon points="${hex(a, b, r * .34)}" fill="${c}"/>`}`; }).join('');
  else if (s === 's' && n === 1) x = `<path d="M22 66C14 48 18 30 30 24c-2-8 4-14 10-12 5 2 6 7 4 10l6 3-7 2c2 14-2 26-13 34z" fill="${G}"/><path d="M27 60C20 50 22 38 32 32c4 10 2 20-5 28z" fill="${R}"/><circle cx="38" cy="18" r="2" fill="#fff"/><path d="M22 66l-7 6M25 66l1 8M29 63l7 9" stroke="${B}" stroke-width="3" stroke-linecap="round"/>`;
  else if (s === 's') { const h = n < 7 ? 28 : 20, w = n === 8 ? 7 : 8; x = SOU[n].map(([a, b], i) => { const c = (n === 5 && i === 2) || (n === 7 && !i) || (n === 9 && i % 3 === 1) ? R : G; return `<rect x="${a - w / 2}" y="${b - h / 2}" width="${w}" height="${h}" rx="1.6" fill="${c}"/><path d="M${a - w / 2} ${b}h${w}" stroke="#fff" stroke-width="2.4"/>`; }).join(''); }
  else if (t === '7z') x = `<rect x="11" y="13" width="38" height="54" rx="4" fill="none" stroke="${B}" stroke-width="5"/>`;
  else if (s === 'z') x = tx('東南西北中發'[n - 1], 55, 44, n === 5 ? R : n === 6 ? G : B);
  else x = tx((s === 'f' ? '梅蘭菊竹' : '春夏秋冬')[n - 1], 62, 36, s === 'f' ? G : R) + `<text x="11" y="21" font-size="19" font-weight="800" font-family="Figtree,sans-serif" text-anchor="middle" fill="${s === 'f' ? R : B}">${n}</text>`;
  return face[t] = `<svg viewBox="0 0 60 80" aria-hidden="true">${x}</svg>`;
}
const tname = t => t[1] in { m: 1, p: 1, s: 1 } ? t[0] + { m: '萬', p: '筒', s: '索' }[t[1]] : t[1] === 'z' ? '東南西北中發白'[t[0] - 1] : (t[1] === 'f' ? '梅蘭菊竹' : '春夏秋冬')[t[0] - 1];
const tile = (t, a = '', c = '') => a ? `<button class="tile ${c}" ${a} aria-label="${tname(t)}">${svg(t)}</button>` : `<span class="tile ${c}" role="img" aria-label="${tname(t)}">${svg(t)}</span>`;
const byOrder = (a, b) => MJ.IDX[a] - MJ.IDX[b];

/* ---------- storage: on this device at once, then the account ---------- */
const store = { all: {}, dirty: {}, gone: {}, col: null, state: 'wait', busy: {} };
const LS = 'mahjong-book-v1';
/* The standalone build (see standalone/) sets this. It runs without Claude: no account copy, photo reading or Gmail. */
const SOLO = !!window.MAHJONG_SOLO;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function keepLocal() { try { localStorage.setItem(LS, JSON.stringify({ all: store.all, dirty: SOLO ? {} : store.dirty, gone: SOLO ? {} : store.gone })); if (SOLO) setState('solo'); } catch { if (SOLO) { setState('full'); toast('This phone didn’t save that. Back up your matches now.'); } } }
try { const x = JSON.parse(localStorage.getItem(LS) || '{}'); store.all = x.all || {}; store.dirty = x.dirty || {}; store.gone = x.gone || {}; } catch { }
function save(m) { m.rev = (m.rev || 0) + 1; store.all[m.id] = m; store.dirty[m.id] = 1; keepLocal(); push(m.id); }
function remove(id) { delete store.all[id]; delete store.dirty[id]; store.gone[id] = 1; keepLocal(); push(id); }
async function push(id) {
  if (!store.col || store.busy[id]) return;
  store.busy[id] = 1;
  try {
    while (store.dirty[id] || store.gone[id]) {
      if (store.gone[id]) { await store.col.doc(id).delete(); delete store.gone[id]; }
      else { const rev = store.all[id].rev; await store.col.doc(id).set(copy(store.all[id])); if (store.all[id]?.rev === rev) delete store.dirty[id]; }
      keepLocal();
    }
    setState('ok');
  } catch { setState('behind'); }
  delete store.busy[id];
}
function setState(s) { if (store.state === s) return; store.state = s; const e = $('#saveline'); if (e) e.textContent = saveText(); }
const saveText = () => ({ wait: 'Opening your saved matches…', ok: 'Matches are saved to your Claude account.', local: 'Matches are saved on this device only for now.', solo: 'Matches are saved on this phone only. Back them up after each match.', full: 'This phone isn’t saving matches. Back them up now, and turn off Private Browsing.', behind: 'Saved on this device. Your account copy will catch up when you’re back online.' })[store.state];
async function connect() {
  if (SOLO) { navigator.storage?.persist?.().catch(() => { }); return keepLocal(); }
  const timer = setTimeout(() => { if (store.state === 'wait') setState('local'); }, 10000);
  try {
    const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]);
    const uid = await user?.id();
    if (!db || !uid) throw 0;
    const col = db.collection('data/users/' + uid);
    col.onSnapshot(snap => {
      const seen = new Set(); let changed = false;
      for (const d of snap.docs) {
        seen.add(d.id); if (store.gone[d.id]) continue;
        const r = d.data(), l = store.all[d.id];
        if (Array.isArray(r?.games) && Array.isArray(r?.names) && MJ.DEFAULTS[r.type] && (!l || r.rev > l.rev)) { store.all[d.id] = copy(r); delete store.dirty[d.id]; changed = true; }
      }
      if (snap.metadata.fromCache) return;
      clearTimeout(timer);
      for (const id in store.all) if (!seen.has(id) && !store.dirty[id]) { delete store.all[id]; changed = true; }
      keepLocal();
      if (!store.col) { store.col = col; for (const id of [...Object.keys(store.dirty), ...Object.keys(store.gone)]) push(id); }
      if (!Object.keys(store.dirty).length) setState('ok');
      if (changed) { if (S.id && !store.all[S.id]) { S.view = 'home'; S.id = null; } if (S.view !== 'new' && S.view !== 'win') render(); }
    }, () => { clearTimeout(timer); setState('local'); });
  } catch { clearTimeout(timer); setState('local'); }
}
addEventListener('online', () => Object.keys(store.dirty).forEach(push));

/* ---------- state ---------- */
let S = { view: 'home', id: null, form: null, d: null };
let shot = null, reading = null, sheet = null;
const M = () => store.all[S.id];
const go = (view, extra = {}) => { Object.assign(S, { view }, extra); closeSheet(); render(); scrollTo(0, 0); };
let tt; const toast = s => { const e = $('#toast'); e.textContent = s; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, 3600); };
const IC = { back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', dots: '<svg viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="4"/></svg>' };
const bar = (title, back, right = '<span class="icon"></span>') => `<header class="bar"><button class="icon" data-a="${back}" aria-label="Back">${IC.back}</button><h2>${title}</h2>${right}</header>`;

/* ---------- home ---------- */
function home() {
  const list = Object.values(store.all).sort((a, b) => b.at - a.at);
  const live = list.filter(m => !m.end), past = list.filter(m => m.end);
  const row = m => { const r = MJ.replay(m); return `<button class="match" data-a="open" data-id="${esc(m.id)}"><span class="tile">${svg(m.type === 'tw' ? '5z' : '6z')}</span><span><b>${m.names.map(esc).join(', ')}</b><span class="soft">${esc(day(m.at))} · ${TYPE[m.type]} · ${MJ.played(m)} game${MJ.played(m) === 1 ? '' : 's'}</span></span>${m.end ? `<span class="soft num">${esc(m.names[r.totals.indexOf(Math.max(...r.totals))]).slice(0, 14)} ${sgn(Math.max(...r.totals))}</span>` : '<span class="badge">In play</span>'}</button>`; };
  const fan = ['1p', '9m', '5z', '6z', '1s'];
  return `<section class="hero"><div class="fan" aria-hidden="true">${fan.map((t, i) => `<span class="tile" style="transform:translateX(${-50 + (i - 2) * 56}%) translateY(${Math.abs(i - 2) ** 2 * 5}%) rotate(${(i - 2) * 7}deg)">${svg(t)}</span>`).join('')}</div>
  <h1>Mahjong records</h1>
  <button class="btn main wide" data-a="new">Start a new match</button></section>
  ${SOLO && !installed() ? '<p class="note" style="margin:0 12px 14px"><b>Add this to your Home Screen before you start.</b><br>In Safari, tap Share, then Add to Home Screen, and open it from the new icon. Matches recorded in Safari don’t move to the icon by themselves.</p>' : ''}
  <section class="card">${live.length ? `<h2>In play</h2>${live.map(row).join('')}<br>` : ''}
  <h2>Past matches</h2>${past.length ? past.map(row).join('') : '<p class="soft" style="margin-top:8px">Finished matches appear here with the date and the four players.</p>'}</section>
  <p class="save" id="saveline">${saveText()}</p><div class="pad" style="padding-top:0"><button class="link" data-a="rules" data-t="tw" lang="zh-HK">台灣牌計番表</button> <button class="link" data-a="rules" data-t="hk" lang="zh-HK">廣東牌計番表</button><br><button class="link" data-a="backup">Back up or restore matches</button></div>`;
}

/* ---------- new match ---------- */
const stepper = (k, v, lo, hi) => `<div class="step"><button data-a="rule" data-k="${k}" data-v="${Math.max(lo, v - 1)}" aria-label="Less">−</button><b class="num">${v}</b><button data-a="rule" data-k="${k}" data-v="${Math.min(hi, v + 1)}" aria-label="More">+</button></div>`;
const choose = (k, v, opts) => `<div class="row wrap">${opts.map(([x, l]) => `<button class="chip" aria-pressed="${v === x}" data-a="rule" data-k="${k}" data-v='${JSON.stringify(x)}'>${l}</button>`).join('')}</div>`;
function setup() {
  const f = S.form, r = f.rules[f.type];
  return bar('New match', 'home') + `<section class="sec stackv"><h2>Which mahjong?</h2><div class="pick">
  ${['hk', 'tw'].map(t => `<button data-a="type" data-t="${t}" aria-pressed="${f.type === t}"><strong>${TYPE[t]}</strong><span class="soft">${TYPEZH[t]}, ${t === 'tw' ? '16 tiles, tokens' : '13 tiles, 番'}</span></button>`).join('')}</div></section>
  <section class="sec stackv"><h2>Who is playing?</h2><p class="soft">Enter nicknames in turn order. Player 2 sits on player 1’s right and plays next.</p>
  ${f.names.map((n, i) => `<div class="seat"><span>${i + 1}</span><input type="text" id="name${i}" data-n="${i}" maxlength="16" autocomplete="off" placeholder="Player ${i + 1}" aria-label="Player ${i + 1} nickname" value="${esc(n)}"><button class="chip sq" data-a="dealer" data-p="${i}" aria-pressed="${f.dealer === i}" aria-label="Player ${i + 1} starts as dealer">莊</button></div>`).join('')}
  <p class="soft">Tap 莊 beside whoever deals first. Everyone starts at 0.</p></section>
  <section class="sec"><h2>House rules</h2>${f.type === 'tw' ? `
  <div class="set"><div><b>底</b><br><span class="soft">Tokens added to every win</span></div>${stepper('base', r.base, 0, 50)}</div>
  <div class="set"><div><b>斬拉</b><br><span class="soft">The loser may stop the 拉 at 3, 6, 9…</span></div>${choose('cut', r.cut, [[3, 'On'], [0, 'Off']])}</div>
  <div class="set"><div><b>Drawn game 流局</b><br><span class="soft">Dealer stays. Add to 連莊?</span></div>${choose('drawCounts', r.drawCounts, [[true, 'Yes'], [false, 'No']])}</div>` : `
  <div class="set"><div><b>起糊</b><br><span class="soft">Fewest 番 to win</span></div>${stepper('min', r.min, 0, 8)}</div>
  <div class="set"><div><b>爆棚</b><br><span class="soft">Most 番 that count</span></div>${choose('cap', r.cap, [[8, '8'], [10, '10'], [13, '13']])}</div>
  <div class="set"><div><b>On a discard</b><br><span class="soft">Who pays the winner</span></div>${choose('pay', r.pay, [['full', '全銃'], ['half', '半銃']])}</div>
  <p class="soft">全銃: the discarder pays it all. 半銃: the discarder pays half and the other two a quarter each.</p>`}</section>
  <div class="foot"><button class="btn main" data-a="begin">Start match</button></div>`;
}

/* ---------- match table ---------- */
const nm = (m, p) => esc(m.names[p]);
const no = l => (l.g.bonus ? '' : l.n + '. ');
function line(m, l) {
  const g = l.g;
  if (g.kind === 'draw') return 'Drawn game 流局';
  if (g.kind === 'adj') return esc(g.note || 'Adjustment');
  return `${MJ.wins(g).map(w => nm(m, w.winner)).join(' and ')} ${g.from == null ? 'won by 自摸' : 'won off ' + nm(m, g.from)}`;
}
const four = (m, a, f = sgn) => `<div class="four num">${a.map((x, p) => `<div>${nm(m, p)}<b class="${cls(x)}">${f(x)}</b></div>`).join('')}</div>`;
const gList = w => (w.items || []).map(i => `${esc(i.n)}${i.k > 1 ? '×' + i.k : ''} ${i.v * i.k}`).join('、');
function settledText(m, l) {
  return [...l.pulls.filter(p => p.n > 1).map(p => `${nm(m, p.L)} 拉${p.n}${MJ.wins(l.g).length > 1 ? ' to ' + nm(m, p.C) : ''}: ${fmt(p.was)} × 1.5, rounded up, + ${fmt(p.add)} = ${fmt(p.amt)}`),
    ...l.settled.map(s => s.half ? `${nm(m, s.L)} won it back, so ${fmt(s.was)} is cut in half (踢半) and ${nm(m, s.L)} pays ${nm(m, s.C)} ${fmt(s.amt)}` : `${nm(m, s.L)} pays ${nm(m, s.C)} ${fmt(s.amt)}${s.why === 'cut' ? ' (斬拉)' : ''}`)];
}
function duesText(m, l) {
  return l.dues.map(d => `${nm(m, d.p)}${MJ.wins(l.g).length > 1 ? ' to ' + nm(m, d.C) : ''}: ` + (m.type === 'tw' ? `底 ${d.base} + ${fmt(d.tokens)}${d.dealer ? ` + 莊 ${d.dealer}` : ''} = ${fmt(d.amt)}` : `pays ${fmt(d.amt)}`));
}
function handView(h) {
  if (!h) return '';
  const o = (h.open || []).map(s => `<div class="grp open">${MJ.parseSet(s).map(t => tile(t)).join('')}<span>Open</span></div>`).join('');
  const w = h.win; let marked = false;
  const c = (h.hand || []).slice().sort(byOrder).map(t => { const k = t === w && !marked; if (k) marked = true; return tile(t, '', k ? 'win' : ''); }).join('');
  const f = (h.flowers || []).map(t => tile(t)).join('');
  return `<div class="hand" style="--w:26px">${o}${c ? `<div class="grp wrap">${c}</div>` : ''}${f ? `<div class="grp">${f}</div>` : ''}</div>`;
}
function history(m, r) {
  let out = '', key = '';
  const groups = [];
  for (const l of r.logs) { const k = l.lap + '-' + l.round; if (k !== key) { groups.push({ l, games: [] }); key = k; } groups.at(-1).games.push(l); }
  for (const g of groups.reverse()) {
    const sum = [0, 0, 0, 0]; g.games.forEach(l => l.delta.forEach((d, i) => { sum[i] += d; }));
    out += `<div class="quan"><h2>${WIND[g.l.round]}圈${g.l.lap ? ` (${g.l.lap + 1})` : ''}</h2><span class="soft">${WINDEN[g.l.round]} round, ${(k => `${k} game${k === 1 ? '' : 's'}`)(g.games.filter(l => !l.g.bonus).length)}</span></div>
    ${g.games.length > 1 ? `<div class="note">${four(m, sum)}</div>` : ''}` + g.games.slice().reverse().map(l => `<details class="game"><summary><span class="top"><b>${no(l)}${line(m, l)}</b><span class="soft num" style="white-space:nowrap">${l.g.kind === 'win' ? MJ.wins(l.g).map(w => fmt(w.tokens)).join(' + ') + ' ' + unit(m) : ''}</span></span>${four(m, l.delta)}</summary><div class="more">
    ${MJ.wins(l.g).map((w, i, a) => (a.length > 1 ? `<b>${nm(m, w.winner)}, ${fmt(w.tokens)} ${unit(m)}</b>` : '') + handView(w.hand) + (gList(w) ? `<p>${gList(w)}</p>` : '')).join('')}<p class="soft">莊 ${nm(m, l.dealer)}${l.streak ? `, 連${l.streak}` : ''}. ${[...duesText(m, l), ...settledText(m, l)].join('. ')}</p><p class="soft num">Balance after: ${l.after.map((x, p) => nm(m, p) + ' ' + fmt(x)).join(', ')}</p></div></details>`).join('');
  }
  return out;
}
function match() {
  const m = M(), r = MJ.replay(m), s = r.s;
  const area = ['b', 'r', 't', 'l'], open = Object.entries(s.debts);
  return bar(`${TYPE[m.type]} ${TYPEZH[m.type]}`, 'home', `<button class="icon" data-a="menu" aria-label="Match menu">${IC.dots}</button>`) + `
  <section class="table"><div class="board">${[0, 1, 2, 3].map(p => `<div class="pl" style="grid-area:${area[p]}"><span class="nm">${nm(m, p)}</span><span class="bal num">${fmt(r.totals[p])}</span>${p === s.dealer ? `<span class="zh">莊${s.streak ? ' 連' + s.streak : ''}</span>` : `<span class="wd">${WIND[MJ.seatOf(s, p)]}</span>`}</div>`).join('')}
  <div class="mid">${tile((r.round + 1) + 'z')}<b>${WIND[r.round]}圈</b><span>Game ${MJ.played(m) + 1}</span></div></div></section>
  <section class="pad stackv" style="padding:0 12px 14px"><button class="btn main wide" data-a="win">Record a win</button><button class="btn wide" data-a="draw">Drawn game 流局</button>${m.type === 'tw' ? `<button class="btn wide" data-a="bonus">${MJ.BONUS.map(b => b[0]).join('、')}</button>` : ''}</section>
  ${open.length ? `<div class="card"><h2 style="margin:8px 0">Open 拉</h2>${open.map(([k, d]) => `<div class="pull"><span>${nm(m, k[0])} owes ${nm(m, k[2])}<br><span class="soft">拉${d.n}. If ${nm(m, k[0])} wins off ${nm(m, k[2])} next, pays ${fmt(Math.floor(d.amt / 2))}</span></span><b class="num">${fmt(d.amt)}</b></div>`).join('')}<p class="soft">Already counted in the balances above.</p></div>` : ''}
  <div class="card">${m.games.length ? history(m, r) : '<p class="soft">No games yet. Record the first win when someone calls 食糊.</p>'}</div>`;
}

/* ---------- record a win ---------- */
const blank = () => ({ winner: null, mode: null, open: [], hand: [], win: null, flowers: [], from: null, self: null, flags: {}, off: [], add: [], manual: 0, msg: '', warn: false, prev: null });
/* Winners entered so far for this discard, first to last. d.prev is the winner entered before d. */
const chain = d => (d ? [...chain(d.prev), d] : []);
function calc(d = S.d) {
  const m = M(), r = MJ.replay(m);
  const ctx = { seat: d.winner == null ? 0 : MJ.seatOf(r.s, d.winner), round: r.round, self: !!d.self, flags: d.flags };
  const sc = d.mode === 'manual' ? { ok: true, items: [{ n: 'Entered by hand', v: d.manual, k: 1 }], total: d.manual } : MJ.score(m.type, d, ctx);
  const items = sc.items.concat(d.add.map(a => ({ ...a, k: 1, added: 1 })));
  const tokens = items.reduce((a, i) => a + (!i.added && d.off.includes(i.n) ? 0 : i.v * i.k), 0);
  return { m, r, sc, items, tokens, ctx };
}
function groups(sc) {
  const d = S.d, left = d.hand.map((t, i) => ({ t, i })).sort((a, b) => byOrder(a.t, b.t) || a.i - b.i), out = [];
  const take = t => left.splice(left.findIndex(x => x.t === t), 1)[0];
  if (sc.ok && sc.split) {
    const sets = sc.split.sets.map(MJ.setTiles).concat([[MJ.ORDER[sc.split.eye], MJ.ORDER[sc.split.eye]]]);
    sets.forEach((s, k) => out.push({ tiles: s.map(take), label: k === sets.length - 1 ? 'Eyes 眼' : s.length === 4 ? '暗槓' : 'In hand' }));
  }
  if (left.length) out.push({ tiles: left, label: '', loose: true });
  return out;
}
function win() {
  const d = S.d, { m, r, sc, items, tokens } = calc(), S2 = MJ.setsNeeded(m.type) * 3 + 2, tw = m.type === 'tw';
  const before = chain(d.prev), taken = before.map(x => x.winner), from = before[0]?.from;
  let h = bar(before.length ? 'Another winner' : 'Record a win', 'match') + `<section class="sec"><h2>${before.length ? `Who else won off ${nm(m, from)}?` : 'Who won?'}</h2>${before.length ? `<p class="note" style="margin-bottom:12px">${before.map(x => `${nm(m, x.winner)}: ${fmt(calc(x).tokens)} ${unit(m)}`).join('<br>')}<br><button class="link" data-a="dropwin">Go back to ${nm(m, taken.at(-1))}’s hand</button></p>` : ''}<div class="g4">${[0, 1, 2, 3].filter(p => !before.length || (p !== from && !taken.includes(p))).map(p => `<button class="chip" data-a="who" data-p="${p}" aria-pressed="${d.winner === p}">${nm(m, p)} <small>${p === r.s.dealer ? '莊' : WIND[MJ.seatOf(r.s, p)]}</small></button>`).join('')}</div>${before.length ? '' : '<p class="soft" style="margin-top:12px">Two winners on one discard (雙響)? Enter one hand first, then add the other.</p>'}</section>`;
  if (d.winner == null) return h;
  h += `<section class="sec stackv" id="s-tiles"><h2>${nm(m, d.winner)}’s winning tiles</h2>`;
  if (shot) h += `<img class="shot" src="${shot.url}" alt="Your photo of the winning hand">`;
  if (reading) h += `<p class="note" role="status">Reading the tiles… this usually takes under a minute. <button class="link" data-a="stopread">Stop</button></p>`;
  else if (SOLO) h += d.mode ? '' : '<button class="btn felt wide" data-a="keys">Tap in the winning tiles</button>';
  else h += `<button class="btn ${shot || d.hand.length ? '' : 'felt'} wide" data-a="photo">${shot ? 'Use another photo' : 'Take or upload a photo'}</button>`;
  if (!SOLO && !shot && !reading && !d.mode) h += '<p class="soft">Set the winning tile apart on its own, and put any 碰, 上 or 明槓 sets beside the flowers.</p>';
  if (d.msg) h += `<p class="note ${d.warn ? 'warn' : ''}">${esc(d.msg)}${shot && !reading ? ' <button class="link" data-a="reread">Read it again, more carefully</button>' : ''}</p>`;
  if (!d.mode && !reading) h += `<div class="row wrap">${SOLO ? '' : '<button class="chip" data-a="keys">Tap tiles in</button>'}<button class="chip" data-a="manual">Type the ${unit(m)}</button><button class="chip" data-a="sample">Try a sample hand</button></div>`;
  if (d.mode === 'tiles') {
    const n = d.hand.length + d.open.reduce((a, s) => a + s.length / 2, 0);
    h += `<div class="hand">${d.open.map((s, k) => `<div class="grp open">${MJ.parseSet(s).map((t, j) => tile(t, `data-a="tile" data-o="${k}" data-i="${j}"`)).join('')}<span>${s.length > 7 ? '明槓' : 'Open 碰/上'}</span></div>`).join('')}
    ${(() => { let used = false; return groups(sc).map(g => `<div class="grp ${g.loose ? 'wrap' : ''}">${g.tiles.map(x => { const w = !used && x.t === d.win; if (w) used = true; return tile(x.t, `data-a="tile" data-i="${x.i}"`, w ? 'win' : ''); }).join('')}<span>${g.label}</span></div>`).join(''); })()}
    ${d.flowers.length ? `<div class="grp">${d.flowers.map((t, i) => tile(t, `data-a="tile" data-f="${i}"`)).join('')}<span>Flowers 花</span></div>` : ''}</div>
    ${sc.ok ? `<p class="soft">Tap a tile to change it, mark the winning tile, or mark its set as open.${d.win || !tw || !d.hand.length ? '' : ' <b>Mark the winning tile</b> so 獨獨, 對碰 and 暗刻 count properly.'}</p>` : `<p class="note warn">${n < S2 ? `${n} of ${S2} tiles so far (each kong adds one). Flowers don’t count.` : `These ${n} tiles don’t make a winning hand. Check each one against the table, or add the patterns yourself below.`}</p>`}
    <div class="row wrap"><button class="chip" data-a="keys">Add tiles</button><button class="chip" data-a="clear">Clear</button></div>`;
  }
  if (d.mode === 'manual') h += `<label class="stackv"><span>${tw ? 'Tokens, without 底 or 莊' : '番'}</span><input type="number" id="manual" inputmode="numeric" min="0" value="${d.manual || ''}"></label><button class="link" data-a="usetiles">Use tiles instead</button>`;
  h += '</section>';
  if (!d.mode || reading) return h;
  const usable = sc.ok || d.add.length;
  h += `<section class="sec stackv" id="s-count"><h2>Count</h2><div>${items.map((i, k) => { const off = !i.added && d.off.includes(i.n); return `<div class="item ${off ? 'off' : ''}"><span>${esc(i.n)}${i.k > 1 ? ' × ' + i.k : ''}</span><b class="num">${fmt(i.v * i.k)}</b>${d.mode === 'manual' && !i.added ? '<span class="icon"></span>' : `<button class="icon" data-a="${i.added ? 'unadd' : 'off'}" data-k="${i.added ? k - sc.items.length : esc(i.n)}" aria-label="${off ? 'Put back' : 'Remove'} ${esc(i.n)}">${off ? '↺' : IC.x}</button>`}</div>`; }).join('')}<div class="total"><span>${tw ? 'Tokens' : '番'}</span><span class="num" id="tok">${fmt(tokens)}</span></div></div>
  <button class="chip" data-a="addpat">Add a pattern</button>
  ${!tw && usable && tokens < m.rules.min ? `<p class="note warn">Below your ${m.rules.min} 番 minimum. You can still record it.</p>` : ''}</section>`;
  if (!usable) return h;
  if (!before.length || d.mode === 'tiles') h += before.length ? '<section class="sec stackv" id="s-how">' : `<section class="sec stackv" id="s-how"><h2>How did ${nm(m, d.winner)} win?</h2><button class="chip sq" data-a="from" data-p="-1" aria-pressed="${d.self === true}">自摸, drew it themselves</button><p class="soft">Or who discarded the winning tile?</p>
  <div class="g4">${[0, 1, 2, 3].filter(p => p !== d.winner).map(p => `<button class="chip" data-a="from" data-p="${p}" aria-pressed="${d.self === false && d.from === p}">${nm(m, p)}</button>`).join('')}</div>`;
  if (d.self != null && d.mode === 'tiles') h += `<p class="soft">Anything special? Tap if it applies.</p><div class="row wrap">${MJ.FLAGS[m.type].filter(f => !f[3] || (f[3] === 's') === d.self).map(f => `<button class="chip" data-a="flag" data-k="${f[0]}" aria-pressed="${!!d.flags[f[0]]}" title="${f[2]}">${f[1]}</button>`).join('')}</div>`;
  if (!before.length || d.mode === 'tiles') h += '</section>';
  if (d.self == null) return h;
  const all = [...before.map(x => [x, calc(x).tokens]), [d, tokens]], due = all.flatMap(([x, t]) => MJ.dues(m, r.s, { winner: x.winner, from: d.self ? null : d.from, tokens: t }).map(y => ({ ...y, C: x.winner })));
  h += `<section class="sec" id="s-pay"><h2>This game</h2>${due.map(x => `<div class="pull"><span>${nm(m, x.p)} pays${all.length > 1 ? ' ' + nm(m, x.C) : ''}${tw ? `<br><span class="soft">底 ${x.base} + ${fmt(x.tokens)}${x.dealer ? ` + 莊${r.s.streak ? ' 連' + r.s.streak : ''} ${x.dealer}` : ''}</span>` : ''}</span><b class="num big">${fmt(x.amt)}</b></div>`).join('')}${!d.self && all.length < 3 ? '<button class="btn wide" data-a="addwin" style="margin-top:10px">Someone else won on this tile too (雙響)</button>' : ''}</section>
  <div class="foot"><button class="btn main" data-a="savewin">Save game</button></div>`;
  return h;
}

/* ---------- finished match ---------- */
function done() {
  const m = M(), r = MJ.replay(m), order = [0, 1, 2, 3].sort((a, b) => r.totals[b] - r.totals[a]);
  return bar(esc(day(m.at)), 'home', `<button class="icon" data-a="menu" aria-label="Match menu">${IC.dots}</button>`) + `<section class="table" style="padding:22px 18px"><h1 style="font-size:34px">Final result</h1><p style="color:var(--feltsoft);margin:6px 0 14px">${TYPE[m.type]} ${TYPEZH[m.type]}, ${MJ.played(m)} games</p><div class="podium num">${order.map(p => `<div><span>${nm(m, p)}</span><b>${sgn(r.totals[p])}</b></div>`).join('')}</div></section>
  <section class="card stackv"><h2>Send the results</h2><p class="soft">Everyone gets a PDF of the final result and every game.</p>
  ${[0, 1, 2, 3].map(p => `<label><span class="soft">${nm(m, p)}</span><input type="email" id="mail${p}" data-m="${p}" autocomplete="off" autocapitalize="off" placeholder="Email address" value="${esc((m.emails || [])[p] || '')}"></label>`).join('')}
  ${SOLO ? '' : `<h3 style="margin-top:8px">Send from</h3><div class="g4"><button class="chip" data-a="way" data-k="gmail" aria-pressed="${sendWay === 'gmail'}">Connected Gmail</button><button class="chip" data-a="way" data-k="app" aria-pressed="${sendWay === 'app'}">Another email</button></div>`}
  <p class="soft">${sendWay === 'gmail' ? 'Sent straight away from the Gmail account connected to Claude.' : 'Opens the PDF for sharing. Choose Mail, Gmail or Outlook, then pick the From address there. The players’ addresses are copied, ready to paste into To.'}</p>
  ${sendWay === 'gmail' ? '<button class="btn main wide" data-a="mail">Email the PDF</button><button class="btn wide" data-a="pdf">Save the PDF</button>' : '<button class="btn main wide" data-a="share">Copy addresses and share the PDF</button>'}<p class="note" id="mailmsg" role="status" hidden></p><button class="btn wide" data-a="home">Back to home</button></section>
  <section class="card">${history(m, r)}</section>`;
}
function render() {
  if (S.id && !M() && S.view !== 'home' && S.view !== 'new') S.view = 'home';
  app.innerHTML = { home, new: setup, match, win, done }[S.view]();
}

/* ---------- sheets ---------- */
function openSheet(title, html) { sheet = title; sheetEl.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="shead"><h2>${esc(title)}</h2><button class="icon" data-a="close" aria-label="Close">${IC.x}</button></div>${html}</div>`; sheetEl.hidden = false; }
function closeSheet() { sheetEl.hidden = true; sheetEl.innerHTML = ''; sheet = null; }
const KEYROWS = [...'mps'].map(s => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => n + s)).concat([[1, 2, 3, 4, 5, 6, 7].map(n => n + 'z'), MJ.FLOWERS]);
const keysHtml = a => KEYROWS.map(r => `<div class="keys" style="margin-bottom:8px">${r.map(t => tile(t, `data-a="${a}" data-t="${t}"`)).join('')}</div>`).join('');
function keySheet() { const d = S.d; openSheet('Add tiles', `<p class="soft" id="kc" style="margin-bottom:12px"></p>${keysHtml('key')}<div class="row" style="margin-top:12px"><button class="btn" data-a="unkey">Undo</button><button class="btn main grow" data-a="close">Done</button></div>`); countKeys(); }
function countKeys() { const d = S.d, n = d.hand.length + d.open.reduce((a, s) => a + s.length / 2, 0), t = MJ.setsNeeded(M().type) * 3 + 2; $('#kc').textContent = `${n} of ${t} tiles, ${d.flowers.length} flowers. ${d.hand.slice(-6).map(tname).join(' ')}`; }
let sel = null;
function tileSheet() {
  const d = S.d, t = sel.o != null ? MJ.parseSet(d.open[sel.o])[sel.i] : sel.f != null ? d.flowers[sel.f] : d.hand[sel.i];
  let b = '';
  if (sel.o != null) b = `<button class="btn wide" data-a="shut">This set was concealed (暗)</button>`;
  else if (sel.f == null) {
    b = `<button class="btn main wide" data-a="iswin">This is the winning tile</button>`;
    const g = groups(calc().sc).find(g => !g.loose && g.tiles.some(x => x.i === sel.i));
    if (g && g.tiles.length > 2) b += `<button class="btn wide" data-a="opened">This set is open (碰, 上 or 明槓)</button>`;
  }
  openSheet(tname(t), `<div class="stackv"><div class="row"><span style="--w:64px">${tile(t)}</span><div class="stackv grow">${b}<button class="btn wide" data-a="deltile">Remove it</button></div></div><p class="soft">Read wrong? Tap what it should be.</p><div>${keysHtml('swap')}</div></div>`);
}
function setHand(d, r) { Object.assign(d, { mode: 'tiles', off: [] }, r); if (!d.hand.includes(d.win)) d.win = null; }
function chartHtml(type, pick) { return MJ.chart(type).map(([g, l]) => `<h3 style="margin:16px 0 4px">${g}</h3>${l.map(([n, v]) => pick ? `<button class="match" style="grid-template-columns:1fr auto;min-height:46px;padding:8px 0" data-a="pat" data-n="${n}"><span>${n}</span><b class="num">${v}</b></button>` : `<div class="item"><span>${n}</span><b class="num">${v}</b></div>`).join('')}`).join(''); }
const RULES = {
  tw: `<div class="stackv" lang="zh-HK"><p>番數以你提供的計番表為準。每位付款者付底 + 番數。莊家食胡或付款時，另加莊 1，每連一莊再加 2。</p>
  <p><b>拉：</b>輸了先記數，不即時付。再輸給同一贏家時，舊數乘 1.5（小數向上取整），再加今鋪。拉到 3、6、9 口時，輸家可選擇斬拉，即時全數付清。</p>
  <p><b>踢半：</b>被拉的一家自摸，或食對方出銃，舊數只需付一半（小數向下取整）。如由其他人食胡，或被拉的一家食了別家出銃，舊數全數付清。</p>
  <p><b>一炮雙響：</b>兩家同時食同一隻牌，出銃者分別付給兩位贏家。其中一位贏家是莊家就連莊，否則過莊。贏家之間原有的拉數即時全數付清，出銃者欠贏家的拉數就繼續。</p>
  <p><b>即時收錢：</b>暗摃和枱花向其他三家每家收 5，草花每家收 2。即時計入結餘，不影響莊家和拉數，也不當作一鋪。</p>
  <p><b>表上沒有列明的情況，計法如下：</b>大牌型取代它包含的小牌型，例如計大三元就不另計中發白刻子。刻子同時是門風和圈風，正風計兩次。假獨是牌形只等一隻，但實際上還有其他牌可以食胡。間間胡是五副暗刻並自摸。缺一門要全副牌沒有字牌，並且不另計無字。同順四、同順五不另計般高和相逢。混么的嚦咕嚦咕兩樣都計。雞胡是食出銃，而且全副牌只有一番；自摸或已叮牌不算。儲存前可以刪去或加入任何一項。</p></div>`,
  hk: `<div class="stackv" lang="zh-HK"><p>番數參考香港常用的計番表。番數換算分數：1 番 2 分、2 番 4 分、3 番 8 分、4 番 16 分、5 番 24 分、6 番 32 分、7 番 48 分、8 番 64 分、9 番 96 分、10 番 128 分、11 番 192 分、12 番 256 分、13 番 384 分。自摸時三家各付一半。</p><p>小三元和大三元另加中發白刻子的番數，合共 5 番和 8 番。爆棚牌型不另加其他番。</p><p><b>一炮雙響：</b>兩副牌分開計算，各按平時的付款方式找數。其中一位贏家是莊家就連莊，否則過莊。</p></div>`,
};

/* ---------- photo reading ---------- */
let ask = null; const askReady = (window.claude?.use('sample') ?? Promise.resolve(null)).then(x => (ask = x)).catch(() => null);
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image();
  try { await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; }); } catch { URL.revokeObjectURL(url); throw { code: 'image_rejected' }; }
  const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); return { blob, url: URL.createObjectURL(blob) };
}
const PROMPT = type => `The photo shows the winning hand of one player in ${type === 'tw' ? 'Hong Kong style Taiwanese (16-tile) mahjong. A complete hand is 17 tiles: five sets and a pair' : 'Cantonese mahjong. A complete hand is 14 tiles: four sets and a pair'}. Every kong (four of the same tile) adds one tile. Flower tiles are extra.
Identify every tile, one at a time, row by row and left to right. Tiles may be sideways or upside down.
Codes: 1m-9m characters 萬; 1p-9p circles 筒; 1s-9s bamboo 索 (1s is the bird); 1z 東, 2z 南, 3z 西, 4z 北, 5z 中 (red), 6z 發 (green), 7z 白 (blank or a blue frame).
Flowers: 1f 梅, 2f 蘭, 3f 菊, 4f 竹, 1g 春, 2g 夏, 3g 秋, 4g 冬. If a picture is unclear, use the number printed on the tile.
Count the circles and bamboo sticks carefully: 6p, 7p, 8p, 9p and 6s, 7s, 8s, 9s are easily confused. No tile appears more than four times. Do not change a tile to make the hand work: report what you see.
How this player lays out the photo:
- The main group is the concealed hand. Put it in "hand".
- Exactly one tile sits apart from everything else, on its own. It is the winning tile. Put its code in "win" AND include it once in "hand". A flower is never the winning tile. If no single tile is apart, use null; do not guess.
- Sets of 3 or 4 tiles placed next to the flower tiles are open (碰, 上 or 明槓: made with another player's discard). Put each one in "open" as its own array. Two or more open sets may sit side by side: split them into sets. If no tiles are next to the flowers and no set is laid out separately, "open" is empty.
- A kong with some tiles face down is concealed: put four copies in "hand", even if it is beside the flowers.
"unsure" lists codes you are not certain of.
Reply with only JSON in this shape: {"open":[["5z","5z","5z"]],"hand":["1m","2m","3m"],"flowers":["1f"],"win":"3m","unsure":["7p"]}
If there are no mahjong tiles in the photo, reply {"open":[],"hand":[],"flowers":[],"win":null,"unsure":[]}`;
async function readPhoto(careful) {
  const d = S.d, mine = reading = new AbortController(), type = M().type; d.msg = ''; d.warn = false; render();
  const fail = s => { d.msg = s; d.warn = true; };
  try {
    const s = ask || await askReady;
    const lim = s && await s.limits().catch(() => null);
    if (!lim?.images) { fail('Photo reading isn’t available here. Open this page in Claude while signed in, or tap the tiles in.'); }
    else {
      const x = await s.json(PROMPT(type), { images: shot.blob, modelTier: careful ? 'complex' : 'default', signal: mine.signal, cache: !careful });
      const arr = a => (Array.isArray(a) ? a : []), open = [], loose = [];
      for (const g of arr(x?.open)) { const t = arr(g).filter(MJ.isTile); if (MJ.readSet(t)) open.push(t.slice().sort(byOrder).join('')); else loose.push(...t); }
      const flat = [...arr(x?.hand), ...arr(x?.open).flat()].filter(MJ.isFlower), fl = [...new Set([...arr(x?.flowers).filter(MJ.isFlower), ...flat])];
      const hand = arr(x?.hand).filter(MJ.isTile).concat(loose);
      if (MJ.isTile(x?.win)) {
        // The winning tile must be in the hand, once. Add it if it was reported only on its own.
        if (!hand.includes(x.win) || (!MJ.score(type, { open, hand }, {}).ok && MJ.score(type, { open, hand: [...hand, x.win] }, {}).ok)) hand.push(x.win);
      }
      if (!hand.length && !open.length && !fl.length) fail('No tiles found in that photo. Try again from straight above, in good light.');
      else {
        setHand(d, { open, hand, flowers: fl, win: hand.includes(x.win) ? x.win : null });
        const un = arr(x.unsure).filter(t => MJ.isTile(t) || MJ.isFlower(t)).map(tname);
        d.msg = [d.win ? `Winning tile: ${tname(d.win)}.` : 'I couldn’t see one tile set apart, so tap the winning tile below.', open.length ? `Open sets: ${open.length}.` : 'No open sets, so the hand is concealed (門清).', un.length ? `Please check these against the table: ${un.join(', ')}.` : 'Check the tiles below match the table.'].join(' ');
      }
    }
  } catch (e) {
    const c = e?.code;
    if (c !== 'cancelled') fail({ not_granted: 'Claude wasn’t given permission to read photos here. Tap the tiles in instead.', rate_limited: 'Claude is at its usage limit right now. Tap the tiles in, or try again later.', image_rejected: 'That photo couldn’t be opened. Try another one.', session_expired: 'Sign in to Claude again, then retry.' }[c] || 'The photo couldn’t be read this time. Try again, or tap the tiles in.');
  }
  if (reading === mine) reading = null;
  if (S.view === 'win' && S.d === d) { render(); $('#s-tiles')?.scrollIntoView({ block: 'start' }); }
}
$('#photo').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f || !S.d) return; try { shot = await shrink(f); readPhoto(false); } catch { S.d.msg = 'That photo couldn’t be opened. Try another one.'; S.d.warn = true; render(); } };

/* ---------- PDF: pages are drawn so Chinese names always print ---------- */
function pages(m) {
  const W = 1000, H = 1414, X = 56, r = MJ.replay(m), out = []; let c, g, y;
  const F = (w, s) => { g.font = `${w} ${s}px Montserrat,Figtree,"PingFang HK","PingFang TC","Noto Sans TC",sans-serif`; };
  const T = (s, x, yy, { w = 400, z = 19, col = '#1d1a48', al = 'left', max = 9999 } = {}) => { F(w, z); g.fillStyle = col; g.textAlign = al; s = String(s); while (g.measureText(s).width > max && s.length > 1) s = s.replace(/…?$/, '').slice(0, -1) + '…'; g.fillText(s, x, yy); };
  const wrap = (s, max, z) => { F(400, z); const l = ['']; for (const w of s.split(/(?<=[、 ])/)) { if (g.measureText(l.at(-1) + w).width > max && l.at(-1)) l.push(''); l[l.length - 1] += w; } return l; };
  const add = () => { c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); out.push(c); y = 60; };
  const col = p => 560 + p * 106 + 60, line = (yy, k = '#dde2f0') => { g.fillStyle = k; g.fillRect(X, yy, W - X * 2, 1.5); };
  const head = () => { m.names.forEach((n, p) => T(n, col(p), y, { w: 700, z: 17, al: 'right', max: 98 })); y += 12; line(y, '#1d1a48'); y += 8; };
  add(); g.fillStyle = '#000048'; g.fillRect(0, 0, W, 330);
  g.save(); g.beginPath(); g.rect(0, 0, W, 330); g.clip();
  for (const [x, yy, r0, c0] of [[620, 200, 520, '10,79,208'], [980, 90, 430, '0,120,190'], [1040, 150, 230, '18,165,210']]) { const q = g.createRadialGradient(x, yy, 0, x, yy, r0); q.addColorStop(0, `rgba(${c0},.95)`); q.addColorStop(1, `rgba(${c0},0)`); g.fillStyle = q; g.fillRect(0, 0, W, 330); }
  g.restore();
  T('Mahjong results', X, 84, { w: 800, z: 46, col: '#fff' });
  T(`${day(m.at)}   ${TYPE[m.type]} ${TYPEZH[m.type]}   ${MJ.played(m)} games`, X, 124, { z: 21, col: '#dbe8fc' });
  [0, 1, 2, 3].sort((a, b) => r.totals[b] - r.totals[a]).forEach((p, i) => { const x = X + i * 224; T(m.names[p], x, 208, { w: 600, z: 24, col: '#fff', max: 206 }); T(sgn(r.totals[p]), x, 268, { w: 800, z: 52, col: '#fff', max: 210 }); });
  T(m.type === 'tw' ? `底 ${m.rules.base}, 莊 1 + 連莊 × 2, 拉 × 1.5${m.rules.cut ? ', 斬拉 at 3, 6, 9' : ''}` : `${m.rules.min} 番 minimum, ${m.rules.cap} 番 cap, ${m.rules.pay === 'full' ? '全銃' : '半銃'}`, X, 370, { z: 18, col: '#5b5f82' });
  y = 420; let key = '';
  for (const l of r.logs) {
    const det = MJ.wins(l.g).flatMap((w, i, a) => wrap(`${a.length > 1 ? m.names[w.winner] + ', ' : ''}${fmt(w.tokens)} ${unit(m)}${w.items?.length ? ': ' + w.items.map(i => i.n + (i.k > 1 ? '×' + i.k : '') + ' ' + i.v * i.k).join('、') : ''}`, 490, 15));
    const k = l.lap + '-' + l.round, h = 40 + det.length * 21, fresh = k !== key;
    if (y + h + (fresh ? 74 : 0) > H - 70) { add(); if (!fresh) head(); }
    if (fresh) { key = k; y += 30; T(`${WIND[l.round]}圈${l.lap ? ` (${l.lap + 1})` : ''}  ${WINDEN[l.round]} round`, X, y, { w: 800, z: 23 }); head(); }
    const g0 = l.g, txt = g0.kind === 'win' ? `${MJ.wins(g0).map(w => m.names[w.winner]).join(' and ')} ${g0.from == null ? '自摸' : 'won off ' + m.names[g0.from]}` : g0.kind === 'draw' ? 'Drawn game 流局' : g0.note || 'Adjustment';
    T(`${no(l)}${txt}`, X, y + 22, { w: 600, z: 18, max: 490 });
    l.delta.forEach((d, p) => T(d ? sgn(d) : '0', col(p), y + 22, { w: 600, z: 18, al: 'right', col: d > 0 ? '#0d69aa' : d < 0 ? '#c22f22' : '#9a9fbb' }));
    det.forEach((s, i) => T(s, X, y + 44 + i * 21, { z: 15, col: '#5b5f82' }));
    y += h; line(y - 4);
  }
  if (y > H - 110) { add(); head(); }
  T('Final balance', X, y + 34, { w: 800, z: 21 }); r.totals.forEach((d, p) => T(sgn(d), col(p), y + 34, { w: 800, z: 21, al: 'right' }));
  out.forEach((p, i) => { g = p.getContext('2d'); T(`Page ${i + 1} of ${out.length}`, W - X, H - 30, { z: 14, col: '#5b5f82', al: 'right' }); });
  return out;
}
async function pdf(m) {
  await document.fonts.ready;
  const cs = pages(m), enc = new TextEncoder(), parts = [], at = []; let len = 0;
  const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, f) => { at[n] = len; put(n + ' 0 obj\n'); f(); put('\nendobj\n'); };
  put('%P' + 'DF-1.4\n');
  obj(1, () => put('<</Type/Catalog/Pages 2 0 R>>'));
  obj(2, () => put(`<</Type/Pages/Count ${cs.length}/Kids[${cs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`));
  for (let i = 0; i < cs.length; i++) {
    const n = 3 + i * 3, blob = await new Promise(r => cs[i].toBlob(r, 'image/jpeg', .8)), j = new Uint8Array(await blob.arrayBuffer()), s = 'q 595 0 0 841.4 0 0 cm /I Do Q';
    obj(n, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 841.4]/Resources<</XObject<</I ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`));
    obj(n + 1, () => { put(`<</Type/XObject/Subtype/Image/Width ${cs[i].width}/Height ${cs[i].height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`); put(j); put('\nendstream'); });
    obj(n + 2, () => put(`<</Length ${s.length}>>stream\n${s}\nendstream`));
  }
  const x = len, N = at.length;
  put(`xref\n0 ${N}\n0000000000 65535 f \n${at.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  const all = new Uint8Array(len); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } return all;
}
const pdfName = m => { const d = new Date(m.at); return `Mahjong ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.pdf`; };
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const say = s => { const e = $('#mailmsg'); if (e) { e.hidden = false; e.textContent = s; } };
let sendWay = SOLO ? 'app' : 'gmail'; try { if (localStorage.getItem('mahjong-send') === 'app') sendWay = 'app'; } catch { }
function addresses() {
  const to = [...new Set([0, 1, 2, 3].map(p => $('#mail' + p).value.trim()).filter(Boolean))];
  if (!to.length) return say('Add at least one email address first.');
  const bad = to.find(a => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a)); if (bad) return say(`${bad} doesn’t look like an email address.`);
  return to;
}
/* Give a file to the person: Claude's own save dialog, or the phone's share sheet when standalone.
   Safari only opens the share sheet straight after a tap, so if making the file took too long, hold it for a second tap. */
let held = null;
async function handOver(filename, data) {
  if (!SOLO) { const dl = await window.claude?.use('downloads'); if (!dl) throw 0; return dl.save({ filename, data }); }
  const file = new File([data], filename, { type: data.type });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch (e) { throw { code: e.name === 'AbortError' ? 'declined' : e.name === 'NotAllowedError' ? 'tap' : 'failed' }; }
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
}
/* Any other account: hand the PDF to the phone's own share sheet, where the person picks the app and the From address. */
async function shareMail(btn) {
  const m = M(), to = addresses(); if (!to) return;
  btn.disabled = true;
  let copied = false; const copying = navigator.clipboard?.writeText(to.join(', ')).then(() => { copied = true; }, () => { });
  say('Making the PDF…');
  try {
    const key = m.id + ':' + m.rev, data = held?.key === key ? held.data : new Blob([await pdf(m)], { type: 'application/pdf' });
    held = { key, data }; if (!SOLO) await copying;
    await handOver(pdfName(m), data); await copying;
    say(`The PDF is ready to attach. ${copied ? 'Paste these addresses into To' : 'Send it to'}: ${to.join(', ')}. Nothing is sent until you press Send in your email app.`);
  } catch (e) { say(e?.code === 'declined' ? 'Cancelled. Nothing was sent.' : e?.code === 'tap' ? 'The PDF is ready. Tap the button once more to share it.' : SOLO ? 'The PDF couldn’t be shared. Try again.' : 'This view can’t share files. Open the page in the Claude app and try again.'); }
  btn.disabled = false;
}
async function sendMail(btn) {
  const m = M(), to = addresses(); if (!to) return;
  btn.disabled = true; say('Making the PDF and sending it…');
  try {
    const mcp = await window.claude?.use('mcp'); if (!mcp) throw { code: 'server_not_connected' };
    const r = MJ.replay(m), body = `Mahjong results, ${day(m.at)} (${TYPE[m.type]}, ${MJ.played(m)} games)\n\n${[0, 1, 2, 3].sort((a, b) => r.totals[b] - r.totals[a]).map(p => `${m.names[p]}: ${sgn(r.totals[p])}`).join('\n')}\n\nEvery game is in the attached PDF.`;
    await mcp.callTool('Gmail', 'send_message', { to, subject: `Mahjong results, ${day(m.at)}`, body, attachments: [{ filename: pdfName(m), mimeType: 'application/pdf', content: b64(await pdf(m)) }] });
    say(`Sent from your connected Gmail to ${to.join(', ')}.`);
  } catch (e) {
    say({ server_not_connected: 'Gmail isn’t connected here. Connect it in Claude’s settings, or choose Another email.', needs_reauth: 'Gmail needs you to sign in again in Claude’s settings. You can also choose Another email.', approval_required: 'The email wasn’t approved, so nothing was sent.', not_granted: 'The email wasn’t approved, so nothing was sent.' }[e?.code] || 'Gmail didn’t confirm the email. Check your Sent folder before trying again, or choose Another email.');
  }
  btn.disabled = false;
}

/* ---------- backup: one file holding every match, readable by both builds ---------- */
const goodMatch = m => {
  try {
    if (!m || typeof m.id !== 'string' || !/^[\w-]{1,64}$/.test(m.id) || !MJ.DEFAULTS[m.type] || !Array.isArray(m.names) || m.names.length !== 4 || !m.names.every(n => typeof n === 'string') || !Array.isArray(m.games) || !Number.isFinite(m.at)) return false;
    const tileOk = t => MJ.isTile(t) || MJ.isFlower(t), all = m.games.filter(g => g.kind === 'win').flatMap(MJ.wins);
    if (!all.every(w => !w.hand || [...w.hand.hand, ...w.hand.flowers, ...w.hand.open.flatMap(MJ.parseSet), ...(w.hand.win ? [w.hand.win] : [])].every(tileOk))) return false;
    const r = MJ.replay(m); return r.totals.every(Number.isFinite);
  } catch { return false; }
};
async function restore(file) {
  let list; try { const x = JSON.parse(await file.text()); list = x.app === 'mahjong-records' && Array.isArray(x.matches) ? x.matches : null; } catch { }
  if (!list) return toast('That isn’t a Mahjong records backup.');
  let added = 0, bad = 0;
  for (const m of list) {
    if (!goodMatch(m)) { bad++; continue; }
    const l = store.all[m.id]; if (l && (l.rev || 0) >= (m.rev || 0)) continue;
    delete store.gone[m.id]; store.all[m.id] = copy(m); store.dirty[m.id] = 1; added++; 
  }
  keepLocal(); Object.keys(store.dirty).forEach(push); closeSheet(); render();
  toast(`${added ? `${added} match${added === 1 ? '' : 'es'} restored.` : 'Nothing new in that backup.'}${bad ? ` ${bad} couldn’t be read.` : ''}`);
}
$('#restore').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) restore(f); };

/* ---------- actions ---------- */
const lastMails = names => names.map(n => { for (const m of Object.values(store.all).sort((a, b) => b.at - a.at)) { const i = m.names.indexOf(n); if (i >= 0 && m.emails?.[i]) return m.emails[i]; } return ''; });
function result(l, m) {
  const ws = MJ.wins(l.g), cut = o => (ws.find(w => w.winner === o.C).cuts || []).includes(o.L), pend = MJ.replay({ ...m, games: m.games.map((g, i) => i === m.games.length - 1 ? { ...g, cuts: [], also: (g.also || []).map(w => ({ ...w, cuts: [] })) } : g) }).logs.at(-1).offers;
  openSheet(`Game ${l.n}: ${ws.map(w => m.names[w.winner]).join(' and ')} ${ws.length > 1 ? 'win' : 'wins'}`, `<div class="stackv">${four(m, l.delta)}<div><h3>Balance now</h3>${four(m, l.after, fmt)}</div>
  ${settledText(m, l).length ? `<p class="note">${settledText(m, l).join('.<br>')}.</p>` : ''}
  ${pend.map(o => `<div class="note stackv"><b>${nm(m, o.L)} is at 拉${o.n}, owing ${nm(m, o.C)} ${fmt(o.amt)}</b><span>Stop here and pay ${nm(m, o.C)} in full, or keep going to ${o.n + m.rules.cut}?</span><div class="row"><button class="chip" data-a="cut" data-p="${o.L}" data-c="${o.C}" data-v="1" aria-pressed="${cut(o)}">Stop (斬拉)</button><button class="chip" data-a="cut" data-p="${o.L}" data-c="${o.C}" data-v="0" aria-pressed="${!cut(o)}">Keep going</button></div></div>`).join('')}
  <button class="btn main wide" data-a="close">Next game</button></div>`);
}
let bon = null;
function bonusSheet() {
  const m = M(), ready = bon.k != null && bon.p != null;
  openSheet('Paid on the spot', `<div class="stackv"><h3>What was it?</h3><div class="row">${MJ.BONUS.map(([n, v], k) => `<button class="chip sq grow" data-a="bonk" data-k="${k}" aria-pressed="${bon.k === k}">${n} ${v}</button>`).join('')}</div>
  <h3>Who got it?</h3><div class="g4">${[0, 1, 2, 3].map(p => `<button class="chip" data-a="bonp" data-p="${p}" aria-pressed="${bon.p === p}">${nm(m, p)}</button>`).join('')}</div>
  <p class="soft">${ready ? `Each of the other three pays ${nm(m, bon.p)} ${MJ.BONUS[bon.k][1]}, so ${nm(m, bon.p)} gets ${MJ.BONUS[bon.k][1] * 3}.` : 'Each of the other three pays the amount shown.'} The 莊 and any 拉 stay as they are.</p>
  <button class="btn main wide" data-a="bonok" ${ready ? '' : 'disabled'}>Record it</button></div>`);
}
const A = {
  home: () => go('home', { id: null, d: null }),
  match: () => { reading?.abort(); reading = null; shot = null; go('match', { d: null }); },
  close: () => { const k = sheet; closeSheet(); if (k === 'Add tiles') render(); },
  new: () => go('new', { form: S.form || { type: 'tw', names: ['', '', '', ''], dealer: 0, rules: copy(MJ.DEFAULTS) } }),
  open: e => { const m = store.all[e.id]; go(m.end ? 'done' : 'match', { id: m.id }); },
  rules: e => openSheet(e.t === 'tw' ? '台灣牌規則及計番表' : '廣東牌規則及計番表', RULES[e.t] + chartHtml(e.t)),
  type: e => { S.form.type = e.t; render(); }, dealer: e => { S.form.dealer = +e.p; render(); },
  rule: e => { S.form.rules[S.form.type][e.k] = JSON.parse(e.v); render(); },
  begin: () => {
    const f = S.form, names = f.names.map((n, i) => n.trim() || 'Player ' + (i + 1));
    if (new Set(names).size < 4) return toast('Give each player a different nickname.');
    const m = { id: newId(), type: f.type, names, dealer: f.dealer, rules: copy(f.rules[f.type]), games: [], emails: lastMails(names), at: Date.now(), end: null, rev: 0 };
    save(m); go('match', { id: m.id, form: null });
  },
  win: () => { shot = null; go('win', { d: blank() }); },
  draw: () => openSheet('Drawn game 流局', `<div class="stackv"><p>Nobody won. The dealer stays and no tokens move.</p><button class="btn main wide" data-a="drawok">Record the draw</button></div>`),
  drawok: () => { const m = M(); m.games.push({ id: newId(), t: Date.now(), kind: 'draw' }); save(m); closeSheet(); render(); },
  menu: () => { const m = M(); openSheet('Match', `<div class="stackv">${m.end ? '' : `<button class="btn main wide" data-a="end">Finish this match</button><button class="btn wide" data-a="undo" ${m.games.length ? '' : 'disabled'}>Undo the last game</button><button class="btn wide" data-a="adj">Penalty or manual payment</button>`}<button class="btn wide" data-a="rules" data-t="${m.type}">Rules and chart</button><button class="btn wide" data-a="del">Delete this match</button></div>`); },
  bonus: () => { bon = { k: null, p: null }; bonusSheet(); },
  bonk: e => { bon.k = +e.k; bonusSheet(); }, bonp: e => { bon.p = +e.p; bonusSheet(); },
  bonok: () => { const m = M(), [n, v] = MJ.BONUS[bon.k]; m.games.push({ id: newId(), t: Date.now(), ...MJ.bonusGame(bon.k, bon.p), note: `${m.names[bon.p]} ${n}, ${v} from each` }); save(m); closeSheet(); render(); toast(`${m.names[bon.p]} +${v * 3}. The others pay ${v} each.`); },
  undo: () => { const m = M(), l = MJ.replay(m).logs.at(-1); openSheet('Undo the last game?', `<div class="stackv"><p>${l.g.bonus ? '' : `Game ${l.n}, `}${line(m, l)}, will be removed and the balances go back.</p><button class="btn main wide" data-a="undook">Undo it</button></div>`); },
  undook: () => { const m = M(); m.games.pop(); save(m); closeSheet(); render(); },
  del: () => openSheet('Delete this match?', `<div class="stackv"><p>All ${M().games.length} games will be removed. This can’t be undone.</p><button class="btn main wide" data-a="delok">Delete it</button><button class="btn wide" data-a="close">Keep it</button></div>`),
  delok: () => { remove(S.id); A.home(); },
  adj: () => { const m = M(), o = (x = '') => m.names.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('') + x; openSheet('Penalty or manual payment', `<div class="stackv"><label>Who pays<select id="adjL">${o()}</select></label><label>Who receives<select id="adjC"><option value="all">Each of the other three</option>${o()}</select></label><label>How many<input type="number" id="adjN" inputmode="numeric" min="1"></label><label>Note<input type="text" id="adjT" maxlength="40" placeholder="詐胡, for example"></label><button class="btn main wide" data-a="adjok">Record it</button></div>`); },
  adjok: () => { const L = +$('#adjL').value, C = $('#adjC').value, n = Math.abs(+$('#adjN').value), d = [0, 0, 0, 0], m = M(); if (!n || C === String(L)) return toast(n ? 'Choose two different players.' : 'Enter how many.'); for (let p = 0; p < 4; p++) if (p !== L && (C === 'all' || +C === p)) { d[p] += n; d[L] -= n; } m.games.push({ id: newId(), t: Date.now(), kind: 'adj', deltas: d, note: $('#adjT').value.trim() || `${m.names[L]} pays` }); save(m); closeSheet(); render(); },
  end: () => { const m = M(), o = MJ.replay(m).logs.at(-1)?.open || []; openSheet('Finish this match?', `<div class="stackv"><p>${o.length ? 'The open 拉 are paid in full: ' + o.map(x => `${nm(m, x.L)} pays ${nm(m, x.C)} ${fmt(x.amt)}`).join(', ') + '.' : 'The balances become final.'} The match moves to your past matches.</p><button class="btn main wide" data-a="endok">Finish match</button></div>`); },
  endok: () => { const m = M(); m.end = Date.now(); save(m); go('done'); },
  who: e => { const first = S.d.winner == null; S.d.winner = +e.p; if (S.d.from === +e.p) { S.d.from = null; S.d.self = null; } render(); if (first) $('#s-tiles').scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  photo: () => $('#photo').click(), reread: () => readPhoto(true),
  stopread: () => { reading?.abort(); reading = null; render(); },
  keys: () => { S.d.mode = 'tiles'; keySheet(); },
  manual: () => { S.d.mode = 'manual'; render(); $('#manual').focus(); }, usetiles: () => { S.d.mode = S.d.hand.length ? 'tiles' : null; render(); },
  sample: () => { setHand(S.d, M().type === 'tw' ? { open: ['5z5z5z'], hand: '1p 2p 3p 4p 5p 6p 7p 8p 9p 6z 6z 6z 5p 5p'.split(' '), win: '9p', flowers: ['1f', '3g'] } : { open: ['5z5z5z'], hand: '1p 2p 3p 4p 5p 6p 7p 8p 9p 2z 2z'.split(' '), win: '9p', flowers: ['1f'] }); S.d.msg = 'This is a sample hand, so you can try the rest.'; render(); },
  clear: () => { Object.assign(S.d, { open: [], hand: [], flowers: [], win: null, mode: null, off: [], add: [], msg: '', warn: false }); shot = null; render(); },
  key: e => { const d = S.d, t = e.t; if (MJ.isFlower(t)) { if (d.flowers.includes(t)) return toast('There is only one ' + tname(t) + '.'); d.flowers.push(t); } else { if (d.hand.concat(...d.open.map(MJ.parseSet)).filter(x => x === t).length > 3) return toast('There are only four ' + tname(t) + '.'); d.hand.push(t); } d.undo = (d.undo || []).concat(t); countKeys(); },
  unkey: () => { const d = S.d, t = d.undo?.pop(); if (!t) return; const l = MJ.isFlower(t) ? d.flowers : d.hand, i = l.lastIndexOf(t); if (i >= 0) l.splice(i, 1); countKeys(); },
  tile: e => { sel = { i: +e.i, o: e.o == null ? null : +e.o, f: e.f == null ? null : +e.f }; tileSheet(); },
  iswin: () => { S.d.win = S.d.hand[sel.i]; closeSheet(); render(); },
  shut: () => { const [s] = S.d.open.splice(sel.o, 1); S.d.hand.push(...MJ.parseSet(s)); closeSheet(); render(); },
  opened: () => { const d = S.d, g = groups(calc().sc).find(g => !g.loose && g.tiles.some(x => x.i === sel.i)), ix = g.tiles.map(x => x.i); d.open.push(g.tiles.map(x => x.t).join('')); d.hand = d.hand.filter((_, i) => !ix.includes(i)); if (!d.hand.includes(d.win)) d.win = null; closeSheet(); render(); },
  deltile: () => { const d = S.d; if (sel.f != null) d.flowers.splice(sel.f, 1); else { if (sel.o != null) { const [s] = d.open.splice(sel.o, 1); const t = MJ.parseSet(s); t.splice(sel.i, 1); d.hand.push(...t); } else d.hand.splice(sel.i, 1); } if (!d.hand.includes(d.win)) d.win = null; closeSheet(); render(); },
  swap: e => { const d = S.d, t = e.t; if (MJ.isFlower(t) && d.flowers.includes(t)) return toast('That flower is already there.'); if (MJ.isTile(t) && d.hand.concat(...d.open.map(MJ.parseSet)).filter(x => x === t).length > 3) return toast('There are only four ' + tname(t) + '.'); const wasWin = sel.o == null && sel.f == null && d.hand[sel.i] === d.win; A.deltile(); (MJ.isFlower(t) ? d.flowers : d.hand).push(t); if (wasWin && MJ.isTile(t) && !d.win) d.win = t; render(); },
  off: e => { const o = S.d.off, i = o.indexOf(e.k); if (i < 0) o.push(e.k); else o.splice(i, 1); render(); },
  unadd: e => { S.d.add.splice(+e.k, 1); render(); },
  addpat: () => openSheet('Add a pattern', chartHtml(M().type, true)),
  pat: e => { S.d.add.push({ n: e.n, v: MJ.VALUES[M().type][e.n] }); closeSheet(); render(); },
  from: e => { const d = S.d, first = d.self == null; d.self = e.p === '-1'; d.from = d.self ? null : +e.p; render(); if (first) $('#s-pay').scrollIntoView({ block: 'end', behavior: 'smooth' }); },
  flag: e => { S.d.flags[e.k] = !S.d.flags[e.k]; render(); },
  addwin: () => { const p = S.d; reading?.abort(); reading = null; shot = null; S.d = { ...blank(), prev: p, from: p.from, self: false }; render(); scrollTo(0, 0); },
  dropwin: () => { reading?.abort(); reading = null; shot = null; S.d = S.d.prev; render(); scrollTo(0, 0); },
  savewin: () => {
    const m = M(), ws = chain(S.d).map(d => {
      const { items, tokens } = calc(d);
      return { winner: d.winner, tokens, items: items.filter(i => i.added || !d.off.includes(i.n)).map(({ n, v, k }) => ({ n, v, k })), hand: d.mode === 'tiles' ? { open: d.open, hand: d.hand, win: d.win, flowers: d.flowers } : null, cuts: [] };
    });
    const g = { id: newId(), t: Date.now(), kind: 'win', from: S.d.self ? null : S.d.from, ...ws[0] };
    if (ws.length > 1) g.also = ws.slice(1);
    m.games.push(g);
    save(m); shot = null; go('match', { d: null }); result(MJ.replay(m).logs.at(-1), m);
  },
  cut: e => { const m = M(), w = MJ.wins(m.games.at(-1)).find(w => w.winner === +e.c), p = +e.p; w.cuts = (w.cuts || []).filter(x => x !== p); if (e.v === '1') w.cuts.push(p); save(m); render(); result(MJ.replay(m).logs.at(-1), m); },
  backup: () => { const n = Object.keys(store.all).length; openSheet('Back up or restore', `<div class="stackv"><p>${SOLO ? 'Matches live on this phone only. Save a backup file somewhere safe, such as iCloud Drive.' : 'Your matches are already in your Claude account. A backup file lets you move them to the standalone app.'}</p><button class="btn main wide" data-a="savebackup" ${n ? '' : 'disabled'}>Back up ${n} match${n === 1 ? '' : 'es'}</button><button class="btn wide" data-a="pickbackup">Restore from a backup file</button><p class="soft">Restoring adds matches. It never removes the ones here.</p></div>`); },
  savebackup: async (e, b) => { b.disabled = true; try { await handOver(`Mahjong backup ${new Date().toLocaleDateString('en-CA')}.json`, new Blob([JSON.stringify({ app: 'mahjong-records', matches: Object.values(store.all) })], { type: 'application/json' })); toast('Backup ready.'); } catch (x) { if (x?.code !== 'declined') toast('The backup couldn’t be saved. Try again.'); } b.disabled = false; },
  pickbackup: () => $('#restore').click(),
  mail: (e, b) => sendMail(b), share: (e, b) => shareMail(b),
  way: e => { sendWay = e.k; try { localStorage.setItem('mahjong-send', sendWay); } catch { } render(); },
  pdf: async (e, b) => { b.disabled = true; try { await handOver(pdfName(M()), new Blob([await pdf(M())], { type: 'application/pdf' })); say('PDF saved.'); } catch (x) { if (x?.code !== 'declined') say('This view can’t save files. Open the page in Claude and try again.'); } b.disabled = false; },
};
document.addEventListener('click', e => {
  if (e.target === sheetEl) return A.close();
  const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset, b);
});
addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) A.close(); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.n) S.form.names[+t.dataset.n] = t.value;
  if (t.id === 'manual') {
    S.d.manual = Math.max(0, Math.round(+t.value || 0));
    const x = document.createElement('div'); x.innerHTML = win();
    for (const q of ['#s-count', '#s-pay']) if ($(q) && x.querySelector(q)) $(q).replaceWith(x.querySelector(q));
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.m) { const m = M(); m.emails = [0, 1, 2, 3].map(p => $('#mail' + p).value.trim()); save(m); }
});

function start(s) {
  if (s?.view) { S = s; if (S.view === 'win' && !S.d) S.view = 'match'; }
  render(); connect();
}
window.claude?.hot?.snapshot(() => S);
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
}
