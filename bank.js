// Every list runs from the most obvious answer to the most obscure.
// Position sets the magnitude. "/" separates accepted spellings.

const parse = (text) => text.trim().split(/\s*[,\n]\s*/).map((s) => s.split("/"));

// name | capital | A Africa, S Asia, E Europe, N North America, U South America,
// O Oceania, l landlocked, i island
const COUNTRIES = `
United States/USA/US/America|Washington/Washington DC|N
United Kingdom/UK/Great Britain/Britain|London|Ei
France|Paris|E
China|Beijing|S
Canada|Ottawa|N
Japan|Tokyo|Si
Germany|Berlin|E
Italy|Rome|E
Mexico|Mexico City|N
Spain|Madrid|E
Russia|Moscow|ES
India|New Delhi/Delhi|S
Brazil|Brasilia|U
Australia|Canberra|O
Egypt|Cairo|AS
South Africa|Pretoria/Cape Town/Bloemfontein|A
Ireland|Dublin|Ei
Greece|Athens|E
Switzerland|Bern/Berne|El
Argentina|Buenos Aires|U
South Korea/Korea|Seoul|S
Netherlands/Holland|Amsterdam/The Hague|E
Portugal|Lisbon|E
Sweden|Stockholm|E
Norway|Oslo|E
New Zealand|Wellington|Oi
Turkey/Turkiye|Ankara|SE
Thailand|Bangkok|S
Poland|Warsaw|E
Ukraine|Kyiv/Kiev|E
Nigeria|Abuja|A
Kenya|Nairobi|A
Jamaica|Kingston|Ni
Cuba|Havana|Ni
Iceland|Reykjavik|Ei
Denmark|Copenhagen|E
Belgium|Brussels|E
Austria|Vienna|El
Finland|Helsinki|E
Vietnam|Hanoi|S
Iran|Tehran|S
Iraq|Baghdad|S
Israel|Jerusalem|S
Saudi Arabia|Riyadh|S
Colombia|Bogota|U
Peru|Lima|U
Chile|Santiago|U
Morocco|Rabat|A
North Korea|Pyongyang|S
Pakistan|Islamabad|S
Afghanistan|Kabul|Sl
Indonesia|Jakarta/Nusantara|Si
Philippines|Manila|Si
Singapore|Singapore|Si
Hungary|Budapest|El
Czech Republic/Czechia|Prague|El
Croatia|Zagreb|E
Venezuela|Caracas|U
Madagascar|Antananarivo|Ai
Ethiopia|Addis Ababa|Al
Ghana|Accra|A
Nepal|Kathmandu|Sl
Malaysia|Kuala Lumpur|S
United Arab Emirates/UAE|Abu Dhabi|S
Romania|Bucharest|E
Bulgaria|Sofia|E
Syria|Damascus|S
Qatar|Doha|S
Mongolia|Ulaanbaatar/Ulan Bator|Sl
Bangladesh|Dhaka|S
Sri Lanka|Sri Jayawardenepura Kotte/Colombo/Kotte|Si
Costa Rica|San Jose|N
Panama|Panama City|N
Dominican Republic|Santo Domingo|Ni
Haiti|Port-au-Prince|Ni
Bahamas|Nassau|Ni
Ecuador|Quito|U
Bolivia|Sucre/La Paz|Ul
Uruguay|Montevideo|U
Paraguay|Asuncion|Ul
Algeria|Algiers|A
Libya|Tripoli|A
Tunisia|Tunis|A
Uganda|Kampala|Al
Tanzania|Dodoma|A
Zimbabwe|Harare|Al
Serbia|Belgrade|El
Slovakia|Bratislava|El
Slovenia|Ljubljana|E
Estonia|Tallinn|E
Latvia|Riga|E
Lithuania|Vilnius|E
Albania|Tirana|E
Cyprus|Nicosia|SEi
Malta|Valletta|Ei
Lebanon|Beirut|S
Jordan|Amman|S
Yemen|Sanaa/Aden|S
Kuwait|Kuwait City|S
Cambodia|Phnom Penh|S
Laos|Vientiane|Sl
Myanmar/Burma|Naypyidaw/Nay Pyi Taw|S
Guatemala|Guatemala City|N
Honduras|Tegucigalpa|N
El Salvador|San Salvador|N
Nicaragua|Managua|N
Senegal|Dakar|A
Somalia|Mogadishu|A
Sudan|Khartoum|A
Democratic Republic of the Congo/DRC/DR Congo/Congo-Kinshasa|Kinshasa|A
Rwanda|Kigali|Al
Cameroon|Yaounde|A
Zambia|Lusaka|Al
Botswana|Gaborone|Al
Namibia|Windhoek|A
Angola|Luanda|A
Mozambique|Maputo|A
Mali|Bamako|Al
Ivory Coast/Cote d'Ivoire|Yamoussoukro/Abidjan|A
Kazakhstan|Astana|SEl
Uzbekistan|Tashkent|Sl
Georgia|Tbilisi|SE
Armenia|Yerevan|SEl
Azerbaijan|Baku|SEl
Belarus|Minsk|El
Bosnia and Herzegovina/Bosnia|Sarajevo|E
Luxembourg|Luxembourg/Luxembourg City|El
Monaco|Monaco|E
Vatican City/Vatican/Holy See|Vatican City|El
Taiwan|Taipei|Si
Fiji|Suva|Oi
Maldives|Male|Si
Oman|Muscat|S
Bahrain|Manama|Si
Trinidad and Tobago/Trinidad|Port of Spain|Ni
Barbados|Bridgetown|Ni
Belize|Belmopan|N
Guyana|Georgetown|U
Suriname|Paramaribo|U
Papua New Guinea|Port Moresby|Oi
Bhutan|Thimphu|Sl
Chad|N'Djamena|Al
Niger|Niamey|Al
Sierra Leone|Freetown|A
Liberia|Monrovia|A
Montenegro|Podgorica|E
North Macedonia/Macedonia|Skopje|El
Moldova|Chisinau|El
Kosovo|Pristina|El
Palestine|Ramallah/East Jerusalem|S
Samoa|Apia|Oi
Tonga|Nuku'alofa|Oi
Mauritius|Port Louis|Ai
Seychelles|Victoria|Ai
Malawi|Lilongwe|Al
Gabon|Libreville|A
Gambia|Banjul|A
Togo|Lome|A
Benin|Porto-Novo/Cotonou|A
Guinea|Conakry|A
Burkina Faso|Ouagadougou|Al
Central African Republic/CAR|Bangui|Al
Republic of the Congo/Congo/Congo-Brazzaville|Brazzaville|A
South Sudan|Juba|Al
Eritrea|Asmara|A
Mauritania|Nouakchott|A
Burundi|Gitega/Bujumbura|Al
Grenada|St George's|Ni
Saint Lucia|Castries|Ni
Antigua and Barbuda/Antigua|St John's|Ni
Dominica|Roseau|Ni
San Marino|San Marino|El
Liechtenstein|Vaduz|El
Andorra|Andorra la Vella|El
Turkmenistan|Ashgabat|Sl
Tajikistan|Dushanbe|Sl
Kyrgyzstan|Bishkek|Sl
Brunei|Bandar Seri Begawan|Si
Vanuatu|Port Vila|Oi
Solomon Islands|Honiara|Oi
Cape Verde/Cabo Verde|Praia|Ai
Lesotho|Maseru|Al
Eswatini/Swaziland|Mbabane/Lobamba|Al
Djibouti|Djibouti|A
Equatorial Guinea|Malabo/Ciudad de la Paz|A
Timor-Leste/East Timor|Dili|Si
Saint Kitts and Nevis/St Kitts|Basseterre|Ni
Saint Vincent and the Grenadines/St Vincent|Kingstown|Ni
Micronesia|Palikir|Oi
Palau|Ngerulmud|Oi
Marshall Islands|Majuro|Oi
Nauru|Yaren|Oi
Kiribati|Tarawa/South Tarawa|Oi
Tuvalu|Funafuti|Oi
Comoros|Moroni|Ai
Guinea-Bissau|Bissau|A
Sao Tome and Principe/Sao Tome|Sao Tome|Ai
`.trim().split("\n").map((row) => {
  const [name, capital, flags] = row.split("|");
  return { name: name.split("/"), capital: capital.split("/"), flags };
});

const ELEMENTS = parse(`
Gold, Oxygen, Hydrogen, Silver, Iron, Carbon, Helium, Copper, Nitrogen, Sodium, Lead, Neon, Calcium,
Aluminium/Aluminum, Zinc, Mercury, Uranium, Potassium, Tin, Nickel, Chlorine, Magnesium, Titanium, Platinum,
Lithium, Sulfur/Sulphur, Silicon, Iodine, Plutonium, Phosphorus, Fluorine, Argon, Cobalt, Boron, Tungsten,
Arsenic, Chromium, Radium, Krypton, Xenon, Radon, Manganese, Bromine, Beryllium, Palladium, Barium, Cadmium,
Vanadium, Bismuth, Selenium, Polonium, Einsteinium, Francium, Caesium/Cesium, Strontium, Gallium, Germanium,
Iridium, Antimony, Rhodium, Osmium, Thorium, Scandium, Thallium, Zirconium, Yttrium, Molybdenum, Rubidium,
Indium, Tellurium, Curium, Americium, Californium, Neodymium, Niobium, Tantalum, Ruthenium, Astatine, Actinium,
Neptunium, Technetium, Rhenium, Hafnium, Cerium, Lanthanum, Europium, Nobelium, Fermium, Berkelium,
Mendelevium, Lawrencium, Bohrium, Rutherfordium, Oganesson, Copernicium, Ytterbium, Erbium, Terbium, Holmium,
Samarium, Gadolinium, Promethium, Seaborgium, Tennessine, Dubnium, Meitnerium, Darmstadtium, Roentgenium,
Hassium, Flerovium, Nihonium, Moscovium, Livermorium, Protactinium, Thulium, Lutetium, Dysprosium, Praseodymium`);

const STATES = parse(`
California, Texas, New York, Florida, Alaska, Hawaii, Nevada, Washington, Colorado, Arizona, Illinois, Ohio,
Georgia, Michigan, Massachusetts, Utah, New Jersey, Pennsylvania, Virginia, Oregon, Louisiana, Tennessee,
North Carolina, Minnesota, Maine, Alabama, Montana, Kentucky, New Mexico, Kansas, Indiana, Wisconsin,
South Carolina, Mississippi, Missouri, Oklahoma, Idaho, Iowa, Maryland, Wyoming, Connecticut, Vermont,
North Dakota, Arkansas, South Dakota, Nebraska, West Virginia, New Hampshire, Rhode Island, Delaware`);

const COASTAL = `California Texas New-York Florida Alaska Hawaii Washington Georgia Massachusetts New-Jersey
Virginia Oregon Louisiana North-Carolina Maine Alabama South-Carolina Mississippi Maryland Connecticut
New-Hampshire Rhode-Island Delaware`.split(/\s+/).map((s) => s.replace("-", " "));

// Keep the entries (and spellings) that pass; the rest become known wrong answers,
// so "Slovenia" is never read as a typo for "Slovakia".
const pick = (q, table, test) => ({
  q,
  items: table.map((names) => names.filter(test)).filter((names) => names.length),
  wrong: table.flat().filter((name) => !test(name)),
});
const where = (q, field, flag) => {
  const items = COUNTRIES.filter((c) => c.flags.includes(flag)).map((c) => c[field]);
  const kept = new Set(items.flat());
  return { q, items, wrong: COUNTRIES.flatMap((c) => c[field]).filter((n) => !kept.has(n)) };
};
const list = (q, text) => ({ q, items: parse(text), wrong: [] });
const names = COUNTRIES.map((c) => c.name);
const capitals = COUNTRIES.map((c) => c.capital);

const PLACES = [
  where("A country in Africa", "name", "A"),
  where("A country in Asia", "name", "S"),
  where("A country in Europe", "name", "E"),
  where("A country in North America or the Caribbean", "name", "N"),
  where("A country in Oceania", "name", "O"),
  where("A country with no coastline", "name", "l"),
  where("An island country", "name", "i"),
  pick("A country starting with S", names, (n) => n[0] === "S"),
  pick("A country starting with B", names, (n) => n[0] === "B"),
  pick("A country starting with M", names, (n) => n[0] === "M"),
  pick("A country with exactly four letters", names, (n) => n.length === 4),
  where("A capital city in Africa", "capital", "A"),
  where("A capital city in Asia", "capital", "S"),
  where("A capital city in Europe", "capital", "E"),
  where("A capital city in North America or the Caribbean", "capital", "N"),
  pick("A capital city starting with B", capitals, (n) => n[0] === "B"),
  pick("A US state", STATES, () => true),
  pick("A US state that touches an ocean or the Gulf", STATES, (n) => COASTAL.includes(n)),
  pick("A US state with no ocean coast", STATES, (n) => !COASTAL.includes(n)),
  list("A US state capital", `
    Boston, Austin, Denver, Phoenix, Atlanta, Honolulu, Sacramento, Nashville, Salt Lake City, Indianapolis,
    Columbus, Richmond, Albany, Santa Fe, Juneau, Oklahoma City, Baton Rouge, Little Rock, Providence, Raleigh,
    Tallahassee, Saint Paul, Annapolis, Boise, Springfield, Madison, Salem, Olympia, Charleston, Hartford,
    Trenton, Harrisburg, Lansing, Des Moines, Jackson, Montgomery, Lincoln, Topeka, Concord, Columbia, Augusta,
    Helena, Cheyenne, Carson City, Bismarck, Montpelier, Frankfort, Dover, Jefferson City, Pierre`),
  list("A US national park", `
    Yellowstone, Grand Canyon, Yosemite, Zion, Everglades, Glacier, Joshua Tree, Death Valley, Rocky Mountain,
    Great Smoky Mountains/Smoky Mountains, Arches, Sequoia, Acadia, Grand Teton, Bryce Canyon, Redwood, Olympic,
    Denali, Badlands, Mount Rainier, Shenandoah, Big Bend, Crater Lake, Hawaii Volcanoes, Canyonlands,
    Carlsbad Caverns, Mammoth Cave, White Sands, Petrified Forest, Saguaro, Kings Canyon, Mesa Verde,
    Capitol Reef, Haleakala, Glacier Bay, Great Sand Dunes, Hot Springs, Gateway Arch, Indiana Dunes,
    New River Gorge, Theodore Roosevelt, Biscayne, Channel Islands, Kenai Fjords, North Cascades,
    Lassen Volcanic, Cuyahoga Valley, Dry Tortugas, Pinnacles, Great Basin, Virgin Islands, Wind Cave, Voyageurs,
    Guadalupe Mountains, Katmai, Isle Royale, Congaree, Black Canyon of the Gunnison/Black Canyon,
    Wrangell-St Elias, Lake Clark, Gates of the Arctic, American Samoa, Kobuk Valley`),
  list("A city that has hosted the Summer Olympics", `
    London, Paris, Tokyo, Rio de Janeiro/Rio, Athens, Beijing, Los Angeles, Sydney, Atlanta, Barcelona, Berlin,
    Rome, Seoul, Moscow, Munich, Montreal, Mexico City, Stockholm, Melbourne, Helsinki, Amsterdam, St Louis,
    Antwerp`),
];

const OTHERS = [
  pick("A chemical element", ELEMENTS, () => true),
  pick("A chemical element with a one-letter symbol", ELEMENTS, (n) =>
    "Hydrogen Boron Carbon Nitrogen Oxygen Fluorine Phosphorus Sulfur Sulphur Potassium Vanadium Yttrium Iodine Tungsten Uranium"
      .split(" ").includes(n)),
  list("A constellation", `
    Orion, Ursa Major/Great Bear, Leo, Gemini, Scorpius/Scorpio, Ursa Minor/Little Bear, Taurus, Aries, Virgo,
    Cassiopeia, Pisces, Libra, Aquarius, Cancer, Sagittarius, Capricornus/Capricorn, Andromeda, Pegasus, Draco,
    Hercules, Perseus, Cygnus, Hydra, Phoenix, Centaurus, Aquila, Lyra, Canis Major, Crux/Southern Cross,
    Canis Minor, Cepheus, Ophiuchus, Cetus, Delphinus, Lynx, Lupus, Corona Borealis, Eridanus, Auriga, Bootes,
    Corvus, Serpens, Lepus, Vulpecula, Monoceros, Pavo, Tucana, Carina, Vela, Puppis, Grus, Triangulum, Columba,
    Camelopardalis, Coma Berenices, Canes Venatici, Crater, Sagitta, Equuleus, Lacerta, Leo Minor,
    Corona Australis, Dorado, Hydrus, Ara, Musca, Volans, Apus, Chamaeleon, Indus, Fornax, Sculptor, Scutum,
    Sextans, Telescopium, Microscopium, Horologium, Pyxis, Antlia, Circinus, Norma, Octans, Pictor, Reticulum,
    Caelum, Mensa, Triangulum Australe, Piscis Austrinus`),
  list("A moon of any planet but Earth", `
    Europa, Titan, Io, Ganymede, Callisto, Phobos, Deimos, Enceladus, Triton, Mimas, Miranda, Titania, Oberon,
    Ariel, Umbriel, Rhea, Dione, Tethys, Iapetus, Hyperion, Phoebe, Puck, Pandora, Prometheus, Nereid, Proteus,
    Amalthea, Pan, Atlas, Janus, Epimetheus, Calypso, Juliet, Ophelia, Cordelia, Desdemona, Cressida, Portia,
    Rosalind, Bianca, Belinda, Helene, Telesto, Daphnis, Metis, Thebe, Adrastea, Himalia, Elara, Leda, Carme,
    Ananke, Pasiphae, Sinope, Lysithea, Larissa, Galatea, Despina, Thalassa, Naiad, Hippocamp, Caliban, Sycorax,
    Prospero, Setebos, Stephano, Trinculo, Francisco, Margaret, Ferdinand, Perdita, Mab, Cupid, Pallene, Methone,
    Anthe, Aegaeon, Ymir, Paaliaq, Siarnaq, Kiviuq, Ijiraq, Halimede, Sao, Laomedeia, Psamathe, Neso`),
  list("A US president (surname is fine)", `
    Washington/George Washington, Lincoln/Abraham Lincoln, Obama/Barack Obama, Trump/Donald Trump,
    Biden/Joe Biden, Kennedy/John F Kennedy/JFK, Bush/George Bush/George W Bush/George HW Bush,
    Clinton/Bill Clinton, Roosevelt/Franklin Roosevelt/Theodore Roosevelt/Teddy Roosevelt/FDR,
    Reagan/Ronald Reagan, Nixon/Richard Nixon, Jefferson/Thomas Jefferson, Adams/John Adams/John Quincy Adams,
    Carter/Jimmy Carter, Jackson/Andrew Jackson, Ford/Gerald Ford, Johnson/Lyndon Johnson/Andrew Johnson/LBJ,
    Eisenhower/Dwight Eisenhower, Truman/Harry Truman, Grant/Ulysses S Grant/Ulysses Grant, Madison/James Madison,
    Wilson/Woodrow Wilson, Hoover/Herbert Hoover, Monroe/James Monroe, Coolidge/Calvin Coolidge,
    McKinley/William McKinley, Garfield/James Garfield, Taft/William Howard Taft, Harding/Warren Harding,
    Polk/James K Polk/James Polk, Cleveland/Grover Cleveland, Buchanan/James Buchanan, Pierce/Franklin Pierce,
    Hayes/Rutherford B Hayes/Rutherford Hayes, Harrison/Benjamin Harrison/William Henry Harrison,
    Van Buren/Martin Van Buren, Tyler/John Tyler, Taylor/Zachary Taylor, Arthur/Chester Arthur/Chester A Arthur,
    Fillmore/Millard Fillmore`),
  list("A play by Shakespeare", `
    Romeo and Juliet, Hamlet, Macbeth, A Midsummer Night's Dream/Midsummer Night's Dream, Othello, King Lear/Lear,
    Julius Caesar, The Tempest/Tempest, Much Ado About Nothing, Twelfth Night, The Merchant of Venice,
    The Taming of the Shrew, As You Like It, Richard III, Henry V, Antony and Cleopatra, Henry IV/Henry IV Part 1/Henry IV Part 2,
    The Comedy of Errors, Richard II, The Winter's Tale, Henry VIII, Measure for Measure, Titus Andronicus,
    Coriolanus, The Merry Wives of Windsor, All's Well That Ends Well, Love's Labour's Lost/Love's Labor's Lost,
    Henry VI/Henry VI Part 1/Henry VI Part 2/Henry VI Part 3, Two Gentlemen of Verona, King John, Troilus and Cressida,
    Cymbeline, Timon of Athens, Pericles, The Two Noble Kinsmen, Edward III`),
  list("A Greek letter", `
    Alpha, Beta, Omega, Pi, Delta, Gamma, Sigma, Theta, Lambda, Epsilon, Phi, Kappa, Zeta, Psi, Chi, Mu, Omicron,
    Tau, Iota, Eta, Rho, Nu, Xi, Upsilon`),
  list("A figure from Greek myth", `
    Zeus, Poseidon, Hades, Athena, Hercules/Heracles, Aphrodite, Apollo, Medusa, Ares, Hermes, Hera, Achilles,
    Artemis, Perseus, Odysseus, Dionysus, Persephone, Hephaestus, Demeter, Icarus, Minotaur, Kronos/Cronus/Cronos,
    Theseus, Prometheus, Atlas, Pandora, Narcissus, Orpheus, Eros, Pan, Midas, Nike, Gaia, Hestia, Jason, Oedipus,
    Cerberus, Helen/Helen of Troy, Hector, Paris, Agamemnon, Sisyphus, Echo, Cyclops/Polyphemus, Pegasus, Medea,
    Circe, Calypso, Penelope, Eurydice, Daedalus, Ariadne, Atalanta, Andromeda, Hydra, Sphinx, Hecate, Helios,
    Selene, Nyx, Uranus/Ouranos, Rhea, Oceanus, Hyperion, Charon, Cassandra, Leda, Ajax, Patroclus, Tantalus,
    Morpheus, Hypnos, Thanatos, Nemesis, Eris, Adonis, Ganymede, Bellerophon, Clytemnestra, Electra, Orestes,
    Antigone, Priam, Hecuba, Chiron, Asclepius, Daphne, Europa, Io, Danae, Arachne, Actaeon, Niobe, Psyche, Themis,
    Mnemosyne, Tethys, Phoebe, Coeus, Crius, Iapetus, Theia, Erebus, Tartarus, Aether, Hemera, Eos, Iris, Hebe,
    Tyche, Boreas, Zephyrus, Triton, Proteus, Nereus, Scylla, Charybdis, Chimera, Typhon, Echidna, Clotho,
    Lachesis, Atropos, Pygmalion, Galatea, Phaethon, Alcestis, Hippolyta, Hippolytus, Phaedra`),
  list("A bone in the human body", `
    Skull/Cranium, Femur/Thigh bone, Rib, Spine/Vertebra/Backbone, Tibia/Shin bone, Fibula, Humerus, Radius, Ulna,
    Kneecap/Patella, Jaw/Mandible/Jawbone, Pelvis/Hip bone/Hip, Collarbone/Clavicle, Sternum/Breastbone,
    Shoulder blade/Scapula, Coccyx/Tailbone, Sacrum, Phalanges/Phalanx/Finger, Metatarsal, Metacarpal,
    Stapes/Stirrup, Heel bone/Calcaneus, Maxilla, Cheekbone/Zygomatic/Zygoma, Atlas, Carpal, Tarsal, Anvil/Incus,
    Hammer/Malleus, Talus/Ankle bone, Hyoid, Axis, Temporal, Occipital, Parietal, Frontal/Frontal bone, Ilium,
    Ischium, Pubis, Nasal/Nasal bone, Scaphoid, Sphenoid, Ethmoid, Vomer, Lacrimal, Palatine, Cuboid, Navicular,
    Cuneiform, Lunate, Hamate, Capitate, Trapezium, Trapezoid, Pisiform, Triquetral/Triquetrum, Sesamoid,
    Inferior nasal concha/Nasal concha`),
  list("A dog breed", `
    Labrador/Labrador Retriever/Lab, Golden Retriever, Poodle, German Shepherd/Alsatian, Bulldog/English Bulldog,
    Pug, Chihuahua, Husky/Siberian Husky, Beagle, Dachshund, Rottweiler, Dalmatian, Corgi/Pembroke Welsh Corgi,
    Pitbull/Pit Bull Terrier/American Pit Bull Terrier, Boxer, French Bulldog, Great Dane, Border Collie,
    Shih Tzu, Yorkshire Terrier/Yorkie, Greyhound, Doberman, Pomeranian, Cocker Spaniel, Saint Bernard,
    Jack Russell/Jack Russell Terrier, Collie/Rough Collie, Maltese, Shiba Inu, Akita, Australian Shepherd,
    Chow Chow, Mastiff/English Mastiff, Whippet, Basset Hound, Bichon Frise, Schnauzer/Miniature Schnauzer,
    Boston Terrier, Bull Terrier, Bloodhound, Springer Spaniel, Bernese Mountain Dog, Newfoundland, Samoyed,
    Malamute/Alaskan Malamute, King Charles Spaniel/Cavalier King Charles Spaniel, Staffordshire Bull Terrier/Staffy,
    West Highland Terrier/Westie, Scottish Terrier/Scottie, Pointer, Irish Setter/Setter, Weimaraner, Vizsla,
    Pekingese, Cane Corso, Papillon, Afghan Hound, Irish Wolfhound, Old English Sheepdog, Sheepdog/Shetland Sheepdog/Sheltie,
    Belgian Malinois/Malinois, Airedale/Airedale Terrier, Cairn Terrier, Rhodesian Ridgeback, Great Pyrenees,
    Border Terrier, Lhasa Apso, Havanese, Shar Pei, Foxhound, Fox Terrier, Saluki, Borzoi, Basenji,
    Blue Heeler/Australian Cattle Dog, Bullmastiff, Leonberger, Komondor, Keeshond, Deerhound/Scottish Deerhound,
    Lurcher, Otterhound, Puli, Kelpie, Tibetan Mastiff, Brittany, Affenpinscher, Brussels Griffon, Bedlington Terrier,
    Norfolk Terrier, Norwich Terrier, Schipperke, Lagotto Romagnolo, Xoloitzcuintli/Xolo, Dandie Dinmont Terrier/Dandie Dinmont,
    Kuvasz, Azawakh, Catahoula/Catahoula Leopard Dog, Norwegian Lundehund/Lundehund, Mudi`),
  list("A type of pasta", `
    Spaghetti, Penne, Macaroni, Lasagne/Lasagna, Ravioli, Fettuccine, Linguine, Fusilli, Tortellini, Rigatoni,
    Farfalle/Bow tie, Tagliatelle, Gnocchi, Angel hair/Capellini, Orzo, Cannelloni, Vermicelli, Pappardelle,
    Conchiglie/Shells, Bucatini, Orecchiette, Ziti, Rotini, Cavatappi, Tortelloni, Manicotti, Ditalini, Gemelli,
    Campanelle, Paccheri, Rotelle/Wagon wheels, Agnolotti, Mafaldine/Mafalda, Casarecce, Stelline, Strozzapreti,
    Trofie, Cavatelli, Acini di pepe, Anelli, Mezzelune, Garganelli, Radiatori, Bigoli, Pici, Calamarata, Tonnarelli,
    Cappelletti, Culurgiones, Maltagliati, Malloreddus, Lumache, Fregola, Pizzoccheri, Ziti candele/Candele,
    Corzetti, Lorighittas, Su filindeu`),
  list("A cheese", `
    Cheddar, Mozzarella, Parmesan/Parmigiano Reggiano, Swiss/Emmental/Emmentaler, Brie, Feta, Gouda,
    Blue cheese/Blue, American, Goat cheese/Chevre, Cream cheese, Ricotta, Camembert, Provolone, Halloumi, Gorgonzola,
    Cottage cheese, Pepper jack, Monterey Jack/Jack, Gruyere, Edam, Stilton, Roquefort, Mascarpone, Colby, Manchego,
    Havarti, Paneer, Pecorino/Pecorino Romano, Red Leicester, Wensleydale, Burrata, Asiago, Muenster, Raclette,
    String cheese, Queso fresco, Cotija, Fontina, Boursin, Babybel, Limburger, Grana Padano, Oaxaca, Port Salut,
    Double Gloucester, Lancashire, Jarlsberg, Cheshire, Caerphilly, Comte, Reblochon, Taleggio, Epoisses, Munster,
    Neufchatel, Quark, Tilsit, Cambozola, Dolcelatte, Cornish Yarg/Yarg, Scamorza, Stracchino, Caciocavallo, Mimolette,
    Livarot, Beaufort, Morbier, Tomme de Savoie/Tomme, Cantal, Saint-Nectaire, Idiazabal, Cabrales, Appenzeller,
    Vacherin, Brunost, Kashkaval, Labneh, Crottin, Pont l'Eveque, Stinking Bishop, Casu marzu`),
  list("A fruit", `
    Apple, Banana, Orange, Strawberry, Grape, Watermelon, Mango, Pineapple, Pear, Peach, Cherry, Blueberry, Kiwi,
    Lemon, Raspberry, Lime, Plum, Tomato, Coconut, Avocado, Blackberry, Pomegranate, Grapefruit, Melon/Honeydew,
    Papaya, Apricot, Dragon fruit/Pitaya, Cantaloupe, Fig, Passion fruit, Cranberry, Lychee, Nectarine,
    Tangerine, Guava, Clementine, Mandarin, Satsuma, Date, Star fruit/Carambola, Olive, Cucumber, Pumpkin, Pepper, Durian,
    Jackfruit, Persimmon, Blackcurrant, Redcurrant, Gooseberry, Kumquat, Rhubarb, Plantain, Squash, Aubergine/Eggplant,
    Quince, Mulberry, Elderberry, Pomelo, Yuzu, Rambutan, Mangosteen, Prickly pear, Tamarind, Boysenberry, Acai,
    Goji berry/Goji, Lingonberry, Damson, Bergamot, Loquat, Longan, Soursop, Physalis/Cape gooseberry, Ugli fruit/Ugli,
    Breadfruit, Cloudberry, Huckleberry, Loganberry, Medlar, Sloe, Greengage, Pawpaw, Cherimoya, Feijoa, Tayberry,
    Salak/Snake fruit, Ackee, Jabuticaba, Sapodilla, Tamarillo, Noni, Calamansi, Kiwano/Horned melon, Bilberry,
    Buddha's hand, Miracle fruit, Langsat, Marula, Cupuacu`),
  list("A herb or spice", `
    Salt, Pepper/Black pepper, Basil, Cinnamon, Oregano, Garlic/Garlic powder, Paprika, Parsley, Thyme, Rosemary, Mint, Ginger,
    Cumin, Turmeric, Coriander/Cilantro, Chilli/Chili/Chili powder, Nutmeg, Sage, Saffron, Vanilla, Dill, Bay leaf/Bay, Cayenne/Cayenne pepper,
    Cloves, Cardamom, Chives, Curry powder, Fennel, Star anise, Tarragon, Mustard/Mustard seed, Lemongrass, Allspice, Anise/Aniseed,
    Marjoram, Garam masala, Sumac, Lavender, Fenugreek, Caraway, Poppy seed, Sesame/Sesame seed, Horseradish, Wasabi, Chervil,
    Za'atar, Juniper, Curry leaf, Mace, Sichuan pepper/Szechuan pepper, White pepper, Sorrel, Celery seed, Lovage, Borage,
    Lemon balm, Savory/Summer savory, Galangal, Nigella, Kaffir lime leaf/Makrut lime leaf, Annatto/Achiote,
    Asafoetida/Hing, Epazote, Hyssop, Angelica, Liquorice/Licorice, Tamarind, Amchur, Ajwain/Carom, Shiso/Perilla,
    Grains of paradise, Long pepper, Pink peppercorn, Mahlab, Tonka bean, Woodruff, Rue, Costmary`),
  list("A musical instrument", `
    Guitar, Piano, Drums/Drum, Violin, Flute, Trumpet, Saxophone/Sax, Cello, Clarinet, Harp, Bass guitar/Bass, Trombone,
    Tuba, Ukulele, Triangle, Viola, Banjo, Recorder, Oboe, Harmonica, Xylophone, Accordion, Tambourine, Keyboard,
    Double bass, French horn, Bagpipes, Organ, Piccolo, Bassoon, Mandolin, Maracas, Cymbals, Synthesizer/Synth, Kazoo,
    Sitar, Harpsichord, Bongos, Lute, Cowbell, Castanets, Marimba, Gong, Timpani/Kettledrum, Didgeridoo, Glockenspiel,
    Fiddle, Lyre, Djembe, Theremin, Cornet, Bugle, Euphonium, Cor anglais/English horn, Vibraphone, Pan pipes/Panpipes/Pan flute,
    Tin whistle/Penny whistle, Zither, Conga, Steel drum/Steelpan, Melodica, Ocarina, Cajon, Tabla, Kalimba/Mbira,
    Hurdy-gurdy, Dulcimer, Flugelhorn, Koto, Shamisen, Erhu, Balalaika, Bouzouki, Bodhran, Vuvuzela, Celesta, Concertina,
    Clavichord, Sousaphone, Contrabassoon, Oud, Shakuhachi, Guzheng, Pipa, Charango, Autoharp, Jew's harp, Alphorn, Guiro,
    Claves, Taiko, Rainstick, Kora, Cimbalom, Viola da gamba, Shawm, Sackbut, Crumhorn, Ondes Martenot, Glass armonica,
    Nyckelharpa, Duduk, Gayageum, Hardanger fiddle, Theorbo, Serpent, Ophicleide, Sarod, Veena, Santoor, Balafon`),
  list("A bird", `
    Eagle, Robin, Pigeon, Parrot, Owl, Chicken, Duck, Crow, Penguin, Flamingo, Seagull/Gull, Swan, Sparrow, Hawk, Peacock,
    Blue jay, Cardinal, Hummingbird, Ostrich, Turkey, Falcon, Goose, Raven, Woodpecker, Dove, Toucan, Vulture, Blackbird,
    Magpie, Emu, Pelican, Finch, Canary, Kiwi, Puffin, Kingfisher, Stork, Swallow, Heron, Budgie/Parakeet, Cockatoo, Macaw,
    Albatross, Starling, Kestrel, Pheasant, Quail, Osprey, Crane, Wren, Nightingale, Cuckoo, Roadrunner, Cockatiel, Condor,
    Partridge, Goldfinch, Buzzard, Lark/Skylark, Thrush, Blue tit, Oriole, Chickadee, Kookaburra, Mockingbird, Cassowary,
    Jackdaw, Jay, Rook, Swift, Red kite/Kite, Ibis, Egret, Loon, Cormorant, Tern, Grouse, Mallard, Chaffinch, Bullfinch,
    Warbler, Bluebird, Martin/House martin, Lapwing, Plover, Sandpiper, Curlew, Oystercatcher, Gannet, Moorhen, Coot, Nuthatch,
    Guinea fowl, Lovebird, Great tit, Snipe, Woodcock, Waxwing, Spoonbill, Hornbill, Harrier, Merlin, Avocet, Bittern, Wagtail,
    Dunnock, Greenfinch, Siskin, Yellowhammer, Guillemot, Razorbill, Petrel, Skua, Shrike, Hoopoe, Bee-eater, Frigatebird,
    Booby, Rhea, Lyrebird, Bowerbird, Secretary bird, Marabou, Shoebill, Nightjar, Potoo, Corncrake, Dotterel, Godwit, Knot,
    Turnstone, Ptarmigan, Capercaillie, Grebe, Teal, Wigeon, Pintail, Eider, Smew, Goosander, Tanager, Grackle, Junco, Phoebe,
    Killdeer, Anhinga, Jacana, Hoatzin, Kakapo, Kea, Takahe, Tui, Wryneck, Treecreeper, Chough, Turaco, Drongo`),
  list("A dinosaur", `
    Tyrannosaurus/Tyrannosaurus rex/T rex, Triceratops, Velociraptor/Raptor, Stegosaurus, Brachiosaurus, Diplodocus, Spinosaurus,
    Ankylosaurus, Brontosaurus, Allosaurus, Iguanodon, Parasaurolophus, Dilophosaurus, Pachycephalosaurus, Giganotosaurus,
    Carnotaurus, Apatosaurus, Gallimimus, Compsognathus, Megalosaurus, Argentinosaurus, Oviraptor, Archaeopteryx, Protoceratops,
    Deinonychus, Utahraptor, Therizinosaurus, Baryonyx, Edmontosaurus, Styracosaurus, Hadrosaurus, Microraptor, Ceratosaurus,
    Troodon, Coelophysis, Maiasaura, Plateosaurus, Kentrosaurus, Ornithomimus, Corythosaurus, Patagotitan,
    Carcharodontosaurus, Tarbosaurus, Albertosaurus, Hypsilophodon, Herrerasaurus, Eoraptor, Camarasaurus, Deinocheirus,
    Pachyrhinosaurus, Psittacosaurus, Euoplocephalus, Daspletosaurus, Gorgosaurus, Suchomimus, Concavenator, Titanosaurus,
    Lambeosaurus, Mamenchisaurus, Dreadnoughtus, Stygimoloch, Dracorex, Nodosaurus, Borealopelta, Scelidosaurus, Heterodontosaurus,
    Cryolophosaurus, Amargasaurus, Ouranosaurus, Sinosauropteryx, Yutyrannus, Majungasaurus, Rugops, Mononykus, Struthiomimus,
    Massospondylus, Saltasaurus, Nigersaurus, Torosaurus, Chasmosaurus, Centrosaurus, Einiosaurus, Kosmoceratops, Leaellynasaura,
    Muttaburrasaurus, Minmi, Huayangosaurus, Gastonia, Yi qi, Epidexipteryx`),
  list("A programming language", `
    Python, Java, JavaScript/JS, C++/CPP, C, HTML, C#/C Sharp/CSharp, Ruby, PHP, Swift, Go/Golang, Rust, SQL, TypeScript/TS, R, Kotlin, Scratch,
    CSS, MATLAB, Lua, Perl, Assembly/ASM, BASIC, COBOL, Fortran, Pascal, Haskell, Scala, Bash/Shell, Lisp, Visual Basic/VB, Objective-C,
    Dart, Luau, Julia, PowerShell, Delphi, Prolog, Ada, Erlang, Clojure, Elixir, F#/F Sharp/FSharp, Scheme, Smalltalk, Groovy, OCaml, Zig, Racket,
    Logo, Brainfuck, Verilog, VHDL, ALGOL, Tcl, Awk, Simula, Solidity, Nim, Crystal, ActionScript, CoffeeScript, Apex, ABAP, SAS,
    Elm, D, APL, Forth, Eiffel, Mojo, ML/Standard ML, PLSQL, V, Hack, Haxe, PostScript, GDScript, GLSL, HLSL, Idris, Agda, Coq,
    Lean, J, K, Io, Odin, Gleam, PureScript, Reason, Chapel, Modula-2, Oberon, REXX, SNOBOL, Icon, Befunge, Whitespace, Malbolge, INTERCAL,
    LOLCODE, Piet`),
  list("A language spoken today", `
    English, Spanish, French, Chinese/Mandarin, German, Italian, Japanese, Arabic, Russian, Portuguese, Korean, Hindi, Greek, Dutch, Turkish,
    Polish, Swedish, Vietnamese, Hebrew, Cantonese, Thai, Norwegian, Irish/Gaelic, Welsh, Danish, Finnish, Swahili, Urdu, Punjabi, Bengali/Bangla,
    Ukrainian, Czech, Hungarian, Romanian, Persian/Farsi, Tagalog/Filipino, Indonesian, Icelandic, Latin, Tamil, Croatian, Serbian, Malay,
    Afrikaans, Bulgarian, Zulu, Albanian, Slovak, Gujarati, Telugu, Catalan, Nepali, Mongolian, Armenian, Lithuanian, Latvian, Estonian,
    Marathi, Slovene/Slovenian, Hawaiian, Basque, Maori, Somali, Amharic, Yoruba, Xhosa, Igbo, Hausa, Scottish Gaelic, Yiddish, Kurdish, Pashto, Georgian,
    Navajo, Maltese, Samoan, Haitian Creole, Khmer/Cambodian, Burmese, Lao, Sinhala, Malayalam, Kannada, Kazakh, Uzbek, Azerbaijani/Azeri, Belarusian,
    Bosnian, Macedonian, Luxembourgish, Galician, Esperanto, Javanese, Cherokee, Quechua, Tibetan, Wolof, Shona, Twi, Breton, Cornish, Manx,
    Frisian, Faroese, Occitan, Corsican, Sardinian, Romansh, Sicilian, Odia, Assamese, Sindhi, Kashmiri, Dari, Tajik, Kyrgyz, Turkmen, Tatar, Uyghur,
    Chechen, Tigrinya, Oromo, Kinyarwanda, Kirundi, Luganda, Lingala, Chichewa, Sesotho, Setswana, Malagasy, Fula, Bambara, Berber/Tamazight, Guarani,
    Aymara, Nahuatl, Mayan/Yucatec Maya, Inuktitut, Cree, Ojibwe, Greenlandic, Tongan, Fijian, Tahitian, Tok Pisin, Sundanese, Cebuano, Ilocano,
    Balinese, Hmong, Hokkien, Hakka, Ainu, Sami, Sorbian, Ladino, Aramaic, Dhivehi, Dzongkha, Tetum, Chamorro, Palauan, Bislama, Papiamento,
    Ossetian, Abkhaz, Avar, Buryat, Chuvash, Yakut/Sakha, Pirahã`),
  list("A currency in use today", `
    Dollar/US dollar, Euro, Pound/Pound sterling/Sterling, Yen, Peso, Rupee, Yuan/Renminbi, Franc, Won, Ruble/Rouble, Real, Krona, Dirham, Lira,
    Dinar, Rand, Krone, Baht, Shekel, Riyal, Zloty, Dong, Shilling, Forint, Naira, Ringgit, Rupiah, Koruna, Hryvnia, Rial, Taka, Leu, Cedi,
    Sol, Birr, Tenge, Lek, Dram, Lari, Guarani, Quetzal, Boliviano, Kip, Kyat, Riel, Kwacha, Tugrik/Togrog, Manat, Som, Pula, Balboa, Colon, Lempira,
    Cordoba, Gourde, Bolivar, Afghani, Denar, Dalasi, Kwanza, Metical, Leone, Ariary, Rufiyaa, Pataca, Ngultrum, Somoni, Kina, Vatu, Tala, Paanga,
    Loti, Lilangeni, Nakfa, Ouguiya, Dobra, Convertible mark/Mark, Florin, Guilder`),
  list("A gemstone", `
    Diamond, Ruby, Emerald, Sapphire, Amethyst, Pearl, Opal, Topaz, Garnet, Jade, Aquamarine, Turquoise, Amber, Peridot, Quartz, Onyx, Rose quartz,
    Moonstone, Citrine, Lapis lazuli/Lapis, Obsidian, Tanzanite, Zircon, Jasper, Agate, Tourmaline, Tiger's eye, Malachite, Spinel, Coral, Bloodstone,
    Alexandrite, Labradorite, Carnelian, Beryl, Morganite, Jet, Sunstone, Hematite, Smoky quartz, Fluorite, Chalcedony, Rhodonite, Sodalite, Larimar,
    Ammolite, Sardonyx, Azurite, Kunzite, Iolite, Jadeite, Nephrite, Chrysoprase, Chrysocolla, Rhodochrosite, Heliodor, Tsavorite, Ametrine,
    Black opal, Fire opal, Hiddenite, Benitoite, Red beryl, Painite, Musgravite, Taaffeite, Grandidierite, Sphene/Titanite, Sphalerite,
    Kyanite, Andalusite, Apatite, Diopside, Charoite, Sugilite, Demantoid, Spessartine, Rhodolite, Euclase, Phenakite, Jeremejevite, Poudretteite`),
  list("A tree", `
    Oak, Pine, Maple, Palm, Apple, Birch, Willow, Cherry, Redwood, Fir, Cedar, Spruce, Elm, Ash, Sycamore, Beech, Christmas tree, Chestnut/Horse chestnut,
    Sequoia, Walnut, Poplar, Eucalyptus/Gum, Bamboo, Holly, Aspen, Cypress, Magnolia, Olive, Yew, Orange, Lemon, Dogwood, Mahogany, Teak, Hickory, Banyan,
    Baobab, Bonsai, Pecan, Fig, Juniper, Hazel, Larch, Coconut, Pear, Plum, Peach, Hawthorn, Rowan/Mountain ash, Alder, Hemlock, Cottonwood, Acacia, Ebony,
    Ginkgo, Lime/Linden/Basswood, Mango, Avocado, Laurel/Bay, Monkey puzzle, Joshua tree, Jacaranda, Hornbeam, Elder, Mulberry, Balsa, Plane/London plane, Locust/Black locust,
    Rubber tree, Kapok, Mangrove, Tamarack, Sweetgum, Tulip tree/Tulip poplar, Catalpa, Sassafras, Tupelo, Persimmon, Neem, Sandalwood, Laburnum,
    Almond, Cacao, Tamarind, Crepe myrtle, Redbud, Dragon tree, Bristlecone pine, Osage orange, Buckeye, Blackthorn, Whitebeam, Wych elm, Field maple, Kauri,
    Rimu, Casuarina, Ironwood, Handkerchief tree, Dawn redwood, Wollemi pine, Pohutukawa, Quebracho, Manchineel, Tamarisk, Medlar, Spindle, Paulownia`),
  list("A dance or dance style", `
    Ballet, Salsa, Tango, Hip hop, Waltz, Tap, Breakdancing/Breaking/Breakdance, Jazz, Ballroom, Line dancing/Line dance, Swing, Samba, Contemporary, Flamenco,
    Foxtrot, Rumba, Macarena, Polka, Belly dance/Belly dancing, Cha cha/Cha cha cha, Square dance/Square dancing, Quickstep, Jive, Twist, Moonwalk, Floss, Modern, Can-can,
    Disco, Bachata, Merengue, Paso doble, Charleston, Lindy hop, Irish dance/Riverdance/Irish dancing, Morris dance/Morris dancing, Hula, Limbo, Conga,
    Electric slide, Viennese waltz, Mambo, Krumping/Krump, Bhangra, Folk/Folk dance, Reggaeton, Twerk/Twerking, Clogging, Capoeira, Mashed potato, Popping, Locking,
    Voguing/Vogue, Pole dance/Pole dancing, Bollywood, Kathak, Bharatanatyam, Haka, Jig, Reel, Hornpipe, Minuet, Bossa nova, Bolero, Jitterbug, Boogie-woogie, Shuffle/Melbourne shuffle,
    Kizomba, Zouk, Cumbia, Lambada, Highland fling, Ceilidh, Hora, Mazurka, Tarantella, Gavotte, Fandango, Kathakali, Butoh, Black bottom, Turkey trot,
    Sardana, Forro, Balboa, Galliard, Sarabande, Quadrille, Polonaise, Allemande, Bourree, Pavane, Odissi, Kuchipudi, Sirtaki, Dabke, Gumboot dance, Volta, Farandole`),
  list("A type of hat or headwear", `
    Baseball cap/Cap, Beanie/Woolly hat, Cowboy hat/Stetson, Top hat, Fedora, Beret, Helmet, Sombrero, Bucket hat, Crown, Bowler/Bowler hat/Derby, Sun hat, Hard hat, Visor,
    Turban, Hijab, Santa hat, Party hat, Trilby, Tiara, Flat cap, Bonnet, Headband, Panama/Panama hat, Straw hat, Chef's hat/Toque, Bandana, Trucker hat, Hood, Headscarf, Kippah/Yarmulke/Skullcap,
    Fez, Bobble hat, Trapper/Ushanka, Witch's hat, Pirate hat, Boater, Durag, Newsboy cap, Snapback, Mortarboard/Graduation cap, Deerstalker, Balaclava, Tricorn/Tricorne, Pith helmet,
    Mitre/Miter, Bearskin, Fascinator, Cloche, Pillbox/Pillbox hat, Porkpie/Pork pie hat, Swim cap, Jester's hat, Sou'wester, Keffiyeh/Shemagh, Coonskin cap, Homburg, Veil, Wimple, Akubra, Diadem,
    Balmoral, Tam o' shanter/Tam, Glengarry, Bicorne/Bicorn, Shako, Kepi, Busby, Kufi, Zucchetto, Garrison cap, Snood, Conical hat, Phrygian cap, Ascot cap, Slouch hat, Coif, Capotain, Gat,
    Karakul, Petasos, Pakol, Songkok, Tarboosh, Barretina, Hennin, Biretta, Chullo, Nightcap`),
  list("A fabric", `
    Cotton, Silk, Wool, Denim, Polyester, Leather, Linen, Velvet, Nylon, Satin, Lace, Felt, Fleece, Spandex/Lycra/Elastane, Cashmere, Suede, Corduroy, Tweed, Canvas, Flannel, Chiffon, Fur, Rayon,
    Hemp, Mesh, Acrylic, Tulle, Jersey, Burlap/Hessian, Velour, Microfibre/Microfiber, Gingham, Viscose, Tartan/Plaid, Muslin, Khaki, Terry cloth/Towelling, Organza, Crepe, Taffeta, Poplin, Chenille,
    Neoprene, Jute, Twill, Chambray, Brocade, Mohair, Angora, Seersucker, Damask, Gore-Tex, Kevlar, Modal, Bamboo, Lyocell/Tencel, Alpaca, Merino, Oilcloth, Calico, Cheesecloth, Gauze, Moleskin,
    Voile, Georgette, Gabardine, Jacquard, Toile, Sateen, Batiste, Broadcloth, Percale, Organdy, Crinoline, Worsted, Serge, Chintz, Ticking, Tapestry, Boucle, Ripstop, Velveteen, Duck, Sackcloth,
    Baize, Dimity, Grosgrain, Lame, Cambric, Lawn, Loden, Pashmina, Vicuna, Qiviut, Madras, Ikat, Buckram, Bombazine, Fustian, Linsey-woolsey, Samite`),
  list("A sport in the Olympics, past or present", `
    Football/Soccer, Swimming, Basketball, Gymnastics, Athletics/Track and field/Track/Running, Tennis, Volleyball, Boxing, Skiing/Alpine skiing, Ice hockey/Hockey, Figure skating/Ice skating, Golf, Snowboarding, Diving,
    Cycling, Fencing, Archery, Wrestling, Rowing, Badminton, Skateboarding, Surfing, Table tennis/Ping pong, Curling, Bobsleigh/Bobsled, Judo, Baseball, Rugby/Rugby sevens, Water polo, Weightlifting, Field hockey, Taekwondo, Karate,
    Triathlon, Softball, Handball, Beach volleyball, Sailing, Shooting, Equestrian/Horse riding/Dressage/Show jumping, Luge, Speed skating, Climbing/Sport climbing, Breaking/Breakdancing, Canoeing, Kayaking, Ski jumping,
    Cricket, Skeleton, Synchronised swimming/Artistic swimming/Synchronized swimming, Cross-country skiing, Biathlon, BMX, Mountain biking, Trampoline/Trampolining, Tug of war, Modern pentathlon/Pentathlon, Lacrosse,
    Short track/Short track speed skating, Freestyle skiing, Nordic combined, Polo, Croquet, Rhythmic gymnastics, Ski mountaineering, Rackets, Real tennis/Jeu de paume, Roque, Basque pelota/Pelota, Motorboating/Water motorsports`),
  list("A card game", `
    Poker, Blackjack/21/Pontoon, Go Fish, Solitaire/Patience/Klondike, Uno, War, Snap, Rummy/Gin rummy/Gin, Old Maid, Spades, Hearts, Crazy Eights, Bridge, Texas Hold'em/Hold'em, Euchre, Cheat/Bullshit/BS/I doubt it, Slapjack, Speed/Spit,
    Baccarat, Spoons, Cribbage, Whist, Memory/Pairs/Concentration, Canasta, Snip Snap Snorem, Pinochle, Egyptian Rat Screw, President, Kings, Durak, Spider Solitaire/Spider, FreeCell, Phase 10, Skip-Bo, Exploding Kittens,
    Cards Against Humanity, Magic the Gathering/Magic, Pokemon, Yu-Gi-Oh, Beggar My Neighbour, Sevens, Omaha, Seven card stud, Skat, Piquet, Oh Hell, Big Two, Tarot/French tarot, Tressette, Briscola, Scopa, Faro, Belote,
    Rook, Nertz/Pounce, Racing Demon, Newmarket, Hanafuda/Koi-Koi, Mao, Pai gow poker, Three card brag/Brag, Teen patti, Tute, Ombre, Loo, Bezique, Écarté, Sheepshead, Klaverjas, Jass, Pitch, Dou dizhu, Tichu, Mus, Primero, Conquian`),
  list("A shape or solid from geometry", `
    Square, Circle, Triangle, Rectangle, Pentagon, Hexagon, Octagon, Cube, Diamond/Rhombus, Oval/Ellipse, Sphere, Trapezoid/Trapezium, Pyramid, Cylinder, Cone, Star/Pentagram, Parallelogram, Heptagon/Septagon, Decagon, Nonagon/Enneagon, Prism, Kite, Crescent,
    Semicircle, Cuboid/Rectangular prism, Quadrilateral, Polygon, Dodecagon, Hendecagon/Undecagon, Tetrahedron, Octahedron, Dodecahedron, Icosahedron, Torus/Doughnut, Hemisphere, Parabola, Hyperbola, Line, Point,
    Isosceles triangle/Isosceles, Equilateral triangle/Equilateral, Scalene triangle/Scalene, Right triangle/Right-angled triangle, Sector, Annulus/Ring, Heart, Arrowhead/Dart, Cross, Spiral, Helix, Tesseract/Hypercube, Icosagon, Ellipsoid, Frustum, Polyhedron,
    Parallelepiped, Rhomboid, Lens, Hexagram, Heptagram, Octagram, Chiliagon, Triskaidecagon/Tridecagon, Pentadecagon, Hexadecagon, Antiprism, Cuboctahedron, Truncated icosahedron, Paraboloid, Hyperboloid, Cardioid, Astroid, Cycloid, Lemniscate,
    Mobius strip, Klein bottle, Reuleaux triangle, Superellipse/Squircle, Deltoid, Lune, Spheroid, Myriagon, Rhombicuboctahedron, Icosidodecahedron, Rhombic dodecahedron, Limacon, Nephroid, Catenary, Catenoid, Trefoil, Salinon, Arbelos`),
];
