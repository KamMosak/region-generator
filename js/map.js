// Seeded randomness + the terrain map: land, biomes, rivers, town sites and roads.
{
const RG = (globalThis.RG ??= {});

// ---------- Randomness ----------
// RG.rng('seed', 'map') always yields the same sequence, and each named stream is independent.
RG.rng = (...parts) => {
  let h = 2166136261;
  for (const c of parts.join('|')) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  let a = h >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < 4; i++) next();
  const r = {
    next,
    fork: name => RG.rng(...parts, name), // a separate stream, so adding rolls here never shifts the others
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    chance: p => next() < p,
    pick: list => list[Math.floor(next() * list.length)],
    shuffle: list => {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
      return out;
    },
    // Picks one item with probability proportional to weight(item); undefined when nothing has weight.
    weighted: (list, weight) => {
      const w = list.map(x => Math.max(0, weight(x)));
      let roll = next() * w.reduce((s, x) => s + x, 0);
      if (!(roll >= 0) || !w.some(x => x > 0)) return undefined;
      for (let i = 0; i < list.length; i++) { if (w[i] > 0 && (roll -= w[i]) <= 0) return list[i]; }
      return list[w.findLastIndex(x => x > 0)];
    },
  };
  return r;
};

// ---------- Terrain ----------
const T = RG.TERRAIN = ['deep', 'sea', 'fresh', 'beach', 'grass', 'savanna', 'forest', 'taiga', 'jungle', 'swamp', 'desert', 'badland', 'mountain', 'volcano', 'snow'];
const ID = Object.fromEntries(T.map((t, i) => [t, i]));
const W = 112, H = 72;
const STEP = { deep: 9, sea: 5, fresh: 4, beach: 1.1, grass: 1, savanna: 1, forest: 1.5, taiga: 1.5, jungle: 1.9, swamp: 2, desert: 1.5, badland: 1.8, mountain: 4, volcano: 4.5, snow: 1.6 };

function noise(rng, scale, octaves = 4) {
  const grids = Array.from({ length: octaves }, (_, o) => {
    const s = scale / 2 ** o, gw = Math.ceil(W / s) + 2, gh = Math.ceil(H / s) + 2;
    return { s, gw, v: Float32Array.from({ length: gw * gh }, rng.next) };
  });
  const out = new Float32Array(W * H);
  let lo = Infinity, hi = -Infinity;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let sum = 0, amp = 1;
    for (const g of grids) {
      const fx = x / g.s, fy = y / g.s, ix = Math.floor(fx), iy = Math.floor(fy);
      const ux = (fx - ix) ** 2 * (3 - 2 * (fx - ix)), uy = (fy - iy) ** 2 * (3 - 2 * (fy - iy));
      const at = (i, j) => g.v[(iy + j) * g.gw + ix + i];
      sum += amp * ((at(0, 0) * (1 - ux) + at(1, 0) * ux) * (1 - uy) + (at(0, 1) * (1 - ux) + at(1, 1) * ux) * uy);
      amp *= .5;
    }
    out[y * W + x] = sum; lo = Math.min(lo, sum); hi = Math.max(hi, sum);
  }
  return out.map(v => (v - lo) / (hi - lo));
}

// Cheapest path over a grid, with a small cost for turning so roads run straight like in the games.
function findPath(cost, from, goal, turn = 1.2) {
  const dist = new Float32Array(W * H * 4).fill(Infinity), prev = new Int32Array(W * H * 4).fill(-1);
  const heap = [];
  const push = (k, s) => {
    let i = heap.push([k, s]) - 1;
    while (i && heap[(i - 1) >> 1][0] > k) { heap[i] = heap[(i - 1) >> 1]; i = (i - 1) >> 1; }
    heap[i] = [k, s];
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1; if (c >= heap.length) break;
        if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
        if (heap[c][0] >= last[0]) break;
        heap[i] = heap[c]; i = c;
      }
      heap[i] = last;
    }
    return top;
  };
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let d = 0; d < 4; d++) { dist[from * 4 + d] = 0; push(0, from * 4 + d); }
  const isGoal = typeof goal === 'function' ? goal : c => c === goal;
  while (heap.length) {
    const [k, s] = pop();
    if (k > dist[s]) continue;
    const cell = s >> 2, dir = s & 3;
    if (isGoal(cell, k)) {
      const cells = [];
      for (let q = s; q !== -1; q = prev[q]) if (cells.at(-1) !== q >> 2) cells.push(q >> 2);
      return { cells: cells.reverse(), cost: k };
    }
    const x = cell % W, y = (cell / W) | 0;
    for (let d = 0; d < 4; d++) {
      const nx = x + dirs[d][0], ny = y + dirs[d][1];
      if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
      const n = ny * W + nx, nk = k + cost(n) + (d === dir ? 0 : turn), ns = n * 4 + d;
      if (nk < dist[ns]) { dist[ns] = Math.fround(nk); prev[ns] = s; push(dist[ns], ns); }
    }
  }
  return null;
}

const around = (c, r, fn) => {
  const x = c % W, y = (c / W) | 0;
  for (let j = Math.max(0, y - r); j <= Math.min(H - 1, y + r); j++)
    for (let i = Math.max(0, x - r); i <= Math.min(W - 1, x + r); i++) fn(j * W + i, Math.hypot(i - x, j - y));
};
const distance = (a, b) => Math.hypot(a % W - b % W, ((a / W) | 0) - ((b / W) | 0));
const tally = cells => {
  const n = {};
  for (const c of cells) n[c] = (n[c] ?? 0) + 1;
  return Object.entries(n).sort((a, b) => b[1] - a[1]);
};

RG.makeMap = (rng, base, townCount) => {
  const N = W * H, height = noise(rng, 26, 5), shape = new Float32Array(N);
  const side = rng.int(0, 3);
  for (let c = 0; c < N; c++) {
    const nx = (c % W) / (W - 1) * 2 - 1, ny = ((c / W) | 0) / (H - 1) * 2 - 1;
    const edge = Math.max(Math.abs(nx), Math.abs(ny)), round = Math.hypot(nx * .95, ny);
    const toSea = [nx, -nx, ny, -ny][side];
    shape[c] = height[c] + (
      base.shape === 'island' ? -.75 * round ** 2 - .5 * edge ** 6 :
      base.shape === 'archipelago' ? .25 * Math.sin(nx * 5 + side) * Math.cos(ny * 4) - .9 * edge ** 5 :
      base.shape === 'coast' ? -.55 * toSea - .5 * Math.max(0, toSea) ** 4 : 0);
  }
  const sorted = Float32Array.from(shape).sort();
  const landShare = { island: .45, archipelago: .38, coast: .62, inland: .9 }[base.shape];
  const level = sorted[Math.floor(N * (1 - landShare))];
  const landHeights = sorted.slice(Math.floor(N * (1 - landShare)));
  const rank = v => { let a = 0, b = landHeights.length; while (a < b) { const m = (a + b) >> 1; landHeights[m] < v ? a = m + 1 : b = m; } return a / landHeights.length; };

  const isLand = c => shape[c] >= level;
  const el = new Float32Array(N);
  for (let c = 0; c < N; c++) el[c] = isLand(c) ? rank(shape[c]) : Math.max(-1, (shape[c] - level) * 4);

  // Water cut off from the edge of the map is a lake.
  const ocean = new Uint8Array(N), stack = [];
  for (let c = 0; c < N; c++) { const x = c % W, y = (c / W) | 0; if (!isLand(c) && (x === 0 || y === 0 || x === W - 1 || y === H - 1)) { ocean[c] = 1; stack.push(c); } }
  while (stack.length) { const c = stack.pop(); around(c, 1, n => { if (!ocean[n] && !isLand(n)) { ocean[n] = 1; stack.push(n); } }); }

  const tempNoise = noise(rng, 30, 3), wetNoise = noise(rng, 24, 3), south = rng.chance(.5) ? 1 : -1;
  const peak = 1 - (.05 + base.mtn * .2), cells = new Uint8Array(N), temp = new Float32Array(N);
  for (let c = 0; c < N; c++) {
    const y = ((c / W) | 0) / H - .5, h = el[c];
    const t = temp[c] = base.temp + y * .24 * south + (tempNoise[c] - .5) * .34 - Math.max(0, h - .7) * .4;
    const m = base.wet + (wetNoise[c] - .5) * .8;
    let b;
    if (!isLand(c)) b = ocean[c] ? (h < -.28 ? 'deep' : 'sea') : 'fresh';
    else {
      let coast = false; around(c, 1, n => { if (ocean[n]) coast = true; });
      if (h > peak) b = t < .12 ? 'snow' : 'mountain';
      else if (t < .17) b = 'snow';
      else if (coast) b = 'beach';
      else if (t < .34) b = m > .42 ? 'taiga' : t < .24 ? 'snow' : 'grass';
      else if (t > .6) b = m < .22 ? (h > .55 ? 'badland' : 'desert') : m < .45 ? (h > .62 ? 'badland' : 'savanna') : m < .58 ? 'grass' : m > .72 && h < .28 ? 'swamp' : 'jungle';
      else b = m < .16 ? (h > .5 ? 'badland' : 'desert') : m < .5 ? 'grass' : m > .72 && h < .25 ? 'swamp' : 'forest';
    }
    cells[c] = ID[b];
  }

  // One volcano, if the region has them.
  if (base.volcano || rng.chance(.2)) {
    let best = -1, score = -Infinity;
    for (let i = 0; i < 400; i++) {
      const c = rng.int(9, H - 10) * W + rng.int(9, W - 10);
      const s = el[c] + rng.next() * .25; if (isLand(c) && s > score) { score = s; best = c; }
    }
    if (best >= 0) around(best, 6, (n, d) => { if (isLand(n) && d < 3.4 + wetNoise[n] * 2.6) { cells[n] = ID.volcano; el[n] = Math.max(el[n], 1 - d * .03); } });
  }

  // Rivers run from high ground to the nearest water.
  for (let i = 0, made = 0; i < 40 && made < 2 + Math.round(base.wet * 3); i++) {
    const c = rng.int(6, H - 7) * W + rng.int(6, W - 7);
    if (el[c] < .72 || cells[c] === ID.volcano) continue;
    const river = findPath(n => 1 + Math.max(0, el[n]) * 5 + wetNoise[(n * 7) % N] * 1.5, c, n => cells[n] <= ID.fresh, .1);
    if (!river || river.cells.length < 9) continue;
    for (const n of river.cells) if (isLand(n)) cells[n] = ID.fresh;
    made++;
  }

  // ---------- Town sites ----------
  const islands = new Int32Array(N).fill(-1), size = [];
  for (let c = 0; c < N; c++) if (isLand(c) && islands[c] < 0) {
    const id = size.length; let n = 0; islands[c] = id; stack.push(c);
    while (stack.length) { const q = stack.pop(); n++; around(q, 1, k => { if (isLand(k) && islands[k] < 0) { islands[k] = id; stack.push(k); } }); }
    size.push(n);
  }
  const water = (c, r, test) => { let hit = false; around(c, r, n => { hit ||= test(cells[n]); }); return hit; };
  const sites = [], candidates = [];
  for (let y = 5; y < H - 5; y++) for (let x = 6; x < W - 6; x++) {
    const c = y * W + x;
    if (isLand(c) && cells[c] !== ID.fresh && cells[c] !== ID.volcano && size[islands[c]] > 14) candidates.push(c);
  }
  const score = new Map(candidates.map(c => [c, (cells[c] === ID.mountain ? -1 : 0) + (water(c, 2, b => b <= ID.fresh) ? 1 : 0)])); // coarse, so the shuffle still matters
  for (let gap = 17; sites.length < townCount && gap > 3; gap -= 1) {
    for (const c of rng.shuffle(candidates).sort((a, b) => score.get(b) - score.get(a))) {
      if (sites.length >= townCount) break;
      if (sites.every(s => distance(s, c) >= gap)) sites.push(c);
    }
    if (sites.length < townCount) sites.length = gap > 9 ? 0 : sites.length; // retry tighter from scratch while there is room to
  }

  const biomeAt = c => {
    if (water(c, 2, b => b <= ID.sea)) return 'beach';
    if (water(c, 2, b => b === ID.fresh)) return 'fresh';
    const near = []; around(c, 2, n => near.push(T[cells[n]]));
    return tally(near).find(([b]) => b !== 'beach')?.[0] ?? 'beach';
  };

  // ---------- Progression: which town comes after which ----------
  const step = n => STEP[T[cells[n]]];
  const n = sites.length, link = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let a = 0; a < n; a++) {
    const todo = new Map(sites.map((c, b) => [c, b]).slice(a + 1));
    if (todo.size) findPath(step, sites[a], (c, k) => { const b = todo.get(c); if (b !== undefined) { link[a][b] = link[b][a] = k; todo.delete(c); } return !todo.size; });
  }
  const mild = { grass: 3, beach: 2.5, fresh: 2.5, forest: 2, savanna: 2, taiga: 1.5 };
  let start = 0, bestStart = -Infinity;
  sites.forEach((c, i) => {
    const edge = Math.max(Math.abs((c % W) / W - .5), Math.abs(((c / W) | 0) / H - .5));
    const s = (mild[biomeAt(c)] ?? 0) + edge * 4 + rng.next(); if (s > bestStart) { bestStart = s; start = i; }
  });
  const far = Math.max(...link[start]);
  let league = -1, bestLeague = -Infinity;
  sites.forEach((c, i) => { if (i === start) return; const s = link[start][i] / far * 1.5 + el[c] + rng.next() * .4; if (s > bestLeague) { bestLeague = s; league = i; } });

  const order = [start], edges = [], left = new Set(sites.map((_, i) => i).filter(i => i !== start && i !== league));
  const attach = targets => {
    let best = null;
    order.forEach((u, k) => { for (const v of targets) { const s = link[u][v] * (1 + .13 * Math.min(4, order.length - 1 - k)); if (!best || s < best.s) best = { s, u, v }; } });
    order.push(best.v); edges.push([best.u, best.v]); left.delete(best.v);
  };
  while (left.size) attach(left);
  // A few late-game shortcuts that close loops.
  const place = i => order.indexOf(i), joined = (a, b) => edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
  const typical = edges.map(([u, v]) => link[u][v]).sort((a, b) => a - b)[edges.length >> 1];
  const loops = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++)
    if (a !== league && b !== league && !joined(a, b) && Math.abs(place(a) - place(b)) > 2 && link[a][b] < typical * 1.5) loops.push([a, b]);
  loops.sort((x, y) => link[x[0]][x[1]] - link[y[0]][y[1]]);
  const extra = [];
  for (const l of loops) if (extra.length < 2 && extra.every(e => !e.some(i => l.includes(i)))) extra.push(l);
  attach([league]);
  const all = [...edges.slice(0, -1).map(e => [...e, 'main']), ...extra.map(e => [...e, 'extra']), [...edges.at(-1), 'league']];

  // ---------- Roads ----------
  const road = new Uint8Array(N), routes = [], pins = [...sites]; // pins: where map markers sit, so they don't overlap
  const towns = order.map(i => ({ c: sites[i], x: sites[i] % W, y: (sites[i] / W) | 0, biome: biomeAt(sites[i]) }));
  for (const [u, v, kind] of all) {
    const ends = [sites[u], sites[v]], blocked = new Uint8Array(N);
    sites.forEach(s => { if (!ends.includes(s)) around(s, 2, k => { blocked[k] = 1; }); });
    const path = findPath(k => step(k) + (blocked[k] ? 40 : 0) + (road[k] === 1 ? 5 : road[k] === 2 ? 2.5 : 0), ends[0], ends[1]).cells;
    for (const c of path) { road[c] = 1; around(c, 1, k => { if (!road[k]) road[k] = 2; }); }
    const parts = path.length > 34 ? [path.slice(0, path.length >> 1), path.slice(path.length >> 1)] : [path];
    parts.forEach((cellsOf, p) => {
      const inner = cellsOf.filter(c => distance(c, ends[0]) > 1.5 && distance(c, ends[1]) > 1.5);
      const body = inner.length ? inner : cellsOf;
      // Terrain in the corridor around the road decides what lives there.
      const names = [];
      for (const c of body) { names.push(T[cells[c]], T[cells[c]]); around(c, 1, k => names.push(T[cells[k]])); }
      const mix = {};
      for (const [b, k] of tally(names)) if (k / names.length > .07) mix[b === 'deep' ? 'sea' : b] = (mix[b === 'deep' ? 'sea' : b] ?? 0) + k / names.length;
      const wet = body.filter(c => cells[c] <= ID.sea).length / body.length, middle = body.length >> 1;
      const room = c => Math.min(3.4, ...pins.map(k => distance(k, c)));
      const mid = body.map((c, i) => [c, room(c) * 10 - Math.abs(i - middle)]).sort((a, b) => b[1] - a[1])[0][0];
      pins.push(mid);
      const ranked = Object.entries(mix).sort((a, b) => b[1] - a[1]);
      const biome = wet > .5 ? 'sea' : (ranked.find(([b]) => b !== 'sea') ?? ranked[0])[0];
      routes.push({ kind, from: place(u), to: place(v), part: p, parts: parts.length, cells: cellsOf, c: mid, x: mid % W, y: (mid / W) | 0, mix, biome });
    });
  }

  // ---------- Spots off the road for dungeons ----------
  const taken = towns.map(t => t.c);
  const spotNear = route => {
    const options = [];
    for (const c of route.cells) around(c, 5, (k, d) => {
      const x = k % W, y = (k / W) | 0;
      if (d >= 2 && !road[k] && cells[k] !== ID.deep && x > 4 && x < W - 5 && y > 4 && y < H - 5 && taken.every(t => distance(t, k) > 4.5) && pins.every(t => distance(t, k) > 3.2)) options.push(k);
    });
    const want = { volcano: 5, mountain: 3, badland: 2, sea: route.biome === 'sea' ? 1 : .05, fresh: .2 };
    const c = rng.weighted(options, k => want[T[cells[k]]] ?? 1);
    if (c === undefined) return null;
    taken.push(c);
    const spur = findPath(k => step(k), c, k => road[k] === 1).cells;
    return { c, x: c % W, y: (c / W) | 0, biome: T[cells[c]] === 'deep' ? 'sea' : T[cells[c]], spur };
  };
  const remoteSpot = () => {
    let best = null, score = -Infinity;
    for (let i = 0; i < 300; i++) {
      const c = rng.int(6, H - 7) * W + rng.int(6, W - 7);
      const s = Math.min(14, ...taken.map(t => distance(t, c))) + (isLand(c) ? 3 : 0) - (road[c] ? 10 : 0); if (s > score) { score = s; best = c; }
    }
    taken.push(best);
    return { c: best, x: best % W, y: (best / W) | 0, biome: T[cells[best]], spur: [] };
  };
  return { W, H, cells, el, temp, towns, routes, spotNear, remoteSpot };
};
}
