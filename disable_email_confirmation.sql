-- Disable email confirmation for new users
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Method 1: Using SQL (for newer Supabase versions)
INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, secret) 
SELECT 
  gen_random_uuid(), 
  id, 
  'Disable email confirmation', 
  'email', 
  'disabled'
FROM auth.users 
WHERE NOT EXISTS (
  SELECT 1 FROM auth.mfa_factors 
  WHERE user_id = auth.users.id AND factor_type = 'email'
);

-- Method 2: Update the auth.users table directly
UPDATE auth.users 
SET email_confirmed_at = now() 
WHERE email_confirmed_at IS NULL;

-- Method 3: The easiest way - use the Supabase Dashboard:
-- 1. Go to Authentication > Settings
-- 2. Under "User signup", disable "Enable email confirmations"
-- 3. Click Save
