-- Create missing user role and institution data
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- First, check what users exist and their current roles
SELECT 
  u.id, 
  u.email, 
  ur.role,
  i.id as institution_id
FROM auth.users u
LEFT JOIN public.user_roles ur ON u.id = ur.user_id
LEFT JOIN public.institutions i ON u.id = i.user_id
ORDER BY u.created_at DESC;

-- Insert user roles for users that don't have them
INSERT INTO public.user_roles (user_id, role)
SELECT 
  id,
  'institution'::public.app_role
FROM auth.users 
WHERE id NOT IN (SELECT user_id FROM public.user_roles);

-- Insert institution data for users with institution role
INSERT INTO public.institutions (
  user_id, 
  institution_name, 
  admin_name, 
  email, 
  phone, 
  location, 
  safety_confirmed
)
SELECT 
  u.id,
  CASE 
    WHEN u.email = 'kanaspeaks@gmail.com' THEN 'Kana Institution'
    WHEN u.email = 'monishspeaks@gmail.com' THEN 'Monish Institution'
    ELSE 'Default Institution'
  END,
  CASE 
    WHEN u.email = 'kanaspeaks@gmail.com' THEN 'Kana Admin'
    WHEN u.email = 'monishspeaks@gmail.com' THEN 'Monish Admin'
    ELSE 'Default Admin'
  END,
  u.email,
  '0000000000', -- default phone
  'Default Location', -- default location
  true -- safety confirmed
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE ur.role = 'institution'
AND u.id NOT IN (SELECT user_id FROM public.institutions);

-- Verify the data was inserted
SELECT 
  u.id, 
  u.email, 
  ur.role,
  i.institution_name,
  i.admin_name,
  i.location
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
LEFT JOIN public.institutions i ON u.id = i.user_id
ORDER BY u.created_at DESC;
