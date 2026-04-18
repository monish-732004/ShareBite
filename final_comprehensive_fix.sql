-- Comprehensive fix for user_roles table updated_at column issue
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Step 1: Check if updated_at column exists
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_roles' AND column_name = 'updated_at';

-- Step 2: Add updated_at column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_roles' AND column_name = 'updated_at'
  ) THEN
    EXECUTE 'ALTER TABLE public.user_roles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE UTC DEFAULT NOW()';
    RAISE NOTICE 'Added updated_at column to user_roles table';
  END IF;
END;
$$;

-- Step 3: Update NGO user role
UPDATE public.user_roles 
SET role = 'volunteer'::public.app_role,
  updated_at = NOW()
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'monishspeaks@gmail.com'
);

-- Step 4: Verify all fixes
-- Check NGO user has volunteer role
SELECT 
  u.id,
  u.email,
  ur.role,
  ur.created_at as role_updated_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'monishspeaks@gmail.com';

-- Check institution user has institution role
SELECT 
  u.id,
  u.email,
  ur.role,
  ur.created_at as role_updated_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'warden.sannasic.ktr@srmist.edu.in';

-- Check if accept_donation_partial function exists
SELECT 
  proname,
  proargnames,
  proargtypes
FROM pg_proc 
WHERE proname = 'accept_donation_partial';

-- Check if donation_acceptances table exists
SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'donation_acceptances';
