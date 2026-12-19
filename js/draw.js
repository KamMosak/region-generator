// Paints the terrain as a pixel-art town map.
{
const RG = (globalThis.RG ??= {});
const S = 8; // pixels per map cell
// [base, shade, highlight]
const PAINT = {
  deep: ['#2f7fc4', '#2b76b8', '#4a97d8'], sea: ['#4aa3e0', '#449bd7', '#86c8f2'], fresh: ['#5db4ea', '#52a9e0', '#a3daf7'], beach: ['#f2dea0', '#e3c981', '#fbf0c8'],
  grass: ['#8fcf6a', '#7bbd58', '#b0e08a'], savanna: ['#d2c766', '#bfb253', '#e4db8c'], forest: ['#5da24c', '#3d7d3a', '#83c46a'], taiga: ['#6a9d84', '#3b6b5e', '#d5e8e2'],
  jungle: ['#3f9450', '#226b3e', '#74c25c'], swamp: ['#7f9a62', '#5d7a58', '#a6b878'], desert: ['#ecc778', '#d9ae5c', '#f8dea0'], badland: ['#cf8656', '#aa6240', '#e6a877'],
  mountain: ['#b39a7c', '#80694f', '#dccbb0'], volcano: ['#75605c', '#463a3c', '#ff7a3c'], snow: ['#e9f2f8', '#c3d6e4', '#ffffff'],
};

RG.drawMap = (canvas, map) => {
  const { W, H, cells, el, temp } = map, T = RG.TERRAIN, names = Array.from(cells, c => T[c]);
  canvas.width = W * S; canvas.height = H * S;
  const g = canvas.getContext('2d');
  const at = (x, y) => names[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))];
  const wet = b => b === 'deep' || b === 'sea' || b === 'fresh';
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const b = at(x, y), [base, shade, light] = PAINT[b === 'mountain' && temp[y * W + x] < .22 ? 'snow' : b], X = x * S, Y = y * S, r = hash(x, y) % 16;
    px(X, Y, S, S, base);
    if (wet(b)) {
      if (r === 3) { px(X + 1, Y + 4, 3, 1, light); px(X + 4, Y + 3, 2, 1, light); }
      if (b === 'sea' && at(x, y + 1) === 'deep') px(X, Y + S - 2, S, 2, '#3d92d2');
    } else {
      if (r < 3) px(X + (r * 2 + 1), Y + 3, 2, 1, shade);
      if (r === 5) px(X + 4, Y + 5, 2, 1, light);
      if (b === 'grass' && r === 7) { px(X + 2, Y + 3, 1, 2, shade); px(X + 4, Y + 2, 1, 3, shade); px(X + 6, Y + 3, 1, 2, shade); }
      if (b === 'grass' && r === 11 && hash(y, x) % 3 === 0) { px(X + 3, Y + 3, 2, 2, '#f7e06a'); }
      if (b === 'desert' && r > 12) { px(X, Y + 5, 3, 1, shade); px(X + 3, Y + 4, 3, 1, shade); px(X + 6, Y + 5, 2, 1, shade); }
      if (b === 'swamp' && r > 11) { px(X + 1, Y + 3, 6, 3, '#5d9aa0'); px(X + 2, Y + 3, 3, 1, '#8cc0c0'); }
      if (b === 'badland' && y % 2) px(X, Y + 5, S, 1, shade);
      if (b === 'savanna' && r === 9) { px(X + 1, Y + 1, 6, 2, '#7d9a48'); px(X + 4, Y + 3, 1, 3, '#7a5c3a'); }
      if (b === 'desert' && r === 8 && hash(y, x) % 4 === 0) { px(X + 3, Y + 1, 2, 6, '#4f9258'); px(X + 1, Y + 3, 1, 2, '#4f9258'); px(X + 6, Y + 2, 1, 2, '#4f9258'); }
    }
  }
  // Shorelines: foam on the water, a low cliff under the land.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x * S, Y = y * S, b = at(x, y);
    if (!wet(b)) continue;
    const foam = b === 'fresh' ? '#8fd0f3' : '#b9e2fa';
    if (!wet(at(x, y - 1))) { px(X, Y, S, 2, PAINT[at(x, y - 1)][1]); px(X, Y + 2, S, 1, foam); }
    if (!wet(at(x - 1, y))) px(X, Y, 1, S, foam);
    if (!wet(at(x + 1, y))) px(X + S - 1, Y, 1, S, foam);
    if (!wet(at(x, y + 1))) px(X, Y + S - 1, S, 1, foam);
  }

  const road = new Map();
  map.routes.forEach(r => r.cells.forEach(c => road.set(c, r)));
  map.spurs?.forEach(cellsOf => cellsOf.forEach(c => { if (!road.has(c)) road.set(c, 'spur'); }));
  const town = new Set(map.towns.flatMap(t => [0, 1, -1].flatMap(i => [0, 1, -1].map(j => t.c + i + j * W))));

  // Trees, peaks and lava, back to front so nearer rows overlap farther ones.
  const tree = (X, Y, b) => {
    const [, dark, light] = PAINT[b];
    if (b === 'taiga') { px(X + 3, Y - 3, 2, 2, '#4f8272'); px(X + 2, Y - 1, 4, 3, '#4f8272'); px(X + 1, Y + 2, 6, 3, '#4f8272'); px(X + 4, Y - 2, 1, 7, dark); px(X + 5, Y, 1, 5, dark); px(X + 6, Y + 3, 1, 2, dark); px(X + 2, Y - 1, 2, 1, light); px(X + 1, Y + 2, 2, 1, light); px(X + 3, Y + 5, 2, 2, '#5f4a38'); return; }
    const mid = b === 'jungle' ? '#2f8246' : '#4b9044';
    px(X + 1, Y - 2, 6, 7, mid); px(X, Y - 1, 8, 5, mid); px(X + 5, Y - 1, 3, 5, dark); px(X + 2, Y + 3, 5, 2, dark); px(X + 2, Y - 1, 2, 2, light); px(X + 3, Y + 5, 2, 2, '#5f4a38');
  };
  const peak = (X, Y, w, cold, fire) => {
    const h = w * .9, mid = X + w / 2, body = fire ? '#85706a' : '#b89e7e', dark = fire ? '#4a3d3f' : '#80694f';
    for (let i = 0; i < h; i++) {
      const half = Math.max(1, Math.round((i / h) * w / 2)), yy = Math.round(Y + w - h + i - 2), cap = i < h * (cold ? .6 : .28);
      px(mid - half, yy, half, 1, cap && !fire ? '#ffffff' : body); px(mid, yy, half, 1, cap && !fire ? '#cfdfea' : dark);
    }
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = y * W + x, b = at(x, y), X = x * S, Y = y * S;
    if (road.has(c) || town.has(c)) continue;
    if ((b === 'forest' || b === 'jungle' || b === 'taiga') && hash(x, y) % 9 > 1) tree(X, Y, b);
    else if ((b === 'mountain' || b === 'volcano' || (b === 'snow' && el[c] > .86)) && (x + y) % 2 === 0) {
      const big = [1, W, W + 1].every(k => names[c + k] === b && !road.has(c + k) && !town.has(c + k)) && hash(x, y) % 3 > 0;
      peak(X, Y - (big ? 2 : 0), big ? 16 : 10, temp[c] < .3, b === 'volcano');
    } else if (b === 'volcano' && hash(x, y) % 4 === 0) { px(X + 1, Y + 4, 5, 2, '#d8452a'); px(X + 2, Y + 4, 3, 1, '#ffb04a'); }
  }

  // Roads: sand on land, planks over rivers, buoys at sea.
  for (const [c, r] of road) {
    const x = c % W, y = (c / W) | 0, X = x * S, Y = y * S, b = at(x, y);
    if (b === 'deep' || b === 'sea') { if ((x + y) % 2 === 0) { px(X + 2, Y + 2, 4, 4, '#ffffff'); px(X + 2, Y + 4, 4, 2, '#e8483f'); } continue; }
    const linked = (i, j) => { const k = (y + j) * W + x + i; return road.has(k) && (road.get(k) === r || r === 'spur' || road.get(k) === 'spur'); };
    const fillCol = b === 'fresh' ? '#b98a55' : r === 'spur' ? '#e0cf9c' : '#f6e8bb', rim = b === 'fresh' ? '#7c5730' : '#b89a5e';
    const arm = r === 'spur' ? 2 : 1;
    const bar = (col, i) => {
      px(X + i, Y + i, S - 2 * i, S - 2 * i, col);
      if (linked(1, 0)) px(X + S - i, Y + i, i, S - 2 * i, col);
      if (linked(-1, 0)) px(X, Y + i, i, S - 2 * i, col);
      if (linked(0, 1)) px(X + i, Y + S - i, S - 2 * i, i, col);
      if (linked(0, -1)) px(X + i, Y, S - 2 * i, i, col);
    };
    bar(rim, arm - 1); bar(fillCol, arm);
    if (b === 'fresh') { px(X + 3, Y + 1, 1, S - 2, rim); px(X + 6, Y + 1, 1, S - 2, rim); }
  }
};

// A standalone picture of the map with names, for saving.
RG.mapImage = (region, source) => {
  const k = 2, c = document.createElement('canvas'), head = 90;
  c.width = source.width * k; c.height = source.height * k + head;
  const g = c.getContext('2d'), cell = S * k, pixel = '"Jersey 20", "Trebuchet MS", sans-serif';
  g.fillStyle = '#1d5f94'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingEnabled = false; g.drawImage(source, 0, head, source.width * k, source.height * k);
  g.fillStyle = '#fff'; g.font = `400 60px ${pixel}`; g.textBaseline = 'middle'; g.fillText(`The ${region.name} region`, 28, head / 2 + 2);
  g.textAlign = 'center';
  for (const p of region.places) {
    const x = (p.x + .5) * cell, y = (p.y + .5) * cell + head, town = p.kind === 'town' || p.kind === 'league', r = town ? 17 : 12;
    g.fillStyle = '#16232e'; g.fillRect(x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4);
    g.fillStyle = p.kind === 'league' ? '#8a4fd0' : p.gym ? '#d8322f' : town ? '#f5a623' : p.kind === 'dungeon' ? '#4a3f55' : '#ffffff'; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.fillStyle = p.kind === 'route' || (town && !p.gym && p.kind !== 'league') ? '#16232e' : '#fff'; g.font = `700 ${town ? 17 : 14}px Figtree, "Segoe UI", sans-serif`;
    g.fillText(town ? p.code : p.code.replace(/^R/, ''), x, y + 1);
  }
  for (const p of region.places) { // names go on last, above every marker
    const x = (p.x + .5) * cell, y = (p.y + .5) * cell + head;
    if (p.kind === 'town' || p.kind === 'league') {
      const ly = p.y > region.map.H - 8 ? y - 34 : y + 34, label = p.kind === 'league' ? 'League' : p.name.replace(/ (Town|City|Village)$/, '');
      g.font = `400 28px ${pixel}`; g.lineWidth = 6; g.strokeStyle = '#16232e'; g.lineJoin = 'round'; g.strokeText(label, x, ly); g.fillStyle = '#fff'; g.fillText(label, x, ly);
    }
  }
  return c;
};
}
