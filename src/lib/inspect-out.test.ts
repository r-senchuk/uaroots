import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, it } from "vitest";

import { inspectExport, inspectMitigationCopy, currentInquiryCopy, applyCurrentCopyRevisions } from "../../scripts/inspect-out.mjs";
import { llmsContent } from "./llms-content";

const editorial = applyCurrentCopyRevisions(JSON.parse(readFileSync(new URL("../../ops/evidence/seo-s04-2026-10-27/copy-records.json", import.meta.url), "utf8"), (_key, value) => currentInquiryCopy(value)));
const consumers = JSON.parse(readFileSync(new URL("../../ops/evidence/seo-mitigation-execution-2026-10-28/readiness/copy-consumers.json", import.meta.url), "utf8")).consumers;
function editorialFixture(root: string) {
  for (const entry of [...editorial.pages, ...Object.values(editorial.support)] as {url: string; kind?: string; prefix?: string; metadata: {title: string; description: string}}[]) {
    const path = `${entry.url.slice(1)}index.html`;
    let html = readFileSync(join(root, path), "utf8");
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${entry.metadata.title}</title>`).replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${entry.metadata.description}">`);
    let addition = "";
    for (const {key} of consumers.filter((item: {url: string}) => item.url === entry.url)) {
      const record = editorial.records[key];
      addition += `<section><h3>${record.heading}</h3><p>${record.text}</p>`;
      for (const item of record.items) addition += typeof item === "string" ? `<p>${item}</p>` : `<h3>${item.heading ?? item.question ?? ""}</h3><p>${item.text ?? item.answer ?? ""}</p>${item.url ? `<a href="${item.url}">${item.label}</a>` : ""}`;
      for (const link of record.links) {
        if (html.includes(`href="${link.url}"`)) {
          const start = html.indexOf(`<a href="${link.url}">`);
          const end = html.indexOf("</a>", start);
          const existing = html.slice(start + `<a href="${link.url}">`.length, end);
          if (existing === "Відкрити" || link.label.startsWith(existing)) html = html.slice(0, start) + `<a href="${link.url}">${link.label}` + html.slice(end);
          else addition += `<a href="${link.url}">${link.label}</a>`;
        } else addition += `<a href="${link.url}">${link.label}</a>`;
      }
      if (key === "imprint.website") addition += `<a href="${record.text}">Crew Bravo ↗</a>`;
      addition += "</section>";
    }
    if (entry.kind === "route") {
      addition = `<form></form><h2 id="practical-heading">Практична інформація</h2>` + addition + '<figure><img alt="Ілюстративна вулиця європейського міста"><figcaption>Ілюстративне фото · не місце посадки чи висадки</figcaption></figure>';
      addition += `<script type="application/ld+json">${JSON.stringify({"@type":"WebPage", description:editorial.records[entry.prefix + "-intro"].text})}</script>`;
    }
    if (entry.url.startsWith("/guides/")) addition += '<script type="application/ld+json">{"@type":"Article","datePublished":"2026-10-17","dateModified":"2026-10-25","author":{"@type":"Organization","name":"UARoute"}}</script>';
    write(root, path, html.replace("</body>", addition + "</body>"));
  }
}

const routes = [
  ["lviv-hannover", "Львів", "Ганновер", false, ""],
  ["dolyna-celle", "Долина", "Целле", true, "вокзал старе місто"],
  ["celle-dolyna", "Целле", "Долина", true, "вокзал старе місто"],
  ["dolyna-wolfsburg", "Долина", "Вольфсбург", true, "Фаллерслебен Форсфельде"],
  ["wolfsburg-dolyna", "Вольфсбург", "Долина", true, "Фаллерслебен Форсфельде"],
  ["dolyna-braunschweig", "Долина", "Брауншвейг", true, "вокзал центральної частини"],
  ["braunschweig-dolyna", "Брауншвейг", "Долина", true, "вокзал центральної частини"],
  ["lviv-celle", "Львів", "Целле", true, "вокзал старе місто"],
  ["celle-lviv", "Целле", "Львів", true, "вокзал старе місто"],
  ["ivano-frankivsk-wolfsburg", "Івано-Франківськ", "Вольфсбург", true, "Фаллерслебен Форсфельде"],
  ["wolfsburg-ivano-frankivsk", "Вольфсбург", "Івано-Франківськ", true, "Фаллерслебен Форсфельде"],
  ["celle-stryi", "Целле", "Стрий", true, "вокзал старе місто"],
  ["kalush-lueneburg", "Калуш", "Люнебург", true, "вокзал старе місто"],
  ["lueneburg-kalush", "Люнебург", "Калуш", true, "вокзал старе місто"],
  ["ivano-frankivsk-hannover", "Івано-Франківськ", "Ганновер", true, "Hannover Hbf ZOB"],
  ["hannover-ivano-frankivsk", "Ганновер", "Івано-Франківськ", true, "Hannover Hbf ZOB"],
] as const;
const mainPages = ["/", "/routes/", "/about/", "/packages/", "/imprint/", "/privacy/"];
const guidePages = ["/guides/perevezennya-velosypeda/"];
const editorialRoutes = ["lviv-hamburg", "lviv-berlin"] as const;
const hubs = [
  ["lviv", "зі Львова", "Поїздки зі Львова до Німеччини та назад", "Поїздки зі Львова до Німеччини та назад", "Львів Львова", [["Шверін", "Schwerin"], ["Люнебург", "Lüneburg"], ["Любек", "Lübeck"], ["Целле", "Celle"], ["Вольфсбург", "Wolfsburg"], ["Брауншвейг", "Braunschweig"]], ["lviv-hannover", "lviv-celle", "celle-lviv"], ["/cities/ivano-frankivsk/", "/cities/celle/", "/cities/stryi/", "/cities/hannover/"]],
  ["ivano-frankivsk", "з Івано-Франківська", "Поїздки з Івано-Франківська до Німеччини та назад", "Поїздки з Івано-Франківська до Німеччини та назад", "Івано-Франківськ Івано-Франківська", [["Шверін", "Schwerin"], ["Люнебург", "Lüneburg"], ["Любек", "Lübeck"], ["Целле", "Celle"], ["Вольфсбург", "Wolfsburg"], ["Брауншвейг", "Braunschweig"]], ["ivano-frankivsk-wolfsburg", "wolfsburg-ivano-frankivsk", "ivano-frankivsk-hannover", "hannover-ivano-frankivsk"], ["/cities/lviv/", "/cities/celle/", "/cities/stryi/", "/cities/hannover/"]],
  ["celle", "із Целле", "Поїздки з Целле до України та назад", "Поїздки з Целле до України та назад", "Целле", [["Львів", "Львів"], ["Івано-Франківськ", "Івано-Франківськ"], ["Долина", "Долина"], ["Калуш", "Калуш"], ["Стрий", "Стрий"], ["Галич", "Галич"], ["Бурштин", "Бурштин"], ["Пустомити", "Пустомити"], ["Брюховичі", "Брюховичі"], ["Городок (Львівська область)", "Городок (Львівська область)"], ["Миколаїв (Львівська область)", "Миколаїв (Львівська область)"], ["Новий Розділ", "Новий Розділ"], ["Надвірна", "Надвірна"], ["Жидачів", "Жидачів"]], ["celle-lviv", "lviv-celle", "celle-dolyna", "dolyna-celle"], ["/cities/lviv/", "/cities/ivano-frankivsk/", "/cities/stryi/", "/cities/hannover/"]],
  ["stryi", "зі Стрия", "Поїздки зі Стрия до Німеччини та назад", "Поїздки зі Стрия до Німеччини та назад", "Стрий Стрия", [["Шверін", "Schwerin"], ["Люнебург", "Lüneburg"], ["Любек", "Lübeck"], ["Целле", "Celle"], ["Вольфсбург", "Wolfsburg"], ["Брауншвейг", "Braunschweig"]], ["celle-stryi"], ["/cities/lviv/", "/cities/ivano-frankivsk/", "/cities/celle/", "/cities/hannover/"]],
  ["hannover", "з Ганновера", "Поїздки з Ганновера до України та назад", "Поїздки з Ганновера до України та назад", "Ганновер Ганновера", [["Львів", "Львів"], ["Івано-Франківськ", "Івано-Франківськ"], ["Долина", "Долина"], ["Калуш", "Калуш"], ["Стрий", "Стрий"], ["Галич", "Галич"], ["Бурштин", "Бурштин"], ["Пустомити", "Пустомити"], ["Брюховичі", "Брюховичі"], ["Городок (Львівська область)", "Городок (Львівська область)"], ["Миколаїв (Львівська область)", "Миколаїв (Львівська область)"], ["Новий Розділ", "Новий Розділ"], ["Надвірна", "Надвірна"], ["Жидачів", "Жидачів"]], ["lviv-hannover", "ivano-frankivsk-hannover", "hannover-ivano-frankivsk"], ["/cities/lviv/", "/cities/ivano-frankivsk/", "/cities/celle/", "/cities/stryi/"]],
] as const;
const temporaryRoots: string[] = [];

function write(root: string, path: string, content = "") {
  const file = join(root, path);
  mkdirSync(file.slice(0, file.lastIndexOf("/")), { recursive: true });
  writeFileSync(file, content);
}

function page(path: string, title: string, body: string, links: string[] = [], description = `Унікальний опис ${title}`) {
  return `<!doctype html><html lang="uk"><head><title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="https://uaroute.com${path}"></head><body>${body}${links.map((href) => `<a href="${href}">Відкрити</a>`).join("")}</body></html>`;
}

function cityHubJsonLd(slug: string, name: string, cardSlugs: readonly string[]) {
  const canonical = `https://uaroute.com/cities/${slug}/`;
  const websiteId = "https://uaroute.com/#website";
  const operatorId = "https://crewbravo.com/#operator";
  const placeId = `${canonical}#place`;
  const listId = `${canonical}#directions`;
  const routeNodes = cardSlugs.map((routeSlug) => ({
    "@type": "WebPage", "@id": `https://uaroute.com/routes/${routeSlug}/#webpage`,
    url: `https://uaroute.com/routes/${routeSlug}/`, name: routeSlug, description: "Поради для поїздки", inLanguage: "uk",
  }));
  return [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Головна", item: "https://uaroute.com/" }, { "@type": "ListItem", position: 2, name, item: canonical }] },
    { "@context": "https://schema.org", "@graph": [
      { "@type": "WebSite", "@id": websiteId, name: "UARoute", url: "https://uaroute.com", publisher: { "@id": operatorId } },
      { "@type": "Person", "@id": operatorId, name: "Roman Senchuk", url: "https://crewbravo.com" },
      { "@type": "CollectionPage", "@id": `${canonical}#webpage`, url: canonical, name, description: "Оберіть напрямок", inLanguage: "uk", isPartOf: { "@id": websiteId }, publisher: { "@id": operatorId }, about: { "@id": placeId }, mainEntity: { "@id": listId } },
      { "@type": "Place", "@id": placeId, name },
      { "@type": "ItemList", "@id": listId, name: `Напрямки ${name}`, itemListOrder: "https://schema.org/ItemListOrderAscending", numberOfItems: cardSlugs.length, itemListElement: cardSlugs.map((routeSlug, index) => ({ "@type": "ListItem", position: index + 1, item: { "@id": `https://uaroute.com/routes/${routeSlug}/#webpage` } })) },
      ...routeNodes,
    ] },
  ].map((value) => `<script type="application/ld+json">${JSON.stringify(value)}</script>`).join("");
}

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "uaroute-inspect-"));
  temporaryRoots.push(root);
  const candidates = routes.filter(([, , , candidate]) => candidate).map(([slug]) => `/routes/${slug}/`);
  const legal = "Оператор Roman Senchuk. Crew Bravo є брендом сайту, а не окремою юридичною особою.";

  for (const path of mainPages) {
    const name = path === "/" ? "home" : path.slice(1, -1);
    const heading = path === "/" || path === "/routes/"
      ? "Поїздки між Україною та Німеччиною"
      : path === "/packages/" ? "Посилки та передачі" : path === "/imprint/" ? "Вихідні дані" : path === "/privacy/" ? "Політика конфіденційності" : name;
    const homeStructuredData = path === "/" ? '<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","@id":"https://uaroute.com/#website","url":"https://uaroute.com","publisher":{"@id":"https://crewbravo.com/#operator"}}</script>' : "";
    const body = `<h1>${heading}</h1><p>${path === "/imprint/" || path === "/privacy/" ? legal : "UARoute"}</p>${homeStructuredData}`;
    const links = path === "/routes/"
      ? [...candidates, ...hubs.map(([slug]) => `/cities/${slug}/`)]
      : path === "/" ? candidates : ["/routes/"];
    write(root, `${path === "/" ? "" : path.slice(1)}index.html`, page(path, `Назва ${name}`, body, links));
    if (path === "/") {
      for (const file of ["__next._tree.txt", "__next._full.txt", "__next.__PAGE__.txt"]) write(root, file, "RSC");
    } else {
      for (const file of ["index.txt", "__next._tree.txt", "__next._full.txt", `__next.${path.slice(1, -1)}.__PAGE__.txt`]) {
        write(root, `${path.slice(1)}${file}`, "RSC");
      }
    }
  }

  for (const path of guidePages) {
    const segment = path.replace(/^\/+|\/+$/g, "");
    const pageKey = segment.replace(/\//g, ".");
    const body = "<h1>Перевезення велосипеда в мікроавтобусі</h1><p>Гайд</p>";
    write(root, `${segment}/index.html`, page(path, "Перевезення велосипеда в мікроавтобусі | UARoute", body, ["/about/"]));
    write(root, `${segment}/index.txt`, "RSC");
    write(root, `${segment}/__next._tree.txt`, "RSC");
    write(root, `${segment}/__next._full.txt`, "RSC");
    write(root, `${segment}/__next.${pageKey}.__PAGE__.txt`, "RSC");
  }

  for (const [slug, origin, destination, candidate, practical] of routes) {
    const path = `/routes/${slug}/`;
    const counterpart = routes.find(([, reverseOrigin, reverseDestination]) => reverseOrigin === destination && reverseDestination === origin);
    const reverse = counterpart ? `/routes/${counterpart[0]}/` : "/routes/";
    const copy = candidate
      ? `<p>Чи можлива поїздка на потрібну дату? Перевізник підтвердить можливість поїздки, чи може виконати поїздку між цими містами на обрану дату. Повідомлення не резервує місце.</p><p>${practical}</p>`
      : "Публічна сторінка маршруту.";
    const citySource = slug.includes("celle")
      ? "https://www.celle-tourismus.de/info-besucherservice/tourist-information/anreise-parken"
      : slug.includes("wolfsburg")
        ? "https://www.wolfsburg.de/en/bauenwohnen/wolfsburg-als-wohnort"
        : slug.includes("braunschweig")
          ? "https://www.braunschweig.de/tourismus/ihr-besuch-in-braunschweig/anreise_bahn_bus.php"
          : slug.includes("lueneburg")
            ? "https://www.lueneburg.info/buchen-service/service/anreise"
            : slug.includes("hannover")
              ? "https://www.hannover.de/Leben-in-der-Region-Hannover/Mobilit%C3%A4t/Bus-Bahn"
              : "";
    write(root, `routes/${slug}/index.html`, page(path, `Назва ${slug}`, `<h1>${origin} → ${destination}</h1>${copy}`, [reverse, "/routes/", ...(candidate ? [citySource] : [])]));
    for (const file of ["index.txt", "__next._tree.txt", "__next._full.txt", "__next.routes.$d$slug.__PAGE__.txt"]) {
      write(root, `routes/${slug}/${file}`, "RSC");
    }
  }

  for (const [slug, , , h1, cityForms, destinations, linkedRoutes, crossHubs] of hubs) {
    const path = `/cities/${slug}/`;
    const resource = slug === "lviv"
      ? ["https://lviv.travel/ua/news/gaid-lvivskim-gromadskim-transportom", "Офіційний довідник громадського транспорту Львова"]
      : slug === "ivano-frankivsk"
        ? ["https://booking.uz.gov.ua/", "Офіційний пошук квитків Укрзалізниці"]
        : slug === "stryi"
          ? ["https://booking.uz.gov.ua/", "Офіційний пошук квитків Укрзалізниці"]
          : slug === "hannover"
            ? ["https://www.hannover.de/Leben-in-der-Region-Hannover/Mobilit%C3%A4t/Bus-Bahn", "Офіційний довідник громадського транспорту Ганновера"]
            : ["https://www.celle-tourismus.de/info-besucherservice/tourist-information/anreise-parken", "Офіційний довідник доїзду до Целле"];
    const role = "UARoute допоможе підготувати звернення до перевізника";
    const purpose = slug === "lviv" ? "Перевірити актуальні правила доїзду в місті" : slug === "ivano-frankivsk" ? "Окремо перевірити потрібну попередню або подальшу ділянку" : slug === "stryi" ? "Окремо перевірити розклад приміських потягів та поїздів до станції Стрий" : slug === "hannover" ? "Перевірити місцевий доїзд у Ганновері та регіоні перед зустріччю або після прибуття" : "Перевірити місцевий доїзд перед зустріччю або подальшою дорогою";
    const outbound = slug === "lviv"
      ? "Якщо спочатку добираєтеся до Львова, погодьте точку та час зустрічі."
      : slug === "ivano-frankivsk"
        ? "Якщо до міста плануєте їхати потягом, перевірте варіанти після погодження зустрічі."
        : slug === "stryi"
          ? "Вкажіть перевізнику фактичний населений пункт, якщо ви живете в місті або добираєтеся з Моршина."
          : slug === "hannover"
            ? "Якщо вирушаєте з Ганновера або сусідньої громади регіону, оберіть Ганновер у пошуку."
            : "Якщо вирушаєте з Целле або сусіднього населеного пункту, якого немає в пошуку, оберіть Целле як найближче доступне в пошуку місто, коли воно відповідає вашому плану. У приватному повідомленні вкажіть фактичне місце й точну адресу або орієнтир, а також повідомте про багаж. Якщо їдете до зустрічі в Целле, уточніть місце й час до купівлі квитків на місцеву дорогу.";
    const returning = slug === "lviv"
      ? "Не вважайте залізничний вокзал чи інший орієнтир автоматично погодженою зупинкою."
      : slug === "ivano-frankivsk"
        ? "Для подальшої поїздки потягом перевірте доступні варіанти окремо; пересування містом і стиковка не гарантуються зверненням до перевізника."
        : slug === "stryi"
          ? "Погодьте фактичне місце висадки."
          : slug === "hannover"
            ? "Якщо вам потрібно приїхати до Ганновера чи навколишніх міст регіону, вкажіть точну адресу."
            : "Якщо вам потрібно приїхати до Целле чи сусіднього населеного пункту, оберіть напрямок до Целле в пошуку, коли окремого місця немає серед варіантів. У приватному повідомленні вкажіть фактичне місце прибуття, адресу або орієнтир. Повідомте тих, хто вас зустрічатиме, і окремо сплануйте місцеву дорогу після прибуття.";
    const departureHeading = slug === "celle" ? "Підготуйте виїзд із Целле" : slug === "hannover" ? "Підготуйте виїзд з Ганновера" : "Підготуйте виїзд";
    const arrivalHeading = slug === "celle" ? "Сплануйте прибуття до Целле" : slug === "hannover" ? "Сплануйте прибуття до Ганновера" : "Підготуйте повернення";
    const introduction = slug === "celle"
      ? "UARoute допоможе підготувати звернення до перевізника і підготувати звернення до перевізника. Оберіть українське місто для пошуку."
      : role;
    const choicesHeading = slug === "celle" ? "Міста України" : "Міста Німеччини";
    const nearbyCopy = slug === "celle" ?
      "Якщо вашого населеного пункту немає серед варіантів пошуку і Целле — найближче доступне для вашої поїздки місто в пошуку, оберіть його. У приватному повідомленні назвіть фактичний населений пункт і точну адресу або орієнтир. Перевізник окремо підтвердить, чи можлива там посадка або висадка для конкретної поїздки."
      : "У приватному повідомленні WhatsApp назвіть своє фактичне місце. Вибір міста Перевізник підтвердить, чи можлива там посадка або висадка.";
    const nearbyHeading = slug === "celle" ? "Населені пункти поблизу Целле" : "Якщо ви живете неподалік";
    const nearbyGroups = slug === "celle" ? [
      { heading: "Лахендорф і сусідні громади (Samtgemeinde Lachendorf)", source: "https://www.lachendorf.de/Samtgemeinde-Lachendorf/?La=1", guidance: "Для Lachendorf, Ahnsbeck, Beedenbostel, Eldingen або Hohne напишіть німецьку назву населеного пункту та повну адресу з поштовим індексом. Це допоможе точно визначити вашу фактичну точку виїзду." },
      { heading: "Гамбурен та навколишні поселення (Hambühren)", source: "https://www.hambuehren.de/portal/seiten/geschichte-905000004-20571.html", guidance: "Якщо адреса в Hambühren, Hambühren I, Hambühren II, Oldau, Ovelgönne або Schönhop, зазначте саме цю назву та вулицю. Для Hambühren I і II напишіть також номер частини, щоб не сплутати адресу." },
      { heading: "Вінзен (Аллер) та поселення громади (Winsen (Aller))", source: "https://winsen-aller.de/fileadmin/user_upload/Downloads/Ortsrecht/2022-01-21-101-I-Hauptsatzung-Fassung-12-2021.pdf", guidance: "Для Winsen (Aller), Bannetze, Meißendorf, Stedden, Südwinsen, Thören, Walle або Wolthausen напишіть назву пункту та адресу. Якщо вас зустрічатимуть, передайте цю адресу людині заздалегідь." },
      { heading: "Вітце та сусідні поселення (Wietze)", source: "https://www.wietze.de/unser-wietze/ortsportrait/", guidance: "Для Wietze, Steinförde, Wieckenberg, Jeversen або Hornbostel вкажіть німецьке написання назви й повну адресу. Так буде зрозуміло, яке саме місце ви маєте на увазі." },
      { heading: "Громади й поселення Флотведеля (Samtgemeinde Flotwedel)", source: "https://www.flotwedel.de/downloads/datei/YmY3ZTdhMjczMDUzMDFmNkE0VUI3OU1vS2pXeHJlQVNqQXhESEZLTzdSSFp1NDIzZTJwZjBZNGwrbmZ0NW1XUXRqdHJqYlgxcEN4TFJjcVFnUGhXVHFQY2swTjlCTVd5K1BHc2Zvc1MyOWYwUDhma1c3dmIrV1RFSzk2M0pINE1LVmJpVVdyd2oraWl1RDlxYVJianpGOENrMkVjUHU5TFVZOUFTbWRCSldreGhtS2NUNmwrK3d1bU53cz0", guidance: "Для Wienhausen, Eicklingen, Langlingen, Bröckel, Offensen, Oppershausen, Bockelskamp або Nienhof зазначте конкретне поселення й повну адресу. Перевірте місцевий доїзд до чи від цієї точки окремо." },
    ] : [];
    const nearbyCards = nearbyGroups.map((group) => `<li><h3>${group.heading.replace(/ \((.*)\)$/, "<span> (<!-- -->$1<!-- -->)</span>")}</h3><p>${group.guidance}</p><p>Географічна довідка: <a href="${group.source}">джерело</a>, перевірено 2026-10-10.</p></li>`).join("");
    const reviewDate = slug === "lviv" || slug === "ivano-frankivsk" ? "2026-10-25" : slug === "hannover" ? "2026-11-27" : "2026-10-23";
    const checkedAtDate = slug === "stryi" ? "2026-10-17" : slug === "hannover" ? "2026-10-25" : "2026-10-09";
    const body = `<h1>${h1}</h1><p>${introduction}</p><script>window.fixtureOnlyFiller = "x".repeat(4096)</script><section aria-labelledby="search-heading"><h2 id="search-heading" tabindex="-1">Куди хочете їхати?</h2><p>Можливість поїздки на вашу дату, наявність місць, місця посадки й висадки та ціну підтверджує перевізник у відповідь на звернення.</p></section><section aria-labelledby="nearby-places-heading"><h2 id="nearby-places-heading">${nearbyHeading}</h2><p>${nearbyCopy}</p>${nearbyCards ? `<ul>${nearbyCards}</ul>` : ""}<a href="#search-heading">Повернутися до пошуку поїздки</a></section><section><h2>${departureHeading}</h2><p>${outbound}</p><h2>${arrivalHeading}</h2><p>${returning}</p><ul><li><a href="${resource[0]}">${resource[1]}</a><p>${purpose}</p><p>Довідник переглянуто <time datetime="${checkedAtDate}">${checkedAtDate}</time></p></li></ul><p>Редакційні поради переглянуто <time datetime="${reviewDate}">${reviewDate}</time></p></section><section><h2>${choicesHeading}</h2><p>${destinations.map(([destination, localName]) => `${destination} ${localName}`).join(" ")}</p></section><section><h2>Поради для вашого напрямку</h2><ul>${linkedRoutes.map((routeSlug) => `<li><h3>${routeSlug}</h3><a href="/routes/${routeSlug}/">Поради</a></li>`).join("")}</ul></section>${cityHubJsonLd(slug, slug === "celle" ? "Целле" : slug === "lviv" ? "Львів" : slug === "ivano-frankivsk" ? "Івано-Франківськ" : slug === "hannover" ? "Ганновер" : "Стрий", linkedRoutes)}<p>${cityForms}</p>`;
    const exactTitle = slug === "celle" ? "Поїздки з Целле до України та назад | UARoute" : slug === "lviv" ? "Поїздки зі Львова до Німеччини та назад | UARoute" : slug === "ivano-frankivsk" ? "Поїздки з Івано-Франківська до Німеччини та назад | UARoute" : slug === "hannover" ? "Поїздки з Ганновера до України та назад | UARoute" : "Поїздки зі Стрия до Німеччини та назад | UARoute";
    const description = slug === "celle"
      ? "Оберіть українське місто для поїздки з Целле або назад. Поради про зустріч, багаж і подальшу дорогу; умови підтверджує перевізник."
      : slug === "lviv"
        ? "Поїздки зі Львова до Німеччини та назад: вибір міста, поради про місце зустрічі, доїзд до посадки й подальшу дорогу. Уточніть умови у перевізника."
        : slug === "ivano-frankivsk"
          ? "Івано-Франківськ ↔ Німеччина: оберіть місто й перегляньте поради про посадку, багаж та зустріч після прибуття. Погодьте поїздку з перевізником."
          : slug === "hannover"
            ? "Ганновер (Hannover) ↔ Україна: вибір українського міста для запиту перевізнику (Львів, Івано-Франківськ, Калуш, Стрий, Долина та інші), поради щодо зустрічі, прибуття й багажу. Умови підтверджує перевізник."
            : "Стрий ↔ Німеччина: оберіть місто, перегляньте поради про місце зустрічі на автостанції чи вокзалі, багаж та доїзд з Моршина, Дрогобича чи Трускавця. Умови підтверджує перевізник.";
    write(root, `cities/${slug}/index.html`, page(path, exactTitle, body, [...crossHubs], description));
    for (const file of ["index.txt", "__next._tree.txt", "__next._full.txt", "__next.cities.$d$slug.__PAGE__.txt"]) {
      write(root, `cities/${slug}/${file}`, "RSC");
    }
  }

  for (const slug of editorialRoutes) {
    const path = `/routes/${slug}/`;
    write(root, `routes/${slug}/index.html`, `${page(path, `Редакційний напрямок ${slug}`, `<h1>Напрямок ${slug}</h1>`, ["/routes/"]).replace("<head>", '<head><meta name="robots" content="noindex, follow">')}`);
    for (const file of ["index.txt", "__next._tree.txt", "__next._full.txt", "__next.routes.$d$slug.__PAGE__.txt"]) {
      write(root, `routes/${slug}/${file}`, "RSC");
    }
  }

  const redirects: Record<string, string> = {
    contact: "/about/", contacts: "/about/", carriers: "/routes/", gallery: "/",
  };
  for (const [slug, destination] of Object.entries(redirects)) {
    write(root, `${slug}/index.html`, `<meta http-equiv="refresh" content="0;url=${destination}"><script>location.replace('${destination}')</script>`);
  }
  write(root, "index.txt", "RSC");
  write(root, "404.html", "<h1>Цю сторінку не знайдено</h1>");
  write(root, "robots.txt", "User-agent: *");
  write(root, "llms.txt", llmsContent(false));
  write(root, "llms-full.txt", llmsContent(true));
  const sitemapPaths = [...mainPages, ...guidePages, ...hubs.map(([slug]) => `/cities/${slug}/`), ...routes.map(([slug]) => `/routes/${slug}/`)];
  write(root, "sitemap.xml", `<urlset>${sitemapPaths.map((path) => `<url><loc>https://uaroute.com${path}</loc>${path === "/cities/celle/" || path === "/cities/stryi/" ? "<lastmod>2026-10-23</lastmod>" : path === "/cities/hannover/" ? "<lastmod>2026-11-27</lastmod>" : path.startsWith("/cities/") ? "<lastmod>2026-10-25</lastmod>" : ""}</url>`).join("")}</urlset>`);
  write(root, "assets/site.css", "body { color: black; }");
  for (const asset of ["arrival-560.webp", "arrival-1120.webp", "crewbravo-logo.svg", "icon.svg", "_next/static/media/font.woff2"]) {
    write(root, asset, "fixture asset");
  }
  editorialFixture(root);
  return root;
}

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("inspectExport", () => {
  it.each([
    '<p>Перевізник Коваль</p>',
    '<meta name="description" content="Запитайте Коваля">',
    '<script type="application/ld+json">{"name":"Коваль"}</script>',
  ])("rejects carrier surname in public content or metadata: %s", (markup) => {
    const root = fixture();
    write(root, "about/index.html", page("/about/", "Про UARoute", markup, []));
    expect(inspectExport(root)).toContain("about/index.html includes a removed carrier surname; use neutral carrier copy");
  });

  it("accepts the fixed twelve-route export, selected hubs, and legal pages", () => {
    expect(inspectExport(fixture())).toEqual([]);
  });

  it("rejects missing accepted text, labelled guide links, duplicate merged FAQ and schema disagreement", () => {
    const root = fixture();
    const url = "/routes/lviv-hannover/";
    const html = readFileSync(join(root, "routes/lviv-hannover/index.html"), "utf8");
    const pages = new Map([[url, html.replace(editorial.records["lh-arrival-locality"].text, "")]]);
    expect(inspectMitigationCopy(pages).some((error: string) => error.includes("lh-arrival-locality"))).toBe(true);
    pages.set(url, html.replace('href="/guides/perevezennya-velosypeda/"', 'href="/about/"'));
    expect(inspectMitigationCopy(pages).some((error: string) => error.includes("accepted link lh-questions"))).toBe(true);
    pages.set(url, html + `<p>${editorial.records["lh-actual-locality"].text}</p>`);
    expect(inspectMitigationCopy(pages).some((error: string) => error.includes("duplicates merged accepted copy lh-actual-locality"))).toBe(true);
    pages.set(url, html.replace('"description":"' + editorial.records["lh-intro"].text, '"description":"old'));
    expect(inspectMitigationCopy(pages).some((error: string) => error.includes("WebPage description"))).toBe(true);
  });

  it("reports missing candidate notice, operational claims, editorial sitemap URLs, and remote fonts", () => {
    const root = fixture();
    write(root, "routes/dolyna-celle/index.html", page(
      "/routes/dolyna-celle/",
      "Назва dolyna-celle",
      "<h1>Долина → Целле</h1><p>Прямі рейси без пересадок</p><p>вокзал старе місто</p>",
      ["/routes/"],
    ));
    write(root, "assets/site.css", '@import url("https://fonts.googleapis.com/css2?family=Test");');
    write(root, "sitemap.xml", "<urlset><url><loc>https://uaroute.com/routes/lviv-hamburg/</loc></url></urlset>");
    const errors = inspectExport(root);
    expect(errors.some((error) => error.includes("feasibility-first"))).toBe(true);
    expect(errors.some((error) => error.includes("carrier operational claim"))).toBe(true);
    expect(errors.some((error) => error.includes("sitemap.xml must contain exactly"))).toBe(true);
    expect(errors.some((error) => error.includes("requests Google Fonts"))).toBe(true);
  });

  it("requires city hubs to expose their selected cities, inflected headings, manual context, discovery links, and correct canonicals", () => {
    const root = fixture();
    write(root, "cities/lviv/index.html", page(
      "/cities/ivano-frankivsk/",
      "Поїздки з Львова | UARoute",
      "<h1>Поїздки з Львова до Німеччини</h1><p>Поїздка в обидва боки. Перевізник перевірить.</p><p>Шверін Schwerin Люнебург Любек Целле Celle Вольфсбург Брауншвейг</p>",
      ["/routes/lviv-hamburg/"],
    ));
    const errors = inspectExport(root);
    expect(errors.some((error) => error.includes("cities/lviv/") && error.includes("canonical"))).toBe(true);
    expect(errors.some((error) => error.includes("missing German pilot city"))).toBe(true);
    expect(errors.some((error) => error.includes("missing direction guidance or manual-confirmation context"))).toBe(true);
    expect(errors.some((error) => error.includes("links to a route outside the explicit commercial route set: /routes/lviv-hamburg/"))).toBe(true);
  });

  it("rejects a candidate link to the wrong reverse pair even when both route pages exist", () => {
    const root = fixture();
    write(root, "routes/dolyna-wolfsburg/index.html", page(
      "/routes/dolyna-wolfsburg/",
      "Назва dolyna-wolfsburg",
      "<h1>Долина → Вольфсбург</h1><p>Чи можлива поїздка на потрібну дату? Перевізник підтвердить можливість поїздки на дату. Повідомлення не резервує місце.</p><p>Фаллерслебен Форсфельде</p>",
      ["/routes/dolyna-braunschweig/"],
    ));
    const errors = inspectExport(root);
    expect(errors).toContain("/routes/dolyna-wolfsburg/ is missing its reverse-direction link");
  });

  it("requires manual-confirmation context on each city hub", () => {
    const root = fixture();
    write(root, "cities/ivano-frankivsk/index.html", page(
      "/cities/ivano-frankivsk/",
      "Поїздки з Івано-Франківська | UARoute",
      "<h1>Поїздки з Івано-Франківська до Німеччини</h1><p>Підготуйте виїзд і підготуйте повернення.</p><p>Івано-Франківськ Івано-Франківська Шверін Schwerin Люнебург Lüneburg Любек Lübeck Целле Celle Вольфсбург Wolfsburg Брауншвейг Braunschweig</p>",
      ["/routes/ivano-frankivsk-wolfsburg/", "/cities/lviv/"],
    ));
    expect(inspectExport(root)).toContain("/cities/ivano-frankivsk/ is missing direction guidance or manual-confirmation context");
  });

  it("independently requires visible expected resource links and rejects unsafe source substitutions", () => {
    const root = fixture();
    const path = "cities/lviv/index.html";
    const original = readFileSync(join(root, path), "utf8");
    write(root, path, original.replace(/<a href="https:\/\/lviv\.travel[^>]*>[\s\S]*?<\/a>/, ""));
    expect(inspectExport(root)).toContain("/cities/lviv/ is missing the expected visible city planning resource");

    const unsafe = fixture();
    const unsafeHtml = readFileSync(join(unsafe, path), "utf8").replace("https://lviv.travel/ua/news/gaid-lvivskim-gromadskim-transportom", "https://user:secret@lviv.travel/guide?token=private");
    write(unsafe, path, unsafeHtml);
    expect(inspectExport(unsafe)).toContain("/cities/lviv/ is missing the expected visible city planning resource");
  });

  it("ignores resource markup hidden in scripts and allows internal-only review dates", () => {
    const scriptOnly = fixture();
    const path = "cities/lviv/index.html";
    const html = readFileSync(join(scriptOnly, path), "utf8");
    const hiddenCard = html.replace(/<ul><li><a href="https:\/\/lviv\.travel[\s\S]*?<\/li><\/ul>/, (card) => `<script type="text/plain">${card}</script>`);
    write(scriptOnly, path, hiddenCard);
    expect(inspectExport(scriptOnly)).toContain("/cities/lviv/ is missing the expected visible city planning resource");

    const withoutReviewBadges = fixture();
    const cleanHtml = readFileSync(join(withoutReviewBadges, path), "utf8")
      .replace(/<p>Редакційні поради переглянуто <time[^>]*>[\s\S]*?<\/time><\/p>/, "")
      .replace(/<p>Довідник переглянуто <time[^>]*>[\s\S]*?<\/time><\/p>/, "");
    write(withoutReviewBadges, path, cleanHtml);
    expect(inspectExport(withoutReviewBadges)).toEqual([]);
  });

  it("rejects unsupported hub service guarantees while allowing explicit uncertainty", () => {
    const root = fixture();
    const path = "cities/lviv/index.html";
    const html = readFileSync(join(root, path), "utf8").replace("</body>", "<p>Гарантуємо місце у транспорті.</p></body>");
    write(root, path, html);
    expect(inspectExport(root)).toContain("/cities/lviv/ includes an unsupported service guarantee: гарантуємо місце");
  });

  it("independently rejects unresolved route references and operational city-hub JSON-LD", () => {
    const unresolved = fixture();
    const cellePath = "cities/celle/index.html";
    const celleHtml = readFileSync(join(unresolved, cellePath), "utf8");
    write(unresolved, cellePath, celleHtml.replace(
      "https://uaroute.com/routes/celle-lviv/#webpage",
      "https://uaroute.com/routes/missing/#webpage",
    ));
    expect(inspectExport(unresolved).some((error) => error.includes("ItemList has an unresolved visible route reference"))).toBe(true);

    const operational = fixture();
    const operationalHtml = readFileSync(join(operational, cellePath), "utf8").replace(
      '"@type":"CollectionPage"',
      '"@type":"Offer","@id":"https://uaroute.com/cities/celle/#offer"},{"@type":"CollectionPage"',
    );
    write(operational, cellePath, operationalHtml);
    expect(inspectExport(operational).some((error) => error.includes("unsupported operational structured data: Offer"))).toBe(true);
  });

  it("accepts the notice inside its search parent after a nested child but rejects footer-only copy", () => {
    const root = fixture();
    const path = "cities/lviv/index.html";
    const html = readFileSync(join(root, path), "utf8");
    const notice = "Можливість поїздки на вашу дату, наявність місць, місця посадки й висадки та ціну підтверджує перевізник у відповідь на звернення.";
    const nested = html.replace(`<p>${notice}</p>`, `<section><h3>Доступні міста</h3></section><p>${notice}</p>`);
    write(root, path, nested);
    expect(inspectExport(root)).toEqual([]);
    write(root, path, nested.replace(`<p>${notice}</p>`, "").replace("</body>", `<footer><p>${notice}</p></footer></body>`));
    expect(inspectExport(root)).toContain("/cities/lviv/ must place the trip confirmation notice in the search section");
  });

  it("continues to reject a real visible section-order regression", () => {
    const root = fixture();
    const path = "cities/lviv/index.html";
    const html = readFileSync(join(root, path), "utf8").replace(
      '<section aria-labelledby="nearby-places-heading">',
      '<h2>Підготуйте виїзд</h2><section aria-labelledby="nearby-places-heading">',
    );
    write(root, path, html);
    expect(inspectExport(root)).toContain("/cities/lviv/ must focus the search heading and order search, nearby guidance, then preparation");
  });

  it("requires lastmod only on the four reviewed city hubs with exact editorial dates", () => {
    const missingHubDate = fixture();
    const sitemapPath = "sitemap.xml";
    const missingXml = readFileSync(join(missingHubDate, sitemapPath), "utf8").replace("<lastmod>2026-10-25</lastmod>", "");
    write(missingHubDate, sitemapPath, missingXml);
    expect(inspectExport(missingHubDate)).toContain("sitemap.xml https://uaroute.com/cities/lviv/ must have lastmod 2026-10-25");

    const unrelatedDate = fixture();
    const unrelatedXml = readFileSync(join(unrelatedDate, sitemapPath), "utf8").replace("<loc>https://uaroute.com/about/</loc>", "<loc>https://uaroute.com/about/</loc><lastmod>2026-10-23</lastmod>");
    write(unrelatedDate, sitemapPath, unrelatedXml);
    expect(inspectExport(unrelatedDate)).toContain("sitemap.xml https://uaroute.com/about/ must not have an unverified lastmod");

    const wrongDate = fixture();
    const wrongXml = readFileSync(join(wrongDate, sitemapPath), "utf8").replace("<lastmod>2026-10-25</lastmod>", "<lastmod>2035-10-09</lastmod>");
    write(wrongDate, sitemapPath, wrongXml);
    expect(inspectExport(wrongDate)).toContain("sitemap.xml https://uaroute.com/cities/lviv/ must have lastmod 2026-10-25");
  });

  it("rejects missing nearby navigation and a reappearing no-transfer claim", () => {
    const root = fixture();
    const lvivPath = join(root, "cities/lviv/index.html");
    const lvivHtml = readFileSync(lvivPath, "utf8")
      .replace('<a href="#search-heading">', '<a href="/routes/">')
      .replace("</body>", '<a href="#search-heading">Unrelated link</a></body>');
    writeFileSync(lvivPath, lvivHtml);
    write(root, "about/index.html", page(
      "/about/",
      "Назва about",
      "<h1>Про нас</h1><p>Прямі рейси без пересадок</p>",
      ["/routes/"],
    ));

    const errors = inspectExport(root);
    expect(errors).toContain("/cities/lviv/ nearby guidance must link back to the search heading");
    expect(errors).toContain("about/index.html includes the removed no-transfer claim");
  });

  it("requires both editorial documents to remain self-canonical and noindex, outside sitemap", () => {
    const root = fixture();
    write(root, "routes/lviv-hamburg/index.html", page(
      "/routes/lviv-hamburg/", "Hamburg", "<h1>Hamburg</h1>", ["/routes/"],
    ));
    write(root, "sitemap.xml", `<urlset><url><loc>https://uaroute.com/routes/lviv-hamburg/</loc></url></urlset>`);
    const errors = inspectExport(root);
    expect(errors).toContain("/routes/lviv-hamburg/ must remain noindex, follow");
    expect(errors).toContain("/routes/lviv-hamburg/ is editorial and must not appear in sitemap.xml");
    expect(errors).not.toContain("/routes/lviv-berlin/ must remain noindex, follow");
  });

  it("rejects a 404 export that points search engines to the homepage", () => {
    const root = fixture();
    write(root, "404.html", '<html><head><link rel="canonical" href="https://uaroute.com/"></head><body><h1>404</h1></body></html>');
    expect(inspectExport(root)).toContain("404.html must not declare the homepage as canonical");
  });
});
