-- Manual fix for email confirmation issue
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Step 1: Check if user exists and their confirmation status
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 5;

-- Step 2: Manually confirm all user emails
UPDATE auth.users 
SET email_confirmed_at = now() 
WHERE email_confirmed_at IS NULL;

-- Step 3: Verify the update worked
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 5;

-- Step 4: Note: Email confirmation for new users must be disabled via Supabase Dashboard
-- Go to: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/auth
-- Click Settings > Disable "Enable email confirmations" > Save
