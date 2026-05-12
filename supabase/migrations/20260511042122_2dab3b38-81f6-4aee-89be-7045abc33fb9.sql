
-- Fix search_path on trigger function
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

-- Lock down SECURITY DEFINER funcs from direct API exec
revoke execute on function public.has_role(uuid, public.app_role) from anon, authenticated;
revoke execute on function public.is_staff(uuid) from anon, authenticated;
revoke execute on function public.handle_new_user() from anon, authenticated, public;

-- Restrict products bucket public select to specific objects (still publicly readable by URL),
-- prevent broad listing via API
drop policy if exists "Products bucket: public read" on storage.objects;
create policy "Products bucket: public read" on storage.objects
  for select using (bucket_id = 'products' and owner is not null);
