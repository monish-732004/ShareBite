-- Check actual donations table structure
-- Execute this in your Supabase SQL Editor: https://supabase.com/dashboard/project/givtmykwahibgptucdjk/sql

-- Get all columns in donations table
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'donations'
ORDER BY ordinal_position;

-- Get sample data from donations table
SELECT * FROM public.donations LIMIT 5;

-- Check table constraints
SELECT 
  constraint_name,
  constraint_type
FROM information_schema.table_constraints 
WHERE table_name = 'donations';
