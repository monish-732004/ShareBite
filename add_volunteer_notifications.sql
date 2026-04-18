-- Add volunteer notification functionality for NGO donation acceptance
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Check if notifications table exists
SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'notifications';

-- Create notifications table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE UTC DEFAULT NOW()
);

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
