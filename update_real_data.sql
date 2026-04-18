-- Update with real data for both institution and NGO dashboards
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Update kanaspeaks@gmail.com to have institution role and real SRM Institute data
UPDATE public.user_roles 
SET role = 'institution'::public.app_role
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'kanaspeaks@gmail.com'
);

-- Remove any existing NGO data for kanaspeaks@gmail.com
DELETE FROM public.ngos 
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'kanaspeaks@gmail.com'
);

-- Update or insert institution data for SRM Institute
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
WHERE u.email = 'kanaspeaks@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET
  institution_name = EXCLUDED.institution_name,
  admin_name = EXCLUDED.admin_name,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  location = EXCLUDED.location,
  safety_confirmed = EXCLUDED.safety_confirmed;

-- Update monishspeaks@gmail.com to have NGO role and real Tamil Nadu NGO data
UPDATE public.user_roles 
SET role = 'ngo'::public.app_role
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'monishspeaks@gmail.com'
);

-- Remove any existing institution data for monishspeaks@gmail.com
DELETE FROM public.institutions 
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'monishspeaks@gmail.com'
);

-- Update or insert NGO data for Tamil Nadu NGO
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
  '+91 94867 08350, 044-37414665',
  'tnvha1971@gmail.com'
FROM auth.users u
WHERE u.email = 'monishspeaks@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET
  ngo_name = EXCLUDED.ngo_name,
  area = EXCLUDED.area,
  contact_person = EXCLUDED.contact_person,
  phone = EXCLUDED.phone;

-- Verify the real data was updated correctly
SELECT 
  u.id, 
  u.email, 
  ur.role,
  i.institution_name,
  i.admin_name,
  i.email as institution_email,
  i.phone as institution_phone,
  i.location as institution_location,
  n.ngo_name,
  n.area as ngo_area,
  n.contact_person as ngo_contact,
  n.phone as ngo_phone
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
LEFT JOIN public.institutions i ON u.id = i.user_id
LEFT JOIN public.ngos n ON u.id = n.user_id
WHERE u.email IN ('kanaspeaks@gmail.com', 'monishspeaks@gmail.com')
ORDER BY u.created_at DESC;
