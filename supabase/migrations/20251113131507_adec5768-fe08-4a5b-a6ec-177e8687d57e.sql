-- Add gift voucher fields to reservations table
ALTER TABLE public.reservations
ADD COLUMN has_gift_voucher boolean DEFAULT false,
ADD COLUMN gift_voucher_number text;