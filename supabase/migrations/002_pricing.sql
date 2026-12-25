-- Priya Raagaalee – A Jamming Session
-- Migration 002: Add pricing breakdown columns to public.orders

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS subtotal INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS platform_fee INTEGER NOT NULL DEFAULT 0;

-- Backfill existing rows (preserve historical total_amount with no discount or platform fee)
UPDATE public.orders
   SET subtotal = total_amount,
       discount = 0,
       platform_fee = 0
 WHERE subtotal = 0
   AND discount = 0
   AND platform_fee = 0
   AND total_amount <> 0;
