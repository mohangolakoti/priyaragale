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
  name: "Urban Play Arena",
  address:
    "RTO Office Rd, beside Akshaya Function Hall, Ranga Rao Nagar, Vakalapudi, Andhra Pradesh 533003",
  city: "Kakinada",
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
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Urban+Play+Arena%2C+RTO+Office+Rd%2C+Vakalapudi%2C+Andhra+Pradesh+533003&output=embed",
  directionsUrl: "https://share.google/yBLsPqjJy1bxqyNHB",
} as const;
