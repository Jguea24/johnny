-- Devices where an administrator wants to be told about new appointments.
create table public.push_subscriptions (
  endpoint text primary key check (endpoint like 'https://%' and length(endpoint) <= 2048),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  p256dh text not null check (length(p256dh) <= 200),
  auth text not null check (length(auth) <= 100),
  server_secret text not null,
  created_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from public, anon, authenticated;
grant select, insert, update, delete on public.push_subscriptions to authenticated;

create policy "push_subscriptions_own_admin"
on public.push_subscriptions
for all to authenticated
using ((select public.is_admin()) and user_id = (select auth.uid()))
with check ((select public.is_admin()) and user_id = (select auth.uid()));

-- A customer's booking triggers the notice, and customers cannot read this
-- table. Only the server knows the secret that returns the devices.
create function public.admin_push_subscriptions(p_secret text)
returns table (endpoint text, p256dh text, auth text)
language sql
stable
security definer
set search_path = ''
as $$
  select s.endpoint, s.p256dh, s.auth
  from public.push_subscriptions s
  join public.profiles p on p.id = s.user_id and p.role = 'ADMIN'::public.user_role
  where s.server_secret = p_secret;
$$;

revoke all on function public.admin_push_subscriptions(text) from public;
grant execute on function public.admin_push_subscriptions(text) to anon, authenticated;
