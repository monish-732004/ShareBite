ALTER TABLE public.assignments
ADD COLUMN IF NOT EXISTS donation_id UUID REFERENCES public.donations(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS ngo_id UUID REFERENCES public.ngos(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS accepted_quantity INTEGER CHECK (accepted_quantity > 0);

UPDATE public.assignments AS a
SET
  donation_id = da.donation_id,
  ngo_id = da.ngo_id,
  accepted_quantity = da.quantity_accepted
FROM public.donation_acceptances AS da
WHERE a.acceptance_id = da.id
  AND (
    a.donation_id IS NULL
    OR a.ngo_id IS NULL
    OR a.accepted_quantity IS NULL
  );

CREATE OR REPLACE FUNCTION public.recompute_donation_status(_donation_id UUID)
RETURNS public.donation_status
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_remaining INTEGER;
  has_picked_up BOOLEAN;
  has_assigned BOOLEAN;
  has_accepted BOOLEAN;
  has_any_acceptances BOOLEAN;
  has_non_delivered BOOLEAN;
  next_status public.donation_status;
BEGIN
  SELECT remaining_quantity
  INTO current_remaining
  FROM public.donations
  WHERE id = _donation_id;

  IF current_remaining IS NULL THEN
    RAISE EXCEPTION 'Donation not found';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.donation_acceptances
    WHERE donation_id = _donation_id
  )
  INTO has_any_acceptances;

  SELECT EXISTS (
    SELECT 1
    FROM public.donation_acceptances
    WHERE donation_id = _donation_id
      AND status = 'picked_up'
  )
  INTO has_picked_up;

  SELECT EXISTS (
    SELECT 1
    FROM public.donation_acceptances
    WHERE donation_id = _donation_id
      AND status = 'assigned'
  )
  INTO has_assigned;

  SELECT EXISTS (
    SELECT 1
    FROM public.donation_acceptances
    WHERE donation_id = _donation_id
      AND status = 'accepted'
  )
  INTO has_accepted;

  SELECT EXISTS (
    SELECT 1
    FROM public.donation_acceptances
    WHERE donation_id = _donation_id
      AND status <> 'delivered'
  )
  INTO has_non_delivered;

  IF has_picked_up THEN
    next_status := 'picked_up';
  ELSIF has_assigned THEN
    next_status := 'assigned';
  ELSIF has_accepted OR (has_any_acceptances AND current_remaining > 0) THEN
    next_status := 'accepted';
  ELSIF has_any_acceptances AND current_remaining = 0 AND NOT has_non_delivered THEN
    next_status := 'delivered';
  ELSE
    next_status := 'pending';
  END IF;

  UPDATE public.donations
  SET status = next_status
  WHERE id = _donation_id;

  RETURN next_status;
END;
$$;

CREATE OR REPLACE FUNCTION public.accept_donation_partial(
  _donation_id UUID,
  _ngo_id UUID,
  _accepted_quantity INTEGER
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

CREATE OR REPLACE FUNCTION public.volunteer_accept_delivery(
  _acceptance_id UUID,
  _volunteer_id UUID
)
RETURNS public.assignments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  acceptance_row public.donation_acceptances%ROWTYPE;
  assignment_row public.assignments%ROWTYPE;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.volunteers
    WHERE id = _volunteer_id
      AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized volunteer action';
  END IF;

  SELECT *
  INTO acceptance_row
  FROM public.donation_acceptances
  WHERE id = _acceptance_id
  FOR UPDATE;

  IF acceptance_row.id IS NULL THEN
    RAISE EXCEPTION 'Acceptance not found';
  END IF;

  IF acceptance_row.status <> 'accepted' THEN
    RAISE EXCEPTION 'Delivery is no longer available';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.assignments
    WHERE acceptance_id = _acceptance_id
  ) THEN
    RAISE EXCEPTION 'Delivery is already assigned';
  END IF;

  INSERT INTO public.assignments (
    acceptance_id,
    donation_id,
    ngo_id,
    volunteer_id,
    accepted_quantity,
    status
  )
  VALUES (
    acceptance_row.id,
    acceptance_row.donation_id,
    acceptance_row.ngo_id,
    _volunteer_id,
    acceptance_row.quantity_accepted,
    'assigned'
  )
  RETURNING *
  INTO assignment_row;

  UPDATE public.donation_acceptances
  SET status = 'assigned'
  WHERE id = _acceptance_id;

  PERFORM public.recompute_donation_status(acceptance_row.donation_id);

  RETURN assignment_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_delivery_assignment_status(
  _assignment_id UUID,
  _next_status public.donation_status
)
RETURNS public.assignments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  assignment_row public.assignments%ROWTYPE;
BEGIN
  IF _next_status NOT IN ('picked_up', 'delivered') THEN
    RAISE EXCEPTION 'Unsupported delivery status';
  END IF;

  SELECT *
  INTO assignment_row
  FROM public.assignments
  WHERE id = _assignment_id
  FOR UPDATE;

  IF assignment_row.id IS NULL THEN
    RAISE EXCEPTION 'Assignment not found';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.volunteers
    WHERE id = assignment_row.volunteer_id
      AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized assignment update';
  END IF;

  IF _next_status = 'picked_up' AND assignment_row.status <> 'assigned' THEN
    RAISE EXCEPTION 'Only assigned deliveries can be picked up';
  END IF;

  IF _next_status = 'delivered' AND assignment_row.status <> 'picked_up' THEN
    RAISE EXCEPTION 'Only picked up deliveries can be delivered';
  END IF;

  UPDATE public.assignments
  SET
    status = _next_status,
    picked_up_at = CASE
      WHEN _next_status = 'picked_up' THEN now()
      ELSE picked_up_at
    END,
    delivered_at = CASE
      WHEN _next_status = 'delivered' THEN now()
      ELSE delivered_at
    END
  WHERE id = _assignment_id
  RETURNING *
  INTO assignment_row;

  UPDATE public.donation_acceptances
  SET status = _next_status
  WHERE id = assignment_row.acceptance_id;

  PERFORM public.recompute_donation_status(assignment_row.donation_id);

  RETURN assignment_row;
END;
$$;

DROP POLICY IF EXISTS "NGOs can create assignments" ON public.assignments;

CREATE POLICY "Volunteers can create own assignments" ON public.assignments
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.volunteers
    WHERE id = assignments.volunteer_id
      AND user_id = auth.uid()
  )
);

GRANT EXECUTE ON FUNCTION public.recompute_donation_status(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.accept_donation_partial(UUID, UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.volunteer_accept_delivery(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_delivery_assignment_status(UUID, public.donation_status) TO authenticated;
