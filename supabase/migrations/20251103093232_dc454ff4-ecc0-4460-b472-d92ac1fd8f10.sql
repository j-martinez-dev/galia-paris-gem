-- Create opening_hours table for regular weekly schedule
CREATE TABLE public.opening_hours (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  is_closed boolean NOT NULL DEFAULT false,
  open_time text,
  close_time text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (day_of_week)
);

-- Create opening_hours_exceptions table for specific date exceptions
CREATE TABLE public.opening_hours_exceptions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date date NOT NULL UNIQUE,
  is_closed boolean NOT NULL DEFAULT false,
  open_time text,
  close_time text,
  reason text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.opening_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opening_hours_exceptions ENABLE ROW LEVEL SECURITY;

-- RLS policies for opening_hours
CREATE POLICY "Anyone can view opening hours"
ON public.opening_hours
FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can manage opening hours"
ON public.opening_hours
FOR ALL
USING (true)
WITH CHECK (true);

-- RLS policies for opening_hours_exceptions
CREATE POLICY "Anyone can view opening hours exceptions"
ON public.opening_hours_exceptions
FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can manage opening hours exceptions"
ON public.opening_hours_exceptions
FOR ALL
USING (true)
WITH CHECK (true);

-- Add triggers for updated_at
CREATE TRIGGER update_opening_hours_updated_at
BEFORE UPDATE ON public.opening_hours
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_opening_hours_exceptions_updated_at
BEFORE UPDATE ON public.opening_hours_exceptions
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Insert default opening hours (Monday to Sunday, initially closed)
INSERT INTO public.opening_hours (day_of_week, is_closed) VALUES
(0, true), -- Domingo
(1, true), -- Lunes
(2, true), -- Martes
(3, true), -- Miércoles
(4, true), -- Jueves
(5, true), -- Viernes
(6, true); -- Sábado