-- Fix NGO user account: confirm email and add role data
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Check if NGO user exists and their confirmation status
SELECT 
  id, 
  email, 
  email_confirmed_at, 
  created_at 
FROM auth.users 
WHERE email = 'tnvha1971@gmail.com'
ORDER BY created_at DESC;

-- Confirm email for NGO user
UPDATE auth.users 
SET email_confirmed_at = now() 
WHERE email = 'tnvha1971@gmail.com';

-- Add NGO role for the user
INSERT INTO public.user_roles (user_id, role)
SELECT 
  id,
  'ngo'::public.app_role
FROM auth.users 
WHERE email = 'tnvha1971@gmail.com'
AND id NOT IN (SELECT user_id FROM public.user_roles WHERE user_id = auth.users.id);

-- Add NGO data for Tamil Nadu Voluntary Health Association
INSERT INTO public.ngos (
  user_id, 
  ngo_name, 
  area, 
  contact_person, 
  phone
)
SELECT 
  u.id,
  'Tamil Nadu Voluntary Health Association',
  'Kattankulathur Office',
  'tnvha1971@gmail.com',
  '+91 94867 08350, 044-37414665'
FROM auth.users u
WHERE u.email = 'tnvha1971@gmail.com'
AND u.id NOT IN (SELECT user_id FROM public.ngos WHERE user_id = u.id);

-- Verify NGO data was created
SELECT 
  u.id, 
  u.email, 
  ur.role,
  ur.created_at as role_created_at,
  n.ngo_name,
  n.area,
  n.contact_person,
  n.phone
FROM auth.users u
LEFT JOIN public.user_roles ur ON u.id = ur.user_id
LEFT JOIN public.ngos n ON u.id = n.user_id
WHERE u.email = 'tnvha1971@gmail.com';
