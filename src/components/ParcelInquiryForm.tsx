"use client";

import { useState, type FormEvent } from "react";

import { WhatsAppIcon } from "@/components/brand/WhatsAppIcon";
import { track } from "@/lib/analytics";
import { buildParcelInquiryUrl, createLeadId, type ParcelDirection } from "@/lib/whatsapp";

const directionOptions: { value: ParcelDirection; label: string; originHint: string; destinationHint: string }[] = [
  {
    value: "ua-de",
    label: "Україна → Німеччина",
    originHint: "Наприклад: Івано-Франківськ або відділення Нової пошти",
    destinationHint: "Наприклад: Ганновер або Целле",
  },
  {
    value: "de-ua",
    label: "Німеччина → Україна",
    originHint: "Наприклад: Ганновер, Целле або Вольфсбург",
    destinationHint: "Наприклад: Львів або Нова пошта по Україні",
  },
  {
    value: "ua-at",
    label: "Україна → Австрія",
    originHint: "Наприклад: Львів або відділення Нової пошти",
    destinationHint: "Наприклад: Відень або Грац",
  },
  {
    value: "at-ua",
    label: "Австрія → Україна",
    originHint: "Наприклад: Відень або Лінц",
    destinationHint: "Наприклад: Івано-Франківськ або Нова пошта",
  },
];

type FormErrors = {
  originPlace?: string;
  destinationPlace?: string;
  description?: string;
};

export function ParcelInquiryForm() {
  const [direction, setDirection] = useState<ParcelDirection>("ua-de");
  const [originPlace, setOriginPlace] = useState("");
  const [destinationPlace, setDestinationPlace] = useState("");
  const [packageCount, setPackageCount] = useState(1);
  const [weightOrSize, setWeightOrSize] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const activeDirection = directionOptions.find((item) => item.value === direction) ?? directionOptions[0];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    if (originPlace.trim().length < 2) {
      nextErrors.originPlace = "Укажіть місто або місцевість відправлення.";
    }
    if (destinationPlace.trim().length < 2) {
      nextErrors.destinationPlace = "Укажіть місто або місцевість отримання.";
    }
    if (description.trim().length < 3) {
      nextErrors.description = "Коротко опишіть вміст посилки.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    track("parcel_inquiry_click", {
      direction,
      ctaLocation: "parcel_form",
      targetPath: "/packages/",
    });
    const targetUrl = buildParcelInquiryUrl(
      {
        direction,
        originPlace,
        destinationPlace,
        packageCount,
        weightOrSize,
        description,
      },
      createLeadId(),
    );
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="min-w-0 border border-border-strong border-t-4 border-t-primary bg-card p-5 sm:p-6 shadow-[var(--shadow-lifted)] [overflow-wrap:anywhere]">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
        Підготовка звернення · Посилка
      </p>
      <h2 className="mt-2 type-h2 text-foreground">Уточнити передачу посилки</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Опишіть відправлення без адреси чи номерів документів — відкриється WhatsApp із готовим
        повідомленням для перевізника. Сайт нічого не зберігає і не оформлює передоплату.
      </p>

      <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="parcel-direction" className="block text-sm font-medium text-foreground">
            Напрямок
          </label>
          <select
            id="parcel-direction"
            value={direction}
            onChange={(event) => setDirection(event.target.value as ParcelDirection)}
            className="field-rule search-field mt-1.5 min-h-11 w-full border-border-strong"
          >
            {directionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="parcel-origin" className="block text-sm font-medium text-foreground">
            Звідки (місто або місцевість)
          </label>
          <input
            id="parcel-origin"
            type="text"
            maxLength={80}
            value={originPlace}
            placeholder={activeDirection.originHint}
            aria-invalid={Boolean(errors.originPlace)}
            aria-describedby={errors.originPlace ? "parcel-origin-error" : undefined}
            onChange={(event) => {
              setOriginPlace(event.target.value);
              if (errors.originPlace) setErrors((prev) => ({ ...prev, originPlace: undefined }));
            }}
            className="field-rule search-field mt-1.5 min-h-11 w-full border-border-strong"
          />
          {errors.originPlace ? (
            <p id="parcel-origin-error" className="mt-1.5 text-sm text-destructive">
              {errors.originPlace}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="parcel-destination" className="block text-sm font-medium text-foreground">
            Куди (місто або місцевість)
          </label>
          <input
            id="parcel-destination"
            type="text"
            maxLength={80}
            value={destinationPlace}
            placeholder={activeDirection.destinationHint}
            aria-invalid={Boolean(errors.destinationPlace)}
            aria-describedby={errors.destinationPlace ? "parcel-destination-error" : undefined}
            onChange={(event) => {
              setDestinationPlace(event.target.value);
              if (errors.destinationPlace) setErrors((prev) => ({ ...prev, destinationPlace: undefined }));
            }}
            className="field-rule search-field mt-1.5 min-h-11 w-full border-border-strong"
          />
          {errors.destinationPlace ? (
            <p id="parcel-destination-error" className="mt-1.5 text-sm text-destructive">
              {errors.destinationPlace}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="parcel-count" className="block text-sm font-medium text-foreground">
              Кількість пакунків
            </label>
            <select
              id="parcel-count"
              value={packageCount}
              onChange={(event) => setPackageCount(Number(event.target.value))}
              className="field-rule search-field mt-1.5 min-h-11 w-full border-border-strong"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="parcel-weight" className="block text-sm font-medium text-foreground">
              Вага або розміри (за бажанням)
            </label>
            <input
              id="parcel-weight"
              type="text"
              maxLength={60}
              value={weightOrSize}
              placeholder="Наприклад: ~10 кг, 50×40×30 см"
              onChange={(event) => setWeightOrSize(event.target.value)}
              className="field-rule search-field mt-1.5 min-h-11 w-full border-border-strong"
            />
          </div>
        </div>

        <div>
          <label htmlFor="parcel-description" className="block text-sm font-medium text-foreground">
            Короткий опис вмісту
          </label>
          <textarea
            id="parcel-description"
            rows={3}
            maxLength={200}
            value={description}
            placeholder="Наприклад: особисті речі, коробка або велосипед. Не вводьте точні адреси чи номери документів."
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "parcel-description-error" : undefined}
            onChange={(event) => {
              setDescription(event.target.value);
              if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
            }}
            className="field-rule mt-1.5 min-h-24 w-full border border-border-strong bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground"
          />
          {errors.description ? (
            <p id="parcel-description-error" className="mt-1.5 text-sm text-destructive">
              {errors.description}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-primary px-6 type-button text-base text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <WhatsAppIcon />
          Уточнити посилку в WhatsApp
        </button>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Перехід у WhatsApp не підтверджує приймання або доставку — перевізник оцінить вміст, спосіб
          передачі та вартість індивідуально. Якщо вже спілкуєтеся у Viber, надішліть ці самі дані туди.
        </p>

        <div className="border-t border-border pt-3">
          <a
            href="https://www.4k-koval.com/packages"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-sm font-medium text-primary link-underline"
          >
            Інформація про посилки на сайті перевізника ↗
          </a>
        </div>
      </form>
    </div>
  );
}
