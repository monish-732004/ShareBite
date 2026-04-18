-- Create NGO data for users to see NGO dashboard
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Update only monishspeaks@gmail.com to NGO role
UPDATE public.user_roles 
SET role = 'ngo'::public.app_role
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'monishspeaks@gmail.com'
);

-- Remove institution data only for monishspeaks@gmail.com
DELETE FROM public.institutions 
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'monishspeaks@gmail.com'
);

-- Insert NGO data only for monishspeaks@gmail.com
INSERT INTO public.ngos (
  user_id, 
  ngo_name, 
  area, 
  contact_person, 
  phone
)
SELECT 
  u.id,
  'Monish Charity Foundation',
  'North District',
  'Monish Contact',
  '0000000000' -- default phone
FROM auth.users u
WHERE u.email = 'monishspeaks@gmail.com'
AND u.id NOT IN (SELECT user_id FROM public.ngos);

-- Verify both users have correct roles and data
SELECT 
  u.id, 
  u.email, 
  ur.role,
  i.institution_name,
  n.ngo_name,
  n.area,
  n.contact_person
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
LEFT JOIN public.institutions i ON u.id = i.user_id
LEFT JOIN public.ngos n ON u.id = n.user_id
WHERE u.email IN ('kanaspeaks@gmail.com', 'monishspeaks@gmail.com')
ORDER BY u.created_at DESC;
