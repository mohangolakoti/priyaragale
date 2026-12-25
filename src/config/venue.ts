import { EVENT_INFO } from "@/lib/config";

export interface VenueScheduleItem {
  dateLabel: string;
  time: string;
}

export interface VenueInfoItem {
  icon: "parking" | "clock" | "qr";
  text: string;
}

export const VENUE_CONFIG = {
  eyebrow: "FIND US",
  heading: "The",
  headingAccent: "Venue",
  // TODO: Replace placeholder venue name with the confirmed venue name.
  name: "Venue Name Placeholder",
  // TODO: Replace placeholder address with the confirmed full street address.
  address:
    "Main Road, Cultural District Placeholder, Kakinada, Andhra Pradesh 533001",
  city: EVENT_INFO.location,
  // TODO: The event is 15–17 Jan 2027 — confirm the real day-wise schedule and times.
  // Add up to 3 entries here to display multiple schedule cards automatically.
  schedule: [
    {
      dateLabel: "16 Jan 2027",
      time: "6:00 PM Onwards",
    },
  ] satisfies VenueScheduleItem[],
  infoItems: [
    { icon: "parking", text: "Parking available" },
    { icon: "clock", text: "Gates open 30 minutes before" },
    { icon: "qr", text: "Carry your ticket QR and a valid ID" },
  ] satisfies VenueInfoItem[],
  // TODO: Set Google Maps embed iframe URL once venue is finalized.
  // When empty, the stylized dark map stays visible.
  mapEmbedUrl: "",
  // TODO: Replace with the exact Google Maps directions URL for the venue.
  directionsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    EVENT_INFO.location
  )}`,
} as const;
