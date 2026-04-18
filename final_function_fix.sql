-- Final fix for accept_donation_partial function
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- First, completely drop the function with specific signature
DROP FUNCTION IF EXISTS public.accept_donation_partial(_donation_id UUID, _ngo_id UUID, _accepted_quantity INTEGER) CASCADE;

-- Recreate with clean, single definition
CREATE FUNCTION public.accept_donation_partial(
  _donation_id UUID,
  _ngo_id UUID,
  _accepted_quantity INTEGER
)
RETURNS public.donation_acceptances
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result public.donation_acceptances%ROWTYPE;
BEGIN
  INSERT INTO public.donation_acceptances (
    donation_id,
    ngo_id,
    accepted_quantity,
    accepted_at
  ) VALUES (
    _donation_id,
    _ngo_id,
    _accepted_quantity,
    NOW()
  );
  
  SELECT * INTO result FROM public.donation_acceptances 
  WHERE donation_id = _donation_id AND ngo_id = _ngo_id 
  ORDER BY accepted_at DESC LIMIT 1;
  
  RETURN result;
END;
$$;

-- Verify the function was created correctly
SELECT 
  proname,
  proargnames,
  proargtypes
FROM pg_proc 
WHERE proname = 'accept_donation_partial';
