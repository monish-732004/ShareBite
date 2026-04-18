-- Confirm email for the new real user account
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Check if the new user exists and their confirmation status
SELECT 
  id, 
  email, 
  email_confirmed_at, 
  created_at 
FROM auth.users 
WHERE email = 'warden.sannasic.ktr@srmist.edu.in'
ORDER BY created_at DESC;

-- Confirm the email for the new user
UPDATE auth.users 
SET email_confirmed_at = now() 
WHERE email = 'warden.sannasic.ktr@srmist.edu.in';

-- Verify the update worked
SELECT 
  id, 
  email, 
  email_confirmed_at, 
  created_at 
FROM auth.users 
WHERE email = 'warden.sannasic.ktr@srmist.edu.in'
ORDER BY created_at DESC;
