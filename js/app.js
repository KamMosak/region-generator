// The page: reads options, generates a region and shows it.
{
const RG = globalThis.RG, $ = id => document.getElementById(id), { cap, fill } = RG;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TYPE_COLOR = { normal: '#a0a29f', fire: '#f0803c', water: '#4d90d5', grass: '#63bb5b', electric: '#f3d23b', ice: '#74cec0', fighting: '#ce4069', poison: '#ab6ac8', ground: '#d97746', flying: '#92aade', psychic: '#f97176', bug: '#90c12c', rock: '#c7b78b', ghost: '#5269ac', dragon: '#0a6dc4', dark: '#5a5366', steel: '#5a8ea1', fairy: '#ec8fe6' };
const darkText = new Set(['normal', 'fire', 'grass', 'electric', 'ice', 'ground', 'flying', 'psychic', 'bug', 'rock', 'fairy', 'water', 'poison', 'steel']);
const BIOME = { grass: 'Grassland', savanna: 'Savanna', forest: 'Forest', taiga: 'Snowy pine forest', jungle: 'Jungle', swamp: 'Swamp', desert: 'Desert', badland: 'Badlands', mountain: 'Mountain', volcano: 'Volcanic', snow: 'Snowfield', beach: 'Coast', sea: 'Sea', fresh: 'Waterside' };
const MOVES_FILE = document.currentScript.dataset.moves; // versioned address, see tools/stamp.mjs
const TEAM_SIZE = 6;
let region = null, selected = 0, held = { team: [], box: [] };

// ---------- Small pieces ----------
const chip = t => `<span class="type" style="background:${TYPE_COLOR[t]};color:${darkText.has(t) ? '#14181c' : '#fff'}">${cap(t)}</span>`;
const chips = id => region.typesOf(id).map(chip).join('');
const sprite = (id, size = 72) => `<img src="assets/sprites/${id}.png" alt="" width="${size}" height="${size}" loading="lazy"${region.forms[id] ? ` class="form" style="--hue:${region.forms[id].hue}deg"` : ''}>`;
// A die that rolls one part again; only shown while "Randomise parts" is on. Keys are explained in js/edits.js.
const DIE = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="3"/><circle cx="6.5" cy="6.5" r="1.7"/><circle cx="13.5" cy="13.5" r="1.7"/><circle cx="13.5" cy="6.5" r="1.7"/><circle cx="6.5" cy="13.5" r="1.7"/></svg>';
const die = (key, label, word = '') => region.rolls.has(key) ? `<button type="button" class="die${word ? ' wide' : ''}" data-roll="${key}" aria-label="Randomise ${esc(label)}" title="Randomise ${esc(label)}">${DIE}${word ? `<span>${esc(word)}</span>` : ''}</button>` : '';
// Only goes where a Pokémon can be yours: wild ones, starters, the Pokédex and its popup. Not on other trainers' teams.
const plus = id => `<button type="button" class="plus" data-add="${id}" aria-label="Add ${esc(region.nameOf(id))} to my team" title="Add to my team">+</button>`;
const slot = (key, id, note, size, extra, more = '') => mon(id, note, size, extra, more + die(key, region.nameOf(id)));
const mon = (id, note = '', size, extra = '', more = '') => `<span class="slot"><button type="button" class="mon" data-mon="${id}">${sprite(id, size)}<b>${esc(region.nameOf(id))}</b>${note ? `<small>${esc(note)}</small>` : ''}${extra ? `<small class="from">${esc(extra)}</small>` : ''}</button>${more}</span>`;
const party = (team, key) => `<div class="party">${team.map((m, i) => slot(`${key}.m${i}`, m.id, `Lv. ${m.level}`, 64)).join('')}${die(key + '.team', 'the whole team', 'Team')}</div>`;
const starterRow = (note, size) => `<div class="party">${region.starters.map((id, i) => slot('S' + i, id, note, size, '', plus(id))).join('')}</div>`;
const link = p => `<button type="button" class="link" data-place="${p.i}">${esc(p.name)}</button>`;
const tag = p => `<span class="code ${look(p)}">${esc(p.code)}</span>`;
const look = p => p.kind === 'league' ? 'league' : p.gym ? 'gym' : p.kind;
const withMons = (text, ids) => esc(fill(text, { '': '\u0001' })).replace('\u0001', ids.map(id => `<button type="button" class="link" data-mon="${id}">${esc(region.nameOf(id))}</button>`).join(' or '));

const wild = p => p.wild.length ? `<div class="wilds">${[...new Set(p.wild.map(w => w.how))].map(how => `<div class="wild"><h4>${esc(how)}</h4><div class="party">${p.wild.map((w, i) => w.how === how ? slot(`${p.key}.w${i}`, w.id, `${w.rate}%`, 64, '', plus(w.id)) : '').join('')}</div></div>`).join('')}${die(p.key + '.wild', 'all wild Pokémon here', 'All wild Pokémon')}</div>` : '';
const notes = p => [
  p.gift && `<li><b>${p.gift.fossil ? 'Fossil' : 'Gift'}</b> ${withMons(p.gift.text, p.gift.ids)}${die(p.key + '.gift', 'this gift')}</li>`,
  p.special && `<li><b>One-off</b> ${withMons(p.special.text, [p.special.id])}${die(p.key + '.special', 'this encounter')}</li>`,
  p.event && `<li><b>Story</b> ${esc(p.event)}${die(p.key + '.event', 'this story moment')}</li>`,
  ...(p.legends ?? []).map(l => `<li class="gold"><b>Legendary</b> ${withMons('{} waits here at Lv. ' + l.level + '.', [l.id])}${die('L' + region.legends.findIndex(x => x.id === l.id), region.nameOf(l.id))}</li>`),
].filter(Boolean).join('');
// Rival and villain battles. A die here rolls that Pokémon for every battle it appears in.
const squad = (t, size = 64) => `<div class="party">${t.team.map(m => slot(m.roll, m.id, `Lv. ${m.level}`, size, m.isNew && m.from ? 'from ' + m.from.name : '')).join('')}${t.roll ? die(t.roll, 'the whole team', 'Team') : ''}</div>`;
const battles = p => p.battles.map(b => `<div class="battle ${b.kind === 'rival' ? 'rival' : 'crew'}"><h4>${esc(b.title)}</h4><p>${esc(b.text)}</p><div class="wilds">${b.teams.map(t => `<div>${b.teams.length > 1 ? `<h5>${esc(t.label)}</h5>` : ''}${squad(t)}</div>`).join('')}</div></div>`).join('');
const meets = list => list.map(b => `<li><p>${link(b.place)}</p><div class="wilds">${b.teams.map(t => `<div>${b.teams.length > 1 ? `<h5>${esc(t.label)}</h5>` : ''}${squad(t, 56)}</div>`).join('')}</div></li>`);
const where = p => p.real ? ` <span class="real">Based on ${esc(p.real)}.</span>` : '';
const facts = p => [p.kind === 'dungeon' ? p.label : BIOME[p.biome], p.weather, p.optional && 'Optional', p.wild.length && `Lv. ${Math.min(...p.wild.map(w => w.min))} to ${Math.max(...p.wild.map(w => w.max))}`].filter(Boolean).map(f => `<span>${esc(f)}</span>`).join('') + die(p.key + '.weather', 'the weather', 'Weather');
const about = p => `<p>${esc(p.text)}.${where(p)}${die(p.key + '.text', 'the description')}</p>`;
const gymTitle = y => `Gym ${y.i}: ${esc(y.name)}${die(y.town.key + '.who', 'the gym leader')} ${chip(y.type)}${die(y.town.key + '.type', 'the gym type and team')}`;
const gymLine = y => `<p>${esc(y.name)} is ${esc(y.job)} who ${esc(y.quirk)}. Gym puzzle: ${esc(y.puzzle)}.</p>`;

// ---------- The map ----------
function drawMap(repaint) {
  const { map, places } = region;
  map.spurs = region.dungeons.map(d => d.spur);
  if (repaint) RG.drawMap($('terrain'), map);
  $('terrain').setAttribute('aria-label', `Map of the ${region.name} region. Every place on it is listed under The journey.`);
  $('trail').setAttribute('viewBox', `0 0 ${map.W} ${map.H}`);
  $('markers').innerHTML = places.map(p => {
    const town = p.kind === 'town' || p.kind === 'league';
    return `<button type="button" class="pin ${look(p)}${p.y > map.H - 9 ? ' up' : ''}" data-place="${p.i}" data-keep style="left:${(p.x + .5) / map.W * 100}%;top:${(p.y + .5) / map.H * 100}%" aria-label="${esc(p.name)}"><i>${esc(town ? p.code : p.code.replace(/^R/, ''))}</i>${town ? `<span>${esc(p.kind === 'league' ? 'League' : p.name.replace(/ (Town|City|Village)$/, ''))}</span>` : ''}</button>`;
  }).join('');
}

function select(i, keepScroll) {
  const at = keepScroll ? $('spot').querySelector('.inner')?.scrollTop ?? 0 : 0;
  selected = (i + region.places.length) % region.places.length;
  const p = region.places[selected], { map } = region, next = region.places[(selected + 1) % region.places.length];
  for (const b of $('markers').children) b.classList.toggle('on', +b.dataset.place === selected);
  const line = p.cells ?? (p.spur?.length ? p.spur : null);
  $('trail').innerHTML = line ? `<polyline points="${line.map(c => `${c % map.W + .5},${((c / map.W) | 0) + .5}`).join(' ')}"/>` : '';
  $('spot').innerHTML = `
    <div class="steer"><button type="button" data-step="-1" aria-label="Previous stop">◀</button><span>Stop ${selected + 1} of ${region.places.length}</span><button type="button" data-step="1" aria-label="Next stop: ${esc(next.name)}">▶</button></div>
    <div class="inner"><h2>${esc(p.name)}${die(p.key + '.name', 'the name')}</h2><p class="facts">${facts(p)}</p>${about(p)}
    ${p.gym ? `<div class="gymbox"><h3>${gymTitle(p.gym)}</h3>${gymLine(p.gym)}${party(p.gym.team, p.key)}</div>` : ''}
    ${p.kind === 'league' ? `<p>Face ${region.elite.map(e => `${esc(e.name)} ${chip(e.type)}`).join(', ')} and then Champion ${esc(region.champion.name)}.</p>` : ''}
    ${selected === 0 ? `<h4>Choose your partner</h4>${starterRow('', 88)}<p>${esc(region.professor.name)} runs the lab here.</p>` : ''}
    ${notes(p) ? `<ul class="notes">${notes(p)}</ul>` : ''}${battles(p)}${wild(p)}</div>
    ${region.rolls.has(p.key) ? `<button type="button" class="reroll" data-roll="${p.key}">${DIE} Randomise this ${p.kind === 'route' ? 'route' : p.kind === 'town' ? 'town' : 'place'}</button>` : ''}`;
  $('spot').querySelector('.inner').scrollTop = at;
}

// ---------- The rest of the page ----------
function trainerCard(t, key, title, sub) {
  return `<article class="card"><header style="--type:${TYPE_COLOR[t.type]}"><h3>${esc(t.name)}${die(key + '.who', 'the person')}</h3><p>${title}</p></header><div>${sub}${party(t.team, key)}${die(t.town ? key + '.gym' : key, 'everything about this trainer', 'Whole trainer')}</div></article>`;
}

// Swaps in only the children that changed, so one roll never makes the rest of the page flicker.
function patch(box, parts) {
  const old = box.parts ?? [];
  if (old.length !== parts.length || box.children.length !== parts.length) box.innerHTML = parts.join('');
  else parts.forEach((html, i) => { if (html !== old[i]) box.children[i].outerHTML = html; });
  box.parts = parts;
}

function render(same) {
  const g = region, { professor, rival, villains, champion } = g;
  document.title = `${g.name}: Pokémon region generator`;
  $('name').textContent = `The ${g.name} region`;
  $('basis').textContent = `Loosely based on ${g.base.name}. ${g.gyms.length} gyms, ${g.routes.length} routes, ${g.pokedex.length} Pokémon.`;
  $('nameRoll').innerHTML = die('NM', 'the region name');
  drawMap(!same); select(same ? selected : 0, same);
  const n = g.edits.length;
  $('changes').hidden = !n && !document.body.classList.contains('editing');
  $('changeText').textContent = n ? `${n} ${n === 1 ? 'change' : 'changes'} made to this region.` : 'Click a die to randomise just that part.';
  $('undo').hidden = $('undoAll').hidden = !n;

  patch($('cast'), [`
    <article><h3>${esc(professor.name)}${die('PR', 'the professor')}</h3><p>The regional professor studies ${esc(professor.field)} and ${esc(professor.quirk)}. Your first choice is between these three:</p>${starterRow('', 88)}</article>`, `
    <article><h3>${esc(rival.name)}, your rival${die('RV.who', 'your rival')}</h3><p>${esc(cap(rival.about))}. Starts with ${withMons('{}', [rival.starter])}. You battle ${g.battles.filter(b => b.kind === 'rival').length} times. Everything on the team was caught on the way there:</p><ol class="meets">${meets(g.battles.filter(b => b.kind === 'rival')).join('')}</ol></article>`]);

  $('crewName').textContent = villains.name;
  $('crewAbout').innerHTML = `<p>Led by ${esc(villains.boss)}, who ${esc(villains.goal)}. You will know them by their ${esc(villains.style)}. Hideout: ${link(villains.hideout)}. Showdown: ${link(villains.showdown)}.${die('VT.who', 'the boss, name and goal')}</p>${die('VT', 'the whole villain team', 'Everything about them')}`;
  const boss = g.battles.find(b => b.kind === 'boss'), minis = g.battles.filter(b => b.kind === 'admin');
  patch($('crewCards'), [`<article class="card"><header style="--type:#d8322f"><h3>${esc(villains.boss)}</h3><p>Boss</p></header><div><p class="at">${link(boss.place)}</p><p>${esc(boss.text)}</p>${squad(boss.teams[0])}</div></article>`,
    ...minis.map(b => { const n = g.admins.findIndex(x => x.place === b.place), x = g.admins[n]; return `<article class="card"><header style="--type:#7a5bb5"><h3>${esc(x.name)}${die(`A${n}.who`, 'this admin')}</h3><p>Miniboss</p></header><div><p class="at">${link(b.place)}</p><p>${esc(cap(x.about))}.</p>${squad(b.teams[0])}</div></article>`; })]);
  patch($('gruntList'), meets(g.battles.filter(b => b.kind === 'grunts')));

  patch($('steps'), g.places.map(p => `<li><div class="who"><div class="named"><button type="button" class="stop" data-place="${p.i}">${tag(p)}<b>${esc(p.name)}</b></button>${die(p.key + '.name', 'the name')}</div><p class="facts">${facts(p)}</p>${about(p)}${die(p.key, 'everything here', p.kind === 'route' ? 'Whole route' : p.kind === 'town' ? 'Whole town' : 'Whole place')}</div><div class="what">${p.gym ? `<p class="gymnote">${gymTitle(p.gym)}</p>` : ''}${p.i === 0 ? starterRow('Starter', 64) : ''}${notes(p) ? `<ul class="notes">${notes(p)}</ul>` : ''}${battles(p)}${wild(p)}</div></li>`));

  patch($('gymCards'), g.gyms.map(y => trainerCard(y, y.town.key, `${chip(y.type)}${die(y.town.key + '.type', 'the gym type and team')} ${esc(y.badge)}`, `<p class="at">${link(y.town)}</p>${gymLine(y)}`)));
  patch($('eliteCards'), g.elite.map((e, i) => trainerCard(e, 'E' + i, chip(e.type) + die(`E${i}.type`, 'the type and team'), `<p>${esc(cap(e.job))} who ${esc(e.quirk)}.</p>`)));
  patch($('champion'), [`<article class="champ"><div><h3>Champion ${esc(champion.name)}${die('CH.who', 'the Champion')}</h3><p>${esc(cap(champion.about))}.</p></div>${party(champion.team, 'CH')}</article>`]);

  $('formsLead').textContent = `These lines changed after settling in ${g.name}. Colours are tinted from the original sprites.`;
  patch($('formLines'), g.formLines.length ? g.formLines.map((f, i) => `<article><div class="evo">${f.line.map(id => `<div>${mon(id, '', 88)}<p>${chips(id)}</p></div>`).join('<span class="to" aria-hidden="true">▶</span>')}</div><p>${f.finalOnly ? `Only the final stage changed, ${esc(f.reason)}.` : `Adapted ${esc(f.reason)}.`} Found on ${link(f.place)}.</p><p>${die('F' + i, 'which Pokémon changed', 'New Pokémon')}${die(`F${i}.type`, 'its new types', 'New types')}</p></article>`) : ['<p>No lines qualified with these generations.</p>']);
  patch($('legendLines'), g.legends.length ? g.legends.map((l, i) => `<article class="legend">${slot('L' + i, l.id, '', 96)}<div><p>${chips(l.id)}</p><p><b>${esc(l.role)}</b>, Lv. ${l.level}, at ${link(l.place)}. ${esc(l.lore)}</p></div></article>`) : ['<p>No legendary Pokémon in these generations.</p>']);

  $('dexName').textContent = g.name;
  renderDex();
  renderTeam();
}

function renderDex() {
  const q = $('dexSearch').value.trim().toLowerCase(), type = $('dexType').value, final = $('dexFinal').checked;
  const list = region.pokedex.filter(e => region.nameOf(e.id).toLowerCase().includes(q) && (!type || region.typesOf(e.id).includes(type)) && (!final || (e.final && !e.legendary)));
  $('dexCount').textContent = list.length === region.pokedex.length ? `${list.length} Pokémon` : `${list.length} of ${region.pokedex.length}`;
  patch($('dexList'), list.length ? list.map(e => `<li>${mon(e.id, `#${String(e.no).padStart(3, '0')}`, 72, '', plus(e.id))}</li>`) : ['<li class="none">No Pokémon match.</li>']);
}

// The family as a tree, with the evolution condition on each arrow.
function familyTree(id) {
  const family = region.family(id), kids = p => family.filter(f => RG.DEX.get(f).prev === p);
  const node = p => `<div class="branch">${mon(p, p === id ? 'This one' : '', 72, '', plus(p))}${kids(p).length ? `<div class="kids">${kids(p).map(k => `<div class="branch"><span class="how">${esc(RG.DEX.get(k).evolves)}</span>${node(k)}</div>`).join('')}</div>` : ''}</div>`;
  // Families with many branches read better top-down, with the parent always in view.
  return `<div class="tree${family.some(f => kids(f).length > 3) ? ' down' : ''}">${node(family[0])}</div>`;
}

const heightOf = dm => { const inches = Math.round(dm * 3.93701); return `${dm / 10} m (${Math.floor(inches / 12)}′${String(inches % 12).padStart(2, '0')}″)`; };
const weightOf = hg => `${hg / 10} kg (${(hg * .220462).toFixed(1)} lb)`;
const bulbapedia = id => `https://bulbapedia.bulbagarden.net/wiki/${encodeURIComponent(RG.DEX.get(id).name.replace(/’/g, "'").replace(/ /g, '_')).replace('%3A', ':')}_(Pok%C3%A9mon)`;

// Move data is large, so it is only fetched when the first popup opens.
let learnReady;
const loadMoves = () => learnReady ??= new Promise((ok, fail) => {
  const tag = document.createElement('script');
  tag.src = MOVES_FILE; tag.onload = ok;
  tag.onerror = () => { learnReady = undefined; tag.remove(); fail(new Error('moves.js did not load')); };
  document.head.append(tag);
});
let moveTab = 'level';
function showMoves(id) {
  const { games, machines, moves, sets } = RG.LEARN, [game, level, tm, egg, eggFrom] = sets[id] ?? [];
  const box = $('monMoves');
  if (!game) { box.innerHTML = '<p>No moves on record.</p>'; return; }
  const list = text => text ? text.split(' ') : [];
  const tabs = {
    level: ['Level up', 'Level', list(level).map(m => { const [lv, move] = m.split('.'); return [lv === '0' ? 'Evolve' : lv, move]; }), 'Learns no moves by levelling up.'],
    tm: [game === 20 ? 'TMs and TRs' : 'TMs', game === 20 ? 'TM/TR' : 'TM', list(tm).map(m => [machines[game][m] ?? '–', m]), 'Cannot learn any TMs.'],
    egg: ['Breeding', '', list(egg).map(m => ['', m]), 'No egg moves.'],
  };
  const KIND = { 1: 'Status', 2: 'Physical', 3: 'Special' };
  const [, head, rows, none] = tabs[moveTab];
  box.innerHTML = `<div class="tabs" role="tablist" aria-label="Ways to learn moves">${Object.entries(tabs).map(([k, [label, , r]]) => `<button type="button" role="tab" id="tab-${k}" data-tab="${k}" aria-selected="${k === moveTab}" aria-controls="movePanel" tabindex="${k === moveTab ? 0 : -1}">${label} <small>${r.length}</small></button>`).join('')}</div>
    <div id="movePanel" role="tabpanel" aria-labelledby="tab-${moveTab}">
    ${moveTab === 'egg' && eggFrom && rows.length ? `<p class="hint">Inherited when it hatches as ${esc(RG.DEX.get(eggFrom).name)}.</p>` : ''}
    ${rows.length ? `<table><thead><tr>${head ? `<th>${head}</th>` : ''}<th>Move</th><th>Type</th><th class="num">Power</th><th class="num">Acc.</th></tr></thead><tbody>${rows.map(([how, m]) => { const [name, type, kind, power, acc] = moves[m]; return `<tr>${head ? `<td>${esc(how)}</td>` : ''}<td><b>${esc(name)}</b><small>${KIND[kind]}</small></td><td>${chip(type)}</td><td class="num">${power || '–'}</td><td class="num">${acc ? acc + '%' : '–'}</td></tr>`; }).join('')}</tbody></table>` : `<p>${none}</p>`}</div>
    <p class="hint">Moves as of Pokémon ${esc(games[game])}${region.forms[id] ? ', for the standard form' : ''}.</p>`;
}

let openId = 0;
function openMon(id) {
  const e = region.pokedex.find(x => x.id === id), p = RG.DEX.get(id), was = region.forms[id]?.was, family = region.family(id), found = e?.found ?? [];
  openId = id;
  $('mon').innerHTML = `<form method="dialog"><button aria-label="Close">✕</button></form>
    <div class="face">${sprite(id, 144)}</div><h2 id="monName">${esc(region.nameOf(id))}</h2>
    <p class="center">${e ? `#${String(e.no).padStart(3, '0')} ` : ''}${chips(id)}</p>
    <p class="center"><button type="button" class="join" data-add="${id}">+ Add to my team</button> <button type="button" class="join" data-add="${id}" data-to="box">+ Add to box</button></p>
    ${was ? `<p class="center">Normally ${was.map(cap).join(' and ')}.</p>` : ''}
    <dl class="size"><div><dt>Height</dt><dd>${heightOf(p.height)}</dd></div><div><dt>Weight</dt><dd>${weightOf(p.weight)}</dd></div></dl>
    <p class="center"><a class="out" href="${bulbapedia(id)}" target="_blank" rel="noopener">${esc(p.name)} on Bulbapedia ↗</a></p>
    ${family.length > 1 ? `<h3>Family</h3>${familyTree(id)}` : ''}
    <h3>Where to find it</h3>${found.length ? `<ul>${found.map(f => `<li>${link(f.place)}, ${esc(f.how.toLowerCase())}</li>`).join('')}</ul>` : `<p>${family.some(f => region.pokedex.find(x => x.id === f)?.found.length) ? 'Not found in the wild. Evolve or breed it from its family.' : 'Not found in the wild here. Only trainers use it.'}</p>`}
    <h3>Moves</h3><div id="monMoves"><p>Loading moves…</p></div>`;
  if (!$('mon').open) $('mon').showModal();
  $('mon').scrollTop = 0;
  loadMoves().then(() => { if (openId === id) showMoves(id); }, () => { if (openId === id) $('monMoves').innerHTML = '<p>The move list could not be loaded. Check that js/data/moves.js exists, then open this again.</p>'; });
}

// ---------- My team (up to six) and the box (everyone else), saved in this browser for each region ----------
const STORE = { team: 'region-teams', box: 'region-boxes' };
const readJson = key => { try { return JSON.parse(localStorage.getItem(key)) ?? {}; } catch { return {}; } };
const writeJson = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be blocked */ } };
const asLevel = n => Math.min(100, Math.max(1, Math.round(+n) || 1));
const load = list => {
  const saved = readJson(STORE[list])[core(region.options)];
  return Array.isArray(saved) ? saved.filter(m => RG.DEX.has(m?.id)).slice(0, list === 'team' ? TEAM_SIZE : Infinity).map(m => ({ id: m.id, level: asLevel(m.level) })) : [];
};
function save() {
  for (const list in STORE) {
    const { [core(region.options)]: _, ...others } = readJson(STORE[list]);
    writeJson(STORE[list], held[list].length ? { ...others, [core(region.options)]: held[list] } : others);
  }
}
function renderTeam() {
  $('teamCount').textContent = $('teamTally').textContent = `${held.team.length}/${TEAM_SIZE}`;
  $('boxCount').textContent = held.box.length;
  for (const list in STORE) {
    $(list + 'Empty').hidden = held[list].length > 0;
    $(list + 'List').innerHTML = held[list].map(({ id, level }, i) => {
      const name = esc(region.nameOf(id)), at = `data-list="${list}" data-member="${i}"`, [arrow, to, place] = list === 'team' ? ['↓', 'Box', 'the box'] : ['↑', 'Team', 'my team'];
      return `<li><button type="button" class="pic" data-mon="${id}" aria-label="About ${name}">${sprite(id, 64)}</button><div><b>${name}</b><p>${chips(id)}</p><div class="level"><button type="button" data-lift="-1" ${at} aria-label="Lower ${name}’s level">−</button><label>Lv. <input type="number" min="1" max="100" value="${level}" ${at} aria-label="${name}’s level"></label><button type="button" data-lift="1" ${at} aria-label="Raise ${name}’s level">+</button></div></div><div class="away"><button type="button" class="drop" data-drop ${at} aria-label="Remove ${name}" title="Remove">✕</button><button type="button" class="move" data-move ${at} aria-label="Move ${name} to ${place}" title="Move to ${place}">${arrow} ${to}</button></div></li>`;
    }).join('');
  }
}
// The newest arrival goes on top of the box, where it is easy to see.
const put = (list, m) => list === 'box' ? held.box.unshift(m) : held.team.push(m);
const teamFull = () => held.team.length >= TEAM_SIZE;
function catchMon(id, to) {
  const name = region.nameOf(id), list = to === 'box' || teamFull() ? 'box' : 'team';
  put(list, { id, level: 1 });
  save(); renderTeam();
  toast(list === 'team' ? `${name} joined your team.` : to === 'box' ? `${name} went to your box.` : `Your team is full, so ${name} went to your box.`);
}
function setLevel({ list, member }, level) {
  const m = held[list][member];
  m.level = asLevel(level);
  $(list + 'List').querySelector(`input[data-member="${member}"]`).value = m.level;
  save();
}
// Moves a Pokémon to the other list, or with no destination lets it go.
function takeOut({ list, member }, to) {
  if (to === 'team' && teamFull()) return toast('Your team is full. Move a Pokémon to the box first.');
  const [m] = held[list].splice(+member, 1);
  if (to) { put(to, m); toast(`${region.nameOf(m.id)} moved to your ${to}.`); }
  save(); renderTeam();
  ($(list + 'List').querySelector(`[${to ? 'data-move' : 'data-drop'}][data-member="${Math.min(member, held[list].length - 1)}"]`) ?? $('teamClose')).focus();
}
function openTeam(on) {
  $('team').hidden = !on; $('teamOpen').hidden = on;
  document.body.classList.toggle('team-open', on);
}

// ---------- Options live in the address, so every region has a link ----------
function readAddress() {
  const q = new URLSearchParams(location.hash.slice(1));
  let saved = {}; try { saved = JSON.parse(localStorage.getItem('region-options')) ?? {}; } catch { /* storage may be blocked */ }
  const shared = q.has('seed'), gens = (shared ? q.get('gens') : saved.gens) || '123456789';
  return { seed: (q.get('seed') || RG.newSeed()).slice(0, 40), base: (shared ? q.get('base') : saved.base) || '', gens: [...gens].map(Number), starters: ((shared ? q.get('starters') : saved.starters) === 'any') ? 'any' : 'official', unused: shared ? q.get('unused') === '1' : !!saved.unused, edits: RG.unpackEdits(q.get('edits')) };
}
function address(o) {
  const q = new URLSearchParams({ seed: o.seed });
  if (o.base) q.set('base', o.base);
  if (o.gens.length < 9) q.set('gens', o.gens.join(''));
  if (o.starters === 'any') q.set('starters', 'any');
  if (o.unused) q.set('unused', '1');
  if (o.edits.length) q.set('edits', RG.packEdits(o.edits));
  return '#' + q;
}
const core = o => address({ ...o, edits: [] }); // the region before any edits
function show(o, replace) {
  const before = region && core(region.options);
  region = RG.generate(o);
  o = region.options;
  const same = before === core(o);
  if (!same) held = { team: load('team'), box: load('box') };
  $('seed').value = o.seed; $('base').value = RG.BASES.some(b => b.key === o.base) ? o.base : ''; $('starters').value = o.starters; $('unused').checked = o.unused;
  for (const box of $('gens').querySelectorAll('input')) box.checked = o.gens.includes(+box.value);
  try { localStorage.setItem('region-options', JSON.stringify({ base: o.base, gens: o.gens.join(''), starters: o.starters, unused: o.unused })); } catch { /* not essential */ }
  const to = address(o);
  if (to !== location.hash) history[replace ? 'replaceState' : 'pushState'](null, '', to);
  render(same);
}
const fromControls = seed => ({ seed: seed || RG.newSeed(), base: $('base').value, gens: [...$('gens').querySelectorAll('input:checked')].map(b => +b.value), starters: $('starters').value, unused: $('unused').checked });

function rollPart(button) {
  const key = button.dataset.roll, box = button.closest('.spot, [id]')?.id;
  if (!region.edit(key)) { toast(region.edits.length ? 'That is the most changes one region can hold.' : 'That part cannot be randomised.'); return; }
  history.pushState(null, '', address(region.options));
  render(true);
  // Keep the keyboard where it was, and point out what changed.
  const again = $(box)?.querySelector(`[data-roll="${key}"]`);
  again?.focus({ preventScroll: true });
  again?.closest('.slot, li, article, .inner')?.animate?.([{ backgroundColor: '#ffd84d' }, { backgroundColor: '#ffd84d00' }], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700 });
}
const undo = all => show({ ...region.options, edits: all ? [] : region.edits.slice(0, -1) });

let toastTimer;
// Shown as a popover so that it also appears above an open Pokémon popup.
function toast(text) { $('toast').hidePopover(); $('toast').showPopover(); $('toast').textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidePopover(), 2400); }
function download(blob, file) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

// ---------- Wiring ----------
const groups = Object.groupBy(RG.BASES, b => b.group);
$('base').insertAdjacentHTML('beforeend', Object.entries(groups).map(([k, list]) => `<optgroup label="${k}">${list.map(b => `<option value="${b.key}">${esc(cap(b.name.replace(/^the /, '')))}${b.used ? ' (used in the games)' : ''}</option>`).join('')}</optgroup>`).join(''));
$('gens').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<label><input type="checkbox" value="${n}" id="gen${n}"> ${n}</label>`).join('');
$('dexType').insertAdjacentHTML('beforeend', RG.TYPES.map(t => `<option value="${t}">${cap(t)}</option>`).join(''));

$('generate').onclick = () => { $('options').open = false; show(fromControls()); };
$('controls').onsubmit = e => { e.preventDefault(); show(fromControls($('seed').value.trim())); };
$('controls').onchange = e => {
  if (e.target.closest('#gens') && !$('gens').querySelector('input:checked')) { e.target.checked = true; toast('Keep at least one generation.'); return; }
  show(fromControls($('seed').value.trim()));
};
$('editing').onclick = () => {
  const on = document.body.classList.toggle('editing');
  $('editing').setAttribute('aria-pressed', on); render(true);
};
$('undo').onclick = () => undo(false);
$('undoAll').onclick = () => undo(true);
$('dexSearch').oninput = $('dexType').onchange = $('dexFinal').onchange = renderDex;
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast('Link copied.'); } catch { toast('Copy the address from your browser bar.'); } };
$('saveText').onclick = () => download(new Blob([RG.toText(region)], { type: 'text/plain' }), `${region.name}-region.txt`);
$('saveMap').onclick = async () => { await document.fonts.load('400 60px "Jersey 20"').catch(() => {}); RG.mapImage(region, $('terrain')).toBlob(b => download(b, `${region.name}-map.png`)); };
$('teamOpen').onclick = () => { openTeam(true); writeJson('region-team-open', true); $('teamClose').focus(); };
$('teamClose').onclick = () => { openTeam(false); writeJson('region-team-open', false); $('teamOpen').focus(); };
$('team').onchange = e => setLevel(e.target.dataset, e.target.value || held[e.target.dataset.list][e.target.dataset.member].level);
$('team').onclick = e => {
  if (e.target.matches('input')) return e.target.select(); // a new level can be typed straight over the old one
  const at = e.target.closest('button')?.dataset ?? {};
  if (at.lift) setLevel(at, held[at.list][at.member].level + +at.lift);
  if ('move' in at) takeOut(at, at.list === 'team' ? 'box' : 'team');
  if ('drop' in at) takeOut(at);
};
// Reopen the sidebar where it sits beside the page; on small screens it would cover it.
if (readJson('region-team-open') === true && matchMedia('(min-width: 1100px)').matches) openTeam(true);
addEventListener('popstate', () => {
  // An address without a seed is not a region: keep the one on screen instead of making a new one.
  if (!new URLSearchParams(location.hash.slice(1)).get('seed')) return history.replaceState(null, '', address(region.options));
  show(readAddress(), true);
});

document.addEventListener('click', e => {
  if (!e.target.closest('#options')) $('options').open = false;
  if (e.target === $('mon')) return $('mon').close(); // click on the backdrop
  const jump = e.target.closest('[data-jump]');
  if (jump) return $(jump.dataset.jump).scrollIntoView();
  const joins = e.target.closest('[data-add]');
  if (joins) return catchMon(+joins.dataset.add, joins.dataset.to);
  const rolled = e.target.closest('[data-roll]');
  if (rolled) return rollPart(rolled);
  const tab = e.target.closest('[data-tab]');
  if (tab) { moveTab = tab.dataset.tab; showMoves(openId); $('tab-' + moveTab).focus(); return; }
  const b = e.target.closest('[data-mon],[data-place],[data-step]');
  if (!b) return;
  if (b.dataset.mon) return openMon(+b.dataset.mon);
  if (b.dataset.step) { const way = b.dataset.step; select(selected + +way); $('spot').querySelector(`[data-step="${way}"]`).focus(); return; }
  if ($('mon').open) $('mon').close();
  select(+b.dataset.place);
  if (!('keep' in b.dataset) || innerWidth < 900) ('keep' in b.dataset ? $('spot') : $('map')).scrollIntoView({ block: 'keep' in b.dataset ? 'nearest' : 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
$('mon').addEventListener('keydown', e => { // arrow keys move between the move tabs
  if (!e.target.matches('[role=tab]') || !/^Arrow(Left|Right)$/.test(e.key)) return;
  const all = [...$('mon').querySelectorAll('[role=tab]')], step = e.key === 'ArrowRight' ? 1 : -1;
  all[(all.indexOf(e.target) + step + all.length) % all.length].click();
});
show(readAddress(), true);
}
