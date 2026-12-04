insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('experience-images','experience-images',true,12582912,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view experience photos" on storage.objects
  for select to anon, authenticated using (bucket_id = 'experience-images');
create policy "Admins upload experience photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'experience-images' and private.is_admin());
create policy "Admins update experience photos" on storage.objects
  for update to authenticated using (bucket_id = 'experience-images' and private.is_admin())
  with check (bucket_id = 'experience-images' and private.is_admin());
create policy "Admins remove experience photos" on storage.objects
  for delete to authenticated using (bucket_id = 'experience-images' and private.is_admin());
