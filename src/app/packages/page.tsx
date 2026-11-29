import type { Metadata } from "next";
import Link from "next/link";

import {
  BicycleIcon,
  Eyebrow,
  IconTile,
  IndexBadge,
  PackageIcon,
  ShieldIcon,
  chipLink,
} from "@/components/brand/editorial";
import { Graticule } from "@/components/brand/graphics";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { ParcelInquiryForm } from "@/components/ParcelInquiryForm";
import { breadcrumbLd, buildMetadata, packagesPageLd, travelPreviewImage } from "@/lib/seo";

const title = "Посилки та передачі Україна ↔ Німеччина та Австрія | UARoute";
const description =
  "Передати посилку з України до Німеччини чи Австрії та назад: відправлення Новою поштою по Україні, перевезення за маршрутом перевізника, індивідуальний розрахунок у WhatsApp.";

export const metadata: Metadata = buildMetadata({
  title,
  description,
  path: "/packages/",
  type: "website",
  socialImage: travelPreviewImage,
});

const crumbs = [
  { name: "Головна", path: "/" },
  { name: "Посилки", path: "/packages/" },
];

const steps = [
  {
    title: "Опишіть вміст і погодьте умови до відправлення",
    text: "Укажіть напрямок, міста відправлення й отримання, кількість пакунків, приблизну вагу або розміри та що саме передаєте. Вартість і можливість перевезення перевізник розраховує індивідуально після опису.",
  },
  {
    title: "Передайте посилку по Україні або за маршрутом",
    text: "По Україні відправлення зазвичай передають Новою поштою після попереднього узгодження з перевізником — він надасть актуальні реквізити отримувача саме для вашої посилки. За кордоном передача відбувається згідно маршруту перевізника.",
  },
  {
    title: "Перевезення до Німеччини, Австрії або у зворотному напрямку",
    text: "Після приймання перевізник везе відправлення до Німеччини або Австрії — чи у зворотному напрямку до України — відповідно до погодженого маршруту рейсу.",
  },
  {
    title: "Отримання та підтвердження через WhatsApp або Viber",
    text: "Зв’язок у дорозі, уточнення часу вручення та підтвердження отримання посилки відбуваються напряму з перевізником через WhatsApp або Viber.",
  },
];

const parcelFaq = [
  {
    question: "Як розраховується вартість передачі посилки?",
    answer:
      "Фіксованого єдиного тарифу на сайті немає: вартість розраховується перевізником індивідуально після опису вмісту, кількості пакунків, орієнтовної ваги, розмірів і напрямку. На UARoute жодна передоплата не стягується.",
  },
  {
    question: "Як передати посилку з іншого міста України через Нову пошту?",
    answer:
      "Спершу узгодьте відправлення з перевізником у WhatsApp або Viber: опишіть речі та отримайте підтвердження. Лише після цього перевізник надасть актуальні реквізити для пересилання Новою поштою по Україні.",
  },
  {
    question: "Які міста в Німеччині й Австрії охоплює перевезення посилок?",
    answer:
      "Забір і видача посилок відбуваються згідно маршруту перевізника. У запиті назвіть ваше місто або місцевість — диспетчер повідомить, як і де найзручніше передати чи отримати відправлення.",
  },
  {
    question: "Що можна передавати та чи перевозять велосипеди?",
    answer:
      "Приймаються дозволені особисті речі й передачі відповідно до митних правил. Велосипеди перевозять часто — для них потрібне попереднє погодження місця в багажному відділенні та частковий розбір.",
  },
  {
    question: "Як відстежити або підтвердити отримання посилки?",
    answer:
      "Окремого трекінгу на сайті немає: статус перевезення, час зустрічі та підтвердження отримання перевізник і отримувач узгоджують напряму через WhatsApp або Viber.",
  },
];

export default function PackagesPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={packagesPageLd(title, description)} />

      <section className="relative overflow-hidden border-b border-border-strong">
        <Graticule />
        <div className="container-page relative pb-8 pt-4 sm:pb-10 sm:pt-6">
          <Breadcrumbs items={crumbs} />
          <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
            <div className="min-w-0">
              <p>
                <Eyebrow>Україна ↔ Німеччина · Австрія</Eyebrow>
              </p>
              <h1 className="mt-4 max-w-2xl type-h1">
                Посилки та передачі між Україною, Німеччиною та Австрією
              </h1>
              <p className="mt-4 max-w-2xl type-body text-foreground/85">
                Потрібно передати особисті речі, коробку чи велосипед в один або зворотний бік?
                По Україні відправлення приймають через Нову пошту, далі перевізник везе їх за
                маршрутом до Німеччини чи Австрії — та у зворотному напрямку. Вартість
                розраховується індивідуально після опису, а статус і видача узгоджуються у WhatsApp
                або Viber.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  { label: "Напрямок", value: "В обидва боки (UA ↔ DE / AT)" },
                  { label: "Передача по Україні", value: "Новою поштою за узгодженими реквізитами" },
                  { label: "Видача та забір", value: "Згідно маршруту перевізника" },
                  { label: "Підтвердження й ціна", value: "Індивідуально у WhatsApp / Viber" },
                ].map((fact) => (
                  <div key={fact.label} className="border border-border-strong bg-card p-3.5 [overflow-wrap:anywhere]">
                    <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                      {fact.label}
                    </span>
                    <span className="mt-1 block text-sm font-medium text-foreground">{fact.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <aside id="parcel-inquiry-anchor" className="min-w-0 scroll-mt-24">
              <ParcelInquiryForm />
            </aside>
          </div>
        </div>
      </section>

      <main className="container-page space-y-12 py-10 sm:py-14">
        <section aria-labelledby="parcel-steps-heading" className="max-w-3xl">
          <p className="type-label text-muted-foreground">Порядок дій</p>
          <h2 id="parcel-steps-heading" className="mt-2 type-h1">Як передати посилку</h2>
          <ol className="mt-6 divide-y divide-border border-t-2 border-border-strong">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="grid min-w-0 gap-3 py-6 [overflow-wrap:anywhere] sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-5"
              >
                <div className="flex items-center gap-2 sm:flex-col sm:items-start">
                  <IndexBadge index={index + 1} />
                </div>
                <div className="min-w-0">
                  <h3 className="min-w-0 font-display text-2xl leading-snug text-foreground">{step.title}</h3>
                  <p className="mt-2.5 type-body text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="min-w-0 border border-border-strong bg-card p-5 [overflow-wrap:anywhere]">
            <div className="flex min-w-0 items-start gap-3.5">
              <IconTile className="mt-0.5">
                <BicycleIcon />
              </IconTile>
              <div className="min-w-0">
                <h2 className="type-h2">Дозволені речі та велосипеди</h2>
                <p className="mt-3 type-body-small text-muted-foreground">
                  Перевізник приймає дозволені законом речі та приватні передачі. Велосипеди
                  перевозять часто — уточніть заздалегідь розміри, тип і потребу часткового
                  розбору чи захисного пакування.
                </p>
                <Link
                  href="/guides/perevezennya-velosypeda/"
                  className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-primary link-underline"
                >
                  Підготовка велосипеда та правила в’їзду →
                </Link>
              </div>
            </div>
          </div>

          <div className="min-w-0 border border-border-strong bg-card p-5 [overflow-wrap:anywhere]">
            <div className="flex min-w-0 items-start gap-3.5">
              <IconTile className="mt-0.5">
                <ShieldIcon />
              </IconTile>
              <div className="min-w-0">
                <h2 className="type-h2">Умови перевізника та митні правила</h2>
                <p className="mt-3 type-body-small text-muted-foreground">
                  Умови приймання перевізником не замінюють митні правила України та ЄС: обмеження
                  на вміст, вагу чи вартість потрібно перевіряти окремо на державних ресурсах
                  перед відправленням.
                </p>
                <ul className="mt-3 space-y-1 text-sm">
                  <li>
                    <a
                      href="https://customs.gov.ua/mitnitsia-i-poshta"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center font-medium text-primary link-underline"
                    >
                      Держмитслужба: поштові й експрес-відправлення ↗
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://customs.gov.ua/informatsiia-dlia-gromadian"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center font-medium text-primary link-underline"
                    >
                      Держмитслужба: інформація для громадян ↗
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="parcel-faq-heading" className="max-w-3xl">
          <p className="type-label text-muted-foreground">Питання та відповіді</p>
          <h2 id="parcel-faq-heading" className="mt-2 type-h2">Часті питання про посилки</h2>
          <div className="mt-6 [&_details_p]:text-base">
            <Faq items={parcelFaq} />
          </div>
        </section>

        <section aria-labelledby="parcel-links-heading" className="border-t border-border-strong pt-8">
          <div className="flex items-center gap-3">
            <IconTile>
              <PackageIcon />
            </IconTile>
            <h2 id="parcel-links-heading" className="type-h2">Пасажирські напрямки та огляди міст</h2>
          </div>
          <p className="mt-3 max-w-2xl type-body-small text-muted-foreground">
            Якщо окрім посилки плануєте поїздку пасажиром, перейдіть до вибору міст або огляду
            потрібного напрямку.
          </p>
          <nav className="mt-5 flex flex-wrap gap-3" aria-label="Корисні переходи">
            <Link href="/routes/" className={chipLink}>Усі пасажирські напрямки →</Link>
            <Link href="/cities/hannover/" className={chipLink}>Ганновер ↔ Україна</Link>
            <Link href="/cities/lviv/" className={chipLink}>Львів ↔ Німеччина</Link>
            <Link href="/cities/ivano-frankivsk/" className={chipLink}>Івано-Франківськ ↔ Німеччина</Link>
            <Link href="/guides/perevezennya-velosypeda/" className={chipLink}>Перевезення велосипеда</Link>
          </nav>
        </section>
      </main>
    </>
  );
}
