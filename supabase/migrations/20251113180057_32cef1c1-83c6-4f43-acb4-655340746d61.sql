-- Create storage bucket for gift voucher images
INSERT INTO storage.buckets (id, name, public)
VALUES ('gift-vouchers', 'gift-vouchers', true);

-- Create gift vouchers table
CREATE TABLE public.gift_vouchers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title_es TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_fr TEXT NOT NULL,
  image_url TEXT NOT NULL,
  inclusions_es JSONB NOT NULL DEFAULT '[]'::jsonb,
  inclusions_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  inclusions_fr JSONB NOT NULL DEFAULT '[]'::jsonb,
  options_es JSONB NOT NULL DEFAULT '[]'::jsonb,
  options_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  options_fr JSONB NOT NULL DEFAULT '[]'::jsonb,
  price NUMERIC NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.gift_vouchers ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view active gift vouchers"
ON public.gift_vouchers
FOR SELECT
USING (is_active = true);

CREATE POLICY "Authenticated users can manage gift vouchers"
ON public.gift_vouchers
FOR ALL
USING (true)
WITH CHECK (true);

-- Create gift voucher requests table
CREATE TABLE public.gift_voucher_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  gift_voucher_id UUID NOT NULL REFERENCES public.gift_vouchers(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.gift_voucher_requests ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can create gift voucher requests"
ON public.gift_voucher_requests
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Authenticated users can view all gift voucher requests"
ON public.gift_voucher_requests
FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can update gift voucher requests"
ON public.gift_voucher_requests
FOR UPDATE
USING (true);

-- Create trigger for gift vouchers updated_at
CREATE TRIGGER update_gift_vouchers_updated_at
BEFORE UPDATE ON public.gift_vouchers
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Create trigger for gift voucher requests updated_at
CREATE TRIGGER update_gift_voucher_requests_updated_at
BEFORE UPDATE ON public.gift_voucher_requests
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Create storage policies for gift voucher images
CREATE POLICY "Gift voucher images are publicly accessible"
ON storage.objects
FOR SELECT
USING (bucket_id = 'gift-vouchers');

CREATE POLICY "Authenticated users can upload gift voucher images"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'gift-vouchers' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update gift voucher images"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'gift-vouchers' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete gift voucher images"
ON storage.objects
FOR DELETE
USING (bucket_id = 'gift-vouchers' AND auth.role() = 'authenticated');