-- Create missing role and institution data for warden.sannasic.ktr@srmist.edu.in
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Insert user role for the institution user
INSERT INTO public.user_roles (user_id, role)
SELECT 
  id,
  'institution'::public.app_role
FROM auth.users 
WHERE email = 'warden.sannasic.ktr@srmist.edu.in'
AND id NOT IN (SELECT user_id FROM public.user_roles WHERE user_id = auth.users.id);

-- Insert institution data for SRM Institute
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
  'SRM Institute of Science and Technology',
  'Mr. Saravanan K (FW)',
  'warden.sannasia.ktr@srmist.edu.in',
  '+91 8056016605, +91 8056016631',
  'Chennai',
  true
FROM auth.users u
WHERE u.email = 'warden.sannasic.ktr@srmist.edu.in'
AND u.id NOT IN (SELECT user_id FROM public.institutions WHERE user_id = u.id);

-- Verify the data was created
SELECT 
  u.id, 
  u.email, 
  ur.role,
  ur.created_at as role_created_at,
  i.institution_name,
  i.admin_name,
  i.email as institution_email,
  i.phone,
  i.location
FROM auth.users u
LEFT JOIN public.user_roles ur ON u.id = ur.user_id
LEFT JOIN public.institutions i ON u.id = i.user_id
WHERE u.email = 'warden.sannasic.ktr@srmist.edu.in';
