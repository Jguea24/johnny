BEGIN;
SELECT plan(22);

insert into auth.users (id, aud, role, email, raw_user_meta_data) values
  ('b0000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'citas-admin@example.invalid', '{}'),
  ('b0000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'citas-ana@example.invalid', '{}'),
  ('b0000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'citas-luis@example.invalid', '{}');

alter table public.profiles disable trigger profiles_prevent_role_escalation;
update public.profiles set role = 'ADMIN' where id = 'b0000000-0000-4000-8000-000000000001';
alter table public.profiles enable trigger profiles_prevent_role_escalation;

insert into public.services (id, title, slug, short_description, description, status) values
  ('b1000000-0000-4000-8000-000000000001', 'Soporte', 'citas-test-soporte', 'x', 'x', 'ACTIVE'),
  ('b1000000-0000-4000-8000-000000000002', 'Asesoría', 'citas-test-asesoria', 'x', 'x', 'ACTIVE');

-- Slots 1 and 2 are consecutive hours; slot 3 shares the time of slot 1 for another service.
insert into public.appointment_slots (id, service_id, starts_at, ends_at, time_zone, created_by)
select id::uuid, service_id::uuid, base + offset_hours, base + offset_hours + interval '1 hour',
  'America/Guayaquil', 'b0000000-0000-4000-8000-000000000001'
from (select date_trunc('hour', now()) + interval '400 days' as base) as clock,
  (values
    ('b2000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000001', interval '0 hours'),
    ('b2000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000001', interval '1 hour'),
    ('b2000000-0000-4000-8000-000000000003', 'b1000000-0000-4000-8000-000000000002', interval '0 hours')
  ) as slot (id, service_id, offset_hours);

create function pg_temp.sign_in(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true),
    set_config('request.jwt.claim.sub', p_user, true);
$$;
create function pg_temp.book(p_user uuid, p_slot uuid) returns void language sql as $$
  insert into public.appointments (
    user_id, slot_id, service_id, service_title, starts_at, ends_at, time_zone, customer_name, customer_email
  ) select p_user, id, service_id, 'x', starts_at, ends_at, time_zone, 'Cliente', 'cliente@example.invalid'
  from public.appointment_slots where id = p_slot;
$$;

-- Ana books.
select pg_temp.sign_in('b0000000-0000-4000-8000-000000000002');
set local role authenticated;
select is((select count(*) from public.appointment_slots where id::text like 'b2000000%'), 3::bigint, 'free slots are visible');
select lives_ok($$ select pg_temp.book('b0000000-0000-4000-8000-000000000002', 'b2000000-0000-4000-8000-000000000001') $$, 'a customer books a free slot');
select is((select service_title from public.appointments), 'Soporte', 'the service title comes from the catalogue');

-- Luis no longer sees that hour, for any service.
select pg_temp.sign_in('b0000000-0000-4000-8000-000000000003');
select is((select array_agg(id::text) from public.appointment_slots where id::text like 'b2000000%'),
  array['b2000000-0000-4000-8000-000000000002'], 'a booked hour disappears for every service');
select is((select count(*) from public.appointments), 0::bigint, 'customers cannot read other appointments');
select throws_ok($$
  insert into public.appointments (user_id, slot_id, service_id, service_title, starts_at, ends_at, time_zone, customer_name, customer_email)
  values ('b0000000-0000-4000-8000-000000000003', 'b2000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000001',
    'x', now(), now() + interval '1 hour', 'UTC', 'Luis', 'luis@example.invalid')
$$, '23514', 'APPOINTMENT_SLOT_UNAVAILABLE', 'a booked slot cannot be booked again');

-- Ana cannot confirm her own appointment; the administrator can.
select pg_temp.sign_in('b0000000-0000-4000-8000-000000000002');
select throws_ok($$ update public.appointments set status = 'CONFIRMED' $$, '42501', 'APPOINTMENT_STATUS_CHANGE_FORBIDDEN', 'a customer cannot confirm');
select pg_temp.sign_in('b0000000-0000-4000-8000-000000000001');
select throws_ok($$ update public.appointments set status = 'COMPLETED' $$, '42501', 'APPOINTMENT_STATUS_TRANSITION_INVALID', 'a pending appointment cannot be completed');
select lives_ok($$ update public.appointments set status = 'CONFIRMED' $$, 'the administrator confirms');

-- Moving a confirmed appointment needs a new confirmation.
select pg_temp.sign_in('b0000000-0000-4000-8000-000000000002');
select throws_ok($$ update public.appointments set slot_id = 'b2000000-0000-4000-8000-000000000003' $$, '23514', 'APPOINTMENT_SLOT_UNAVAILABLE', 'cannot move to another service');
select lives_ok($$ update public.appointments set slot_id = 'b2000000-0000-4000-8000-000000000002' $$, 'a customer reschedules');
select is((select status::text from public.appointments), 'PENDING', 'a moved appointment returns to pending');
select is((select starts_at from public.appointments), date_trunc('hour', now()) + interval '400 days 1 hour', 'the new time comes from the slot');
select is((select array_agg(id::text order by id) from public.appointment_slots where id::text like 'b2000000%'),
  array['b2000000-0000-4000-8000-000000000001', 'b2000000-0000-4000-8000-000000000003'], 'the previous hour is free again');

-- Cancelling works even when the slot was paused afterwards.
select pg_temp.sign_in('b0000000-0000-4000-8000-000000000001');
select lives_ok($$ update public.appointment_slots set active = false where id = 'b2000000-0000-4000-8000-000000000002' $$, 'the administrator pauses the slot');
select pg_temp.sign_in('b0000000-0000-4000-8000-000000000002');
select lives_ok($$ update public.appointments set status = 'CANCELLED' $$, 'the customer cancels with a paused slot');
select isnt((select cancelled_at from public.appointments), null, 'the cancellation date is stored');
select throws_ok($$ update public.appointments set slot_id = 'b2000000-0000-4000-8000-000000000001' $$, '42501', 'APPOINTMENT_TERMINAL', 'a cancelled appointment cannot be moved');

-- Once it has started, only the administrator can change it.
reset role;
insert into public.appointment_slots (id, service_id, starts_at, ends_at, time_zone, created_by)
values ('b2000000-0000-4000-8000-000000000004', 'b1000000-0000-4000-8000-000000000001', now() + interval '500 days',
  now() + interval '500 days 1 hour', 'UTC', 'b0000000-0000-4000-8000-000000000001');
select pg_temp.book('b0000000-0000-4000-8000-000000000003', 'b2000000-0000-4000-8000-000000000004');
alter table public.appointments disable trigger appointments_validate_slot;
update public.appointments set starts_at = now() - interval '10 minutes', ends_at = now() + interval '50 minutes'
where user_id = 'b0000000-0000-4000-8000-000000000003';
alter table public.appointments enable trigger appointments_validate_slot;
select pg_temp.sign_in('b0000000-0000-4000-8000-000000000003');
set local role authenticated;
select throws_ok($$ update public.appointments set status = 'CANCELLED' $$, '42501', 'APPOINTMENT_ALREADY_STARTED', 'a started appointment cannot be cancelled by the customer');
select lives_ok($$ update public.appointments set customer_hidden_at = now() $$, 'a customer hides a past appointment');
delete from public.appointments;
select is((select count(*) from public.appointments), 1::bigint, 'a customer cannot delete appointments');
select pg_temp.sign_in('b0000000-0000-4000-8000-000000000001');
delete from public.appointments;
select is((select count(*) from public.appointments where status not in ('PENDING', 'CONFIRMED')), 0::bigint, 'the administrator deletes finished appointments');

reset role;
SELECT * FROM finish();
ROLLBACK;
