-- Fix volunteer role assignment issue for NGO user
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Update NGO user role from volunteer to ngo
UPDATE public.user_roles 
SET role = 'ngo'::public.app_role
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
