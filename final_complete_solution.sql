-- Complete solution for ShareBite authentication and database issues
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Step 1: Check current state of all users and roles
SELECT 
  u.id,
  u.email,
  ur.role,
  ur.created_at as role_updated_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
ORDER BY u.created_at DESC;

-- Step 2: Fix NGO user to have ngo role (if still volunteer)
UPDATE public.user_roles 
SET role = 'ngo'::public.app_role,
  updated_at = NOW()
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'monishspeaks@gmail.com'
);

-- Step 3: Fix institution user to have institution role (if not correct)
UPDATE public.user_roles 
SET role = 'institution'::public.app_role,
  updated_at = NOW()
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'warden.sannasic.ktr@srmist.edu.in'
);

-- Step 4: Verify all fixes are applied
-- Check NGO user
SELECT 
  u.id,
  u.email,
  ur.role,
  ur.created_at as role_updated_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'monishspeaks@gmail.com';

-- Check institution user
SELECT 
  u.id,
  u.email,
  ur.role,
  ur.created_at as role_updated_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'warden.sannasic.ktr@srmist.edu.in';

-- Check if accept_donation_partial function exists and has correct signature
SELECT 
  proname,
  proargnames,
  proargtypes
FROM pg_proc 
WHERE proname = 'accept_donation_partial';

-- Check if donation_acceptances table exists
SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'donation_acceptances';
