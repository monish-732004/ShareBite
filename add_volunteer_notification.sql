-- Add volunteer notification functionality for NGO donation acceptance
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Check current notification system
SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'notifications';

-- Add notification for volunteers when NGO accepts donation
INSERT INTO public.notifications (
  user_id,
  title,
  message,
  created_at
)
SELECT 
  v.user_id,
  'New Donation Available',
  'A new donation is available for pickup. Please check your dashboard.',
  NOW()
FROM public.volunteers v
JOIN auth.users u ON v.user_id = u.id
WHERE u.email != 'monishspeaks@gmail.com';

-- Verify notification was added
SELECT 
  COUNT(*) as notification_count,
  COUNT(*) as volunteer_count
FROM public.notifications n
JOIN auth.users u ON n.user_id = u.id
WHERE n.title = 'New Donation Available';
