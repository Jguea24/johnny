-- Booking rules for appointments:
--   * a time that is already booked disappears from the public availability;
--   * date, time and service always come from the chosen slot;
--   * cancelling no longer depends on the slot still being published;
--   * a customer who moves a confirmed appointment needs a new confirmation.

create schema if not exists private;
grant usage on schema private to anon, authenticated;

-- Customers cannot read other people's appointments, so this check runs with
-- the owner's privileges. It only answers whether a time range is free.
create function private.appointment_time_is_free(p_starts_at timestamptz, p_ends_at timestamptz)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1
    from public.appointments
    where status in ('PENDING', 'CONFIRMED')
      and tstzrange(starts_at, ends_at, '[)') && tstzrange(p_starts_at, p_ends_at, '[)')
  );
$$;

revoke all on function private.appointment_time_is_free(timestamptz, timestamptz) from public;
grant execute on function private.appointment_time_is_free(timestamptz, timestamptz)
  to anon, authenticated;

drop policy "appointment_slots_public_read_available" on public.appointment_slots;
create policy "appointment_slots_public_read_available"
on public.appointment_slots
for select to anon, authenticated
using (
  active
  and starts_at > now()
  and exists (
    select 1 from public.services
    where services.id = appointment_slots.service_id
      and services.status = 'ACTIVE'
  )
  and private.appointment_time_is_free(starts_at, ends_at)
);

create or replace function public.validate_appointment_slot()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_slot public.appointment_slots%rowtype;
  v_service_title text;
  v_is_admin boolean := coalesce(public.is_admin(), false);
begin
  if tg_op = 'UPDATE' then
    if new.user_id is distinct from old.user_id then
      raise exception using errcode = '42501', message = 'APPOINTMENT_OWNER_IMMUTABLE';
    end if;
    if old.status in ('CANCELLED', 'COMPLETED')
      and (new.status is distinct from old.status or new.slot_id is distinct from old.slot_id)
    then
      raise exception using errcode = '42501', message = 'APPOINTMENT_TERMINAL';
    end if;
    if not v_is_admin and old.starts_at <= now() then
      raise exception using errcode = '42501', message = 'APPOINTMENT_ALREADY_STARTED';
    end if;
    if new.status is distinct from old.status then
      if (old.status, new.status) not in (
        ('PENDING', 'CONFIRMED'),
        ('PENDING', 'CANCELLED'),
        ('CONFIRMED', 'COMPLETED'),
        ('CONFIRMED', 'CANCELLED')
      ) then
        raise exception using errcode = '42501', message = 'APPOINTMENT_STATUS_TRANSITION_INVALID';
      end if;
      if not v_is_admin and new.status <> 'CANCELLED' then
        raise exception using errcode = '42501', message = 'APPOINTMENT_STATUS_CHANGE_FORBIDDEN';
      end if;
    end if;
  end if;

  if tg_op = 'INSERT' or new.slot_id is distinct from old.slot_id then
    select * into v_slot
    from public.appointment_slots
    where id = new.slot_id and active and starts_at > now();
    if not found or (tg_op = 'UPDATE' and v_slot.service_id <> old.service_id) then
      raise exception using errcode = '23514', message = 'APPOINTMENT_SLOT_UNAVAILABLE';
    end if;

    select title into v_service_title
    from public.services
    where id = v_slot.service_id and status = 'ACTIVE';
    if not found then
      raise exception using errcode = '23514', message = 'APPOINTMENT_SERVICE_UNAVAILABLE';
    end if;

    new.service_id := v_slot.service_id;
    new.service_title := v_service_title;
    new.starts_at := v_slot.starts_at;
    new.ends_at := v_slot.ends_at;
    new.time_zone := v_slot.time_zone;
    if tg_op = 'UPDATE' and not v_is_admin and new.status = 'CONFIRMED' then
      new.status := 'PENDING';
    end if;
  else
    new.service_id := old.service_id;
    new.service_title := old.service_title;
    new.starts_at := old.starts_at;
    new.ends_at := old.ends_at;
    new.time_zone := old.time_zone;
  end if;

  new.cancelled_at := case
    when new.status <> 'CANCELLED' then null
    when tg_op = 'UPDATE' then coalesce(old.cancelled_at, now())
    else now()
  end;
  return new;
end;
$$;
