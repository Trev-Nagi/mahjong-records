/* Mahjong scoring engine. No page code in here, so it can be tested on its own.
   Tiles: 1m-9m 萬, 1p-9p 筒, 1s-9s 索, 1z-4z 東南西北, 5z 中, 6z 發, 7z 白,
   1f-4f 梅蘭菊竹, 1g-4g 春夏秋冬. */
(function (root) {
  const ORDER = [];
  for (const s of 'mps') for (let n = 1; n <= 9; n++) ORDER.push(n + s);
  for (let n = 1; n <= 7; n++) ORDER.push(n + 'z');
  const IDX = Object.fromEntries(ORDER.map((t, i) => [t, i]));
  const FLOWERS = ['1f', '2f', '3f', '4f', '1g', '2g', '3g', '4g'];
  const isTile = t => t in IDX;
  const isFlower = t => FLOWERS.includes(t);
  const suit = i => (i < 27 ? Math.floor(i / 9) : 3);
  const num = i => (i < 27 ? (i % 9) + 1 : 0);
  const honor = i => i >= 27;
  const edge = i => honor(i) || num(i) === 1 || num(i) === 9;

  /* House scoring sheet, in tokens. */
  const TW = [
    ['花牌及番子', [['無花', 1], ['無字', 1], ['無字花', 5], ['爛花', 1], ['正花', 2], ['一台花', 6], ['花胡/七搶一', 30], ['歪風刻子', 1], ['正風刻子', 2], ['中發白刻子', 2]]],
    ['摃、眼、門清', [['明摃', 1], ['暗摃', 2], ['將眼', 1], ['門清', 3]]],
    ['食胡方式', [['對碰', 1], ['假獨', 1], ['獨獨', 2], ['聽牌(叮)', 5], ['自摸', 1], ['門清自摸', 5], ['花上自摸', 1], ['摃上自摸', 1], ['摃上摃摸', 30], ['搶摃', 1], ['搶摃上摃', 30], ['全求人', 15], ['半求人', 8], ['海底撈月', 20]]],
    ['順子及刻子', [['老少順子', 2], ['老少刻子', 3], ['般高一', 3], ['般高三', 15], ['般高四', 30], ['相逢二', 2], ['相逢三', 10], ['同順四', 20], ['同順五', 40], ['兄弟二', 3], ['兄弟小三', 10], ['兄弟大三', 15], ['姊妹二', 3], ['姊妹小三', 8], ['姊妹大三', 15], ['四歸一', 5], ['四歸二', 10], ['四歸四', 20]]],
    ['龍', [['明龍', 10], ['暗龍', 20], ['明雜龍', 8], ['暗雜龍', 15]]],
    ['么九', [['斷么', 5], ['全帶混么', 10], ['全帶么', 15], ['混么', 30], ['清么', 90]]],
    ['暗刻', [['二暗刻', 3], ['三暗刻', 10], ['四暗刻', 20], ['五暗刻', 70]]],
    ['牌型', [['雞胡(不聽牌)', 10], ['平胡', 3], ['無字花平胡', 10], ['缺一門', 5], ['五門齊', 10], ['小三元', 15], ['大三元', 30], ['小三風', 10], ['大三風', 20], ['小四喜', 60], ['大四喜', 80], ['混一色', 30], ['清一色', 80], ['字一色', 80], ['對對胡', 30], ['間間胡', 120], ['十三么', 100], ['十三么上碰', 80], ['十六不搭', 40], ['嚦咕嚦咕', 40]]],
    ['天地人胡', [['天胡', 120], ['地胡', 110], ['人胡', 80], ['十隻內', 20]]],
  ];
  const HK = [
    ['花牌及番子', [['無花', 1], ['正花', 1], ['一台花', 2], ['花糊', 3], ['大花糊', 8], ['番子(中發白)', 1], ['門風', 1], ['圈風', 1]]],
    ['食糊方式', [['自摸', 1], ['門前清', 1], ['槓上自摸', 1], ['槓上槓自摸', 8], ['搶槓', 1], ['海底撈月', 1]]],
    ['牌型', [['平糊', 1], ['花么', 1], ['對對糊', 3], ['混一色', 3], ['小三元', 3], ['大三元', 5], ['小四喜', 6], ['清一色', 7], ['坎坎糊', 8]]],
    ['爆棚牌型', [['字一色', 10], ['清么九', 10], ['九子連環', 10], ['大四喜', 13], ['十三么', 13], ['十八羅漢', 13], ['天糊', 13], ['地糊', 13]]],
  ];
  const chart = type => (type === 'tw' ? TW : HK);
  const VALUES = { tw: {}, hk: {} };
  for (const k of ['tw', 'hk']) for (const [, l] of chart(k)) for (const [n, v] of l) VALUES[k][n] = v;

  const FLAGS = {
    tw: [['ting', '聽牌(叮)', 'Declared ready', ''], ['flowerSelf', '花上自摸', 'Drew it after a flower', 's'], ['kongSelf', '摃上自摸', 'Drew it after a kong', 's'], ['kongKong', '摃上摃摸', 'Drew it after two kongs', 's'], ['rob', '搶摃', 'Robbed a kong', 'd'], ['robKong', '搶摃上摃', 'Robbed a kong made after a kong', 'd'], ['last', '海底撈月', 'Last tile', ''], ['heaven', '天胡', 'Dealer’s opening hand', 's'], ['earth', '地胡', 'Non-dealer’s first draw', 's'], ['human', '人胡', 'Within the first four tiles', 'd'], ['ten', '十隻內', 'Within ten tiles', '']],
    hk: [['kongSelf', '槓上自摸', 'Drew it after a kong', 's'], ['kongKong', '槓上槓自摸', 'Drew it after two kongs', 's'], ['rob', '搶槓', 'Robbed a kong', 'd'], ['last', '海底撈月', 'Last tile', ''], ['heaven', '天糊', 'Dealer’s opening hand', 's'], ['earth', '地糊', 'Dealer’s first discard', 'd']],
  };

  const toCounts = tiles => { const c = Array(34).fill(0); for (const t of tiles) c[IDX[t]]++; return c; };
  const parseSet = s => s.match(/../g) || [];

  /* A set written as tiles -> {t:'c'|'p'|'k', i} or null. */
  function readSet(tiles) {
    if (!tiles.every(isTile)) return null;
    const a = tiles.map(t => IDX[t]).sort((x, y) => x - y);
    if (a.length === 4 && a[0] === a[3]) return { t: 'k', i: a[0] };
    if (a.length !== 3) return null;
    if (a[0] === a[2]) return { t: 'p', i: a[0] };
    if (a[0] < 27 && suit(a[0]) === suit(a[2]) && a[1] === a[0] + 1 && a[2] === a[0] + 2) return { t: 'c', i: a[0] };
    return null;
  }

  function sets(c, need, kongs, out, cur, from) {
    if (need === 0) { if (kongs === 0 && c.every(x => x === 0)) out.push(cur.slice()); return; }
    let i = from; while (i < 34 && c[i] === 0) i++;
    if (i === 34) return;
    if (kongs > 0 && c[i] === 4) { c[i] -= 4; cur.push({ t: 'k', i }); sets(c, need - 1, kongs - 1, out, cur, i); cur.pop(); c[i] += 4; }
    if (c[i] >= 3) { c[i] -= 3; cur.push({ t: 'p', i }); sets(c, need - 1, kongs, out, cur, i); cur.pop(); c[i] += 3; }
    if (i < 27 && num(i) <= 7 && c[i + 1] && c[i + 2]) {
      c[i]--; c[i + 1]--; c[i + 2]--; cur.push({ t: 'c', i });
      sets(c, need - 1, kongs, out, cur, i); cur.pop(); c[i]++; c[i + 1]++; c[i + 2]++;
    }
  }
  function splits(tiles, need) {
    const kongs = tiles.length - (need * 3 + 2);
    if (kongs < 0 || kongs > need) return [];
    const c = toCounts(tiles), res = [];
    for (let e = 0; e < 34; e++) if (c[e] >= 2) {
      c[e] -= 2; const out = []; sets(c, need, kongs, out, [], 0); c[e] += 2;
      for (const s of out) res.push({ sets: s, eye: e });
    }
    return res;
  }

  const ORPHANS = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
  function special(type, open, hand) {
    const c = toCounts(hand), res = [];
    if (type === 'hk') {
      if (!open.length && hand.length === 14 && ORPHANS.every(i => c[i]) && ORPHANS.reduce((a, i) => a + c[i], 0) === 14) res.push('十三么');
      return res;
    }
    if (open.length === 1 && open[0].t !== 'k' && hand.length === 14 && ORPHANS.every(i => c[i]) && ORPHANS.reduce((a, i) => a + c[i], 0) === 14) res.push('十三么上碰');
    if (open.length || hand.length !== 17) return res;
    if (ORPHANS.every(i => c[i])) {
      const d = c.slice(); ORPHANS.forEach(i => d[i]--);
      const rest = []; d.forEach((n, i) => { for (let k = 0; k < n; k++) rest.push(i); });
      for (let e = 0; e < rest.length; e++) {
        if (!ORPHANS.includes(rest[e])) continue;
        const r = rest.filter((_, k) => k !== e).map(i => ORDER[i]);
        if (r.length === 3 && readSet(r)) { res.push('十三么'); break; }
      }
    }
    if (c.filter(n => n % 2).length === 1 && c.some(n => n === 3)) res.push('嚦咕嚦咕');
    let ok = [27, 28, 29, 30, 31, 32, 33].every(i => c[i]) && c.filter(n => n === 2).length === 1 && c.every(n => n < 3);
    for (let s = 0; s < 3 && ok; s++) {
      const ns = []; for (let n = 0; n < 9; n++) if (c[s * 9 + n]) ns.push(n);
      ok = ns.length === 3 && ns[1] - ns[0] >= 3 && ns[2] - ns[1] >= 3;
    }
    if (ok) res.push('十六不搭');
    return res;
  }

  const setsNeeded = type => (type === 'tw' ? 5 : 4);
  const complete = (type, open, hand) => splits(hand, setsNeeded(type) - open.length).length > 0 || special(type, open, hand).length > 0;
  function waits(type, open, hand, win) {
    const h = hand.slice(); h.splice(h.indexOf(win), 1);
    const held = toCounts(h.concat(...open.map(s => setTiles(s))));
    return ORDER.filter((t, i) => held[i] < 4 && complete(type, open, h.concat(t)));
  }
  const setTiles = s => (s.t === 'c' ? [0, 1, 2].map(k => ORDER[s.i + k]) : Array(s.t === 'k' ? 4 : 3).fill(ORDER[s.i]));

  /* ---- Taiwanese patterns for one way of reading the hand ---- */
  function flowersTW(fl, seat, noHonor, out) {
    if (fl.length >= 7) return out.push('花胡/七搶一');
    if (!fl.length) return out.push(noHonor ? '無字花' : '無花');
    if (noHonor) out.push('無字');
    for (const g of 'fg') {
      const mine = fl.filter(t => t[1] === g);
      if (mine.length === 4) { out.push('一台花'); continue; }
      for (const t of mine) out.push(+t[0] === seat + 1 ? '正花' : '爛花');
    }
  }
  function flagsFor(type, ctx, out) {
    for (const [k, n, , when] of FLAGS[type]) if (ctx.flags[k] && (!when || (when === 's') === !!ctx.self)) out.push(n);
  }

  function readTW(open, d, ctx, winAt, waitInfo) {
    const o = [];
    const all = open.map(s => ({ ...s, open: true })).concat(d.sets.map((s, k) => ({ ...s, open: false, done: winAt === k })));
    const chows = all.filter(s => s.t === 'c'), pungs = all.filter(s => s.t !== 'c'), eye = d.eye;
    const tiles = all.flatMap(s => (s.t === 'c' ? [s.i, s.i + 1, s.i + 2] : [s.i])).concat(eye);
    const noHonor = !tiles.some(honor), suits = new Set(tiles.filter(i => i < 27).map(suit));
    const concealed = open.length === 0;

    // winds and dragons
    const w = pungs.filter(s => s.i >= 27 && s.i <= 30), dr = pungs.filter(s => s.i >= 31);
    const allHonor = tiles.every(honor);
    if (w.length === 4) o.push('大四喜');
    else if (w.length === 3 && eye >= 27 && eye <= 30) o.push('小四喜');
    else if (w.length === 3) o.push('大三風');
    else if (w.length === 2 && eye >= 27 && eye <= 30) o.push('小三風');
    else for (const s of w) {
      const n = s.i - 27, own = (n === ctx.seat) + (n === ctx.round);
      if (!own) o.push('歪風刻子'); else for (let k = 0; k < own; k++) o.push('正風刻子');
    }
    if (dr.length === 3) o.push('大三元');
    else if (dr.length === 2 && eye >= 31) o.push('小三元');
    else dr.forEach(() => o.push('中發白刻子'));

    for (const s of pungs) if (s.t === 'k') o.push(s.open ? '明摃' : '暗摃');
    if (eye < 27 && [2, 5, 8].includes(num(eye))) o.push('將眼');

    // how it was won
    const hidden = pungs.filter(s => !s.open && !(s.done && !ctx.self)).length;
    const kan = concealed && ctx.self && pungs.length === 5;
    if (open.length === 5 && open.every(s => s.t !== 'k' || s.open)) o.push(ctx.self ? '半求人' : '全求人');
    else if (waitInfo) {
      if (waitInfo.kind === 'pung' && waitInfo.n > 1) o.push('對碰');
      else if (waitInfo.n === 1) o.push('獨獨');
      else if (waitInfo.kind === 'single') o.push('假獨');
    }
    if (kan) o.push('間間胡');
    else if (concealed) o.push(ctx.self ? '門清自摸' : '門清');
    else if (ctx.self) o.push('自摸');

    // runs
    const at = {}; for (const s of chows) (at[num(s.i)] = at[num(s.i)] || [0, 0, 0])[suit(s.i)]++;
    const has = (n, s) => (at[n] || [0, 0, 0])[s];
    let dragon = -1;
    for (let s = 0; s < 3; s++) if (has(1, s) && has(4, s) && has(7, s)) {
      dragon = s;
      const hid = [1, 4, 7].every(n => chows.some(x => !x.open && x.i === s * 9 + n - 1));
      o.push(hid ? '暗龍' : '明龍');
    }
    if (dragon < 0) {
      let best = 0;
      for (const [a, b, c] of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) if (has(1, a) && has(4, b) && has(7, c)) {
        const hid = [[1, a], [4, b], [7, c]].every(([n, s]) => chows.some(x => !x.open && x.i === s * 9 + n - 1));
        best = Math.max(best, hid ? 2 : 1);
      }
      if (best) o.push(best === 2 ? '暗雜龍' : '明雜龍');
    }
    for (let s = 0; s < 3; s++) if (s !== dragon) for (let k = 0; k < Math.min(has(1, s), has(7, s)); k++) o.push('老少順子');
    for (const n in at) {
      const a = at[n], t = a[0] + a[1] + a[2], kinds = a.filter(Boolean).length;
      // Four or five of the same run count once, not again as 般高 or 相逢.
      if (kinds < 2 || t < 4) for (const x of a) { if (x === 4 || x === 5) o.push('般高四'); else if (x === 3) o.push('般高三'); else if (x === 2) o.push('般高一'); }
      if (kinds > 1) o.push(t === 5 ? '同順五' : t === 4 ? '同順四' : kinds === 3 ? '相逢三' : '相逢二');
    }

    // triplets
    const p = Array.from({ length: 3 }, () => Array(11).fill(0));
    for (const s of pungs) if (s.i < 27) p[suit(s.i)][num(s.i)] = 1;
    const en = num(eye), es = suit(eye);
    for (let s = 0; s < 3; s++) if (p[s][1] && p[s][9]) o.push('老少刻子');
    for (let n = 1; n <= 9; n++) {
      const k = p[0][n] + p[1][n] + p[2][n];
      if (k === 3) o.push('兄弟大三'); else if (k === 2) o.push(en === n && !p[es][n] ? '兄弟小三' : '兄弟二');
    }
    for (let s = 0; s < 3; s++) {
      let usedEye = false;
      for (let n = 1; n <= 9;) {
        if (p[s][n] && p[s][n + 1] && p[s][n + 2]) { o.push('姊妹大三'); n += 3; continue; }
        if (es === s && !usedEye && [[0, 1, 2], [1, 0, 2], [2, 0, 1]].some(([e, a, b]) => en === n + e && p[s][n + a] && p[s][n + b])) { o.push('姊妹小三'); usedEye = true; n += 3; continue; }
        if (p[s][n] && p[s][n + 1]) { o.push('姊妹二'); n += 2; continue; }
        n++;
      }
    }
    for (let i = 0; i < 27; i++) {
      if (pungs.some(s => s.t === 'k' && s.i === i)) continue;
      const inC = chows.filter(s => i >= s.i && i <= s.i + 2).length, inP = pungs.some(s => s.i === i);
      if (inC === 1 && inP) o.push('四歸一'); else if (inC === 2 && eye === i) o.push('四歸二'); else if (inC === 4) o.push('四歸四');
    }
    if (!kan && hidden >= 2) o.push(['二暗刻', '三暗刻', '四暗刻', '五暗刻'][hidden - 2]);

    // ends
    const ends = tiles.every(edge);
    if (!allHonor) {
      if (ends) o.push(noHonor ? '清么' : '混么');
      else if (!tiles.some(edge)) o.push('斷么');
      else if (edge(eye) && all.every(s => (s.t === 'c' ? num(s.i) === 1 || num(s.i) === 7 : edge(s.i)))) o.push(noHonor ? '全帶么' : '全帶混么');
    }

    // whole hand
    if (allHonor) o.push('字一色');
    else if (suits.size === 1) o.push(noHonor ? '清一色' : '混一色');
    else if (suits.size === 2 && noHonor) o.push('缺一門');
    else if (tiles.some(i => i >= 27 && i <= 30) && tiles.some(i => i >= 31)) o.push('五門齊');
    if (!chows.length && !kan) o.push('對對胡');

    const fl = []; flowersTW(ctx.flowers, ctx.seat, noHonor, fl);
    if (o.includes('缺一門') && fl.includes('無字')) fl.splice(fl.indexOf('無字'), 1); // 缺一門 already means no honours
    if (!pungs.length) {
      const k = fl.indexOf('無字花');
      if (k >= 0) { fl.splice(k, 1); o.push('無字花平胡'); } else o.push('平胡');
    }
    // 雞胡: one token in all, won on a discard, with nothing declared or special about the win.
    const extra = []; flagsFor('tw', ctx, extra);
    if (!ctx.self && !extra.length && !o.length && fl.length === 1 && VALUES.tw[fl[0]] === 1) o.push('雞胡(不聽牌)');
    o.push(...fl);
    return o;
  }

  function readHK(open, d, ctx, winAt) {
    const o = [];
    const all = open.map(s => ({ ...s, open: true })).concat(d.sets.map((s, k) => ({ ...s, open: false, done: winAt === k })));
    const chows = all.filter(s => s.t === 'c'), pungs = all.filter(s => s.t !== 'c'), eye = d.eye;
    const tiles = all.flatMap(s => (s.t === 'c' ? [s.i, s.i + 1, s.i + 2] : [s.i])).concat(eye);
    const noHonor = !tiles.some(honor), suits = new Set(tiles.filter(i => i < 27).map(suit)), ends = tiles.every(edge);
    const w = pungs.filter(s => s.i >= 27 && s.i <= 30), dr = pungs.filter(s => s.i >= 31);
    const limit = [];
    if (tiles.every(honor)) limit.push('字一色');
    if (ends && noHonor) limit.push('清么九');
    if (w.length === 4) limit.push('大四喜');
    if (pungs.filter(s => s.t === 'k').length === 4) limit.push('十八羅漢');
    if (!open.length && suits.size === 1 && noHonor && !pungs.some(s => s.t === 'k')) {
      const c = Array(9).fill(0); all.forEach(s => setTiles(s).forEach(t => c[t[0] - 1]++)); c[num(eye) - 1] += 2;
      if (c.every((n, i) => n >= (i === 0 || i === 8 ? 3 : 1))) limit.push('九子連環');
    }
    if (limit.length) return [limit.sort((a, b) => VALUES.hk[b] - VALUES.hk[a])[0]];
    const concealed = !open.length;
    if (concealed && ctx.self && pungs.length === 4) o.push('坎坎糊');
    else {
      if (!chows.length) o.push('對對糊');
      if (concealed) o.push('門前清');
      if (ctx.self) o.push('自摸');
    }
    if (!pungs.length) o.push('平糊');
    if (suits.size === 1) o.push(noHonor ? '清一色' : '混一色');
    if (ends && !noHonor) o.push('花么');
    if (dr.length === 3) o.push('大三元'); else if (dr.length === 2 && eye >= 31) o.push('小三元');
    dr.forEach(() => o.push('番子(中發白)'));
    if (w.length === 3 && eye >= 27 && eye <= 30) o.push('小四喜');
    for (const s of w) { if (s.i - 27 === ctx.seat) o.push('門風'); if (s.i - 27 === ctx.round) o.push('圈風'); }
    flowersHK(ctx.flowers, ctx.seat, o);
    return o;
  }
  function flowersHK(fl, seat, o) {
    if (fl.length === 8) return o.push('大花糊');
    if (fl.length === 7) return o.push('花糊');
    if (!fl.length) return o.push('無花');
    for (const g of 'fg') {
      const mine = fl.filter(t => t[1] === g);
      if (mine.length === 4) o.push('一台花'); else if (mine.some(t => +t[0] === seat + 1)) o.push('正花');
    }
  }

  /* hand: {open:['1m2m3m',...], hand:[tiles], win, flowers}, ctx: {seat, round, self, flags} */
  function score(type, h, ctx) {
    ctx = { flags: {}, self: false, ...ctx, flowers: h.flowers || [] };
    const V = VALUES[type], sum = l => l.reduce((a, n) => a + V[n], 0);
    const open = (h.open || []).map(s => readSet(parseSet(s))).filter(Boolean);
    const hand = h.hand || [], need = setsNeeded(type) - open.length, options = [];
    if (!hand.length && !open.length && ctx.flowers.length >= 7) options.push({ names: [type === 'tw' ? '花胡/七搶一' : ctx.flowers.length === 8 ? '大花糊' : '花糊'], split: null });
    const legal = toCounts(hand.concat(...open.map(setTiles))).every(n => n <= 4);
    if (legal && need >= 0) {
      const ds = splits(hand, need);
      const win = h.win && hand.includes(h.win) ? h.win : null, wi = win ? IDX[win] : -1;
      const nWait = ds.length && win && type === 'tw' ? waits(type, open, hand, win).length : 0;
      for (const d of ds) {
        const spots = [];
        if (win) {
          if (d.eye === wi) spots.push([-1, 'single']);
          d.sets.forEach((s, k) => {
            if (s.t === 'p' && s.i === wi) spots.push([k, 'pung']);
            if (s.t === 'c' && wi >= s.i && wi <= s.i + 2) {
              const off = wi - s.i, n = num(s.i);
              spots.push([k, off === 1 || (off === 2 && n === 1) || (off === 0 && n === 7) ? 'single' : 'open']);
            }
          });
        }
        if (!spots.length) spots.push([-9, null]);
        for (const [k, kind] of spots) {
          const names = type === 'tw' ? readTW(open, d, ctx, k, kind && { kind, n: nWait }) : readHK(open, d, ctx, k);
          options.push({ names, split: d });
        }
      }
      for (const n of special(type, open, hand)) {
        const names = [n];
        if (type === 'tw') { if (ctx.self) names.push('自摸'); if (n === '嚦咕嚦咕' && hand.every(t => edge(IDX[t])) && !hand.every(t => honor(IDX[t]))) names.push('混么'); flowersTW(ctx.flowers, ctx.seat, false, names); }
        options.push({ names, split: null });
      }
    }
    if (!options.length) return { ok: false, count: hand.length + open.reduce((a, s) => a + setTiles(s).length, 0), items: [], total: 0 };
    for (const o of options) { flagsFor(type, ctx, o.names); o.total = sum(o.names); }
    options.sort((a, b) => b.total - a.total);
    const best = options[0], items = [];
    for (const n of best.names) { const x = items.find(i => i.n === n); if (x) x.k++; else items.push({ n, v: V[n], k: 1 }); }
    items.sort((a, b) => b.v * b.k - a.v * a.k);
    return { ok: true, items, total: best.total, split: best.split };
  }

  /* ---- Match ledger ---- */
  const HKPAY = [1, 2, 4, 8, 16, 24, 32, 48, 64, 96, 128, 192, 256, 384];
  const DEFAULTS = {
    tw: { base: 5, cut: 3, drawCounts: false, v: 2 }, // v 2: two winners settle what they owe each other
    hk: { min: 3, cap: 10, pay: 'full' },
  };
  const nextSeat = p => (p + 1) % 4;

  function start(m) {
    return { bal: [0, 0, 0, 0], debts: {}, dealer: m.dealer, streak: 0, passes: 0, n: 0, last: null };
  }
  const pass = s => { s.dealer = nextSeat(s.dealer); s.streak = 0; s.passes++; };
  const where = s => ({ round: Math.floor(s.passes / 4) % 4, lap: Math.floor(s.passes / 16), hand: s.passes % 4 });
  const seatOf = (s, p) => (p - s.dealer + 4) % 4;

  /* Every winning hand of a game: one, or more when a single discard is won by two or three players. */
  const wins = g => (g.kind === 'win' ? [g, ...(g.also || [])] : []);

  /* Paid on the spot by each of the other three players, before the game is decided. */
  const BONUS = [['暗摃', 5], ['枱花', 5], ['草花', 2]];
  const bonusGame = (k, p) => ({ kind: 'adj', bonus: BONUS[k][0], deltas: [0, 1, 2, 3].map(q => (q === p ? 3 : -1) * BONUS[k][1]) });
  /* Games played, leaving out payments made on the spot. */
  const played = m => m.games.filter(g => !g.bonus).length;

  /* What each payer owes one winner for this game alone. */
  function dues(m, s, g) {
    const payers = g.from == null ? [0, 1, 2, 3].filter(p => p !== g.winner) : [g.from];
    const out = [];
    if (m.type === 'tw') {
      for (const p of payers) {
        const d = g.winner === s.dealer || p === s.dealer ? 2 * s.streak + 1 : 0;
        out.push({ p, amt: m.rules.base + g.tokens + d, base: m.rules.base, tokens: g.tokens, dealer: d });
      }
      return out;
    }
    const full = HKPAY[Math.max(0, Math.min(g.tokens, m.rules.cap, 13))];
    if (g.from == null) return payers.map(p => ({ p, amt: full / 2 }));
    if (m.rules.pay === 'full') return [{ p: g.from, amt: full }];
    return [0, 1, 2, 3].filter(p => p !== g.winner).map(p => ({ p, amt: p === g.from ? full / 2 : full / 4 }));
  }

  /* Plays one game onto the state and returns a log line. */
  function play(m, s, g) {
    const w = where(s), before = totals(s);
    const log = { n: g.bonus ? s.n + 1 : ++s.n, g, dealer: s.dealer, streak: s.streak, ...w, dues: [], settled: [], pulls: [], offers: [] };
    const settle = (k, half, why) => {
      const [L, C] = k.split('>').map(Number), d = s.debts[k], amt = half ? Math.floor(d.amt / 2) : d.amt;
      s.bal[L] -= amt; s.bal[C] += amt; delete s.debts[k];
      log.settled.push({ L, C, amt, was: d.amt, half: !!half, why });
    };
    if (g.kind === 'draw') { if (m.rules.drawCounts) s.streak++; }
    else if (g.kind === 'adj') g.deltas.forEach((d, p) => { s.bal[p] += d; });
    else {
      const ws = wins(g), won = new Set(ws.map(w => w.winner));
      const due = ws.flatMap(w => dues(m, s, { ...w, from: g.from }).map(d => ({ ...d, C: w.winner }))); log.dues = due;
      if (m.type === 'hk') for (const d of due) { s.bal[d.p] -= d.amt; s.bal[d.C] += d.amt; }
      else {
        // A 拉 lives on while the player who is owed wins. If the one who owes wins too (雙響), it is paid in full.
        for (const k of Object.keys(s.debts)) {
          const [L, C] = k.split('>').map(Number);
          if (won.has(C) && !(won.has(L) && m.rules.v >= 2)) continue;
          if (won.has(L) && due.some(d => d.p === C && d.C === L)) settle(k, true, 'half'); else settle(k, false, 'other');
        }
        for (const d of due) {
          const k = d.p + '>' + d.C, old = s.debts[k];
          const x = old ? { amt: Math.ceil(old.amt * 1.5) + d.amt, n: old.n + 1 } : { amt: d.amt, n: 1 };
          s.debts[k] = x;
          log.pulls.push({ L: d.p, C: d.C, was: old ? old.amt : 0, add: d.amt, amt: x.amt, n: x.n });
          if (m.rules.cut && x.n % m.rules.cut === 0) log.offers.push({ L: d.p, C: d.C, n: x.n, amt: x.amt });
        }
        for (const w of ws) for (const L of w.cuts || []) if (s.debts[L + '>' + w.winner]) settle(L + '>' + w.winner, false, 'cut');
      }
      if (won.has(s.dealer)) s.streak++; else pass(s);
    }
    log.after = totals(s); log.delta = log.after.map((x, i) => x - before[i]);
    log.open = Object.entries(s.debts).map(([k, d]) => ({ L: +k[0], C: +k[2], amt: d.amt, n: d.n }));
    return log;
  }
  /* Settled balance plus everything still being pulled. */
  function totals(s) {
    const t = s.bal.slice();
    for (const k in s.debts) { t[+k[0]] -= s.debts[k].amt; t[+k[2]] += s.debts[k].amt; }
    return t;
  }
  function replay(m) {
    const s = start(m), logs = m.games.map(g => play(m, s, g));
    return { s, logs, totals: totals(s), ...where(s) };
  }

  const api = { ORDER, IDX, FLOWERS, isTile, isFlower, chart, VALUES, FLAGS, DEFAULTS, HKPAY, parseSet, readSet, setTiles, setsNeeded, score, replay, dues, wins, seatOf, where, BONUS, bonusGame, played };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MJ = api;
})(typeof window !== 'undefined' ? window : globalThis);
