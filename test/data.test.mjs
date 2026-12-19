// Checks the generated Pokémon data behind the popup.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RG } from '../tools/check.mjs';
await import('../js/data/moves.js');

test('every Pokémon has sizes, moves and a way to evolve', () => {
  const { sets, moves, machines, games } = RG.LEARN, known = m => assert.ok(moves[m]?.[0] && RG.TYPES.includes(moves[m][1]), 'move ' + m);
  for (const p of RG.DEX.values()) {
    assert.ok(p.height > 0 && p.weight > 0, p.name + ' size');
    assert.equal(!!p.evolves, !!p.prev, p.name + ' evolution');
    assert.doesNotMatch(p.evolves, /undefined|null|NaN/, p.name);
    const [game, level, tm, egg, from] = sets[p.id];
    assert.ok(games[game] && level, p.name + ' level moves');
    for (const m of level.split(' ')) { const [lv, move] = m.split('.'); assert.ok(+lv >= 0 && +lv <= 100); known(move); }
    for (const m of tm.split(' ').filter(Boolean)) { known(m); assert.match(machines[game][m], /^(TM|TR|HM)\d+$/); }
    for (const m of egg.split(' ').filter(Boolean)) known(m);
    if (from) assert.ok(RG.DEX.has(from));
  }
});

test('known facts', () => {
  const by = n => [...RG.DEX.values()].find(p => p.name === n), level = n => RG.LEARN.sets[by(n).id][1].split(' ').map(m => { const [l, i] = m.split('.'); return l + ' ' + RG.LEARN.moves[i][0]; });
  assert.deepEqual([by('Bulbasaur').height, by('Bulbasaur').weight], [7, 69]);
  assert.equal(by('Ivysaur').evolves, 'Lv. 16'); assert.equal(by('Venusaur').evolves, 'Lv. 32');
  assert.equal(by('Vaporeon').evolves, 'Water Stone'); assert.equal(by('Gengar').evolves, 'Trade');
  assert.ok(level('Bulbasaur').includes('3 Vine Whip')); assert.ok(level('Venusaur').includes('0 Petal Blizzard'));
});
