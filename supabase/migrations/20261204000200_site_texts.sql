-- The texts of the site are public settings with the key `text.<id>`.

create policy "site_settings_public_read_texts"
  on public.site_settings
  for select
  to anon, authenticated
  using (key like 'text.%');

alter policy "site_settings_public_read_allowlist_guard"
  on public.site_settings
  using (
    key like 'text.%'
    or key = any (
      array[
        'site.title',
        'site.description',
        'contact.email',
        'contact.phone',
        'contact.location',
        'social.github',
        'social.linkedin',
        'social.instagram',
        'social.facebook'
      ]::text[]
    )
  );
