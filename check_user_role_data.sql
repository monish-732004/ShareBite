-- Check if user role data exists for the new user
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Check user and their role data
SELECT 
  u.id, 
  u.email, 
  u.email_confirmed_at, 
  u.created_at,
  ur.role,
  ur.created_at as role_created_at
FROM auth.users u
LEFT JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'warden.sannasic.ktr@srmist.edu.in';

-- Check if user has institution or NGO data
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
WHERE u.email = 'warden.sannasic.ktr@srmist.edu.in';
