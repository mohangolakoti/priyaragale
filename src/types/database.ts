export type OrderStatus = "pending" | "paid" | "failed";
export type TicketStatus = "pending" | "valid" | "used";
export type TicketTier = "Standard" | "Premium" | "VIP";

export interface OrderRow {
  id: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  subtotal: number;
  discount: number;
  platform_fee: number;
  total_amount: number;
  status: OrderStatus;
  cashfree_order_id: string | null;
  cashfree_payment_id: string | null;
  email_sent_at?: string | null;
  created_at: string;
}

export interface TicketRow {
  id: string;
  order_id: string;
  serial: string | null;
  tier: TicketTier;
  price: number;
  name: string;
  age: number;
  gender: string;
  contact: string;
  email: string;
  song_request: string | null;
  qr_token: string;
  pdf_path: string | null;
  status: TicketStatus;
  checked_in_at: string | null;
  checked_in_by: string | null;
  created_at: string;
}

export interface AdminRow {
  email: string;
}

export interface TicketWithOrder extends TicketRow {
  orders?: {
    id: string;
    buyer_name: string;
    buyer_email: string;
    status: OrderStatus;
    total_amount: number;
    created_at: string;
  } | null;
}

export interface AdminStats {
  totalTickets: number;
  revenue: number;
  platformFees: number;
  checkedIn: number;
  remaining: number;
}
