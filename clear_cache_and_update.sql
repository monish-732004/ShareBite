-- Clear PostgreSQL cache and update function calls
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Clear function cache by forcing a reload
DISCARD PLANS;

-- Drop all conflicting functions
DROP FUNCTION IF EXISTS public.accept_donation_partial CASCADE;
DROP FUNCTION IF EXISTS public.accept_donation_partial_v2 CASCADE;

-- Create clean function with original name
CREATE FUNCTION public.accept_donation_partial(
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

-- Verify function was created
SELECT 
  proname,
  proargnames,
  proargtypes
FROM pg_proc 
WHERE proname = 'accept_donation_partial';

-- Update TypeScript types to match
-- Note: Run the TypeScript update separately
