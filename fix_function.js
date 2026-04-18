// Run this script with: node fix_function.js
const { createClient } = require('@supabase/supabase-js');

// Your project details from .env
const supabaseUrl = 'https://xfhyenhdmrypenoyrper.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhmaHllbmhkbXJ5cGVub3lycGVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU5MjE5MDgsImV4cCI6MjA5MTQ5NzkwOH0.mnugpPSVbjEkwuDaIlYVOSs3UughtSgMEom6WHKaMvc';

const supabase = createClient(supabaseUrl, supabaseKey);

// SQL to create the function
const createFunctionSQL = `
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
  donation_row public.donations%ROWTYPE;
  acceptance_row public.donation_acceptances%ROWTYPE;
BEGIN
  IF _accepted_quantity IS NULL OR _accepted_quantity <= 0 THEN
    RAISE EXCEPTION 'Accepted quantity must be greater than zero';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.ngos
    WHERE id = _ngo_id
      AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized NGO action';
  END IF;

  SELECT *
  INTO donation_row
  FROM public.donations
  WHERE id = _donation_id
  FOR UPDATE;

  IF donation_row.id IS NULL THEN
    RAISE EXCEPTION 'Donation not found';
  END IF;

  IF donation_row.status IN ('delivered', 'expired') THEN
    RAISE EXCEPTION 'Donation is no longer available';
  END IF;

  IF donation_row.remaining_quantity < _accepted_quantity THEN
    RAISE EXCEPTION 'Accepted quantity exceeds remaining quantity';
  END IF;

  INSERT INTO public.donation_acceptances (
    donation_id,
    ngo_id,
    quantity_accepted,
    status
  )
  VALUES (
    _donation_id,
    _ngo_id,
    _accepted_quantity,
    'accepted'
  )
  RETURNING *
  INTO acceptance_row;

  UPDATE public.donations
  SET remaining_quantity = remaining_quantity - _accepted_quantity
  WHERE id = _donation_id;

  PERFORM public.recompute_donation_status(_donation_id);

  RETURN acceptance_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.accept_donation_partial(INTEGER, UUID, UUID) TO authenticated;
`;

async function createFunction() {
  try {
    console.log('Creating accept_donation_partial function...');
    
    // Use the RPC endpoint to execute SQL
    const { data, error } = await supabase.rpc('exec_sql', { sql: createFunctionSQL });
    
    if (error) {
      console.error('Error creating function:', error);
      return;
    }
    
    console.log('Function created successfully!');
    console.log('You can now use accept_donation_partial in your API calls.');
    
  } catch (err) {
    console.error('Error:', err);
  }
}

createFunction();
