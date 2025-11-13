-- Add gift voucher fields to group_reservations table
ALTER TABLE public.group_reservations
ADD COLUMN has_gift_voucher boolean DEFAULT false,
ADD COLUMN gift_voucher_number text;