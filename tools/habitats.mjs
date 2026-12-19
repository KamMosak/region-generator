// Which biomes each evolution line lives in. Any one member of a line tags the whole line.
// Edit this file and run `node tools/build-data.mjs` to change where Pokémon appear.
export const HABITATS = {
  grass: `pidgey rattata spearow ekans nidoran-f nidoran-m jigglypuff oddish meowth mankey growlithe abra bellsprout
    ponyta doduo farfetchd lickitung tauros eevee kangaskhan snorlax scyther ditto chansey pikachu clefairy sentret hoothoot ledyba hoppip
    sunkern yanma snubbull stantler miltank girafarig dunsparce mareep aipom wynaut smeargle poochyena zigzagoon taillow
    ralts whismur skitty electrike roselia gulpin volbeat illumise plusle minun zangoose seviper kecleon castform
    starly bidoof kricketot shinx combee pachirisu cherubi buneary glameow chatot riolu budew drifloon patrat lillipup purrloin pidove
    blitzle audino cottonee petilil minccino bouffalant rufflet vullaby emolga deerling bunnelby fletchling scatterbug litleo flabebe skiddo
    furfrou espurr dedenne goomy hawlucha yungoos pikipek cutiefly rockruff mudbray comfey oricorio lillipup stufful
    skwovet rookidee blipbug nickit gossifleur wooloo yamper applin indeedee falinks morpeko milcery cufant
    lechonk tarountula nymble pawmi tandemaus fidough smoliv squawkabilly shroodle maschiff flittle girafarig cyclizar tadbulb wattrel
    klefki togepi happiny mime-jr munchlax pichu cleffa igglybuff`,
  forest: `caterpie weedle pidgey oddish paras venonat bellsprout exeggcute scyther pinsir pikachu tangela hoothoot spinarak ledyba
    pineco heracross teddiursa aipom sudowoodo celebi murkrow gligar wurmple lotad seedot shroomish slakoth nincada surskit ralts kecleon
    tropius burmy combee cherubi kricketot pachirisu croagunk sewaddle venipede cottonee petilil foongus karrablast shelmet
    emolga deerling joltik pansage pansear panpour swadloon durant phantump pumpkaboo scatterbug pancham skiddo noibat
    rowlet grubbin cutiefly morelull fomantis stufful oranguru passimian dewpider wimpod blipbug gossifleur applin impidimp hatenna
    tarountula nymble smoliv capsakid shroodle toedscool bramblin rellor poltchageist snom stantler zorua munna nickit
    bounsweet skwovet flabebe natu yanma komala hoppip`,
  jungle: `exeggcute bellsprout tangela mankey pinsir scyther lickitung aipom yanma heracross natu slakoth shroomish tropius treecko
    carnivine chatot pansage pansear panpour venipede throh sawk foongus maractus pikipek fomantis bounsweet oranguru passimian comfey
    stufful grookey toxel capsakid squawkabilly tarountula rellor noibat inkay durant joltik cacnea sewaddle salandit helioptile
    grubbin cutiefly dreepy kecleon morelull wurmple turtonator cramorant paras venonat flamigo`,
  swamp: `ekans koffing grimer poliwag psyduck wooper yanma tangela lotad surskit gulpin barboach corphish carnivine croagunk skorupi
    tympole stunfisk foongus shelmet karrablast goomy skrelp dewpider mareanie morelull sinistea toxel arrokuda toedscool wiglett
    bellsprout paras duskull shuppet misdreavus mudkip quagsire ferroseed chewtle croagunk tadbulb bombirdier shellos trubbish poltchageist`,
  desert: `sandshrew ekans diglett cubone rhyhorn trapinch cacnea baltoy numel gible hippopotas skorupi sandile darumaka maractus dwebble
    scraggy sigilyph yamask helioptile sandygast silicobra stonjourner orthworm rellor bramblin capsakid vullaby larvesta gligar
    phanpy dunsparce mudbray salandit cufant greavard heatran golett varoom krookodile`,
  mountain: `spinda geodude machop clefairy onix zubat rhyhorn aerodactyl larvitar gligar skarmory teddiursa phanpy aron meditite spoink
    nosepass swablu lunatone solrock absol beldum bagon makuhita spearow cranidos shieldon bronzor gible riolu chingling timburr roggenrola drilbur
    woobat gothita solosis druddigon axew rufflet pawniard golett tyrunt amaura honedge carbink noibat binacle mienfoo rockruff
    minior drampa jangmo-o rolycoly falinks duraludon dreepy stonjourner nacli klawf glimmet charcadet frigibax tinkatink
    bombirdier bonsly delibird sneasel throh sawk hawlucha deino riolu orthworm`,
  badland: `geodude machop sandshrew rhyhorn cubone ekans spearow vulpix houndour gligar larvitar baltoy solrock lunatone numel trapinch cranidos
    shieldon gible roggenrola dwebble scraggy rufflet vullaby tyrunt helioptile rockruff mudbray minior stonjourner rolycoly cufant
    nacli klawf varoom capsakid bramblin cyclizar heatmor archen sandile anorith kangaskhan tauros skorupi silicobra`,
  volcano: `charmander vulpix growlithe ponyta magmar slugma houndour torkoal numel koffing chimchar heatmor darumaka larvesta litwick
    tepig pansear fletchling salandit turtonator sizzlipede rolycoly charcadet capsakid cyndaquil torchic fennekin litten scorbunny fuecoco
    geodude onix durant lampent castform magby`,
  snow: `jynx swinub sneasel delibird snorunt spheal snover vanillite cubchoo cryogonal bergmite amaura crabrawler snom eiscue frigibax
    cetoddle seel teddiursa swablu shellder absol lapras rufflet cubchoo stantler glaceon smoochum darumaka mamoswine rockruff duskull
    lillipup skiddo piplup beartic sentret`,
  cave: `shuckle zubat geodude diglett onix machop paras cubone rhyhorn gastly dunsparce slugma misdreavus wobbuffet makuhita whismur nosepass sableye mawile aron
    meditite lunatone solrock baltoy duskull gible bronzor chingling spiritomb roggenrola woobat drilbur axew klink litwick deino ferroseed
    tynamo golett druddigon carbink noibat honedge minior rolycoly sizzlipede nacli glimmet tinkatink orthworm charcadet jangmo-o
    impidimp hatenna greavard gimmighoul varoom bagon larvitar sinistea boldore koffing dreepy wimpod`,
  sea: `tentacool seel shellder horsea staryu krabby magikarp lapras omanyte kabuto squirtle chinchou qwilfish remoraid mantine corsola
    wingull carvanha wailmer clamperl relicanth luvdisc spheal feebas finneon buizel shellos frillish alomomola tirtouga skrelp clauncher inkay
    binacle bruxish mareanie wimpod wishiwashi pyukumuku dhelmise arrokuda clobbopus cramorant pincurchin finizen
    wiglett veluza dondozo tatsugiri popplio totodile mantyke slowpoke tynamo basculin`,
  beach: `krabby slowpoke staryu shellder exeggcute psyduck wingull corphish buizel shellos pelipper crabrawler sandygast pyukumuku wimpod mareanie
    ducklett oshawott clauncher binacle cramorant wattrel wiglett pincurchin chewtle clobbopus corsola pikipek tropius comfey oricorio
    flamigo klawf finneon dwebble oranguru spheal wooper komala mudkip`,
  fresh: `poliwag psyduck slowpoke goldeen magikarp squirtle horsea dratini marill wooper surskit lotad azurill totodile mudkip barboach corphish feebas
    buizel bidoof piplup tympole panpour basculin ducklett oshawott froakie goomy dewpider popplio wishiwashi sobble chewtle quaxly
    tatsugiri stunfisk alomomola remoraid arrokuda yanma luvdisc flamigo carvanha azurill`,
  urban: `rattata meowth grimer koffing voltorb magnemite pidgey growlithe mr-mime porygon jynx hitmonlee machop eevee drowzee abra snubbull
    houndour murkrow smeargle tyrogue skitty gulpin shuppet electrike glameow stunky purrloin patrat pidove trubbish minccino gothita
    solosis scraggy timburr klink elgyem furfrou espurr spritzee swirlix klefki honedge rockruff mimikyu type-null nickit yamper toxel milcery
    sinistea morpeko indeedee falinks tandemaus fidough pawmi maschiff shroodle varoom tinkatink squawkabilly rotom castform
    chimecho chatot cufant togedemaru salandit impidimp buneary`,
  haunted: `gastly misdreavus murkrow natu unown shuppet duskull sableye baltoy absol drifloon spiritomb bronzor rotom yamask sigilyph litwick golett
    elgyem frillish zorua phantump pumpkaboo honedge inkay mimikyu sandygast dhelmise sinistea hatenna indeedee impidimp runerigus dreepy
    greavard bramblin flittle gimmighoul charcadet poltchageist ralts drowzee hoothoot houndour venonat spinarak zubat banette claydol poltchageist`,
  power: `voltorb magnemite electabuzz pikachu porygon grimer mareep elekid electrike plusle minun shinx rotom blitzle klink joltik tynamo
    stunfisk dedenne helioptile grubbin togedemaru charjabug yamper toxel pincurchin morpeko duraludon pawmi tadbulb wattrel varoom beldum
    trubbish elgyem bronzor emolga castform dracozolt`,
  fossil: `omanyte kabuto aerodactyl lileep anorith cranidos shieldon tirtouga archen tyrunt amaura dracozolt arctozolt dracovish arctovish`,
  // Official starters: mostly handed out by the professor, rarely wild.
  starter: `bulbasaur charmander squirtle chikorita cyndaquil totodile treecko torchic mudkip turtwig chimchar piplup snivy tepig oshawott
    chespin fennekin froakie rowlet litten popplio grookey scorbunny sobble sprigatito fuecoco quaxly`,
  // Paradox Pokémon and Ultra Beasts: only ever found in the post-game rift.
  rift: `nihilego buzzwole pheromosa xurkitree celesteela kartana guzzlord poipole stakataka blacephalon
    great-tusk scream-tail brute-bonnet flutter-mane slither-wing sandy-shocks iron-treads iron-bundle iron-hands iron-jugulis iron-moth
    iron-thorns roaring-moon iron-valiant walking-wake iron-leaves gouging-fire raging-bolt iron-boulder iron-crown`,
};
// Lines that should be uncommon even where they fit (pseudo-legendaries are detected from stats).
export const RARE = `eevee ditto snorlax lapras porygon aerodactyl omanyte kabuto togepi riolu feebas spiritomb rotom zorua absol chansey
  kangaskhan larvesta axew noibat honedge mimikyu type-null drampa turtonator dhelmise applin indeedee duraludon falinks gimmighoul charcadet
  tinkatink dondozo tatsugiri cyclizar lileep anorith cranidos shieldon tirtouga archen tyrunt amaura dracozolt arctozolt dracovish arctovish
  relicanth tropius druddigon sigilyph unown heracross scyther pinsir`;
