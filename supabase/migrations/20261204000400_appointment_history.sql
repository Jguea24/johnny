-- Customers clear their own history without deleting the business record.
alter table public.appointments add column customer_hidden_at timestamptz;
grant update (customer_hidden_at) on public.appointments to authenticated;

-- Hiding an appointment changes none of the data that the booking rules check,
-- and those rules reject customer changes once the appointment has started.
drop trigger appointments_validate_slot on public.appointments;
create trigger appointments_validate_slot
before insert or update of
  user_id, service_id, service_title, slot_id, starts_at, ends_at, time_zone,
  customer_name, customer_email, customer_phone, status, cancelled_at
on public.appointments
for each row execute function public.validate_appointment_slot();

-- The existing policies only let an administrator delete, and only finished appointments.
grant delete on public.appointments to authenticated;
create policy "appointments_delete_finished_only"
on public.appointments
as restrictive
for delete to authenticated
using (status in ('CANCELLED', 'COMPLETED'));
