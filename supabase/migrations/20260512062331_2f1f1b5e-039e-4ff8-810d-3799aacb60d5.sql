
-- Update handle_new_user to grant admin role to specific email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
begin
  insert into public.profiles (id, jina_kamili, simu)
  values (new.id, new.raw_user_meta_data->>'jina_kamili', new.raw_user_meta_data->>'simu');

  if lower(coalesce(new.email,'')) = 'jacksonamos242@gmail.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  else
    insert into public.user_roles (user_id, role) values (new.id, 'mteja') on conflict do nothing;
  end if;
  return new;
end;
$function$;

-- Ensure trigger exists on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- If user already exists, promote them now
DO $$
DECLARE uid uuid;
BEGIN
  SELECT id INTO uid FROM auth.users WHERE lower(email) = 'jacksonamos242@gmail.com' LIMIT 1;
  IF uid IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (uid, 'admin') ON CONFLICT DO NOTHING;
    INSERT INTO public.profiles (id, jina_kamili) VALUES (uid, 'Amos Jackson') ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- Storage policies for products bucket (public read, staff write)
DROP POLICY IF EXISTS "products read public" ON storage.objects;
CREATE POLICY "products read public" ON storage.objects FOR SELECT USING (bucket_id = 'products');

DROP POLICY IF EXISTS "products staff write" ON storage.objects;
CREATE POLICY "products staff write" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'products' AND public.is_staff(auth.uid()));

DROP POLICY IF EXISTS "products staff update" ON storage.objects;
CREATE POLICY "products staff update" ON storage.objects FOR UPDATE USING (bucket_id = 'products' AND public.is_staff(auth.uid()));

DROP POLICY IF EXISTS "products staff delete" ON storage.objects;
CREATE POLICY "products staff delete" ON storage.objects FOR DELETE USING (bucket_id = 'products' AND public.is_staff(auth.uid()));

-- Storage policies for payment-proofs bucket (own + staff)
DROP POLICY IF EXISTS "proofs own read" ON storage.objects;
CREATE POLICY "proofs own read" ON storage.objects FOR SELECT USING (
  bucket_id = 'payment-proofs' AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_staff(auth.uid()))
);

DROP POLICY IF EXISTS "proofs own insert" ON storage.objects;
CREATE POLICY "proofs own insert" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'payment-proofs' AND auth.uid()::text = (storage.foldername(name))[1]
);
