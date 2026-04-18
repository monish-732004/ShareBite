-- Auto-confirm email for monishspeaks@gmail.com
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Force confirm the email address so you can log in
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'monishspeaks@gmail.com';

-- Verify the update
SELECT email, email_confirmed_at 
FROM auth.users 
WHERE email = 'monishspeaks@gmail.com';
