-- Create a table for group reservations (8+ people)
CREATE TABLE public.group_reservations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  date DATE NOT NULL,
  meal_type TEXT NOT NULL, -- 'lunch' or 'dinner'
  time_slot TEXT NOT NULL, -- Time range selected
  guests INTEGER NOT NULL CHECK (guests >= 8),
  occasion TEXT,
  arrival_departure_time TEXT,
  allergies TEXT,
  flexibility TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.group_reservations ENABLE ROW LEVEL SECURITY;

-- Create policies for group reservations
CREATE POLICY "Anyone can create group reservations" 
ON public.group_reservations 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Authenticated users can view all group reservations" 
ON public.group_reservations 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can update group reservations" 
ON public.group_reservations 
FOR UPDATE 
USING (true);

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_group_reservations_updated_at
BEFORE UPDATE ON public.group_reservations
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();