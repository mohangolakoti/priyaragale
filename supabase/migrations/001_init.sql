-- Priya Raagaalee – A Jamming Session
-- Migration 001: orders, tickets, admins, ticket_serial_seq, next_serial(), indexes, RLS, private tickets bucket

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Tables
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  total_amount INTEGER NOT NULL CHECK (total_amount >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed')),
  cashfree_order_id TEXT UNIQUE,
  cashfree_payment_id TEXT,
  email_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  serial TEXT UNIQUE,
  tier TEXT NOT NULL CHECK (tier IN ('Standard', 'Premium', 'VIP')),
  price INTEGER NOT NULL CHECK (price >= 0),
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 5 AND age <= 100),
  gender TEXT NOT NULL,
  contact TEXT NOT NULL,
  email TEXT NOT NULL,
  song_request TEXT,
  qr_token TEXT UNIQUE NOT NULL,
  pdf_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'valid', 'used')),
  checked_in_at TIMESTAMPTZ,
  checked_in_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admins (
  email TEXT PRIMARY KEY
);

-- 2. Indexes on qr_token, serial, order_id (and helpful query indexes)
CREATE UNIQUE INDEX IF NOT EXISTS tickets_qr_token_idx ON public.tickets (qr_token);
CREATE UNIQUE INDEX IF NOT EXISTS tickets_serial_idx ON public.tickets (serial) WHERE serial IS NOT NULL;
CREATE INDEX IF NOT EXISTS tickets_order_id_idx ON public.tickets (order_id);
CREATE UNIQUE INDEX IF NOT EXISTS admins_email_lower_idx ON public.admins (LOWER(email));
CREATE INDEX IF NOT EXISTS tickets_status_idx ON public.tickets (status);
CREATE INDEX IF NOT EXISTS tickets_tier_idx ON public.tickets (tier);
CREATE INDEX IF NOT EXISTS orders_status_idx ON public.orders (status);
CREATE INDEX IF NOT EXISTS orders_created_at_idx ON public.orders (created_at DESC);

-- 3. Sequence & Serial Function
CREATE SEQUENCE IF NOT EXISTS public.ticket_serial_seq START WITH 1 INCREMENT BY 1;

CREATE OR REPLACE FUNCTION public.next_serial()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN 'PR2027-' || LPAD(nextval('public.ticket_serial_seq')::TEXT, 6, '0');
END;
$$;

-- Atomic order finalization RPC used by the Cashfree webhook
CREATE OR REPLACE FUNCTION public.finalize_paid_order(
  p_order_id UUID,
  p_cashfree_payment_id TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_ticket RECORD;
  v_updated BOOLEAN := FALSE;
BEGIN
  UPDATE public.orders
     SET status = 'paid',
         cashfree_payment_id = COALESCE(p_cashfree_payment_id, cashfree_payment_id)
   WHERE id = p_order_id
     AND status <> 'paid';

  IF FOUND THEN
    v_updated := TRUE;
  END IF;

  FOR v_ticket IN
    SELECT id FROM public.tickets
     WHERE order_id = p_order_id
       AND (serial IS NULL OR status = 'pending')
     ORDER BY created_at ASC, id ASC
     FOR UPDATE
  LOOP
    UPDATE public.tickets
       SET serial = COALESCE(serial, public.next_serial()),
           status = CASE WHEN status = 'pending' THEN 'valid' ELSE status END
     WHERE id = v_ticket.id;
  END LOOP;

  RETURN v_updated;
END;
$$;

-- 4. RLS enabled with NO public policies (all app access uses service role key on server)
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

-- Server-side Supabase clients use service_role; RLS bypass does not replace SQL grants.
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.orders, public.tickets TO service_role;
GRANT SELECT ON TABLE public.admins TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.ticket_serial_seq TO service_role;
GRANT EXECUTE ON FUNCTION public.finalize_paid_order(UUID, TEXT) TO service_role;

-- 5. Private Storage bucket for ticket PDFs
INSERT INTO storage.buckets (id, name, public)
VALUES ('tickets', 'tickets', FALSE)
ON CONFLICT (id) DO NOTHING;

-- After creating your admin user in Supabase Auth, run:
-- INSERT INTO public.admins (email) VALUES ('your-admin@example.com') ON CONFLICT DO NOTHING;
