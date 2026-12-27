import { list, parse, type Question } from "../lists";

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
  const [name = "", capital = "", flags = ""] = row.split("|");
  return { name: name.split("/"), capital: capital.split("/"), flags };
});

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
const pick = (q: string, table: string[][], test: (name: string) => boolean): Question => ({
  q,
  items: table.map((names) => names.filter(test)).filter((names) => names.length),
  wrong: table.flat().filter((name) => !test(name)),
});
const where = (q: string, field: "name" | "capital", flag: string): Question => {
  const items = COUNTRIES.filter((c) => c.flags.includes(flag)).map((c) => c[field]);
  const kept = new Set(items.flat());
  return { q, items, wrong: COUNTRIES.flatMap((c) => c[field]).filter((n) => !kept.has(n)) };
};
const names = COUNTRIES.map((c) => c.name);
const capitals = COUNTRIES.map((c) => c.capital);

const pack: Question[] = [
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
  pick("A country with five letters or fewer", names, (n) => n.length <= 5),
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

export default pack;
