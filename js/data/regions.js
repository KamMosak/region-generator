// Real-world inspirations. To add one, copy a block:
// B(key, name, group, temperature 0-1, moisture 0-1, mountains 0-1, shape, volcanic?, name starts, name ends, cities, landmarks, isOfficial?)
// shape: island | archipelago | coast | inland.  Cities and landmarks are "biome~description~real place".
{
const list = [];
const B = (key, name, group, temp, wet, mtn, shape, volcano, starts, ends, cities, marks, used = false) => {
  const places = a => a.map(s => { const [biome, text, real] = s.split('~'); return { biome, text, real }; });
  list.push({ key, name, group, temp, wet, mtn, shape, volcano, starts: starts.split(' '), ends: ends.split(' '), cities: places(cities), marks: places(marks), used });
};

// ---------- North America ----------
B('alaska', 'Alaska', 'North America', .12, .55, .6, 'coast', 1, 'Den Tal Yuk Kena Tong Sit', 'ali kanu etna oska iska una',
  ['beach~A cruise stop squeezed between an icefield and the sea~Juneau', 'snow~A winter sports city under the northern lights~Fairbanks', 'forest~A salmon town built on stilts~Ketchikan', 'snow~A gold-rush town at the edge of the sea ice~Nome'],
  ['mountain~The tallest peak on the continent, usually lost in cloud~Denali', 'sea~A bay of calving glaciers~Glacier Bay', 'forest~A dripping rainforest full of moss~Tongass National Forest', 'desert~Sand dunes stranded in the far north~Great Kobuk Sand Dunes']);
B('cascadia', 'the Pacific Northwest', 'North America', .4, .75, .6, 'coast', 1, 'Cas Pug Ore Wil Tah Chin', 'cora ama ette uget ook alla',
  ['beach~A rain-washed tech port with a needle-thin tower~Seattle', 'forest~A city of bridges, roses and coffee~Portland', 'grass~A farm town ringed by apple orchards~Wenatchee', 'beach~A cannery town at the mouth of a great river~Astoria'],
  ['volcano~A volcano with its side blown open~Mount St. Helens', 'forest~A temperate rainforest hung with moss~Hoh Rainforest', 'lake~A deep blue lake in a drowned crater~Crater Lake', 'beach~A huge sea stack on a foggy beach~Haystack Rock']);
B('rockies', 'the Canadian Rockies', 'North America', .28, .5, .9, 'inland', 0, 'Alber Ban Jas Koo Cal Yo', 'tessa ffara perra tenay gara ho',
  ['grass~A cowboy city with a famous stampede~Calgary', 'mountain~A resort town of hot springs and grand hotels~Banff', 'forest~A quiet railway town where antlered Pokémon roam the streets~Jasper', 'badland~A town proud of its giant fossil statue~Drumheller'],
  ['lake~A turquoise lake fed by glaciers~Lake Louise', 'snow~An icefield you can walk on~Columbia Icefield', 'badland~Striped badlands full of fossils~Dinosaur Provincial Park', 'mountain~A road over high alpine passes~Icefields Parkway']);
B('quebec', 'Quebec', 'North America', .26, .65, .3, 'coast', 0, 'Mon Lau Sague Gas Riv Cham', 'rea rentia nay pesie elle plaine',
  ['urban~An island metropolis known for festivals~Montreal', 'grass~A walled old town above a wide river~Quebec City', 'beach~A whale-watching village at a fjord mouth~Tadoussac', 'forest~A maple-syrup town in rolling woods~Plessisville'],
  ['beach~A pierced rock standing in the sea~Percé Rock', 'fresh~A waterfall taller than most towers~Montmorency Falls', 'sea~A fjord where whales gather~Saguenay Fjord', 'forest~Rolling hills blazing with autumn leaves~Laurentian Mountains']);
B('newengland', 'New England', 'North America', .38, .6, .35, 'coast', 0, 'Sal Ver Mer Ply Ken Aca', 'emme mora rimack nora nebec dia',
  ['beach~A harbour city of red brick and revolutions~Boston', 'haunted~A town that leans hard into its witch trials~Salem', 'beach~A lobster port watched over by lighthouses~Portland, Maine', 'forest~A college town deep in the woods~Hanover'],
  ['forest~Hills famous for autumn colour~Green Mountains', 'mountain~A bare summit with record-breaking wind~Mount Washington', 'beach~A hooked cape of dunes and cranberry bogs~Cape Cod', 'beach~Granite cliffs that catch the first sunrise~Acadia']);
B('midwest', 'the Great Lakes', 'North America', .4, .5, .1, 'inland', 0, 'Michi Erie Wis Ohi Supe Chi', 'gana lor cona ora riel caro',
  ['urban~A windy city of steel towers~Chicago', 'urban~A motor city reinventing itself~Detroit', 'lake~A port with a lift bridge and endless ore boats~Duluth', 'grass~A market town surrounded by corn~Peoria'],
  ['beach~Dunes that tower over a freshwater sea~Sleeping Bear Dunes', 'lake~Painted cliffs along a cold lake~Pictured Rocks', 'grass~Grassland covering ancient earthen mounds~Cahokia', 'fresh~A maze of sandstone gorges~Wisconsin Dells']);
B('california', 'California', 'North America', .68, .3, .6, 'coast', 1, 'Cali Sier Mon Mar Yose San', 'nada terra iposa sola dora mite',
  ['beach~A hilly city of fog and tall bridges~San Francisco', 'urban~A sprawling city of film studios~Los Angeles', 'desert~A desert resort lined with palms~Palm Springs', 'forest~A town near the tallest trees in the world~Eureka'],
  ['mountain~A granite valley ringed with waterfalls~Yosemite', 'desert~A salt basin far below sea level~Death Valley', 'forest~A grove of impossibly tall trees~Redwood National Park', 'beach~A cliff road above crashing surf~Big Sur']);
B('southwest', 'the American Southwest', 'North America', .8, .12, .6, 'inland', 0, 'Mesa Nava Ari Sed Tao Zun', 'verde rosa cona ona ria dera',
  ['desert~A neon oasis that never sleeps~Las Vegas', 'badland~An artists\' town among red buttes~Sedona', 'desert~An adobe city of galleries~Santa Fe', 'desert~A town obsessed with a supposed UFO crash~Roswell'],
  ['badland~A canyon a mile deep~Grand Canyon', 'badland~Lone red buttes on an open plain~Monument Valley', 'haunted~Cliff dwellings tucked under an overhang~Mesa Verde', 'desert~Dunes of pure white gypsum~White Sands']);
B('deepsouth', 'the Gulf South', 'North America', .72, .85, .08, 'coast', 0, 'Bay Lou Missi Ala Tal Pon', 'ouelle siana bama homa char ette',
  ['swamp~A city of brass bands and iron balconies~New Orleans', 'grass~A music city on a muddy river~Memphis', 'beach~A shrimping port on a wide bay~Mobile', 'forest~A pine-country town with a busy square~Hattiesburg'],
  ['swamp~Flooded cypress forest draped with moss~Atchafalaya Basin', 'fresh~The slow bends of a giant river~Mississippi River', 'beach~Sugar-white barrier islands~Gulf Islands', 'haunted~An avenue of old oaks leading to a silent mansion~Oak Alley']);
B('florida', 'Florida', 'North America', .85, .8, .02, 'coast', 0, 'Flor Mia Tam Ever Oka Key', 'elia mora paya glade lando osa',
  ['beach~A pastel beachfront city~Miami', 'beach~The last island on a long sea bridge~Key West', 'urban~A city of theme parks~Orlando', 'beach~A coastal town that launches rockets~Cape Canaveral'],
  ['swamp~A river of grass~Everglades', 'sea~A living reef just offshore~Florida Reef', 'fresh~A spring so clear boats seem to float on air~Silver Springs', 'sea~A brick fortress alone in the sea~Dry Tortugas']);
B('mexico', 'Central Mexico', 'North America', .72, .35, .65, 'coast', 1, 'Oax Jali Tla Mex Cuer Pue', 'aca ola loca tica zotl ebla',
  ['urban~A vast capital built over an old lake~Mexico City', 'badland~A colourful town of silver mines and tunnels~Guanajuato', 'beach~A bay where divers leap from cliffs~Acapulco', 'desert~A market town known for agave and carved masks~Oaxaca'],
  ['volcano~A smoking giant above the plateau~Popocatépetl', 'haunted~A great avenue of pyramids~Teotihuacan', 'forest~A mountain grove filled with butterflies~Monarch Butterfly Reserve', 'badland~A dizzying system of copper-green canyons~Copper Canyon']);
// ---------- Latin America ----------
B('maya', 'Mesoamerica', 'Latin America', .85, .85, .35, 'coast', 1, 'Yuca Tik Pal Chi Bel Cob', 'tana alua enque chenza ize ala',
  ['beach~A resort strip between lagoon and sea~Cancún', 'lake~An island town on a green lake~Flores', 'mountain~A highland city framed by volcanoes~Antigua Guatemala', 'jungle~A ferry port at the edge of the rainforest~Livingston'],
  ['haunted~Temple tops poking out of the canopy~Tikal', 'fresh~A sunken well of clear blue water~Yucatán cenotes', 'sea~A perfectly round hole in the reef~Great Blue Hole', 'jungle~A cloud forest walked on hanging bridges~Monteverde']);
B('antilles', 'the Greater Antilles', 'Latin America', .88, .7, .35, 'archipelago', 0, 'Hava Jama Bori His Baha Cay', 'na ica quen panola mora elle',
  ['beach~A seaside capital of classic cars~Havana', 'beach~A port where music spills from every yard~Kingston', 'beach~A fortress city of blue cobbles~San Juan', 'grass~A farm town among round green hills~Viñales'],
  ['mountain~Misty mountains planted with coffee~Blue Mountains', 'beach~A bay that glows at night~Mosquito Bay', 'jungle~A rainforest loud with tiny frogs~El Yunque', 'sea~Shallow banks with swimming pigs~Exuma Cays']);
B('andes', 'Peru', 'Latin America', .52, .4, .95, 'coast', 0, 'Cus Are Inti Pu Naz Lim', 'quipa raymi calla ura una apu',
  ['mountain~An old imperial capital of perfect stonework~Cusco', 'beach~A grey-skied capital on desert cliffs~Lima', 'lake~A port for floating reed islands~Puno', 'jungle~A jungle city no road can reach~Iquitos'],
  ['haunted~A citadel lost on a mountain saddle~Machu Picchu', 'desert~Giant drawings scratched into a plain~Nazca Lines', 'mountain~A mountain striped in seven colours~Vinicunca', 'jungle~The headwaters of the greatest river~Upper Amazon']);
B('amazon', 'Brazil', 'Latin America', .88, .85, .2, 'coast', 0, 'Ama Rio Par Bahi Man Per', 'zora neiro ana bella aus nambu',
  ['beach~A carnival city between peaks and surf~Rio de Janeiro', 'jungle~An opera house in the middle of the rainforest~Manaus', 'urban~A planned capital shaped like a bird~Brasília', 'beach~A port of drums and pastel houses~Salvador'],
  ['fresh~Hundreds of waterfalls in one horseshoe~Iguaçu Falls', 'swamp~The largest tropical wetland on Earth~Pantanal', 'desert~White dunes filled with blue rain pools~Lençóis Maranhenses', 'jungle~The meeting of a black and a brown river~Meeting of Waters']);
B('patagonia', 'Argentina and Chile', 'Latin America', .3, .35, .85, 'coast', 1, 'Pata Tor Ushu Cor Pam Fue', 'gona res aia doba pasa gora',
  ['snow~The town at the end of the world~Ushuaia', 'urban~A grand capital that dances all night~Buenos Aires', 'beach~A port of painted hillside houses~Valparaíso', 'lake~A lakeside town of chocolate shops~Bariloche'],
  ['snow~A glacier that still creaks forward~Perito Moreno', 'mountain~Granite towers above wind-whipped lakes~Torres del Paine', 'desert~A desert where rain is a rumour~Atacama Desert', 'grass~An endless plain ridden by herders~Pampas']);
// ---------- Europe ----------
B('iceland', 'Iceland', 'Europe', .12, .5, .6, 'island', 1, 'Hel Rey Aku Vat Sna Grim', 'vik gard fjora dalur sey hekla',
  ['beach~A small capital of bright tin roofs~Reykjavík', 'beach~A whale-watching harbour up north~Húsavík', 'grass~A greenhouse village heated by steam~Hveragerði', 'beach~A fishing town once half buried in ash~Vestmannaeyjar'],
  ['volcano~A field of steaming vents and geysers~Geysir', 'snow~An ice cap wide enough to have its own weather~Vatnajökull', 'beach~A black beach with basalt columns~Reynisfjara', 'fresh~A waterfall you can walk behind~Seljalandsfoss']);
B('ireland', 'Ireland', 'Europe', .4, .8, .25, 'island', 0, 'Eri Con Mun Gal Tir Sli', 'nara nacht stera way nell gola',
  ['beach~A literary capital split by a river~Dublin', 'beach~A harbour city of buskers~Galway', 'beach~A shipyard city with giant yellow cranes~Belfast', 'grass~A town whose castle has a famous lucky stone~Blarney'],
  ['beach~A causeway of six-sided stones~Giant\'s Causeway', 'beach~Cliffs that drop straight into the ocean~Cliffs of Moher', 'haunted~A tomb lit by the sun at midwinter~Newgrange', 'swamp~Wide brown bogs scattered with pools~Bog of Allen']);
B('britain', 'Great Britain', 'Europe', .38, .65, .35, 'island', 0, 'Alb Cam Nor Wes Cor Cale', 'ion bria thumb sexa wall don',
  ['urban~A foggy capital with a giant clock~London', 'mountain~A festival city under a castle rock~Edinburgh', 'beach~A seaside town with an old pier~Brighton', 'urban~A red-brick city of mills and football~Manchester'],
  ['haunted~A ring of standing stones~Stonehenge', 'lake~A deep loch with a monster legend~Loch Ness', 'beach~White chalk cliffs~Dover', 'grass~Purple moors crossed by stone walls~Yorkshire Moors'], true);
B('france', 'France', 'Europe', .48, .5, .45, 'coast', 0, 'Pro Nor Bre Lor Aqui Lumi', 'vence mandie tagne raine taine elle',
  ['urban~A city of lights around an iron tower~Paris', 'beach~A glamorous promenade town~Nice', 'grass~A city wrapped in vineyards~Bordeaux', 'beach~A walled corsair port~Saint-Malo'],
  ['beach~An abbey cut off at high tide~Mont-Saint-Michel', 'mountain~A white peak loved by climbers~Mont Blanc', 'grass~Rows and rows of lavender~Valensole', 'haunted~Caves painted by ancient hands~Lascaux'], true);
B('iberia', 'Iberia', 'Europe', .65, .3, .55, 'coast', 0, 'Luso Cata Anda Gali Ibe Tago', 'lusia lora cia ria nia mora',
  ['beach~A city of melting architecture~Barcelona', 'beach~A hilly capital of trams and tiles~Lisbon', 'grass~A hot inland city of orange trees~Seville', 'mountain~A palace town beneath snowy peaks~Granada'],
  ['beach~Golden sea caves with skylights~Benagil', 'desert~A dry land used to film westerns~Tabernas Desert', 'mountain~A jagged mountain with a monastery~Montserrat', 'swamp~A marsh where flocks stop to rest~Doñana'], true);
B('lowcountries', 'the Low Countries', 'Europe', .42, .7, .02, 'coast', 0, 'Hol Zee Flan Bra Fri Lim', 'landa dera vel bant sia burg',
  ['fresh~A city of canals and bicycles~Amsterdam', 'urban~A giant port of daring buildings~Rotterdam', 'grass~A medieval town of lace and waffles~Bruges', 'grass~A flower-auction town~Aalsmeer'],
  ['grass~Fields striped with tulips~Keukenhof', 'fresh~Windmills lined up along a dike~Kinderdijk', 'beach~Tidal flats you can hike across~Wadden Sea', 'beach~A colossal storm barrier~Delta Works']);
B('germany', 'Germany', 'Europe', .38, .6, .4, 'inland', 0, 'Bav Rhen Sax Schwar Ham Har', 'ara ania ony zen mark burg',
  ['urban~A capital of concrete, art and club music~Berlin', 'grass~A festival city with mountains on the horizon~Munich', 'fresh~A port city of warehouses and bridges~Hamburg', 'forest~A cuckoo-clock town~Triberg'],
  ['forest~A forest so dense it looks black~Black Forest', 'mountain~A fairy-tale castle on a crag~Neuschwanstein', 'fresh~A river gorge of castles and vineyards~Rhine Gorge', 'mountain~A misty peak known for witches\' nights~Brocken']);
B('alps', 'the Alps', 'Europe', .25, .55, .98, 'inland', 0, 'Hel Tir Mat Val Edel Gri', 'vetia ola terra ais weiss sona',
  ['lake~A tidy lakeside city of banks~Zürich', 'mountain~A car-free village under a perfect peak~Zermatt', 'lake~A town with a covered wooden bridge~Lucerne', 'snow~A ski city with a golden roof~Innsbruck'],
  ['mountain~A peak like a bent tooth~Matterhorn', 'snow~The longest glacier in the range~Aletsch Glacier', 'lake~A salt-mining village mirrored in its lake~Hallstatt', 'mountain~Pale towers that turn pink at dusk~Dolomites']);
B('italy', 'Italy', 'Europe', .62, .4, .6, 'coast', 1, 'Ital Tosca Cam Si Ve Ligu', 'ana pania cilia neto ria lia',
  ['urban~An ancient capital with an arena at its heart~Rome', 'sea~A sinking city with canals for streets~Venice', 'grass~A city of domes and painters~Florence', 'beach~A loud port that claims to have invented pizza~Naples'],
  ['volcano~A volcano above a buried city~Vesuvius and Pompeii', 'grass~Cypress-lined hills~Val d\'Orcia', 'beach~Five villages glued to a cliff~Cinque Terre', 'volcano~An island volcano that erupts like clockwork~Stromboli']);
B('greece', 'Greece', 'Europe', .7, .28, .6, 'archipelago', 1, 'Hel Cor Del Min Ath Spo', 'lada inthos phi oa ena rades',
  ['urban~A white city beneath an ancient temple~Athens', 'beach~A blue-domed village on a crater rim~Santorini', 'beach~A walled port once guarded by a colossus~Rhodes', 'beach~A harbour town with an old lighthouse~Chania'],
  ['mountain~Monasteries perched on stone pillars~Meteora', 'haunted~An oracle\'s sanctuary on a mountainside~Delphi', 'haunted~The maze-like ruins of a palace~Knossos', 'mountain~The cloudy home of the old gods~Mount Olympus']);
B('scandinavia', 'Scandinavia', 'Europe', .2, .6, .6, 'coast', 0, 'Nor Sve Tron Lof Jut Skan', 'vik heim dal oten landa eborg',
  ['fresh~A capital scattered over many islands~Stockholm', 'beach~A rainy wharf of painted timber houses~Bergen', 'beach~A cheerful harbour with a mermaid statue~Copenhagen', 'snow~A town of midnight sun and polar night~Tromsø'],
  ['sea~A fjord walled by waterfalls~Geirangerfjord', 'mountain~A flat rock hanging over the void~Preikestolen', 'sea~Sharp island peaks above fishing villages~Lofoten', 'snow~A windswept cliff at the top of the continent~North Cape']);
B('baltics', 'the Baltics', 'Europe', .33, .65, .03, 'coast', 0, 'Lat Lie Est Riga Tal Cour', 'via tuva onia linn vala landa',
  ['beach~A walled old town full of start-ups~Tallinn', 'beach~A port of Art Nouveau faces~Riga', 'forest~A baroque capital in the woods~Vilnius', 'beach~An amber traders\' port~Klaipėda'],
  ['beach~A thin spit of wandering dunes~Curonian Spit', 'haunted~A hill bristling with old memorials~Hill of Crosses', 'swamp~A raised bog crossed by boardwalk~Ķemeri Bog', 'forest~Sandstone caves beside a forest river~Gauja']);
B('carpathia', 'Romania', 'Europe', .4, .5, .65, 'coast', 0, 'Tran Wal Car Mol Dob Bra', 'sylva achia patha dova ruja ila',
  ['urban~A capital with an absurdly large palace~Bucharest', 'mountain~A Gothic town tucked under a hillside sign~Brașov', 'haunted~A citadel town with a vampire problem~Sighișoara', 'beach~An ancient port of exiled poets~Constanța'],
  ['haunted~A castle everyone links to a certain count~Bran Castle', 'swamp~A river delta alive with birds~Danube Delta', 'mountain~A road of hairpins over the peaks~Transfăgărășan', 'forest~A wood where trees grow bent~Hoia Forest']);
B('anatolia', 'Turkey', 'Europe', .6, .3, .65, 'coast', 1, 'Ana Cap Izmi Tro Lyc Ank', 'tolia padocia rene ada ia ara',
  ['beach~A city with a foot on two continents~Istanbul', 'badland~A town carved into soft rock~Göreme', 'beach~A turquoise-coast resort~Antalya', 'urban~A hilltop capital~Ankara'],
  ['badland~Stone chimneys under drifting balloons~Cappadocia', 'fresh~White terraces of warm water~Pamukkale', 'haunted~A temple older than writing~Göbekli Tepe', 'haunted~The many-layered ruins of a legendary siege~Troy']);
// ---------- Africa and the Middle East ----------
B('nile', 'the Nile Valley', 'Africa and Middle East', .92, .1, .2, 'coast', 0, 'Nil Mem Lux Kar Nub Ale', 'otis phis ora nak ia xandra',
  ['desert~A crowded capital beside the pyramids~Cairo', 'beach~A port famed for a lost library~Alexandria', 'fresh~A river town of granite islands~Aswan', 'desert~A town with more temples than hotels~Luxor'],
  ['haunted~Three great pyramids and their guardian~Giza', 'haunted~A hidden valley of royal tombs~Valley of the Kings', 'fresh~A temple moved above the waterline~Abu Simbel', 'desert~Chalk mushrooms in a white waste~White Desert']);
B('maghreb', 'Northern Africa', 'Africa and Middle East', .82, .18, .6, 'coast', 0, 'Mar Atla Tune Saha Fez Alg', 'rakesh ssa sia ra oua eria',
  ['desert~A red city with a square of storytellers~Marrakesh', 'mountain~A town painted entirely blue~Chefchaouen', 'beach~A breezy port of film and trade~Casablanca', 'desert~A caravan town at the edge of the dunes~Merzouga'],
  ['desert~A sea of tall orange dunes~Erg Chebbi', 'mountain~Snow peaks above the desert~Atlas Mountains', 'haunted~A mud-brick fortress village~Aït Benhaddou', 'desert~Rock art from when the desert was green~Tassili n\'Ajjer']);
B('westafrica', 'Western Africa', 'Africa and Middle East', .9, .6, .15, 'coast', 0, 'Daka Mal Gha Beni Tim Sene', 'ria inka na nou buktu gala',
  ['beach~A peninsula city of wrestling and surf~Dakar', 'desert~A scholars\' town of mud walls and manuscripts~Timbuktu', 'beach~A roaring megacity on a lagoon~Lagos', 'jungle~A city of kings and golden stools~Kumasi'],
  ['lake~A lake turned pink by salt~Lake Retba', 'fresh~A village standing in a lake~Ganvie', 'mountain~Cliff houses under a long escarpment~Bandiagara', 'jungle~A canopy walk above old rainforest~Kakum']);
B('eastafrica', 'Eastern Africa', 'Africa and Middle East', .82, .42, .5, 'coast', 1, 'Seren Kili Zan Nai Mara Eth', 'geti manja zibar robi ka iopa',
  ['grass~A capital with wild herds at its edge~Nairobi', 'beach~A spice island of carved doors~Zanzibar', 'mountain~A highland city of coffee~Addis Ababa', 'lake~A fishing town on a great lake~Kisumu'],
  ['grass~A plain crossed by a million hooves~Serengeti', 'mountain~A snow cap above the savanna~Kilimanjaro', 'volcano~A collapsed crater full of life~Ngorongoro', 'desert~An acid-yellow plain of salt~Danakil']);
B('madagascar', 'Madagascar', 'Africa and Middle East', .85, .6, .4, 'island', 0, 'Mala Tana Anta Maso Noro Bao', 'gasia rive nana ola ndava bab',
  ['mountain~A capital of steep stairways~Antananarivo', 'beach~A sleepy island of perfume trees~Nosy Be', 'desert~A hot port among spiny thickets~Toliara', 'beach~A harbour with a sugarloaf rock~Antsiranana'],
  ['grass~An avenue of upside-down trees~Avenue of the Baobabs', 'badland~A forest of stone needles~Tsingy de Bemaraha', 'jungle~A rainforest of wailing calls~Andasibe', 'beach~A rainforest peninsula beside a whale nursery~Masoala']);
B('southafrica', 'Southern Africa', 'Africa and Middle East', .68, .3, .55, 'coast', 0, 'Kala Nami Cape Zul Dra Oka', 'hari bia tora uma kensa vango',
  ['beach~A city beneath a flat-topped mountain~Cape Town', 'urban~A city built on gold~Johannesburg', 'beach~A foggy desert port~Swakopmund', 'fresh~A town in the spray of a giant waterfall~Victoria Falls'],
  ['fresh~A river that never reaches the sea~Okavango Delta', 'desert~Red dunes around a dead white pan~Sossusvlei', 'mountain~A dragon-backed range~Drakensberg', 'haunted~A stone city built with no mortar~Great Zimbabwe']);
B('levant', 'the Levant', 'Africa and Middle East', .75, .22, .5, 'coast', 0, 'Pet Cana Leba Jor Ty Phoe', 'ra anna nora dania ros nicia',
  ['beach~A nightlife port rebuilt many times~Beirut', 'desert~A white-stone city on many hills~Amman', 'beach~A walled port with secret tunnels~Acre', 'desert~A red-sea diving town~Aqaba'],
  ['haunted~A rose-red city through a crack in the rock~Petra', 'lake~A salt sea nobody can sink in~Dead Sea', 'desert~A valley that looks like another planet~Wadi Rum', 'forest~The last stand of ancient cedars~Cedars of God']);
B('arabia', 'Arabia', 'Africa and Middle East', .95, .08, .4, 'coast', 0, 'Ara Oma Sok Neju Dil Hej', 'bia ntra otra dra mun azi',
  ['urban~A city of record-breaking towers~Dubai', 'desert~Mud skyscrapers five centuries old~Shibam', 'beach~A frankincense port~Salalah', 'mountain~A mountain town that distils roses~Taif'],
  ['desert~A sand sea known as the Empty Quarter~Rub\' al Khali', 'haunted~Tombs cut from lone boulders~Hegra', 'jungle~An island of umbrella-shaped trees~Socotra', 'sea~A warm gulf of mangroves and pearls~Persian Gulf']);
// ---------- Asia ----------
B('siberia', 'Siberia', 'Asia', .08, .45, .45, 'inland', 1, 'Sibi Baik Yaku Tai Kam Ura', 'ria alia tska myra chatka lia',
  ['snow~One of the coldest cities anyone calls home~Yakutsk', 'lake~A timber town near the deepest lake~Irkutsk', 'forest~A science city in a birch wood~Novosibirsk', 'beach~The end of the longest railway~Vladivostok'],
  ['lake~The deepest, oldest lake in the world~Lake Baikal', 'volcano~A peninsula of fire and ice~Kamchatka', 'forest~A forest flattened by something from the sky~Tunguska', 'badland~Tall rock pillars lining a river~Lena Pillars']);
B('centralasia', 'Central Asia', 'Asia', .55, .18, .7, 'inland', 0, 'Samar Buk Alma Pam Kho Tash', 'kand hara tira ira rezm kala',
  ['desert~A Silk Road city of blue domes~Samarkand', 'mountain~A city named for its apples~Almaty', 'desert~A desert town ringed by mud walls~Khiva', 'urban~A futuristic capital on the steppe~Astana'],
  ['volcano~A burning pit that has glowed for decades~Darvaza gas crater', 'desert~Rusting ships on a vanished seabed~Aral Sea', 'lake~A sunken forest in a mountain lake~Lake Kaindy', 'mountain~A road over the roof of the world~Pamir Highway']);
B('persia', 'Iran', 'Asia', .7, .18, .7, 'coast', 1, 'Per Shira Isfa Elbu Yaz Kash', 'sia han zara duna dara mira',
  ['desert~A city of wind towers~Yazd', 'grass~A city of gardens and poets~Shiraz', 'urban~A capital at the foot of snowy mountains~Tehran', 'badland~A city of blue tiles around a grand square~Isfahan'],
  ['haunted~A ceremonial capital burnt long ago~Persepolis', 'desert~Some of the hottest ground ever measured~Dasht-e Lut', 'forest~A misty relic forest~Hyrcanian forests', 'volcano~A lonely volcano of legend~Mount Damavand']);
B('northindia', 'Northern India', 'Asia', .72, .5, .75, 'inland', 0, 'Raja Pun Gang Him Del Kash', 'stara jala ana chala hira mira',
  ['desert~A pink city of palaces~Jaipur', 'fresh~A holy city of riverside steps~Varanasi', 'urban~A huge capital of layered empires~Delhi', 'mountain~A tea town with a toy train~Darjeeling'],
  ['haunted~A white marble tomb built for love~Taj Mahal', 'mountain~A high valley that blooms after the rains~Valley of Flowers', 'desert~A golden fort in the dunes~Jaisalmer', 'swamp~Tidal forest stalked by striped hunters~Sundarbans']);
B('southindia', 'Southern India and Sri Lanka', 'Asia', .88, .75, .4, 'coast', 0, 'Kera Tami Goa Cey Myso Ham', 'lana lura ndra lona ore pira',
  ['beach~A port of old forts and fishing nets~Kochi', 'urban~A garden city of programmers~Bengaluru', 'mountain~A temple town around a lake~Kandy', 'beach~A seaside city with a long, long beach~Chennai'],
  ['haunted~A palace on top of a single rock~Sigiriya', 'fresh~Palm-lined backwaters and houseboats~Kerala backwaters', 'badland~A ruined capital among boulders~Hampi', 'mountain~Hills quilted with tea~Munnar']);
B('mekong', 'Indochina', 'Asia', .88, .8, .4, 'coast', 0, 'Viet Siam Ang Me Lao Ha', 'ara koria kong tiane long noia',
  ['urban~A capital of canals, temples and traffic~Bangkok', 'fresh~A lantern-lit trading port~Hội An', 'mountain~A monks\' town between two rivers~Luang Prabang', 'grass~A town beside an enormous old temple~Siem Reap'],
  ['sea~A bay of a thousand limestone islands~Hạ Long Bay', 'haunted~A temple swallowed by tree roots~Ta Prohm', 'cave~A cave with its own jungle and clouds~Sơn Đoòng', 'swamp~A maze of river markets~Mekong Delta']);
B('nusantara', 'Indonesia', 'Asia', .92, .88, .5, 'archipelago', 1, 'Java Suma Bor Sula Komo Ba', 'ndra tera neo wesi dara lita',
  ['urban~A packed capital that is slowly sinking~Jakarta', 'grass~A royal city of batik and shadow puppets~Yogyakarta', 'jungle~An artists\' town among rice terraces~Ubud', 'jungle~A trading city on a wide brown river~Samarinda'],
  ['volcano~A crater burning with blue flame~Ijen', 'haunted~A stone mandala above the mist~Borobudur', 'beach~An island ruled by giant lizards~Komodo', 'volcano~A volcano inside a sea of sand~Mount Bromo']);
B('philippines', 'the Philippines', 'Asia', .9, .85, .45, 'archipelago', 1, 'Luz Visa Minda Pala Ceb Bo', 'ona yara nao wan ulan hola',
  ['urban~A walled old town inside a megacity~Manila', 'beach~A busy port of guitar makers~Cebu', 'mountain~A pine-scented summer capital~Baguio', 'beach~A surf town on a teardrop island~General Luna'],
  ['grass~A thousand perfect brown hills~Chocolate Hills', 'volcano~A flawless volcanic cone~Mayon', 'cave~A river that runs under a mountain~Puerto Princesa Underground River', 'mountain~Rice terraces like green stairs~Banaue']);
B('mongolia', 'Mongolia', 'Asia', .28, .2, .5, 'inland', 0, 'Alta Gob Ork Khen Ula Tem', 'ira anoi khona tii batar ujin',
  ['grass~A capital ringed by felt tents~Ulaanbaatar', 'grass~The quiet seat of a former empire~Kharkhorin', 'mountain~A town of riders with hunting birds~Ölgii', 'desert~A dusty railway border town~Zamyn-Üüd'],
  ['badland~Flaming cliffs full of eggs and bones~Flaming Cliffs', 'desert~Dunes that sing in the wind~Khongoryn Els', 'lake~A cold blue pearl of a lake~Lake Khövsgöl', 'grass~Grassland without a single fence~Orkhon Valley']);
B('southchina', 'Southern China', 'Asia', .72, .75, .7, 'coast', 0, 'Yun Gui Sich Can Hain Zhang', 'nara lin uan tara nan jia',
  ['urban~A harbour of neon and towers~Hong Kong', 'grass~A city of teahouses and spicy broth~Chengdu', 'mountain~An old town with streams in its streets~Lijiang', 'fresh~A river town among dragon-tooth hills~Guilin'],
  ['mountain~Pillars of rock that float on fog~Zhangjiajie', 'badland~A forest made of stone~Shilin', 'lake~Pools in every shade of blue~Jiuzhaigou', 'badland~Mountains painted in stripes~Zhangye Danxia']);
B('taiwan', 'Taiwan', 'Asia', .75, .75, .75, 'island', 1, 'For Tai Alis Kao Taro Pen', 'mosa nara han shiung koa ghu',
  ['urban~A city of night markets around a bamboo-like tower~Taipei', 'beach~A harbour city of art piers~Kaohsiung', 'mountain~A lantern-lit former mining village~Jiufen', 'beach~An old capital of forts and snacks~Tainan'],
  ['mountain~A gorge of solid marble~Taroko Gorge', 'lake~A lake shaped like sun and moon~Sun Moon Lake', 'forest~A forest railway above the clouds~Alishan', 'beach~Mushroom rocks by the sea~Yehliu']);
B('korea', 'Korea', 'Asia', .42, .55, .65, 'coast', 1, 'Hal Sil Goryo Bae Jej Seo', 'la raon kje mira una rak',
  ['urban~A capital where palaces meet giant screens~Seoul', 'beach~A port of film festivals and fish markets~Busan', 'grass~An ancient capital of grassy tombs~Gyeongju', 'beach~A volcanic island of tangerines~Jeju'],
  ['volcano~A crater rising straight from the sea~Seongsan Ilchulbong', 'mountain~Granite peaks and maple valleys~Seoraksan', 'cave~A long tunnel left by lava~Manjanggul', 'grass~A salt marsh of reeds and cranes~Suncheon Bay']);
B('hokkaido', 'Hokkaido', 'Asia', .2, .6, .6, 'island', 1, 'Sap Hak Oto Shire Fur Aka', 'pora odate aru toko ano nara',
  ['snow~A snow-festival city with famous noodles~Sapporo', 'beach~A port of brick warehouses~Hakodate', 'beach~A canal town of glass and music boxes~Otaru', 'grass~A flower-farm town~Furano'],
  ['volcano~A valley that smells of sulphur~Noboribetsu', 'lake~A lake of fuzzy green moss balls~Lake Akan', 'sea~Drift ice off a wild cape~Shiretoko', 'mountain~A great snowy roof of peaks~Daisetsuzan'], true);
B('kanto', 'Kanto, Japan', 'Asia', .5, .6, .5, 'coast', 1, 'Mus Edo Chi Saga Hako Toch', 'ashi ora bara mira neya igi',
  ['urban~An enormous city of neon crossings~Tokyo', 'beach~A port with a giant Ferris wheel~Yokohama', 'mountain~A hot-spring town with a pirate ship~Hakone', 'forest~A shrine town hidden in cedars~Nikko'],
  ['volcano~A perfect sacred volcano~Mount Fuji', 'forest~A silent forest grown over lava~Aokigahara', 'beach~A bronze giant near the sea~Kamakura', 'sea~A chain of remote southern islands~Izu Islands'], true);
B('kyushu', 'Kyushu', 'Asia', .68, .75, .55, 'island', 1, 'Aso Saku Kago Naga Fuku Oit', 'rima jima suna saki oka ara',
  ['beach~A food-stall city facing the continent~Fukuoka', 'volcano~A city that sweeps up ash~Kagoshima', 'beach~A hillside port with foreign mansions~Nagasaki', 'volcano~A town steaming from every drain~Beppu'],
  ['volcano~A caldera big enough for towns~Mount Aso', 'forest~An island of thousand-year cedars~Yakushima', 'mountain~A gorge where a sun goddess hid~Takachiho', 'urban~A dead-silent island of concrete~Hashima'], true);
// ---------- Oceania and the poles ----------
B('outback', 'Australia', 'Oceania and poles', .78, .2, .25, 'coast', 0, 'Aus Uru Tas Kim Dar Que', 'tralis luna mara berley win nella',
  ['beach~A harbour city with a sail-shaped hall~Sydney', 'desert~A mining town that lives underground~Coober Pedy', 'urban~A city of laneways and coffee~Melbourne', 'desert~A lone outpost in the red centre~Alice Springs'],
  ['badland~A red monolith on a flat plain~Uluru', 'sea~A reef so big it shows from orbit~Great Barrier Reef', 'badland~Striped domes like beehives~Bungle Bungles', 'beach~Sea stacks along a wild coast~Twelve Apostles']);
B('newzealand', 'New Zealand', 'Oceania and poles', .38, .65, .7, 'island', 1, 'Aote Tau Roto Wai Ota Pou', 'aroa ranga rua kato nara namu',
  ['beach~A city of sails and old craters~Auckland', 'lake~A thrill-seeker\'s town by a lake~Queenstown', 'volcano~A town of mud pools and geysers~Rotorua', 'beach~A windy capital of hills~Wellington'],
  ['sea~A rainy fjord with a mitre-shaped peak~Milford Sound', 'cave~A cave lit by thousands of glowing bugs~Waitomo', 'volcano~A hike past emerald crater lakes~Tongariro', 'grass~Green hills with round little doors~Matamata']);
B('hawaii', 'Hawaii', 'Oceania and poles', .85, .7, .55, 'archipelago', 1, 'Ha Maka Kai Mau Lana Hono', 'lua wehi nalu nahe kai kea',
  ['beach~A high-rise beach city~Honolulu', 'beach~A rainy town of orchids~Hilo', 'beach~A surf town of shaved-ice shops~Haleʻiwa', 'grass~A ranch town of cowboys~Waimea'],
  ['volcano~A volcano still adding land to the island~Kīlauea', 'mountain~A summit high above the clouds~Mauna Kea', 'badland~A red and green canyon~Waimea Canyon', 'beach~Pleated green cliffs above the surf~Nā Pali Coast'], true);
B('polynesia', 'Polynesia', 'Oceania and poles', .9, .75, .3, 'archipelago', 1, 'Tahi Rapa Samo Ton Bora Mo', 'nui tira rea gavai ala orea',
  ['beach~A market town ringed by lagoon~Papeete', 'beach~A harbour under a green peak~Pago Pago', 'beach~A village of huts over clear water~Vaitape', 'grass~The only town on a very lonely island~Hanga Roa'],
  ['haunted~Giant stone faces looking inland~Rapa Nui', 'sea~A bright lagoon between reef and island~Bora Bora lagoon', 'beach~Seawater blasting through lava rock~Alofaaga Blowholes', 'jungle~A volcanic valley of waterfalls~Papenoo Valley']);
B('antarctica', 'Antarctica', 'Oceania and poles', 0, .4, .6, 'island', 1, 'Ross Ere Ad Wed Pol Aus', 'bus elia dell aria tralis ice',
  ['snow~A research base that swells every summer~McMurdo Station', 'snow~A tiny post office in the ice~Port Lockroy', 'snow~A station that walks on stilts~Halley Station', 'snow~A lonely outpost at the bottom of the world~South Pole Station'],
  ['volcano~A volcano with a lake of lava in the ice~Mount Erebus', 'desert~Dry valleys with almost no snow~McMurdo Dry Valleys', 'sea~A towering wall of floating ice~Ross Ice Shelf', 'fresh~A waterfall the colour of rust~Blood Falls']);

(globalThis.RG ??= {}).BASES = list;
}
