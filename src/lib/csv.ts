import type { TicketRow, TicketWithOrder } from "@/types/database";

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  // Protect against CSV formula injection in spreadsheet apps
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function serializeTicketsToCsv(tickets: Array<TicketRow | TicketWithOrder>): string {
  const headers = [
    "Serial",
    "Name",
    "Age",
    "Gender",
    "Contact",
    "Email",
    "Tier",
    "Price (INR)",
    "Song Request",
    "Status",
    "Checked In At",
    "Checked In By",
    "Order ID",
    "Order total",
    "Created At",
  ];

  const rows = tickets.map((t) => {
    const orderTotal = "orders" in t ? t.orders?.total_amount ?? "" : "";
    return [
      t.serial ?? "Pending",
      t.name,
      t.age,
      t.gender,
      t.contact,
      t.email,
      t.tier,
      t.price,
      t.song_request ?? "",
      t.status,
      t.checked_in_at ?? "",
      t.checked_in_by ?? "",
      t.order_id,
      orderTotal,
      t.created_at,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  return [headers.join(","), ...rows].join("\r\n");
}
