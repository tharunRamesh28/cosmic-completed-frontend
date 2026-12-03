-- Grant Admin Access to zenautonomoussystems@gmail.com (preserving existing admin)
-- Run this in Supabase SQL Editor after zenautonomoussystems@gmail.com has signed in at least once.

BEGIN;

-- 1. Insert zenautonomoussystems@gmail.com (UID: f43e9755-bf79-41c3-903d-46166d464e56) into public.admin_users
INSERT INTO public.admin_users (user_id)
VALUES ('f43e9755-bf79-41c3-903d-46166d464e56'::uuid)
ON CONFLICT (user_id) DO NOTHING;

-- 2. Update public.is_admin() so both admin UIDs, emails, and admin_users table are authorized
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT
    auth.uid() IN (
      '3f50b8c1-ccfa-4da9-885d-c4e0f61430dc'::uuid,
      'f43e9755-bf79-41c3-903d-46166d464e56'::uuid
    )
    OR LOWER(COALESCE(auth.jwt() ->> 'email', '')) IN (
      'zentechsolutionss@gmail.com',
      'zenautonomoussystems@gmail.com'
    )
    OR EXISTS (
      SELECT 1
      FROM public.admin_users au
      WHERE au.user_id = auth.uid()
    );
$$;

COMMIT;
