-- Debug authentication issues
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Check detailed user information
SELECT 
  id, 
  email, 
  email_confirmed_at, 
  created_at, 
  last_sign_in_at,
  raw_user_meta_data
FROM auth.users 
ORDER BY created_at DESC;

-- Check if there are any auth policies or restrictions
SELECT * FROM pg_policies WHERE schemaname = 'auth';

-- Note: auth.config table doesn't exist in this Supabase version
-- Auth configuration must be managed via Supabase Dashboard
