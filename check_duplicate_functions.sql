-- Check for duplicate function definitions causing signature conflict
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Check all accept_donation_partial function definitions
SELECT 
  proname,
  proargnames,
  proargtypes,
  prosrc
FROM pg_proc 
WHERE proname = 'accept_donation_partial'
ORDER BY proname;

-- Drop all existing versions to clean up
DROP FUNCTION IF EXISTS public.accept_donation_partial(_donation_id UUID, _ngo_id UUID, _accepted_quantity INTEGER);

-- Recreate with single consistent definition
CREATE OR REPLACE FUNCTION public.accept_donation_partial(
  _donation_id UUID,
  _ngo_id UUID,
  _accepted_quantity INTEGER
)
RETURNS public.donation_acceptances
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
  )
  RETURNING *;
END;
$$;
