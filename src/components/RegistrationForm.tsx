"use client";

import { useState } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { load as loadCashfree } from "@cashfreepayments/cashfree-js";
import { ShieldCheck, Plus, Loader2 } from "lucide-react";
import {
  GENDER_OPTIONS,
  MAX_ATTENDEES_PER_ORDER,
  TIER_LIST,
  formatINR,
  tiers,
} from "@/lib/config";
import { calculateOrder } from "@/lib/pricing";
import { z } from "zod";
import { createOrderSchema, type CreateOrderInput } from "@/lib/validation";
import type { TicketTier } from "@/types/database";

type CreateOrderFormValues = z.input<typeof createOrderSchema>;

const DEFAULT_ATTENDEE: CreateOrderInput["attendees"][number] = {
  name: "",
  age: 22,
  gender: "Prefer not to say",
  contact: "",
  email: "",
  song_request: "",
  tier: "Standard",
};

interface RegistrationFormProps {
  initialTier?: TicketTier;
}

export function RegistrationForm({ initialTier }: RegistrationFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrderFormValues, unknown, CreateOrderInput>({
    resolver: zodResolver(createOrderSchema),
    mode: "onTouched",
    defaultValues: {
      attendees: [
        {
          ...DEFAULT_ATTENDEE,
          tier: initialTier ?? DEFAULT_ATTENDEE.tier,
          age: "" as unknown as number,
          gender: "" as unknown as CreateOrderInput["attendees"][number]["gender"],
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "attendees",
  });

  const watchedAttendees = useWatch({ control, name: "attendees" }) ?? [];
  const selectedTiers = watchedAttendees.map(
    (a) => (a?.tier as TicketTier) || "Standard"
  );
  const pricing = calculateOrder(selectedTiers);
  const totalAmount = pricing.total;

  // Gentle nudge when customer has an odd count of a tier with a pair deal
  const pairNudges = pricing.lines
    .filter((line) => line.count % 2 === 1)
    .map((line) => {
      const cfg = tiers[line.tier.toLowerCase() as keyof typeof tiers];
      if (cfg.pairPrice === undefined) return null;
      const savings = cfg.price * 2 - cfg.pairPrice;
      if (savings <= 0) return null;
      return { tier: line.tier, savings };
    })
    .filter((item): item is { tier: TicketTier; savings: number } => item !== null);

  function addAttendee() {
    if (fields.length >= MAX_ATTENDEES_PER_ORDER) return;
    append({
      ...DEFAULT_ATTENDEE,
      age: "" as unknown as number,
      gender: "" as unknown as CreateOrderInput["attendees"][number]["gender"],
    });
  }

  async function onSubmit(payload: CreateOrderInput) {
    setServerError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        error?: string;
        orderId?: string;
        paymentSessionId?: string;
        environment?: "sandbox" | "production";
      };

      if (!response.ok || !data.paymentSessionId || !data.environment) {
        setServerError(data.error || "Could not start payment. Please try again.");
        return;
      }

      const cashfree = await loadCashfree({ mode: data.environment });
      const result = (await cashfree.checkout({
        paymentSessionId: data.paymentSessionId,
        redirectTarget: "_self",
      })) as { error?: { message?: string } } | undefined;

      if (result?.error) {
        setServerError(
          result.error.message ||
            "Payment was cancelled or could not be completed. Please try again."
        );
      }
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-gutter-xl"
      noValidate
    >
      <div className="flex flex-col gap-gutter-lg">
        {fields.map((field, index) => {
          const rowErrors = errors.attendees?.[index];
          const selectedTier = (watchedAttendees[index]?.tier ?? "Standard") as TicketTier;

          return (
            <section
              key={field.id}
              aria-label={`Attendee ${index + 1}`}
              className="rounded-lg border border-amber/60 bg-ivory-50 p-5 sm:p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between border-b border-wine/20 pb-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <h2 className="font-headline text-title-lg text-wine">
                    Attendee {index + 1}
                  </h2>
                  {index === 0 && (
                    <span className="font-body text-xs font-semibold text-wine bg-terracotta/15 border border-terracotta/50 rounded-full px-2.5 py-0.5">
                      Buyer Contact
                    </span>
                  )}
                </div>

                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="font-body text-body-md font-semibold text-rose hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              {/* Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
                <div className="md:col-span-6 flex flex-col gap-1">
                  <label
                    htmlFor={`name-${field.id}`}
                    className="font-body text-body-md font-semibold text-midnight/85"
                  >
                    Full Name *
                  </label>
                  <input
                    id={`name-${field.id}`}
                    type="text"
                    placeholder="Enter full name"
                    {...register(`attendees.${index}.name`)}
                    className="w-full rounded border border-wine/25 bg-ivory-50 px-gutter-md py-2.5 font-body text-body-md text-midnight/85 focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                  />
                  {rowErrors?.name && (
                    <span className="text-xs text-rose">
                      {rowErrors.name.message}
                    </span>
                  )}
                </div>

                <div className="md:col-span-3 flex flex-col gap-1">
                  <label
                    htmlFor={`age-${field.id}`}
                    className="font-body text-body-md font-semibold text-midnight/85"
                  >
                    Age *
                  </label>
                  <input
                    id={`age-${field.id}`}
                    type="number"
                    min={5}
                    max={100}
                    placeholder="Age"
                    {...register(`attendees.${index}.age`, {
                      valueAsNumber: true,
                    })}
                    className="w-full rounded border border-wine/25 bg-ivory-50 px-gutter-md py-2.5 font-body text-body-md text-midnight/85 tabular-nums focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                  />
                  {rowErrors?.age && (
                    <span className="text-xs text-rose">
                      {rowErrors.age.message}
                    </span>
                  )}
                </div>

                <div className="md:col-span-3 flex flex-col gap-1">
                  <label
                    htmlFor={`gender-${field.id}`}
                    className="font-body text-body-md font-semibold text-midnight/85"
                  >
                    Gender *
                  </label>
                  <select
                    id={`gender-${field.id}`}
                    {...register(`attendees.${index}.gender`)}
                    className="w-full rounded border border-wine/25 bg-ivory-50 px-gutter-md py-2.5 font-body text-body-md text-midnight/85 focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                  >
                    <option value="">Select gender</option>
                    {GENDER_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  {rowErrors?.gender && (
                    <span className="text-xs text-rose">
                      {rowErrors.gender.message}
                    </span>
                  )}
                </div>

                <div className="md:col-span-6 flex flex-col gap-1">
                  <label
                    htmlFor={`contact-${field.id}`}
                    className="font-body text-body-md font-semibold text-midnight/85"
                  >
                    Contact Number *
                  </label>
                  <input
                    id={`contact-${field.id}`}
                    type="tel"
                    placeholder="+91 98765 43210"
                    {...register(`attendees.${index}.contact`)}
                    className="w-full rounded border border-wine/25 bg-ivory-50 px-gutter-md py-2.5 font-body text-body-md text-midnight/85 tabular-nums focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                  />
                  {rowErrors?.contact && (
                    <span className="text-xs text-rose">
                      {rowErrors.contact.message}
                    </span>
                  )}
                </div>

                <div className="md:col-span-6 flex flex-col gap-1">
                  <label
                    htmlFor={`email-${field.id}`}
                    className="font-body text-body-md font-semibold text-midnight/85"
                  >
                    Email Address *
                  </label>
                  <input
                    id={`email-${field.id}`}
                    type="email"
                    placeholder="you@example.com"
                    {...register(`attendees.${index}.email`)}
                    className="w-full rounded border border-wine/25 bg-ivory-50 px-gutter-md py-2.5 font-body text-body-md text-midnight/85 focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                  />
                  {rowErrors?.email && (
                    <span className="text-xs text-rose">
                      {rowErrors.email.message}
                    </span>
                  )}
                </div>

                <div className="md:col-span-12 flex flex-col gap-1">
                  <label
                    htmlFor={`song-${field.id}`}
                    className="font-body text-body-md font-semibold text-midnight/85"
                  >
                    Song Recommendation
                  </label>
                  <input
                    id={`song-${field.id}`}
                    type="text"
                    placeholder="Which melody would you love to hear?"
                    {...register(`attendees.${index}.song_request`)}
                    className="w-full rounded border border-wine/25 bg-ivory-50 px-gutter-md py-2.5 font-body text-body-md text-midnight/85 focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                  />
                  {rowErrors?.song_request && (
                    <span className="text-xs text-rose">
                      {rowErrors.song_request.message}
                    </span>
                  )}
                </div>
              </div>

              {/* Ticket Tier Selector */}
              <div className="flex flex-col gap-2 pt-1">
                <span className="font-body text-body-md font-semibold text-midnight/85">
                  Select Ticket Tier *
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                  {TIER_LIST.map((tier) => {
                    const selected = selectedTier === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setValue(`attendees.${index}.tier`, tier.id, {
                            shouldValidate: true,
                          })
                        }
                        className={`rounded-lg p-gutter-md flex flex-col items-center text-center gap-1 transition-colors duration-state-change ${
                          selected
                            ? "border-2 border-amber bg-amber-soft"
                            : "border border-wine/20 bg-ivory-50 hover:border-amber"
                        }`}
                      >
                        <span
                          className={`font-body text-body-md text-midnight/85 ${
                            selected ? "font-bold text-rose" : "font-semibold"
                          }`}
                        >
                          {tier.label}
                        </span>
                        <span className="font-headline text-title-lg text-wine tabular-nums">
                          {formatINR(tier.price)}
                        </span>
                        {tier.pairPrice !== undefined && (
                          <span className="font-body text-[11px] font-semibold text-green-600 leading-snug">
                            Any 2 for {formatINR(tier.pairPrice)}
                          </span>
                        )}
                        <span className="font-body text-xs text-wine/70 leading-snug">
                          {tier.perk}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {rowErrors?.tier && (
                  <span className="text-xs text-rose">
                    {rowErrors.tier.message}
                  </span>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Add another attendee */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <button
          type="button"
          onClick={addAttendee}
          disabled={fields.length >= MAX_ATTENDEES_PER_ORDER}
          className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-transparent text-rose border border-rose px-gutter-lg py-2 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-rose hover:text-ivory disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add another attendee
        </button>

        <span className="font-body text-body-md text-wine/70">
          {fields.length} / {MAX_ATTENDEES_PER_ORDER} attendees
        </span>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 text-rose px-gutter-md py-3 font-body text-body-md"
        >
          {serverError}
        </div>
      )}

      {/* Order Summary */}
      <section
        aria-label="Order Summary"
        className="rounded-lg border border-amber bg-ivory-50 p-5 sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <h2 className="font-headline text-headline-md text-wine border-b border-wine/20 pb-gutter-sm">
          Order Summary
        </h2>

        <ul className="flex flex-col gap-gutter-sm">
          {pricing.lines.map((line) => (
            <li
              key={line.tier}
              className="flex items-center justify-between font-body text-body-md text-midnight/85"
            >
              <span>
                {line.tier} × {line.count}
              </span>
              <span className="font-semibold tabular-nums">
                {formatINR(line.amount)}
              </span>
            </li>
          ))}
        </ul>

        {pairNudges.length > 0 && (
          <div className="rounded border border-terracotta/50 bg-terracotta/10 px-gutter-md py-2 flex flex-col gap-1">
            {pairNudges.map((nudge) => (
              <p
                key={nudge.tier}
                className="font-body text-xs font-semibold text-wine"
              >
                Add 1 more {nudge.tier} ticket and save {formatINR(nudge.savings)}
              </p>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-wine/20 pt-gutter-md font-body text-body-md">
          <div className="flex items-center justify-between text-midnight/85">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatINR(pricing.subtotal)}</span>
          </div>

          {pricing.discount > 0 && (
            <div className="flex items-center justify-between text-green-600 font-semibold">
              <span>Pair discount</span>
              <span className="tabular-nums">−{formatINR(pricing.discount)}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-rose">
            <span>Platform fee</span>
            <span className="tabular-nums">{formatINR(pricing.platformFee)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-wine/20 pt-gutter-md">
          <span className="font-headline text-title-lg font-bold text-wine">
            Total
          </span>
          <span className="font-headline text-headline-md font-bold text-wine tabular-nums">
            {formatINR(totalAmount)}
          </span>
        </div>

        <div className="flex items-center justify-center gap-gutter-sm rounded bg-ivory px-gutter-md py-2.5 border border-wine/20 text-wine/70">
          <ShieldCheck className="w-5 h-5 text-amber" aria-hidden="true" />
          <span className="font-body text-body-md">
            Secured by Cashfree • UPI and cards accepted
          </span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-rose text-ivory border border-rose px-gutter-xl py-3.5 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-wine shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting && (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          )}
          {isSubmitting ? "Processing..." : `Pay ${formatINR(totalAmount)}`}
        </button>

        <p className="font-body text-xs text-wine/70 text-center">
          All ticket PDFs will be emailed to Attendee 1 after payment confirmation.
        </p>
      </section>
    </form>
  );
}
