import { absoluteUrl, withUtm } from "@/config/site";
import { getCarrier, getDesk } from "@/data/carriers";
import { citiesById } from "@/data/cities";
import type { ResolvedRoute } from "@/data/queries";
import type { City, Desk } from "@/data/types";
import { canonicalLandingPath } from "@/lib/analytics";

export type InquiryInput = {
  route: ResolvedRoute;
  /** ISO date string from the date input (YYYY-MM-DD). Required. */
  travelDate: string;
  /** Contact phone, used only to compose the message. Never stored or tracked. */
  phone: string;
  passengers: number;
};

export type InquiryValidation =
  | { ok: true }
  | { ok: false; errors: { travelDate?: string; phone?: string; passengers?: string } };

export function localTodayISO(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function validateInquiry(input: {
  travelDate: string;
  phone: string;
  passengers: number;
}): InquiryValidation {
  const errors: { travelDate?: string; phone?: string; passengers?: string } = {};

  if (!input.travelDate) {
    errors.travelDate = "Вкажіть дату поїздки.";
  } else if (!isCalendarDate(input.travelDate)) {
    errors.travelDate = "Вкажіть коректну дату.";
  } else if (input.travelDate < localTodayISO()) {
    errors.travelDate = "Дата не може бути в минулому.";
  }

  const digits = input.phone.replace(/\D/g, "");
  if (!input.phone.trim()) {
    errors.phone = "Вкажіть номер телефону для зв'язку.";
  } else if (!/^[+\d\s().-]+$/.test(input.phone)) {
    errors.phone = "Перевірте формат номера телефону.";
  } else if (digits.length < 9) {
    errors.phone = "Схоже, номер неповний. Перевірте, будь ласка.";
  } else if (digits.length > 15) {
    errors.phone = "У номері забагато цифр. Перевірте, будь ласка.";
  }

  if (!Number.isInteger(input.passengers) || input.passengers < 1 || input.passengers > 8) {
    errors.passengers = "Кількість пасажирів: від 1 до 8.";
  }

  return Object.keys(errors).length === 0 ? { ok: true } : { ok: false, errors };
}

/** Ephemeral inquiry code. Not persisted anywhere — no lead database exists. */
export function createLeadId(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(10);
  globalThis.crypto.getRandomValues(bytes);
  const code = Array.from(bytes, (byte) => alphabet[byte & 31]).join("");
  return `UR-${code}`;
}

/** Resolves the desk that handles a route. Undefined means: fall back to the website. */
export function resolveDesk(route: ResolvedRoute): Desk | undefined {
  const carrierId = route.carrierIds[0];
  if (!carrierId) return undefined;
  return getDesk(carrierId, route.deskId);
}

export function formatTravelDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}.${month}.${year}`;
}

export function buildInquiryMessage(input: InquiryInput, leadId: string): string {
  const { route, travelDate, phone, passengers } = input;
  if (route.serviceMode === "candidate_inquiry") {
    return buildCandidateInquiryMessage(
      {
        origin: route.origin,
        destination: route.destination,
        deskId: route.deskId ?? "",
        sourcePath: `/routes/${route.slug}/`,
        travelDate,
        phone,
        passengers,
      },
      leadId,
    );
  }
  const lines = [
    "Добрий день! Хочу уточнити поїздку.",
    "",
    `Маршрут: ${route.origin.name} → ${route.destination.name}`,
    `Дата: ${formatTravelDate(travelDate)}`,
    `Пасажирів: ${passengers}`,
    `Телефон: ${phone.trim()}`,
    "",
    "Будь ласка, повідомте, чи можлива поїздка на цю дату, яка вартість, де можна погодити посадку й висадку та чи є місця.",
    "Це запит про поїздку, а не бронювання.",
    "Джерело: UARoute",
    `Сторінка: ${absoluteUrl(`/routes/${route.slug}/`)}`,
    `Код: ${leadId}`,
  ];
  return lines.join("\n");
}

export type InquiryTarget =
  | { kind: "whatsapp"; url: string; desk: Desk; leadId: string }
  | { kind: "website"; url: string; leadId: string };

/**
 * Builds the destination for a validated inquiry. When no verified desk exists
 * for the route, falls back to the carrier website instead of producing a
 * broken wa.me link.
 */
export function buildInquiryTarget(input: InquiryInput, leadId: string): InquiryTarget {
  if (input.route.serviceMode === "candidate_inquiry") {
    return buildCandidateInquiryTarget(
      {
        origin: input.route.origin,
        destination: input.route.destination,
        deskId: input.route.deskId ?? "",
        sourcePath: `/routes/${input.route.slug}/`,
        travelDate: input.travelDate,
        phone: input.phone,
        passengers: input.passengers,
      },
      leadId,
    );
  }

  const desk = resolveDesk(input.route);
  if (desk && /^\d{8,15}$/.test(desk.whatsapp)) {
    const message = buildInquiryMessage(input, leadId);
    return {
      kind: "whatsapp",
      url: `https://wa.me/${desk.whatsapp}?text=${encodeURIComponent(message)}`,
      desk,
      leadId,
    };
  }

  const carrier = getCarrier(input.route.carrierIds[0] ?? "");
  return {
    kind: "website",
    url: carrier
      ? withUtm(carrier.website, `${input.route.slug}_inquiry_fallback`, {
          requestCode: leadId,
          originCityId: input.route.origin.id,
          destinationCityId: input.route.destination.id,
        })
      : "/",
    leadId,
  };
}

export type CandidateInquiryInput = {
  origin: City;
  destination: City;
  deskId: string;
  sourcePath: string;
  travelDate: string;
  phone: string;
  passengers: number;
};

function catalogCity(city: City): City | undefined {
  const canonical = citiesById.get(city.id);
  return canonical?.slug === city.slug ? canonical : undefined;
}

function candidateSourcePath(path: string): string {
  return canonicalLandingPath(path) ?? "/routes/";
}

export function buildCandidateInquiryMessage(
  input: CandidateInquiryInput,
  leadId: string,
): string {
  const origin = catalogCity(input.origin);
  const destination = catalogCity(input.destination);
  if (!origin || !destination) throw new Error("Candidate inquiry requires catalog cities");
  const sourcePath = candidateSourcePath(input.sourcePath);
  const lines = [
    "Добрий день! Хочу уточнити можливість поїздки.",
    "",
    `Маршрут: ${origin.name} → ${destination.name}`,
    `Дата: ${formatTravelDate(input.travelDate)}`,
    `Пасажирів: ${input.passengers}`,
    `Телефон: ${input.phone.trim()}`,
    "",
    "Будь ласка, підтвердьте можливість поїздки на цю дату та погодьте місця посадки й висадки, вартість і наявність місць.",
    "Це запит про поїздку, а не бронювання.",
    "Джерело: UARoute",
    `Сторінка: ${absoluteUrl(sourcePath)}`,
    `Код: ${leadId}`,
  ];
  return lines.join("\n");
}

export function buildCandidateInquiryTarget(
  input: CandidateInquiryInput,
  leadId: string,
): InquiryTarget {
  const origin = catalogCity(input.origin);
  const destination = catalogCity(input.destination);
  if (!origin || !destination) throw new Error("Candidate inquiry requires catalog cities");

  // Candidate discovery currently has one explicitly approved operator desk.
  const desk = input.deskId === "koval-de" ? getDesk("koval", input.deskId) : undefined;
  if (desk && /^\d{8,15}$/.test(desk.whatsapp)) {
    const message = buildCandidateInquiryMessage(input, leadId);
    return {
      kind: "whatsapp",
      url: `https://wa.me/${desk.whatsapp}?text=${encodeURIComponent(message)}`,
      desk,
      leadId,
    };
  }

  const carrier = getCarrier("koval");
  return {
    kind: "website",
    url: carrier
      ? withUtm(carrier.website, "candidate_inquiry", {
          requestCode: leadId,
          originCityId: origin.id,
          destinationCityId: destination.id,
        })
      : "/",
    leadId,
  };
}

export function buildBicycleInquiryMessage(leadId?: string): string {
  const lines = [
    "Доброго дня! Хочу уточнити перевезення велосипеда в мікроавтобусі.",
    "",
    "Підкажіть, будь ласка, наявність вільного місця в багажнику на мою дату, вартість та умови перевезення.",
    "Велосипед буде частково розібраний та упакований.",
    "Це запит про поїздку, а не бронювання.",
    "",
    "Джерело: UARoute",
    `Сторінка: ${absoluteUrl("/guides/perevezennya-velosypeda/")}`,
  ];
  if (leadId) {
    lines.push(`Код: ${leadId}`);
  }
  return lines.join("\n");
}

export function buildBicycleInquiryUrl(whatsappNumber: string, leadId?: string): string {
  const message = buildBicycleInquiryMessage(leadId);
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export type ParcelDirection = "ua-de" | "de-ua" | "ua-at" | "at-ua";

export type ParcelInquiryInput = {
  direction: ParcelDirection;
  originPlace: string;
  destinationPlace: string;
  packageCount: number;
  weightOrSize?: string;
  description: string;
};

const parcelDirectionLabels: Record<ParcelDirection, string> = {
  "ua-de": "Україна → Німеччина",
  "de-ua": "Німеччина → Україна",
  "ua-at": "Україна → Австрія",
  "at-ua": "Австрія → Україна",
};

export function resolveParcelDesk(direction: ParcelDirection): Desk | undefined {
  const deskId = direction === "ua-at" || direction === "at-ua" ? "koval-at" : "koval-de";
  return getDesk("koval", deskId);
}

export function buildParcelInquiryMessage(input: ParcelInquiryInput, leadId: string): string {
  const lines = [
    "Добрий день! Хочу уточнити передачу посилки.",
    "",
    `Посилка (${parcelDirectionLabels[input.direction]})`,
    `Звідки: ${input.originPlace.trim()}`,
    `Куди: ${input.destinationPlace.trim()}`,
    `Кількість пакунків: ${input.packageCount}`,
  ];
  if (input.weightOrSize?.trim()) {
    lines.push(`Вага / розміри: ${input.weightOrSize.trim()}`);
  }
  lines.push(
    `Вміст: ${input.description.trim()}`,
    "",
    "Підкажіть, будь ласка, чи зможете прийняти це відправлення, актуальний спосіб передачі та орієнтовну вартість.",
    "Це запит про посилку, а не підтвердження приймання чи доставки.",
    "Джерело: UARoute",
    `Сторінка: ${absoluteUrl("/packages/")}`,
    `Код: ${leadId}`,
  );
  return lines.join("\n");
}

export function buildParcelInquiryUrl(input: ParcelInquiryInput, leadId: string): string {
  const desk = resolveParcelDesk(input.direction);
  if (desk && /^\d{8,15}$/.test(desk.whatsapp)) {
    const message = buildParcelInquiryMessage(input, leadId);
    return `https://wa.me/${desk.whatsapp}?text=${encodeURIComponent(message)}`;
  }
  return "https://www.4k-koval.com/packages";
}

