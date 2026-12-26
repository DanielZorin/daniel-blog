const regions = {
  Europe: "aland albania andorra austria belarus belgium bosnia bulgaria croatia czechia denmark estonia finland france germany gibraltar greece guernsey hungary iceland ireland isle-of-man italy jersey kosovo latvia liechtenstein lithuania luxembourg malta moldova monaco montenegro netherlands north-macedonia norway poland portugal romania russia san-marino serbia slovakia slovenia smom spain sweden switzerland transnistria uk ukraine vatican",
  Asia: "abkhazia akrotiri armenia azerbaijan bahrain bangladesh brunei cambodia china cyprus east-timor georgia hong-kong india indonesia iran iraq israel japan jordan kazakhstan kyrgyzstan laos lebanon macau malaysia maldives mongolia myanmar nagorno-karabakh nepal northern-cyprus oman pakistan palestine philippines qatar saudi-arabia singapore south-korea south-ossetia sri-lanka taiwan tajikistan thailand turkey uae uzbekistan vietnam",
  Africa: "angola botswana burundi cabo-verde cameroon egypt eswatini ethiopia gambia kenya lesotho morocco mozambique namibia rwanda senegal somaliland south-africa tanzania tunisia uganda western-sahara zambia zimbabwe",
  "North America": "antigua bahamas barbados belize canada costa-rica curacao dominica dominicana el-salvador grenada guadeloupe guatemala haiti honduras jamaica martinique mexico nicaragua panama puerto-rico saint-martin sint-maarten st-kitts st-lucia st-vincent trinidad usa us-virgin-islands",
  "South America": "argentina bolivia brazil chile colombia ecuador paraguay peru uruguay",
  Oceania: "australia cook-islands fiji french-polynesia guam new-caledonia new-zealand northern-mariana-islands samoa tonga vanuatu",
};

const continents = new Map(Object.entries(regions).flatMap(([region, ids]) =>
  ids.split(" ").map(id => [id, region])
));

const plain = html => (html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const cityKey = name => name.trim().toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/\s*\(\d+\)$/, "");
const list = value => Array.isArray(value) ? value : value ? [value] : [];

export function buildIndex(posts, contents, countries, lang) {
  const trips = new Map(contents.map(entry => [entry.id, entry]));
  const places = new Map(countries.map(place => [place.eng_name, place]));
  const byName = new Map(countries.map(place => [place.rus_name, place.eng_name]));
  return posts.map(post => {
    const id = post.id.startsWith(lang + "-") ? post.id.slice(lang.length + 1) : post.id;
    const trip = trips.get(id);
    const guide = id.startsWith("guide-") || post.post_type === "guide";
    const type = guide ? "guide" : post.post_type === "trip" ? "trip" : "other";
    const slug = id.slice(6);
    const country = trip?.country_eng || (guide ? (slug === "saudi" ? "saudi-arabia" : slug)
      : byName.get(post.title.split(":")[0]));
    const place = places.get(country);
    const blocks = Array.isArray(post.content) ? post.content : [];
    const sections = blocks.filter(b => b?.type === "section").map(b => plain(b.src));
    const destinations = [post.title, trip?.name, ...sections].filter(Boolean)
      .flatMap(name => name.split(/[:,;]/)).map(cityKey);
    const cities = list(place?.cities).filter(city => destinations.includes(cityKey(city)));
    const body = typeof post.content === "string" ? plain(post.content) :
      blocks.filter(b => ["text", "section"].includes(b?.type)).map(b => plain(b.src)).join(" ");
    const preview = plain(post.preview);
    const image = blocks.find(b => b?.type === "image")?.src ||
      post.preview.match(/<img\b[^>]*?\ssrc\s*=\s*["']([^"']+)/i)?.[1] || trip?.preview;
    const parts = post.title.split(" / ");
    return {
      id, type, date: post.date, cities, image, body, preview,
      title: (lang === "en" ? parts[1] ?? parts[0] : parts[0]).trim(),
      text: [post.title, preview, body].join("\n").toLowerCase(),
      country: place?.rus_name || trip?.country_rus,
      continent: continents.get(country) || ({oceania: "Oceania", benelux: "Europe", caribbean: "North America"})[slug],
      transport: list(post.transport),
    };
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export function matches(entry, filters) {
  return (!filters.continent || entry.continent === filters.continent) &&
    (!filters.country || entry.country === filters.country) &&
    (!filters.city || entry.cities.includes(filters.city)) &&
    (!filters.type || entry.type === filters.type) &&
    (!filters.transport || entry.transport.includes(filters.transport)) &&
    (!filters.year || entry.date.startsWith(filters.year)) &&
    (!filters.from || entry.date >= filters.from) &&
    (!filters.to || entry.date <= filters.to) &&
    (!filters.q || entry.text.includes(filters.q.trim().toLowerCase()));
}
