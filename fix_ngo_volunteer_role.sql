-- Fix NGO user to have volunteer role instead
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Update NGO user to have volunteer role
UPDATE public.user_roles 
SET role = 'volunteer'::public.app_role,
  updated_at = NOW()
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'monishspeaks@gmail.com'
);

-- Verify the role update
SELECT 
  u.id,
  u.email,
  ur.role,
  ur.created_at as role_updated_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'monishspeaks@gmail.com';
