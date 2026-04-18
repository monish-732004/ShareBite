-- Debug available donations not showing issue
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Check if donations table exists and has data
SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'donations';

-- Check all donations in the system
SELECT 
  d.id,
  d.institution_id,
  d.food_type,
  d.quantity,
  d.pickup_start,
  d.pickup_end,
  d.expiry_date,
  d.status,
  d.created_at,
  i.name as institution_name
FROM public.donations d
JOIN public.institutions i ON d.institution_id = i.id
ORDER BY d.created_at DESC;

-- Check if any donations have status 'available'
SELECT 
  COUNT(*) as available_count,
  COUNT(*) as total_count
FROM public.donations
WHERE status = 'available';

-- Check if there are any recent donations (last 7 days)
SELECT 
  COUNT(*) as recent_count
FROM public.donations
WHERE created_at >= NOW() - INTERVAL '7 days';

-- Check if there are any accepted donations
SELECT 
  COUNT(*) as accepted_count
FROM public.donations
WHERE status = 'accepted';

-- Check if there are any pending donations
SELECT 
  COUNT(*) as pending_count
FROM public.donations
WHERE status = 'pending';
