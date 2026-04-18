-- Fix missing role assignment for NGO user
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Insert role assignment for NGO user
INSERT INTO public.user_roles (user_id, role, created_at)
SELECT 
  u.id,
  'ngo'::public.app_role,
  NOW()
FROM auth.users u
WHERE u.email = 'monishspeaks@gmail.com';

-- Verify the role was assigned
SELECT 
  u.id,
  u.email,
  ur.role,
  ur.created_at as role_updated_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'monishspeaks@gmail.com';
