-- Remove test emails and set up real email accounts
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Step 1: Remove test users and all their data
DELETE FROM public.ngos WHERE user_id IN (
  SELECT id FROM auth.users 
  WHERE email IN ('monishspeaks@gmail.com', 'kanaspeaks@gmail.com')
);

DELETE FROM public.institutions WHERE user_id IN (
  SELECT id FROM auth.users 
  WHERE email IN ('monishspeaks@gmail.com', 'kanaspeaks@gmail.com')
);

DELETE FROM public.user_roles WHERE user_id IN (
  SELECT id FROM auth.users 
  WHERE email IN ('monishspeaks@gmail.com', 'kanaspeaks@gmail.com')
);

DELETE FROM auth.users 
WHERE email IN ('monishspeaks@gmail.com', 'kanaspeaks@gmail.com');

-- Step 2: Note about real email accounts
-- The real email accounts need to be created through the registration process:
-- 1. Register warden.sannasia.ktr@srmist.edu.in for Institution Dashboard
-- 2. Register tnvha1971@gmail.com for NGO Dashboard

-- Step 3: Check current users after cleanup
SELECT 
  id, 
  email, 
  email_confirmed_at, 
  created_at 
FROM auth.users 
ORDER BY created_at DESC;

-- Step 4: Check if any role data remains
SELECT 
  u.id, 
  u.email, 
  ur.role,
  i.institution_name,
  n.ngo_name
FROM auth.users u
LEFT JOIN public.user_roles ur ON u.id = ur.user_id
LEFT JOIN public.institutions i ON u.id = i.user_id
LEFT JOIN public.ngos n ON u.id = n.user_id
ORDER BY u.created_at DESC;
