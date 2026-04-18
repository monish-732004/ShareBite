-- Debug empty delivery section in dashboard
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Check if donation_acceptances table exists and has data
SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'donation_acceptances';

-- Check all donation acceptances in the system
SELECT 
  da.id,
  da.donation_id,
  da.ngo_id,
  da.accepted_quantity,
  da.accepted_at,
  da.status,
  d.food_type,
  d.quantity as total_quantity,
  i.name as ngo_name,
  ins.name as institution_name
FROM public.donation_acceptances da
JOIN public.donations d ON da.donation_id = d.id
JOIN public.ngos n ON da.ngo_id = n.id
JOIN public.institutions ins ON d.institution_id = ins.id
ORDER BY da.accepted_at DESC;

-- Check if there are any accepted donations
SELECT 
  COUNT(*) as accepted_count,
  COUNT(*) as total_count
FROM public.donation_acceptances
WHERE status = 'accepted';

-- Check if there are any pending deliveries
SELECT 
  COUNT(*) as pending_count
FROM public.donation_acceptances
WHERE status = 'pending';

-- Check if there are any completed deliveries
SELECT 
  COUNT(*) as completed_count
FROM public.donation_acceptances
WHERE status = 'completed';

-- Check if there are any recent acceptances (last 7 days)
SELECT 
  COUNT(*) as recent_count
FROM public.donation_acceptances
WHERE accepted_at >= NOW() - INTERVAL '7 days';
