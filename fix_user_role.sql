-- Execute this in your Supabase SQL Editor to fix the missing role
-- https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

INSERT INTO public.user_roles (user_id, role) 
VALUES ('a19ad35e-aaac-45d7-b327-65fbf05a4e12', 'ngo');

-- Uncomment one of these if you want a different role:
-- INSERT INTO public.user_roles (user_id, role) 
-- VALUES ('a19ad35e-aaac-45d7-b327-65fbf05a4e12', 'institution');

-- INSERT INTO public.user_roles (user_id, role) 
-- VALUES ('a19ad35e-aaac-45d7-b327-65fbf05a4e12', 'volunteer');

-- INSERT INTO public.user_roles (user_id, role) 
-- VALUES ('a19ad35e-aaac-45d7-b327-65fbf05a4e12', 'admin');
