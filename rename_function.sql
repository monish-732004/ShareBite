-- Alternative approach: rename function to avoid conflicts
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Drop all existing versions completely
DROP FUNCTION IF EXISTS public.accept_donation_partial CASCADE;

-- Create new function with different name
CREATE FUNCTION public.accept_donation_partial_v2(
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

-- Update function call in types to use new name
-- Note: You'll need to update the TypeScript types and component calls to use 'accept_donation_partial_v2'

-- Verify new function was created
SELECT 
  proname,
  proargnames,
  proargtypes
FROM pg_proc 
WHERE proname LIKE 'accept_donation_partial%';
