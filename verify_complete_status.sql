-- Complete verification of all ShareBite fixes
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Check if NGO user has volunteer role (should be ngo)
SELECT 
  u.id,
  u.email,
  ur.role,
  ur.created_at as role_updated_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'monishspeaks@gmail.com';

-- Check if institution user has institution role (should be institution)  
SELECT 
  u.id,
  u.email,
  ur.role,
  ur.created_at as role_updated_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'warden.sannasic.ktr@srmist.edu.in';

-- Check if accept_donation_partial function exists with correct signature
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

-- Check if user_roles table has updated_at column
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_roles' AND column_name = 'updated_at';

-- Summary of what should be working
-- Institution user should have 'institution' role
-- NGO user should have 'ngo' role
-- accept_donation_partial function should exist with correct signature
-- Both users should be able to login without email confirmation issues
