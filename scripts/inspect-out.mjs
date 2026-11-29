import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

export const pilotRoutes = [
  { slug: "lviv-hannover", originId: "lviv", destinationId: "hannover", origin: "Львів", destination: "Ганновер", candidate: false },
  { slug: "dolyna-celle", originId: "dolyna", destinationId: "celle", origin: "Долина", destination: "Целле", candidate: true },
  { slug: "celle-dolyna", originId: "celle", destinationId: "dolyna", origin: "Целле", destination: "Долина", candidate: true },
  { slug: "dolyna-wolfsburg", originId: "dolyna", destinationId: "wolfsburg", origin: "Долина", destination: "Вольфсбург", candidate: true },
  { slug: "wolfsburg-dolyna", originId: "wolfsburg", destinationId: "dolyna", origin: "Вольфсбург", destination: "Долина", candidate: true },
  { slug: "dolyna-braunschweig", originId: "dolyna", destinationId: "braunschweig", origin: "Долина", destination: "Брауншвейг", candidate: true },
  { slug: "braunschweig-dolyna", originId: "braunschweig", destinationId: "dolyna", origin: "Брауншвейг", destination: "Долина", candidate: true },
  { slug: "lviv-celle", originId: "lviv", destinationId: "celle", origin: "Львів", destination: "Целле", candidate: true },
  { slug: "celle-lviv", originId: "celle", destinationId: "lviv", origin: "Целле", destination: "Львів", candidate: true },
  { slug: "ivano-frankivsk-wolfsburg", originId: "ivano-frankivsk", destinationId: "wolfsburg", origin: "Івано-Франківськ", destination: "Вольфсбург", candidate: true },
  { slug: "wolfsburg-ivano-frankivsk", originId: "wolfsburg", destinationId: "ivano-frankivsk", origin: "Вольфсбург", destination: "Івано-Франківськ", candidate: true },
  { slug: "celle-stryi", originId: "celle", destinationId: "stryi", origin: "Целле", destination: "Стрий", candidate: true },
  { slug: "kalush-lueneburg", originId: "kalush", destinationId: "lueneburg", origin: "Калуш", destination: "Люнебург", candidate: true },
  { slug: "lueneburg-kalush", originId: "lueneburg", destinationId: "kalush", origin: "Люнебург", destination: "Калуш", candidate: true },
  { slug: "ivano-frankivsk-hannover", originId: "ivano-frankivsk", destinationId: "hannover", origin: "Івано-Франківськ", destination: "Ганновер", candidate: true },
  { slug: "hannover-ivano-frankivsk", originId: "hannover", destinationId: "ivano-frankivsk", origin: "Ганновер", destination: "Івано-Франківськ", candidate: true },
];

const sitePages = ["/", "/routes/", "/about/", "/packages/", "/imprint/", "/privacy/"];
const guidePages = ["/guides/perevezennya-velosypeda/"];
const cityHubs = [
  { slug: "lviv", name: "Львів", headingCity: "зі Львова", heading: "Поїздки зі Львова до Німеччини та назад", cityForms: ["Львів", "Львова"], crossHubs: ["/cities/ivano-frankivsk/", "/cities/celle/", "/cities/stryi/", "/cities/hannover/"], title: "Поїздки зі Львова до Німеччини та назад | UARoute", description: "Поїздки зі Львова до Німеччини та назад: вибір міста, поради про місце зустрічі, доїзд до посадки й подальшу дорогу. Уточніть умови у перевізника.", cardSlugs: ["lviv-hannover", "lviv-celle", "celle-lviv"], destinations: [["Шверін", "Schwerin"], ["Люнебург", "Lüneburg"], ["Любек", "Lübeck"], ["Целле", "Celle"], ["Вольфсбург", "Wolfsburg"], ["Брауншвейг", "Braunschweig"]] },
  { slug: "ivano-frankivsk", name: "Івано-Франківськ", headingCity: "з Івано-Франківська", heading: "Поїздки з Івано-Франківська до Німеччини та назад", cityForms: ["Івано-Франківськ", "Івано-Франківська"], crossHubs: ["/cities/lviv/", "/cities/celle/", "/cities/stryi/", "/cities/hannover/"], title: "Поїздки з Івано-Франківська до Німеччини та назад | UARoute", description: "Івано-Франківськ ↔ Німеччина: оберіть місто й перегляньте поради про посадку, багаж та зустріч після прибуття. Погодьте поїздку з перевізником.", cardSlugs: ["ivano-frankivsk-wolfsburg", "wolfsburg-ivano-frankivsk", "ivano-frankivsk-hannover", "hannover-ivano-frankivsk"], destinations: [["Шверін", "Schwerin"], ["Люнебург", "Lüneburg"], ["Любек", "Lübeck"], ["Целле", "Celle"], ["Вольфсбург", "Wolfsburg"], ["Брауншвейг", "Braunschweig"]] },
  { slug: "celle", name: "Целле", headingCity: "із Целле", heading: "Поїздки з Целле до України та назад", cityForms: ["Целле"], crossHubs: ["/cities/lviv/", "/cities/ivano-frankivsk/", "/cities/stryi/", "/cities/hannover/"], title: "Поїздки з Целле до України та назад | UARoute", description: "Оберіть українське місто для поїздки з Целле або назад. Поради про зустріч, багаж і подальшу дорогу; умови підтверджує перевізник.", cardSlugs: ["celle-lviv", "lviv-celle", "celle-dolyna", "dolyna-celle"], destinations: [["Львів", "Львів"], ["Івано-Франківськ", "Івано-Франківськ"], ["Долина", "Долина"], ["Калуш", "Калуш"], ["Стрий", "Стрий"], ["Галич", "Галич"], ["Бурштин", "Бурштин"], ["Пустомити", "Пустомити"], ["Брюховичі", "Брюховичі"], ["Городок (Львівська область)", "Городок (Львівська область)"], ["Миколаїв (Львівська область)", "Миколаїв (Львівська область)"], ["Новий Розділ", "Новий Розділ"], ["Надвірна", "Надвірна"], ["Жидачів", "Жидачів"]] },
  { slug: "stryi", name: "Стрий", headingCity: "зі Стрия", heading: "Поїздки зі Стрия до Німеччини та назад", cityForms: ["Стрий", "Стрия"], crossHubs: ["/cities/lviv/", "/cities/ivano-frankivsk/", "/cities/celle/", "/cities/hannover/"], title: "Поїздки зі Стрия до Німеччини та назад | UARoute", description: "Стрий ↔ Німеччина: оберіть місто, перегляньте поради про місце зустрічі на автостанції чи вокзалі, багаж та доїзд з Моршина, Дрогобича чи Трускавця. Умови підтверджує перевізник.", cardSlugs: ["celle-stryi"], destinations: [["Шверін", "Schwerin"], ["Люнебург", "Lüneburg"], ["Любек", "Lübeck"], ["Целле", "Celle"], ["Вольфсбург", "Wolfsburg"], ["Брауншвейг", "Braunschweig"]] },
  { slug: "hannover", name: "Ганновер", headingCity: "з Ганновера", heading: "Поїздки з Ганновера до України та назад", cityForms: ["Ганновер", "Ганновера"], crossHubs: ["/cities/lviv/", "/cities/ivano-frankivsk/", "/cities/celle/", "/cities/stryi/"], title: "Поїздки з Ганновера до України та назад | UARoute", description: "Ганновер (Hannover) ↔ Україна: вибір українського міста для запиту перевізнику (Львів, Івано-Франківськ, Калуш, Стрий, Долина та інші), поради щодо зустрічі, прибуття й багажу. Умови підтверджує перевізник.", cardSlugs: ["lviv-hannover", "ivano-frankivsk-hannover", "hannover-ivano-frankivsk"], destinations: [["Львів", "Львів"], ["Івано-Франківськ", "Івано-Франківськ"], ["Долина", "Долина"], ["Калуш", "Калуш"], ["Стрий", "Стрий"], ["Галич", "Галич"], ["Бурштин", "Бурштин"], ["Пустомити", "Пустомити"], ["Брюховичі", "Брюховичі"], ["Городок (Львівська область)", "Городок (Львівська область)"], ["Миколаїв (Львівська область)", "Миколаїв (Львівська область)"], ["Новий Розділ", "Новий Розділ"], ["Надвірна", "Надвірна"], ["Жидачів", "Жидачів"]] },
];
const cityHubPaths = ["/cities/lviv/", "/cities/ivano-frankivsk/", "/cities/celle/", "/cities/stryi/", "/cities/hannover/"];
const cityHubResources = {
  lviv: {
    url: "https://lviv.travel/ua/news/gaid-lvivskim-gromadskim-transportom",
    label: "Офіційний довідник громадського транспорту Львова",
    role: "UARoute допоможе підготувати звернення до перевізника",
    outbound: "Якщо спочатку добираєтеся до Львова",
    returning: "Не вважайте залізничний вокзал чи інший орієнтир автоматично погодженою зупинкою",
    purpose: "Перевірити актуальні правила доїзду в місті",
    checkedAt: "2026-10-09",
    reviewedAt: "2026-10-25",
    contentUpdatedAt: "2026-10-25",
  },
  "ivano-frankivsk": {
    url: "https://booking.uz.gov.ua/",
    label: "Офіційний пошук квитків Укрзалізниці",
    role: "UARoute допоможе підготувати звернення до перевізника",
    outbound: "Якщо до міста плануєте їхати потягом",
    returning: "пересування містом і стиковка не гарантуються зверненням до перевізника",
    purpose: "Окремо перевірити потрібну попередню або подальшу ділянку",
    checkedAt: "2026-10-09",
    reviewedAt: "2026-10-25",
    contentUpdatedAt: "2026-10-25",
  },
  celle: {
    url: "https://www.celle-tourismus.de/info-besucherservice/tourist-information/anreise-parken",
    label: "Офіційний довідник доїзду до Целле",
    role: "UARoute допоможе підготувати звернення до перевізника",
    outbound: "Якщо вирушаєте з Целле або сусіднього населеного пункту",
    returning: "Якщо вам потрібно приїхати до Целле чи сусіднього населеного пункту",
    nearbyHeading: "Населені пункти поблизу Целле",
    nearbyChoiceCue: "найближче доступне для вашої поїздки місто в пошуку",
    nearbyAddressCue: "точну адресу або орієнтир",
    nearbyConfirmationCue: "чи можлива там посадка або висадка",
    nearbyGroups: [
      { name: "Лахендорф і сусідні громади", localName: "Samtgemeinde Lachendorf", places: ["Lachendorf", "Ahnsbeck", "Beedenbostel", "Eldingen", "Hohne"] },
      { name: "Гамбурен та навколишні поселення", localName: "Hambühren", places: ["Hambühren", "Hambühren I", "Hambühren II", "Oldau", "Ovelgönne", "Schönhop"] },
      { name: "Вінзен (Аллер) та поселення громади", localName: "Winsen (Aller)", places: ["Winsen (Aller)", "Bannetze", "Meißendorf", "Stedden", "Südwinsen", "Thören", "Walle", "Wolthausen"] },
      { name: "Вітце та сусідні поселення", localName: "Wietze", places: ["Wietze", "Steinförde", "Wieckenberg", "Jeversen", "Hornbostel"] },
      { name: "Громади й поселення Флотведеля", localName: "Samtgemeinde Flotwedel", places: ["Wienhausen", "Eicklingen", "Langlingen", "Bröckel", "Offensen", "Oppershausen", "Bockelskamp", "Nienhof"] },
    ],
    purpose: "Перевірити місцевий доїзд перед зустріччю або подальшою дорогою",
    checkedAt: "2026-10-09",
    reviewedAt: "2026-10-23",
    contentUpdatedAt: "2026-10-23",
  },
  stryi: {
    url: "https://booking.uz.gov.ua/",
    label: "Офіційний пошук квитків Укрзалізниці",
    role: "UARoute допоможе підготувати звернення до перевізника",
    outbound: "Вкажіть перевізнику фактичний населений пункт",
    returning: "Погодьте фактичне місце висадки",
    purpose: "Окремо перевірити розклад приміських потягів та поїздів до станції Стрий",
    checkedAt: "2026-10-17",
    reviewedAt: "2026-10-23",
    contentUpdatedAt: "2026-10-23",
  },
  hannover: {
    url: "https://www.hannover.de/Leben-in-der-Region-Hannover/Mobilit%C3%A4t/Bus-Bahn",
    label: "Офіційний довідник громадського транспорту Ганновера",
    role: "UARoute допоможе підготувати звернення до перевізника",
    outbound: "Якщо вирушаєте з Ганновера або сусідньої громади регіону",
    returning: "Якщо вам потрібно приїхати до Ганновера чи навколишніх міст регіону",
    purpose: "Перевірити місцевий доїзд у Ганновері та регіоні перед зустріччю або після прибуття",
    checkedAt: "2026-10-25",
    reviewedAt: "2026-11-27",
    contentUpdatedAt: "2026-11-27",
  },
};
const editorialRouteSlugs = ["lviv-hamburg", "lviv-berlin"];
const legacyRedirects = [
  ["contact", "/about/"],
  ["contacts", "/about/"],
  ["carriers", "/routes/"],
  ["gallery", "/"],
];
const candidatePracticalTerms = {
  "dolyna-celle": ["вокзал", "старе місто"],
  "celle-dolyna": ["вокзал", "старе місто"],
  "dolyna-wolfsburg": ["Фаллерслебен", "Форсфельде"],
  "wolfsburg-dolyna": ["Фаллерслебен", "Форсфельде"],
  "dolyna-braunschweig": ["вокзал", "центральної частини"],
  "braunschweig-dolyna": ["вокзал", "центральної частини"],
  "lviv-celle": ["вокзал", "старе місто"],
  "celle-lviv": ["вокзал", "старе місто"],
  "ivano-frankivsk-wolfsburg": ["Фаллерслебен", "Форсфельде"],
  "wolfsburg-ivano-frankivsk": ["Фаллерслебен", "Форсфельде"],
  "celle-stryi": ["вокзал", "старе місто"],
  "kalush-lueneburg": ["вокзал", "старе місто"],
  "lueneburg-kalush": ["вокзал", "старе місто"],
  "ivano-frankivsk-hannover": ["Hannover Hbf", "ZOB"],
  "hannover-ivano-frankivsk": ["Hannover Hbf", "ZOB"],
};
const candidateSources = {
  "dolyna-celle": "https://www.celle-tourismus.de/info-besucherservice/tourist-information/anreise-parken",
  "celle-dolyna": "https://www.celle-tourismus.de/info-besucherservice/tourist-information/anreise-parken",
  "dolyna-wolfsburg": "https://www.wolfsburg.de/en/bauenwohnen/wolfsburg-als-wohnort",
  "wolfsburg-dolyna": "https://www.wolfsburg.de/en/bauenwohnen/wolfsburg-als-wohnort",
  "dolyna-braunschweig": "https://www.braunschweig.de/tourismus/ihr-besuch-in-braunschweig/anreise_bahn_bus.php",
  "braunschweig-dolyna": "https://www.braunschweig.de/tourismus/ihr-besuch-in-braunschweig/anreise_bahn_bus.php",
  "lviv-celle": "https://www.celle-tourismus.de/info-besucherservice/tourist-information/anreise-parken",
  "celle-lviv": "https://www.celle-tourismus.de/info-besucherservice/tourist-information/anreise-parken",
  "ivano-frankivsk-wolfsburg": "https://www.wolfsburg.de/en/bauenwohnen/wolfsburg-als-wohnort",
  "wolfsburg-ivano-frankivsk": "https://www.wolfsburg.de/en/bauenwohnen/wolfsburg-als-wohnort",
  "celle-stryi": "https://www.celle-tourismus.de/info-besucherservice/tourist-information/anreise-parken",
  "kalush-lueneburg": "https://www.lueneburg.info/buchen-service/service/anreise",
  "lueneburg-kalush": "https://www.lueneburg.info/buchen-service/service/anreise",
  "ivano-frankivsk-hannover": "https://www.hannover.de/Leben-in-der-Region-Hannover/Mobilit%C3%A4t/Bus-Bahn",
  "hannover-ivano-frankivsk": "https://www.hannover.de/Leben-in-der-Region-Hannover/Mobilit%C3%A4t/Bus-Bahn",
};
const forbiddenCandidateClaims = [
  "Прямі рейси без пересадок",
];
const forbiddenCityHubClaims = [
  "гарантуємо місце",
  "гарантуємо посадку",
  "гарантована стиковка",
  "пересадка гарантована",
  "без пересадок",
];

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)));
}

function plainText(html) {
  return decodeHtml(html.replace(/<!--[\s\S]*?-->/g, "").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")")
    .trim();
}

function labelledSection(html, id) {
  const opening = [...html.matchAll(/<section\b[^>]*>/gi)].find(([tag]) => attributes(tag)["aria-labelledby"] === id);
  if (!opening) return "";
  let depth = 0;
  for (const token of html.slice(opening.index).matchAll(/<\/?section\b[^>]*>/gi)) {
    depth += token[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return html.slice(opening.index, opening.index + token.index + token[0].length);
  }
  return "";
}

function attributes(tag) {
  const result = {};
  for (const match of tag.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    const [, name, doubleQuoted, singleQuoted, unquoted] = match;
    result[name.toLowerCase()] = decodeHtml(doubleQuoted ?? singleQuoted ?? unquoted ?? "");
  }
  return result;
}

function pageMetadata(html) {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const descriptionTag = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .map(([tag]) => attributes(tag))
    .find((attrs) => attrs.name?.toLowerCase() === "description");
  const canonicals = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => attributes(tag))
    .filter((attrs) => attrs.rel?.toLowerCase().split(/\s+/).includes("canonical"));
  return {
    title: title ? plainText(title) : "",
    description: descriptionTag?.content?.trim() ?? "",
    canonicals,
  };
}

function jsonLdDocuments(html) {
  return [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .flatMap(([, source]) => {
      try { return [JSON.parse(source ?? "")]; } catch { return []; }
    });
}

function graphNodes(documents) {
  return documents.flatMap((document) => Array.isArray(document?.["@graph"]) ? document["@graph"] : [document]);
}

function checkCityHubStructuredData(pagePath, html, expectedCards, name, errors) {
  const documents = jsonLdDocuments(html);
  const nodes = graphNodes(documents);
  const byId = new Map(nodes.filter((node) => typeof node?.["@id"] === "string").map((node) => [node["@id"], node]));
  const website = nodes.find((node) => node?.["@type"] === "WebSite");
  const page = nodes.find((node) => node?.["@type"] === "CollectionPage");
  const place = nodes.find((node) => node?.["@type"] === "Place");
  const list = nodes.find((node) => node?.["@type"] === "ItemList");
  const websiteId = "https://uaroute.com/#website";
  const pageId = `${canonicalUrl(pagePath)}#webpage`;
  const placeId = `${canonicalUrl(pagePath)}#place`;
  const listId = `${canonicalUrl(pagePath)}#directions`;
  const operatorId = "https://crewbravo.com/#operator";

  if (!website || website["@id"] !== websiteId || website.url !== "https://uaroute.com" || website.publisher?.["@id"] !== operatorId) {
    errors.push(`${pagePath} has a mismatched WebSite identity or publisher`);
  }
  if (!page || page["@id"] !== pageId || page.url !== canonicalUrl(pagePath) || page.isPartOf?.["@id"] !== websiteId ||
    page.about?.["@id"] !== placeId || page.mainEntity?.["@id"] !== listId || page.publisher?.["@id"] !== operatorId) {
    errors.push(`${pagePath} has an incomplete or unresolved CollectionPage graph`);
  }
  if (!place || place["@type"] !== "Place" || place["@id"] !== placeId || place.name !== name) {
    errors.push(`${pagePath} has no matching visible Place entity`);
  }
  const actualCards = list?.itemListElement?.map((entry) => entry?.item?.["@id"]?.match(/^https:\/\/uaroute\.com\/routes\/([^/]+)\/#webpage$/)?.[1]);
  if (list?.["@id"] !== listId || list?.itemListOrder !== "https://schema.org/ItemListOrderAscending" ||
    JSON.stringify(actualCards) !== JSON.stringify(expectedCards) ||
    list?.itemListElement?.some((entry, index) => entry?.["@type"] !== "ListItem" || entry.position !== index + 1)) {
    errors.push(`${pagePath} ItemList differs from the exact visible commercial card order`);
  }
  for (const node of nodes) {
    for (const key of ["isPartOf", "about", "mainEntity", "publisher"]) {
      const reference = node?.[key]?.["@id"];
      if (reference && !byId.has(reference)) errors.push(`${pagePath} structured data has an unresolved ${key} reference`);
    }
    if (["Offer", "BusTrip", "BusReservation", "Trip", "Product", "ReserveAction"].includes(node?.["@type"])) {
      errors.push(`${pagePath} includes unsupported operational structured data: ${node["@type"]}`);
    }
  }
  for (const entry of list?.itemListElement ?? []) {
    const reference = entry?.item?.["@id"];
    if (!reference || !byId.has(reference)) errors.push(`${pagePath} ItemList has an unresolved visible route reference`);
  }
  const breadcrumb = documents.find((document) => document?.["@type"] === "BreadcrumbList");
  if (!breadcrumb || !breadcrumb.itemListElement?.some((entry) => entry.item === canonicalUrl(pagePath))) {
    errors.push(`${pagePath} is missing its matching breadcrumb structured data`);
  }
}

function htmlFilesUnder(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return htmlFilesUnder(path);
    return entry.isFile() && entry.name.endsWith(".html") ? [path] : [];
  });
}

function filesUnder(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return filesUnder(path);
    return entry.isFile() ? [path] : [];
  });
}

function anchorHrefs(html) {
  return [...html.matchAll(/<a\b[^>]*>/gi)].map(([tag]) => attributes(tag).href).filter(Boolean);
}

function expectedFileForPath(root, rawPath) {
  const pathname = decodeURIComponent(rawPath.split(/[?#]/, 1)[0] ?? "");
  if (!pathname || pathname === "/") return join(root, "index.html");
  const relativePath = pathname.replace(/^\/+/, "");
  if (/\.[a-z\d]+$/i.test(relativePath)) return join(root, relativePath);
  return join(root, relativePath, "index.html");
}

function inspectLinks(root, errors) {
  for (const htmlPath of htmlFilesUnder(root)) {
    const html = readFileSync(htmlPath, "utf8");
    const htmlName = relative(root, htmlPath).split(sep).join("/");
    for (const href of anchorHrefs(html)) {
      if (/^(?:#|https?:|mailto:|tel:|sms:|javascript:|data:)/i.test(href)) continue;
      if (!href.startsWith("/")) {
        errors.push(`${htmlName} has a non-absolute internal link: ${href}`);
        continue;
      }
      const pathname = href.split(/[?#]/, 1)[0] ?? "";
      if (pathname !== "/" && !pathname.endsWith("/") && !/\.[a-z\d]+$/i.test(pathname)) {
        errors.push(`${htmlName} has an internal link without a trailing slash: ${href}`);
      }
      const target = expectedFileForPath(root, href);
      if (!existsSync(target)) errors.push(`${htmlName} links to missing export ${href}`);
    }
  }
}

function canonicalUrl(path) {
  return `https://uaroute.com${path}`;
}

// Owner copy revision, 29 October 2026. Preserve the original editorial evidence.
export function currentInquiryCopy(value) {
  if (typeof value !== "string") return value;
  const revisions = [
    ["Дата ще невідома або не користуєтеся WhatsApp? Відкрийте сайт перевізника — для переходу не потрібно вводити дату чи телефон.", "Ще не обрали дату? Узгодьте її з перевізником."],
    ["Ще не обрали дату? Узгодьте її з перевізником. Відкриється сайт перевізника.", "Ще не обрали дату? Узгодьте її з перевізником."],
    ["Що погодити з перевізником", "Перед поїздкою уточніть"],
    ["Можливість поїздки на бажану дату", "Чи можлива поїздка на потрібну дату?"],
    ["Ціна та оплата", "Яка повна вартість і як оплатити?"],
    ["Посадка й висадка", "Де вас заберуть і де можна вийти?"],
    ["Багаж і можливі пересадки", "Який багаж можна взяти?"],
  ];
  for (const [before, after] of revisions) value = value.replaceAll(before, after);
  return value;
}
// Editorial evidence is a test/tool oracle, never a production runtime dependency.
export function applyCurrentCopyRevisions(copy) {
  copy.records["lv-intro"].text = "Оберіть місто в Німеччині та напрямок поїздки: зі Львова або до Львова. UARoute допоможе підготувати звернення до перевізника.";
  copy.records["if-intro"].text = "Оберіть місто в Німеччині та напрямок поїздки: з Івано-Франківська або до Івано-Франківська. UARoute допоможе підготувати звернення до перевізника.";
  for (const key of ["lv-actual-locality", "if-actual-locality"]) {
    copy.records[key].text = "Якщо вашого населеного пункту немає в пошуку, оберіть найближче доступне місто. У приватному зверненні назвіть фактичний населений пункт і, за потреби, адресу або орієнтир. Перевізник підтвердить, чи можлива там посадка або висадка. До вибраного міста їдьте, лише якщо погодили там зустріч.";
  }
  // Owner marketing/trust copy revision for /routes/lviv-celle/, 21 November 2026.
  copy.records["lc-intro"].text = "Львів — Целле (Celle, Німеччина): прямий запит диспетчеру перевізника у WhatsApp. Узгодьте виїзд на вашу дату, зручне місце посадки у Львові чи області, адресну доставку в Целле та умови для багажу — без передоплати на сайті.";
  if (copy.records["lv-route-cards"]?.items?.[1]) {
    copy.records["lv-route-cards"].items[1].text = copy.records["lc-intro"].text;
  }
  const lcPage = copy.pages?.find((p) => p.url === "/routes/lviv-celle/");
  if (lcPage?.metadata) {
    lcPage.metadata.description = "Поїздка зі Львова до Целле (Celle, Німеччина): адресна доставка до дому, мікроавтобуси Mercedes Sprinter, прямий запит перевізнику у WhatsApp без передоплати.";
  }
  copy.records["lc-arrival-locality"].heading = "Прибуття в Целле та адресна висадка";
  copy.records["lc-arrival-locality"].text = "За інформацією перевізника, у Німеччині діє адресна доставка пасажирів. У запиті назвіть потрібний район Целле, точну адресу з поштовим індексом або зручний міський орієнтир — наприклад, вокзал (Bahnhof Celle) чи старе місто (Altstadt). Якщо ви прямуєте до сусідньої громади району Целле (наприклад, Lachendorf, Wienhausen або Winsen), вкажіть її у WhatsApp — диспетчер підкаже, як найзручніше організувати прибуття.";
  copy.records["lc-arrival-orientation"].heading = "Орієнтування в Целле та місцевий транспорт";
  copy.records["lc-arrival-orientation"].text = "Якщо після прибуття до Целле ви плануєте пересадку на місцевий транспорт або вас зустрічатимуть близькі, скористайтеся офіційною довідкою міста щодо вокзалу, парковок і міських маршрутів. Точне місце та орієнтовний час вашої висадки ви попередньо узгоджуєте напряму з диспетчером перевізника.";
  copy.records["lc-lviv-first-leg"].heading = "Посадка у Львові або виїзд із вашого міста в регіоні";
  copy.records["lc-lviv-first-leg"].text = "Повідомте диспетчеру, звідки ви вирушаєте. Якщо спочатку приїжджаєте до Львова поїздом або автобусом з іншого регіону, напишіть час і місце свого прибуття — перевізник допоможе погодити зручну точку посадки та достатній запас часу між двома поїздками. Якщо ви виїжджаєте з іншого міста Львівської чи Івано-Франківської області, запитайте у WhatsApp про можливість посадки за маршрутом.";
  copy.records["lc-questions"].text = "Під час звернення зазначте кількість валіз чи сумок, а для поїздки з дитиною — її вік та потребу в автокріслі. Плануєте взяти велосипед? Назвіть його тип, розміри й приблизну вагу та спершу запитайте, чи можливе перевезення. Вимоги до пакування й можливу вартість погодьте після цього.";
  copy.records["lc-locality-changes"] = {
    ...copy.records["lc-locality-changes"],
    heading: "Як відбувається бронювання і чи потрібна передоплата на сайті?",
    text: "На UARoute ви нічого не оплачуєте. За інформацією перевізника, бронювання здійснюється без передоплати: ви надсилаєте запит у WhatsApp, диспетчер перевіряє наявність місць на вашу дату, називає повну вартість і погоджує з вами місце посадки та висадки.",
    items: [
      {
        question: "Яким транспортом виконуються поїздки та чи є адресна доставка в Целле?",
        answer: "За інформацією перевізника, рейси між Україною та Німеччиною виконуються пасажирськими мікроавтобусами Mercedes Sprinter з двома професійними водіями та адресною доставкою пасажирів у Німеччині. Усі деталі конкретного виїзду Львів → Целле підтверджує диспетчер у відповідь на ваш запит.",
      },
      {
        question: "Що вибрати, якщо мого населеного пункту немає в пошуку?",
        answer: "Виберіть найближче доступне місто для пошуку. У приватному зверненні назвіть фактичний населений пункт, район або адресу та запитайте, чи можлива там посадка або висадка. Вибір у пошуку не означає, що потрібно їхати до цього міста; потрібне місце може виявитися недоступним.",
      },
      {
        question: "Що робити, якщо плани змінилися після звернення?",
        answer: "Повідомте перевізнику, що саме змінилося, і попросіть переглянути домовленості. Не покладайтеся на попереднє погодження для нової дати чи іншого місця.",
      },
    ],
  };
  // Owner marketing/trust & SEO revisions for priority routes (lh, cl, iw, wi), 22 November 2026.
  copy.records["lh-intro"].text = "Львів — Ганновер (Hannover, Німеччина): прямий запит диспетчеру перевізника у WhatsApp. Узгодьте виїзд на вашу дату, зручне місце посадки у Львові, адресну доставку в Ганновері та умови для багажу — без передоплати на сайті.";
  if (copy.records["lv-route-cards"]?.items?.[0]) {
    copy.records["lv-route-cards"].items[0].text = copy.records["lh-intro"].text;
  }
  const lhPage = copy.pages?.find((p) => p.url === "/routes/lviv-hannover/");
  if (lhPage?.metadata) {
    lhPage.metadata.description = "Поїздка зі Львова до Ганновера (Hannover, Німеччина): адресна доставка до дому, мікроавтобуси Mercedes Sprinter, прямий запит перевізнику у WhatsApp без передоплати.";
  }
  copy.records["lh-arrival-locality"].heading = "Прибуття в Ганновер та адресна висадка";
  copy.records["lh-arrival-locality"].text = "За інформацією перевізника, у Німеччині діє адресна доставка пасажирів. У запиті назвіть потрібний район Ганновера, точну адресу з поштовим індексом або зручний міський орієнтир — наприклад, головний вокзал (Hannover Hbf) чи автовокзал (ZOB). Диспетчер підкаже, яку точку чи адресу найзручніше погодити для прибуття.";
  copy.records["lh-independent-onward"].heading = "Орієнтування в Ганновері та подальша дорога";
  copy.records["lh-independent-onward"].text = "Якщо після прибуття до Ганновера ви плануєте пересадку на місцевий транспорт, скористайтеся офіційною довідкою міста про міські маршрути. Точне місце та орієнтовний час вашої висадки ви попередньо узгоджуєте напряму з диспетчером перевізника; стикування з іншим транспортом плануйте окремо з запасом часу.";
  copy.records["lh-lviv-first-leg"].heading = "Посадка у Львові або виїзд із вашого міста в регіоні";
  copy.records["lh-lviv-first-leg"].text = "Повідомте диспетчеру, звідки ви вирушаєте. Якщо спочатку приїжджаєте до Львова поїздом або автобусом з іншого регіону, напишіть орієнтовний час і місце прибуття — перевізник допоможе погодити зручну точку посадки у Львові та достатній запас часу між поїздками.";
  copy.records["lh-questions"].text = "Під час звернення зазначте кількість валіз чи сумок, а для поїздки з дитиною — її вік та потребу в автокріслі. Плануєте взяти велосипед? Назвіть його тип, розміри й приблизну вагу та спершу запитайте, чи можливе перевезення. Вимоги до пакування й можливу вартість погодьте після цього.";

  copy.records["cl-intro"].text = "Целле — Львів (Celle, Німеччина): прямий запит диспетчеру перевізника у WhatsApp. Узгодьте адресну посадку в Целле чи сусідній громаді, виїзд на вашу дату, місце прибуття у Львові та умови для багажу — без передоплати на сайті.";
  if (copy.records["lv-route-cards"]?.items?.[2]) {
    copy.records["lv-route-cards"].items[2].text = copy.records["cl-intro"].text;
  }
  const clPage = copy.pages?.find((p) => p.url === "/routes/celle-lviv/");
  if (clPage?.metadata) {
    clPage.metadata.description = "Поїздка з Целле (Celle, Німеччина) до Львова: адресна посадка в Німеччині, мікроавтобуси Mercedes Sprinter, прямий запит перевізнику у WhatsApp без передоплати.";
  }
  copy.records["cl-meeting-locality"].heading = "Посадка за адресою в Целле або поблизу";
  copy.records["cl-meeting-locality"].text = "За інформацією перевізника, у Німеччині діє адресна посадка та висадка пасажирів. У запиті назвіть район Целле, точну адресу з поштовим індексом або зручний міський орієнтир — наприклад, вокзал (Bahnhof Celle) чи старе місто (Altstadt). Туристична довідка допоможе зорієнтуватися в місті, а конкретну точку й час посадки підтвердить диспетчер.";
  copy.records["cl-lviv-arrival"].heading = "Прибуття до Львова та зустріч";
  copy.records["cl-lviv-arrival"].text = "Повідомте диспетчеру, у якій частині Львова вам зручніше вийти або чи прямуєте ви далі в інше місто області чи України. Уточніть орієнтовний час прибуття та спосіб зв’язку в дорозі, щоб узгодити зустріч.";
  copy.records["cl-independent-onward"].heading = "Подальша дорога зі Львова потягом або автобусом";
  copy.records["cl-independent-onward"].text = "Якщо у Львові ви пересідаєте на потяг або інший транспорт, повідомте диспетчеру час відправлення за квитком. З огляду на можливі черги на кордоні залишайте достатній запас часу та плануйте подальшу поїздку окремо.";
  copy.records["cl-baggage-transfer"].text = "Під час звернення зазначте кількість валіз чи сумок, а для поїздки з дитиною — її вік та потребу в автокріслі. Плануєте взяти велосипед? Назвіть його тип, розміри й приблизну вагу та спершу запитайте, чи можливе перевезення. Вимоги до пакування й можливу вартість погодьте після цього.";
  copy.records["cl-locality-changes"] = {
    ...copy.records["cl-locality-changes"],
    heading: "Як відбувається бронювання і чи потрібна передоплата на сайті?",
    text: "На UARoute ви нічого не оплачуєте. За інформацією перевізника, бронювання здійснюється без передоплати: ви надсилаєте запит у WhatsApp, диспетчер перевіряє наявність місць на вашу дату, називає повну вартість і погоджує з вами місце посадки та висадки.",
    items: [
      {
        question: "Яким транспортом виконуються поїздки та чи є адресна посадка в Целле?",
        answer: "За інформацією перевізника, рейси між Німеччиною та Україною виконуються пасажирськими мікроавтобусами Mercedes Sprinter з двома професійними водіями та адресною посадкою пасажирів у Німеччині. Усі деталі конкретного виїзду Целле → Львів підтверджує диспетчер у відповідь на ваш запит.",
      },
      copy.records["cl-locality-changes"],
      ...copy.records["cl-locality-changes"].items.slice(0),
    ].map((entry) => ("heading" in entry ? { question: entry.heading, answer: entry.text } : entry)),
  };

  copy.records["iw-intro"].text = "Івано-Франківськ — Вольфсбург (Wolfsburg, Німеччина): прямий запит диспетчеру перевізника у WhatsApp. Узгодьте виїзд з Прикарпаття на вашу дату, адресну доставку в потрібний район Вольфсбурга та умови для багажу — без передоплати на сайті.";
  if (copy.records["if-route-cards"]?.items?.[0]) {
    copy.records["if-route-cards"].items[0].text = copy.records["iw-intro"].text;
  }
  const iwPage = copy.pages?.find((p) => p.url === "/routes/ivano-frankivsk-wolfsburg/");
  if (iwPage?.metadata) {
    iwPage.metadata.description = "Поїздка з Івано-Франківська до Вольфсбурга (Wolfsburg, Німеччина): адресна доставка до дому, мікроавтобуси Mercedes Sprinter, прямий запит перевізнику у WhatsApp без передоплати.";
  }
  copy.records["iw-arrival-locality"].heading = "Прибуття у Вольфсбург та адресна висадка";
  copy.records["iw-arrival-locality"].text = "За інформацією перевізника, у Німеччині діє адресна доставка пасажирів. Вольфсбург має окремі райони, зокрема Фаллерслебен і Форсфельде (Fallersleben, Vorsfelde). У запиті назвіть потрібний район, поштовий індекс і точну адресу або зручний міський орієнтир — диспетчер підтвердить умови під’їзду.";
  copy.records["iw-shared-departure"].heading = "Посадка в Івано-Франківську та поїздка компанією або з дітьми";
  copy.records["iw-shared-departure"].text = "Повідомте диспетчеру, звідки ви вирушаєте в Івано-Франківську або області. Якщо їдете разом із родиною чи друзями, запропонуйте зручне місце збору й зазначте кількість дорослих, вік дітей і потребу в автокріслах — щоб усе погодити заздалегідь.";
  copy.records["iw-baggage-transfer"].text = "Під час звернення зазначте кількість валіз чи сумок, а для великого чи нестандартного багажу вкажіть орієнтовні розміри. Плануєте взяти велосипед? Назвіть його тип, розміри й приблизну вагу та спершу запитайте, чи можливе перевезення. Вимоги до пакування й можливу вартість погодьте після цього.";
  copy.records["iw-locality-changes"] = {
    ...copy.records["iw-locality-changes"],
    heading: "Як відбувається бронювання і чи потрібна передоплата на сайті?",
    text: "На UARoute ви нічого не оплачуєте. За інформацією перевізника, бронювання здійснюється без передоплати: ви надсилаєте запит у WhatsApp, диспетчер перевіряє наявність місць на вашу дату, називає повну вартість і погоджує з вами місце посадки та висадки.",
    items: [
      {
        question: "Яким транспортом виконуються поїздки та чи є адресна доставка у Вольфсбурзі?",
        answer: "За інформацією перевізника, рейси між Україною та Німеччиною виконуються пасажирськими мікроавтобусами Mercedes Sprinter з двома професійними водіями та адресною доставкою пасажирів у Німеччині. Усі деталі конкретного виїзду Івано-Франківськ → Вольфсбург підтверджує диспетчер у відповідь на ваш запит.",
      },
      { question: copy.records["iw-locality-changes"].heading, answer: copy.records["iw-locality-changes"].text },
      ...copy.records["iw-locality-changes"].items,
    ],
  };

  copy.records["wi-intro"].text = "Вольфсбург — Івано-Франківськ (Wolfsburg, Німеччина): прямий запит диспетчеру перевізника у WhatsApp. Узгодьте адресну посадку у Вольфсбурзі чи околицях, виїзд на вашу дату, зустріч в Івано-Франківську та умови для багажу — без передоплати на сайті.";
  if (copy.records["if-route-cards"]?.items?.[1]) {
    copy.records["if-route-cards"].items[1].text = copy.records["wi-intro"].text;
  }
  const wiPage = copy.pages?.find((p) => p.url === "/routes/wolfsburg-ivano-frankivsk/");
  if (wiPage?.metadata) {
    wiPage.metadata.description = "Поїздка з Вольфсбурга (Wolfsburg, Німеччина) до Івано-Франківська: адресна посадка в Німеччині, мікроавтобуси Mercedes Sprinter, прямий запит перевізнику у WhatsApp без передоплати.";
  }
  copy.records["wi-meeting-locality"].heading = "Посадка за адресою у Вольфсбурзі або поблизу";
  copy.records["wi-meeting-locality"].text = "За інформацією перевізника, у Німеччині діє адресна посадка та висадка пасажирів. Вольфсбург має окремі райони, зокрема Фаллерслебен і Форсфельде. Назвіть у запиті ваш район, точну адресу з індексом або зручний міський орієнтир — диспетчер перевірить можливість під’їзду й підтвердить точку зустрічі.";
  copy.records["wi-arrival-coordination"].heading = "Прибуття до Івано-Франківська та зустріч із близькими";
  copy.records["wi-arrival-coordination"].text = "Якщо після прибуття до Івано-Франківська вас зустрічатимуть рідні або друзі, узгодьте з диспетчером орієнтовний час і місце висадки. Уточніть, як підтримувати зв’язок у дорозі, і завчасно передайте контакти тим, хто приїде за вами.";
  copy.records["wi-independent-onward"].heading = "Якщо після Івано-Франківська прямуєте далі по області";
  copy.records["wi-independent-onward"].text = "Повідомте диспетчеру ваше кінцеве місто чи селище на Прикарпатті. Враховуйте можливі затримки під час перетину кордону, залишайте запас часу й плануйте подальший місцевий транспорт окремо після підтвердження часу прибуття.";
  copy.records["wi-baggage-transfer"].text = "Під час звернення зазначте кількість валіз чи сумок, а для поїздки з дитиною — її вік та потребу в автокріслі. Плануєте взяти велосипед? Назвіть його тип, розміри й приблизну вагу та спершу запитайте, чи можливе перевезення. Вимоги до пакування й можливу вартість погодьте після цього.";
  copy.records["wi-locality-changes"] = {
    ...copy.records["wi-locality-changes"],
    heading: "Як відбувається бронювання і чи потрібна передоплата на сайті?",
    text: "На UARoute ви нічого не оплачуєте. За інформацією перевізника, бронювання здійснюється без передоплати: ви надсилаєте запит у WhatsApp, диспетчер перевіряє наявність місць на вашу дату, називає повну вартість і погоджує з вами місце посадки та висадки.",
    items: [
      {
        question: "Яким транспортом виконуються поїздки та чи є адресна посадка у Вольфсбурзі?",
        answer: "За інформацією перевізника, рейси між Німеччиною та Україною виконуються пасажирськими мікроавтобусами Mercedes Sprinter з двома професійними водіями та адресною посадкою пасажирів у Німеччині. Усі деталі конкретного виїзду Вольфсбург → Івано-Франківськ підтверджує диспетчер у відповідь на ваш запит.",
      },
      { question: copy.records["wi-locality-changes"].heading, answer: copy.records["wi-locality-changes"].text },
      ...copy.records["wi-locality-changes"].items,
    ],
  };
  return copy;
}
const mitigationCopy = applyCurrentCopyRevisions(JSON.parse(readFileSync(new URL("../ops/evidence/seo-s04-2026-10-27/copy-records.json", import.meta.url), "utf8"), (_key, value) => currentInquiryCopy(value)));
const mitigationConsumers = JSON.parse(readFileSync(new URL("../ops/evidence/seo-mitigation-execution-2026-10-28/readiness/copy-consumers.json", import.meta.url), "utf8")).consumers;
function semantic(value) { return plainText(value).replace(/\s+([.,;:!?])/g, "$1"); }
export function inspectMitigationCopy(pages) {
  const errors = [];
  for (const {url, key} of mitigationConsumers) {
    const html = pages.get(url) ?? "";
    const text = semantic(html);
    const record = mitigationCopy.records[key];
    function checkText(value) {
      if (!value) return;
      for (const sentence of semantic(value).split(/(?<=[.!?])\s+/)) {
        if (!text.includes(sentence)) errors.push(`${url} is missing accepted copy ${key}: ${sentence}`);
      }
    }
    function checkLink(link) {
      const anchors = [...html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)];
      if (!anchors.some(([tag]) => attributes(tag.match(/<a\b[^>]*>/i)?.[0] ?? "").href === link.url && semantic(tag).includes(semantic(link.label)))) errors.push(`${url} is missing accepted link ${key}: ${link.label}`);
    }
    checkText(record.heading);
    // The inquiry record is deliberately split around the existing controls.
    if (key === "imprint.website") checkLink({url: record.text, label: "Crew Bravo"});
    else checkText(record.text);
    for (const item of record.items ?? []) {
      if (typeof item === "string") {
        if (!text.includes(semantic(item)) && !html.includes(`alt="${item}"`)) errors.push(`${url} is missing accepted item ${key}: ${item}`);
      } else {
        for (const field of ["heading", "text", "question", "answer", "label"]) checkText(item[field]);
        if (item.url) checkLink(item);
      }
    }
    for (const link of record.links ?? []) checkLink(link);
    if (url.startsWith("/routes/") && !key.endsWith("-inquiry")) {
      const body = semantic(record.text);
      if (body && text.split(body).length > 2) errors.push(`${url} duplicates merged accepted copy ${key}`);
    }
  }
  for (const entry of [...mitigationCopy.pages, ...Object.values(mitigationCopy.support)]) {
    const html = pages.get(entry.url) ?? "";
    const actual = pageMetadata(html);
    for (const field of ["title", "description"]) if (actual[field] !== entry.metadata[field]) errors.push(`${entry.url} changed frozen ${field}`);
    const nodes = graphNodes(jsonLdDocuments(html));
    if (entry.kind === "route") {
      const intro = mitigationCopy.records[entry.prefix + "-intro"].text;
      if (!nodes.some((node) => node["@type"] === "WebPage" && node.description === intro)) errors.push(`${entry.url} WebPage description must equal accepted introduction`);
      const formCount = [...html.matchAll(/<form\b/gi)].length;
      if (formCount !== 1) errors.push(`${entry.url} must retain exactly one inquiry form`);
    }
  }
  const guideNodes = graphNodes(jsonLdDocuments(pages.get("/guides/perevezennya-velosypeda/") ?? ""));
  const article = guideNodes.find((node) => node["@type"] === "Article");
  if (article?.datePublished !== "2026-10-17" || article?.dateModified !== "2026-10-25" || article?.author?.name !== "UARoute" || article?.author?.["@type"] !== "Organization") errors.push("guide must retain historical Article dates and author");
  return errors;
}

export function inspectExport(root = join(process.cwd(), "out")) {
  const errors = [];
  const requiredFiles = [
    "index.html", "index.txt", "__next._tree.txt", "__next._full.txt", "__next.__PAGE__.txt",
    "404.html", "routes/index.html", "about/index.html",
    "imprint/index.html", "privacy/index.html", "sitemap.xml", "robots.txt",
    "llms.txt", "llms-full.txt",
    ...legacyRedirects.map(([slug]) => `${slug}/index.html`),
    ...sitePages.slice(1).map((path) => `${path.replace(/^\/+|\/+$/g, "")}/index.txt`),
    ...sitePages.slice(1).flatMap((path) => {
      const segment = path.replace(/^\/+|\/+$/g, "");
      return [`${segment}/__next._tree.txt`, `${segment}/__next._full.txt`, `${segment}/__next.${segment}.__PAGE__.txt`];
    }),
    ...guidePages.flatMap((path) => {
      const segment = path.replace(/^\/+|\/+$/g, "");
      const pageKey = segment.replace(/\//g, ".");
      return [
        `${segment}/index.html`,
        `${segment}/index.txt`,
        `${segment}/__next._tree.txt`,
        `${segment}/__next._full.txt`,
        `${segment}/__next.${pageKey}.__PAGE__.txt`,
      ];
    }),
    ...pilotRoutes.flatMap(({ slug }) => [
      `routes/${slug}/index.html`,
      `routes/${slug}/index.txt`,
      `routes/${slug}/__next._tree.txt`,
      `routes/${slug}/__next._full.txt`,
      `routes/${slug}/__next.routes.$d$slug.__PAGE__.txt`,
    ]),
    ...editorialRouteSlugs.flatMap((slug) => [
      `routes/${slug}/index.html`,
      `routes/${slug}/index.txt`,
      `routes/${slug}/__next._tree.txt`,
      `routes/${slug}/__next._full.txt`,
      `routes/${slug}/__next.routes.$d$slug.__PAGE__.txt`,
    ]),
    ...cityHubs.flatMap(({ slug }) => [
      `cities/${slug}/index.html`,
      `cities/${slug}/index.txt`,
      `cities/${slug}/__next._tree.txt`,
      `cities/${slug}/__next._full.txt`,
      `cities/${slug}/__next.cities.$d$slug.__PAGE__.txt`,
    ]),
  ];
  for (const relativePath of requiredFiles) {
    if (!existsSync(join(root, relativePath))) errors.push(`Missing ${relativePath}`);
  }

  const requiredPagePaths = [
    ...sitePages,
    ...guidePages,
    ...pilotRoutes.map(({ slug }) => `/routes/${slug}/`),
    ...cityHubPaths,
  ];
  const seenTitles = new Map();
  const seenDescriptions = new Map();
  const pages = new Map();
  for (const pagePath of requiredPagePaths) {
    const htmlPath = expectedFileForPath(root, pagePath);
    if (!existsSync(htmlPath)) continue;
    const html = readFileSync(htmlPath, "utf8");
    pages.set(pagePath, html);
    const metadata = pageMetadata(html);
    if (!metadata.title) errors.push(`${pagePath} has no title`);
    else if (seenTitles.has(metadata.title)) errors.push(`${pagePath} duplicates title from ${seenTitles.get(metadata.title)}`);
    else seenTitles.set(metadata.title, pagePath);
    if (!metadata.description) errors.push(`${pagePath} has no meta description`);
    else if (seenDescriptions.has(metadata.description)) errors.push(`${pagePath} duplicates description from ${seenDescriptions.get(metadata.description)}`);
    else seenDescriptions.set(metadata.description, pagePath);
    if (metadata.canonicals.length !== 1 || metadata.canonicals[0]?.href !== canonicalUrl(pagePath)) {
      errors.push(`${pagePath} must have exactly one absolute canonical URL (${canonicalUrl(pagePath)})`);
    }
  }

  const editorialPaths = editorialRouteSlugs.map((slug) => `/routes/${slug}/`);
  for (const pagePath of editorialPaths) {
    const htmlPath = expectedFileForPath(root, pagePath);
    if (!existsSync(htmlPath)) continue;
    const html = readFileSync(htmlPath, "utf8");
    const metadata = pageMetadata(html);
    if (metadata.canonicals.length !== 1 || metadata.canonicals[0]?.href !== canonicalUrl(pagePath)) {
      errors.push(`${pagePath} must have exactly one absolute self-canonical URL (${canonicalUrl(pagePath)})`);
    }
    const robots = [...html.matchAll(/<meta\b[^>]*>/gi)]
      .map(([tag]) => attributes(tag))
      .find((attrs) => attrs.name?.toLowerCase() === "robots")?.content?.toLowerCase().replace(/\s+/g, "");
    if (robots !== "noindex,follow") errors.push(`${pagePath} must remain noindex, follow`);
  }

  errors.push(...inspectMitigationCopy(pages));

  const homeHtml = pages.get("/") ?? "";
  const routeIndexHtml = pages.get("/routes/") ?? "";
  const homeWebsite = graphNodes(jsonLdDocuments(homeHtml)).find((node) => node?.["@type"] === "WebSite");
  if (homeWebsite?.["@id"] !== "https://uaroute.com/#website") errors.push("home page WebSite identity must match selected city hub graphs");
  const homeHeading = plainText(homeHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "");
  const routeIndexHeading = plainText(routeIndexHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "");
  if (!homeHeading.includes("Поїздки між Україною та Німеччиною")) {
    errors.push("home page H1 must introduce trips between Ukraine and Germany");
  }
  if (!routeIndexHeading.includes("Поїздки між Україною та Німеччиною")) {
    errors.push("route index H1 must introduce trips between Ukraine and Germany");
  }
  for (const { slug, origin, destination, candidate } of pilotRoutes) {
    const pagePath = `/routes/${slug}/`;
    const html = pages.get(pagePath);
    if (!html) continue;
    const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    const headingText = headings[0] ? plainText(headings[0][1]) : "";
    if (headings.length !== 1 || !headingText.includes(origin) || !headingText.includes(destination)) {
      errors.push(`${pagePath} must have one Ukrainian H1 naming ${origin} and ${destination}`);
    }

    const text = plainText(html);
    for (const claim of forbiddenCandidateClaims) {
      if (text.toLocaleLowerCase().includes(claim.toLocaleLowerCase())) errors.push(`${pagePath} includes a carrier operational claim: ${claim}`);
    }
    if (!candidate) continue;
    if (!text.includes("Чи можлива поїздка на потрібну дату?") ||
      !text.toLocaleLowerCase().includes("перевізник підтвердить можливість поїздки") || !text.includes("не резервує місце")) {
      errors.push(`${pagePath} is missing the feasibility-first candidate inquiry notice`);
    }
    for (const term of candidatePracticalTerms[slug] ?? []) {
      if (!text.toLocaleLowerCase().includes(term.toLocaleLowerCase())) {
        errors.push(`${pagePath} is missing city-specific practical content: ${term}`);
      }
    }
    if (!html.includes(candidateSources[slug])) {
      errors.push(`${pagePath} is missing the official source for its city-specific practical content`);
    }
    for (const claim of forbiddenCandidateClaims) {
      if (text.toLocaleLowerCase().includes(claim.toLocaleLowerCase())) {
        errors.push(`${pagePath} includes a carrier operational claim: ${claim}`);
      }
    }
    if (/(?:"|&quot;)@type(?:"|&quot;)\s*:\s*(?:"|&quot;)(?:Offer|BusTrip|BusReservation|Trip|Product)(?:"|&quot;)/i.test(html)) {
      errors.push(`${pagePath} includes offer, bus trip, or inventory structured data`);
    }
  }

  const legalNames = ["/imprint/", "/privacy/"];
  for (const pagePath of legalNames) {
    const html = pages.get(pagePath);
    if (!html) continue;
    const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "";
    if (!/[А-Яа-яІіЇїЄєҐґ]/u.test(plainText(heading))) errors.push(`${pagePath} needs a Ukrainian H1`);
    const text = plainText(html);
    if (!/Roman Senchuk|Роман Сенчук/i.test(text)) errors.push(`${pagePath} is missing the legal operator name`);
    if (!text.includes("Crew Bravo") || !/бренд/i.test(text)) errors.push(`${pagePath} must explain Crew Bravo's role as a brand`);
  }

  const packagesHtml = pages.get("/packages/") ?? "";
  if (packagesHtml) {
    const packagesHeading = packagesHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "";
    if (!/[А-Яа-яІіЇїЄєҐґ]/u.test(plainText(packagesHeading))) errors.push("/packages/ needs a Ukrainian H1");
    if (/долин/iu.test(plainText(packagesHtml))) {
      errors.push("/packages/ must not mention Dolyna as the Nova Poshta handover city");
    }
    if (/(?:"|&quot;)@type(?:"|&quot;)\s*:\s*(?:"|&quot;)(?:Offer|Product)(?:"|&quot;)/i.test(packagesHtml)) {
      errors.push("/packages/ must not include Offer or Product structured data");
    }
  }

  for (const { slug } of pilotRoutes.filter(({ candidate }) => candidate)) {
    const routeHtml = pages.get(`/routes/${slug}/`) ?? "";
    for (const indexHtml of [homeHtml, routeIndexHtml]) {
      if (!anchorHrefs(indexHtml).includes(`/routes/${slug}/`)) {
        errors.push(`${slug} is missing from the home page or route index links`);
        break;
      }
    }
    const current = pilotRoutes.find((route) => route.slug === slug);
    const counterpart = pilotRoutes.find(({ originId, destinationId }) =>
      originId === current?.destinationId && destinationId === current?.originId,
    );
    if (counterpart && !anchorHrefs(routeHtml).includes(`/routes/${counterpart.slug}/`)) {
      errors.push(`/routes/${slug}/ is missing its reverse-direction link`);
    }
  }

  for (const { slug, name, heading, cityForms, crossHubs, title, description, cardSlugs, destinations } of cityHubs) {
    const pagePath = `/cities/${slug}/`;
    const html = pages.get(pagePath);
    if (!html) continue;
    const text = plainText(html);
    const headingTexts = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(([, heading]) => plainText(heading ?? ""));
    if (headingTexts.length !== 1 || headingTexts[0] !== heading) {
      errors.push(`${pagePath} must have its exact reviewed Ukrainian H1`);
    }
    const metadata = pageMetadata(html);
    if (title && metadata.title !== title) errors.push(`${pagePath} has a different title from the reviewed content`);
    if (description && metadata.description !== description) errors.push(`${pagePath} has a different description from the reviewed content`);
    if (!cityForms.some((form) => text.includes(form))) {
      errors.push(`${pagePath} is missing the Ukrainian city name in server-rendered content`);
    }
    const expectedResource = cityHubResources[slug];
    if (!text.includes(expectedResource.role)) errors.push(`${pagePath} is missing its concise UARoute discovery role`);
    if (!text.includes(expectedResource.outbound) || !text.includes(expectedResource.returning)) errors.push(`${pagePath} is missing outbound or return planning guidance`);
    const visibleHtml = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ");
    const resourceAnchor = [...visibleHtml.matchAll(/<a\b[^>]*href=(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi)]
      .find(([, doubleHref, singleHref]) => (doubleHref ?? singleHref) === expectedResource.url);
    if (!resourceAnchor || !plainText(resourceAnchor[3] ?? "").includes(expectedResource.label)) {
      errors.push(`${pagePath} is missing the expected visible city planning resource`);
    }
    const resourceCard = resourceAnchor ? visibleHtml.slice(visibleHtml.lastIndexOf("<li", resourceAnchor.index), visibleHtml.indexOf("</li>", resourceAnchor.index) + 5) : "";
    if (!plainText(resourceCard).includes(expectedResource.purpose)) errors.push(`${pagePath} is missing the passenger action for its planning resource`);
    // Review dates remain internal provenance, not mandatory passenger-facing copy.
    const hasDepartureHeading = text.includes(slug === "celle" ? "Підготуйте виїзд із Целле" : slug === "hannover" ? "Підготуйте виїзд з Ганновера" : "Підготуйте виїзд");
    const hasArrivalHeading = text.includes(slug === "celle" ? "Сплануйте прибуття до Целле" : slug === "hannover" ? "Сплануйте прибуття до Ганновера" : "Підготуйте повернення");
    if (!hasDepartureHeading || !hasArrivalHeading ||
      !text.includes("Можливість поїздки на вашу дату") || !text.includes("підтверджує перевізник")) {
      errors.push(`${pagePath} is missing direction guidance or manual-confirmation context`);
    }
    for (const claim of forbiddenCityHubClaims) {
      if (text.toLocaleLowerCase().includes(claim)) errors.push(`${pagePath} includes an unsupported service guarantee: ${claim}`);
    }
    const nearbySection = visibleHtml.match(/<section\b(?=[^>]*aria-labelledby="nearby-places-heading")[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? "";
    const nearbyText = plainText(nearbySection).replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
    if (slug === "celle") {
      const nearbyHeadings = [...nearbySection.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi)].map(([, value]) => plainText(value ?? "").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")"));
      if (!nearbyText.includes(expectedResource.nearbyHeading) ||
        !nearbyText.includes(expectedResource.nearbyChoiceCue) ||
        !nearbyText.includes(expectedResource.nearbyAddressCue) ||
        !nearbyText.includes(expectedResource.nearbyConfirmationCue)) {
        errors.push(pagePath + " is missing the Celle search choice, actual address, or trip-specific feasibility guidance");
      }
      const expectedNearbyHeadings = expectedResource.nearbyGroups.map((group) => group.name + " (" + group.localName + ")");
      if (JSON.stringify(nearbyHeadings) !== JSON.stringify(expectedNearbyHeadings)) {
        errors.push(pagePath + " must render exactly five source-backed Celle locality groups in the reviewed order");
      }
      for (const group of expectedResource.nearbyGroups) {
        if (!nearbyText.includes(group.name + " (" + group.localName + ")") ||
          !group.places.every((place) => nearbyText.includes(place))) {
          errors.push(pagePath + " is missing the expected Celle locality group or named places: " + group.localName);
        }
      }
    } else if (!(nearbyText.includes("фактичне місце") || nearbyText.includes("фактичний населений пункт")) ||
      !(nearbyText.includes("приватному повідомленні WhatsApp") || nearbyText.includes("приватному зверненні")) ||
      !nearbyText.includes("Перевізник підтвердить, чи можлива там посадка або висадка")) {
      errors.push(pagePath + " is missing useful nearby guidance and the pickup boundary");
    }
    const searchSection = labelledSection(visibleHtml, "search-heading");
    const confirmationNotice = "Можливість поїздки на вашу дату, наявність місць, місця посадки й висадки та ціну підтверджує перевізник у відповідь на звернення.";
    if (!searchSection.includes(confirmationNotice)) {
      errors.push(`${pagePath} must place the trip confirmation notice in the search section`);
    }
    const searchHeading = visibleHtml.match(/<h2\b[^>]*\bid="search-heading"[^>]*>/i);
    const nearbyHeading = visibleHtml.match(/<h2\b[^>]*\bid="nearby-places-heading"[^>]*>/i);
    const preparation = visibleHtml.indexOf("Підготуйте виїзд");
    if (!searchHeading || !/\btabindex="-1"/i.test(searchHeading[0]) || !nearbyHeading ||
      searchHeading.index >= nearbyHeading.index || nearbyHeading.index >= preparation) {
      errors.push(`${pagePath} must focus the search heading and order search, nearby guidance, then preparation`);
    }
    const returningGuidance = visibleHtml.indexOf(expectedResource.returning);
    if (resourceAnchor && (resourceAnchor.index < preparation || returningGuidance < 0 || resourceAnchor.index < returningGuidance)) {
      errors.push(`${pagePath} planning resource must follow the outbound and return preparation guidance`);
    }
    if (!nearbySection || !anchorHrefs(nearbySection).includes("#search-heading")) {
      errors.push(`${pagePath} nearby guidance must link back to the search heading`);
    }
    let previousDestinationIndex = -1;
    for (const [destination, localName] of destinations) {
      if (!text.includes(destination) || !text.includes(localName)) {
        errors.push(`${pagePath} is missing German pilot city ${destination} (${localName}) in server-rendered content`);
      }
      if (slug === "celle" || slug === "hannover") {
        const position = text.indexOf(destination, previousDestinationIndex + 1);
        if (position < 0 || position < previousDestinationIndex) errors.push(`${pagePath} does not preserve the ordered Ukrainian choice list`);
        previousDestinationIndex = position;
      }
    }
    for (const href of anchorHrefs(html).filter((value) => /^\/routes\/[^/]+\/$/.test(value))) {
      if (!pilotRoutes.some(({ slug: routeSlug }) => href === `/routes/${routeSlug}/`)) {
        errors.push(`${pagePath} links to a route outside the explicit commercial route set: ${href}`);
      }
    }
    const routeLinks = anchorHrefs(html).filter((value) => /^\/routes\/[^/]+\/$/.test(value));
    if (routeLinks.length === 0) errors.push(`${pagePath} must link to at least one existing commercial route`);
    const routeCardHeading = visibleHtml.indexOf("Поради для вашого напрямку");
    const routeCardListStart = routeCardHeading < 0 ? -1 : visibleHtml.indexOf("<ul", routeCardHeading);
    const routeCardListEnd = routeCardListStart < 0 ? -1 : visibleHtml.indexOf("</ul>", routeCardListStart);
    const visibleCardSlugs = routeCardListStart < 0 || routeCardListEnd < 0 ? [] :
      anchorHrefs(visibleHtml.slice(routeCardListStart, routeCardListEnd)).filter((href) => /^\/routes\/[^/]+\/$/.test(href)).map((href) => href.split("/")[2]);
    if (JSON.stringify(visibleCardSlugs) !== JSON.stringify(cardSlugs)) errors.push(`${pagePath} visible commercial route cards differ from the reviewed order`);
    if (!anchorHrefs(routeIndexHtml).includes(pagePath)) {
      errors.push(`${pagePath} is missing from route index discovery links`);
    }
    for (const crossHub of crossHubs ?? []) {
      if (!anchorHrefs(html).includes(crossHub)) errors.push(`${pagePath} is missing its related selected city hub link: ${crossHub}`);
    }
    checkCityHubStructuredData(pagePath, html, cardSlugs ?? [], name, errors);
  }

  const sitemapPath = join(root, "sitemap.xml");
  if (existsSync(sitemapPath)) {
    const sitemapXml = readFileSync(sitemapPath, "utf8");
    const entries = [...sitemapXml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)].map(([, entry]) => ({
      url: decodeHtml(entry.match(/<loc>([\s\S]*?)<\/loc>/i)?.[1]?.trim() ?? ""),
      lastmod: entry.match(/<lastmod>([\s\S]*?)<\/lastmod>/i)?.[1]?.trim(),
    }));
    const locations = entries.map(({ url }) => url);
    const expected = [...sitePages, ...guidePages, ...cityHubPaths, ...pilotRoutes.map(({ slug }) => `/routes/${slug}/`)]
      .map(canonicalUrl)
      .sort();
    const actual = [...locations].sort();
    if (actual.length !== expected.length || actual.some((location, index) => location !== expected[index])) {
      errors.push("sitemap.xml must contain exactly the six public pages, dedicated bicycle guide, five selected city hubs, and sixteen commercial routes");
    }
    const expectedLastmod = new Map(Object.entries(cityHubResources).map(([slug, content]) => [canonicalUrl(`/cities/${slug}/`), content.contentUpdatedAt]));
    for (const entry of entries) {
      const expectedDate = expectedLastmod.get(entry.url);
      if (expectedDate) {
        if (entry.lastmod !== expectedDate) errors.push(`sitemap.xml ${entry.url} must have lastmod ${expectedDate}`);
      } else if (entry.lastmod) {
        errors.push(`sitemap.xml ${entry.url} must not have an unverified lastmod`);
      }
    }
    for (const pagePath of editorialPaths) {
      if (locations.includes(canonicalUrl(pagePath))) errors.push(`${pagePath} is editorial and must not appear in sitemap.xml`);
    }

    for (const filename of ["llms.txt", "llms-full.txt"]) {
      const file = join(root, filename);
      if (!existsSync(file)) continue;
      let markdown;
      try {
        markdown = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(file));
      } catch {
        errors.push(`${filename} must be valid UTF-8`);
        continue;
      }
      if (!markdown.startsWith("# UARoute\n\n> ")) {
        errors.push(`${filename} must start with a Markdown title and summary`);
      }
      const links = new Set([...markdown.matchAll(/\]\(([^)]+)\)/g)].map(([, url]) => url));
      const companion = canonicalUrl("/llms-full.txt");
      const full = filename === "llms-full.txt";
      for (const url of links) {
        if (!locations.includes(url) && (full || url !== companion)) {
          errors.push(`${filename} links to a URL outside the published guide: ${url}`);
        }
      }
      const requiredLinks = full
        ? [...cityHubPaths, ...pilotRoutes.map(({ slug }) => `/routes/${slug}/`)]
        : ["/cities/lviv/", "/cities/ivano-frankivsk/"];
      for (const url of [canonicalUrl("/routes/"), ...requiredLinks.map(canonicalUrl), ...(!full ? [companion] : [])]) {
        if (!links.has(url)) errors.push(`${filename} must link to ${url}`);
      }
    }
  }

  const notFoundPath = join(root, "404.html");
  if (existsSync(notFoundPath)) {
    const metadata = pageMetadata(readFileSync(notFoundPath, "utf8"));
    if (metadata.canonicals.some(({ href }) => href === canonicalUrl("/"))) {
      errors.push("404.html must not declare the homepage as canonical");
    }
  }

  for (const relativePath of [
    "arrival-560.webp", "arrival-1120.webp", "crewbravo-logo.svg", "icon.svg",
  ]) {
    const path = join(root, relativePath);
    if (!existsSync(path) || readFileSync(path).byteLength === 0) errors.push(`Missing or empty static asset ${relativePath}`);
  }
  const fontFiles = filesUnder(join(root, "_next/static/media")).filter((path) => path.endsWith(".woff2"));
  if (fontFiles.length === 0 || fontFiles.some((path) => readFileSync(path).byteLength === 0)) {
    errors.push("Static export must contain readable WOFF2 font assets");
  }

  for (const [slug, destination] of legacyRedirects) {
    const path = join(root, slug, "index.html");
    if (!existsSync(path)) continue;
    const html = readFileSync(path, "utf8");
    if (!html.includes(destination) || !/location\.replace|http-equiv="refresh"/i.test(html)) {
      errors.push(`${slug}/index.html no longer redirects to ${destination}`);
    }
  }

  inspectLinks(root, errors);

  const fontSource = /fonts\.googleapis\.com|fonts\.gstatic\.com|@import\s+url\([^)]*google/i;
  for (const htmlPath of htmlFilesUnder(root)) {
    if (fontSource.test(readFileSync(htmlPath, "utf8"))) errors.push(`${relative(root, htmlPath)} requests Google Fonts`);
  }
  function inspectCss(directory) {
    if (!existsSync(directory)) return;
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) inspectCss(path);
      else if (entry.isFile() && path.endsWith(".css") && fontSource.test(readFileSync(path, "utf8"))) {
        errors.push(`${relative(root, path).split(sep).join("/")} requests Google Fonts`);
      }
    }
  }
  inspectCss(root);

  for (const htmlPath of htmlFilesUnder(root)) {
    const html = readFileSync(htmlPath, "utf8");
    const text = plainText(html);
    if (/ковал(?:ь|я|ю|ем)/iu.test(html)) {
      errors.push(`${relative(root, htmlPath).split(sep).join("/")} includes a removed carrier surname; use neutral carrier copy`);
    }
    if (text.toLocaleLowerCase().includes("прямі рейси без пересадок".toLocaleLowerCase())) {
      errors.push(`${relative(root, htmlPath).split(sep).join("/")} includes the removed no-transfer claim`);
    }
  }

  return errors;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  const errors = inspectExport(join(process.cwd(), "out"));
  if (errors.length > 0) {
    console.error(errors.map((error) => `inspect-out: ${error}`).join("\n"));
    process.exitCode = 1;
  } else {
    console.log("inspect-out: ./out passed the static export and POC content gates");
  }
}
