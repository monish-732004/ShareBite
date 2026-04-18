-- Fix for PostgREST schema cache and function definition
-- Execute this entire script in your Supabase SQL Editor

-- 1. Drop the function to start clean
DROP FUNCTION IF EXISTS public.accept_donation_partial(_donation_id UUID, _ngo_id UUID, _accepted_quantity INTEGER) CASCADE;
DROP FUNCTION IF EXISTS public.accept_donation_partial(_accepted_quantity INTEGER, _donation_id UUID, _ngo_id UUID) CASCADE;

-- 2. Recreate using minimal PL/pgSQL
CREATE OR REPLACE FUNCTION public.accept_donation_partial(
  _accepted_quantity INTEGER,
  _donation_id UUID,
  _ngo_id UUID
)
RETURNS public.donation_acceptances
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _acceptance public.donation_acceptances;
BEGIN
  IF _accepted_quantity IS NULL OR _accepted_quantity <= 0 THEN
    RAISE EXCEPTION 'Accepted quantity must be greater than zero';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.ngos WHERE id = _ngo_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized NGO action';
  END IF;

  -- Atomically update donation without any INTO variable
  UPDATE public.donations
  SET remaining_quantity = remaining_quantity - _accepted_quantity
  WHERE id = _donation_id
    AND status NOT IN ('delivered', 'expired')
    AND remaining_quantity >= _accepted_quantity;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Donation not found, unavailable, or requested quantity exceeds remaining quantity';
  END IF;

  PERFORM public.recompute_donation_status(_donation_id);

  -- Insert and assign to variable using standard syntax
  INSERT INTO public.donation_acceptances (
    donation_id, ngo_id, quantity_accepted, status
  )
  VALUES (
    _donation_id, _ngo_id, _accepted_quantity, 'accepted'
  )
  RETURNING * INTO _acceptance;

  RETURN _acceptance;
END;
$$;

-- Grant execution
GRANT EXECUTE ON FUNCTION public.accept_donation_partial(INTEGER, UUID, UUID) TO authenticated;

-- Force PostgREST cache reload
NOTIFY pgrst, 'reload schema';
