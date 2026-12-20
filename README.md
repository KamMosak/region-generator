# Pokémon region generator

Generates a complete Pokémon region from a seed: a pixel-art map, routes, towns, dungeons, wild Pokémon, eight gyms, the Elite Four and Champion, a rival, a villain team, regional forms, legendaries and a Pokédex.

**Try it: https://kammosak.github.io/region-generator/**

Or open `index.html` in a browser. There is nothing to install and no build step, and everything except the web fonts works offline.

## Where things are

| File | What it does |
| --- | --- |
| `js/map.js` | Seeded randomness, terrain, rivers, town sites and roads |
| `js/generator.js` | Wild Pokémon, gyms, teams, forms, legendaries, text export |
| `js/story.js` | Rival and villain battles: where they happen and how the teams grow |
| `js/edits.js` | Randomising single parts of a region, and how those edits are written in links |
| `js/draw.js` | Paints the map and the saved image |
| `js/app.js`, `css/style.css` | The page, including the sidebar with My team and the Box |
| `js/data/pokemon.js`, `js/data/moves.js` | Pokémon data and learnsets, generated from PokéAPI |
| `js/data/regions.js` | The 58 real-world inspirations |
| `js/data/text.js` | Names, descriptions and personalities |
| `tools/habitats.mjs` | Which biomes each evolution line lives in |

## Changing things

- **Add a real-world base:** copy a `B(...)` block in `js/data/regions.js`.
- **Move a Pokémon to another biome:** edit `tools/habitats.mjs`, then run `node tools/build-data.mjs`. This also updates the data and learnsets from PokéAPI and downloads missing sprites.
- **After changing anything in `js/` or `css/`:** run `npm run stamp`. It updates the version tags in `index.html`, so visitors never get a mix of old and new files.
- **Run the tests:** `node --test`

Editing the data or generator changes what existing seeds and shared links produce.

## Credits

Fan-made and unofficial. Pokémon and its sprites belong to Nintendo, Game Freak and The Pokémon Company. Data and sprites come from [PokéAPI](https://pokeapi.co). Inspired by [The World of Pokémon's region generator](https://theworldofpokemon.com/randomRegionGenerator.html); the code, map and text here are original.
