-- Fix email confirmation issues
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- First, update all existing users to have confirmed emails
UPDATE auth.users 
SET email_confirmed_at = now() 
WHERE email_confirmed_at IS NULL;

-- Then, disable email confirmation for new signups
-- This is done through the auth.settings table
UPDATE auth.settings 
SET sign_up_email_require_email_confirmation = false 
WHERE key = 'sign_up_email_require_email_confirmation';

-- If the above doesn't work, try inserting the setting
INSERT INTO auth.settings (key, value) 
VALUES ('sign_up_email_require_email_confirmation', 'false')
ON CONFLICT (key) DO UPDATE SET value = 'false';
