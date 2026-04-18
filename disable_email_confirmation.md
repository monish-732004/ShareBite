# How to Disable Email Confirmation in Supabase

## Option 1: Through Supabase Dashboard (Recommended)

1. Go to your Supabase project: https://supabase.com/dashboard/project/givtmykwahibgptucdjk
2. Navigate to **Authentication** > **Settings**
3. Scroll down to **Email Confirmation** section
4. Toggle **"Enable email confirmations"** to **OFF**
5. Click **Save**

## Option 2: Through SQL

Execute this SQL in your Supabase SQL Editor:
```sql
-- Disable email confirmation
UPDATE auth.config 
SET mailer_auto_confirm = true;
```

## After Disabling Email Confirmation

The registration flow will now:
1. Create user account without email verification
2. Auto-login the user immediately
3. Redirect to dashboard directly

## Testing

1. Try registering a new institution account
2. You should be able to access the dashboard immediately without email confirmation
3. No more "Please check your email to confirm" message

## Notes

- This is safe for development/testing
- For production, consider keeping email confirmation for security
- Users can still reset passwords via email if needed
