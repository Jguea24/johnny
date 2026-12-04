-- Cancelling the delivery of a paid order now returns its reserved unit to stock.
create or replace function public.admin_update_digital_order(
  p_order_id uuid,
  p_payment_status text,
  p_delivery_status text,
  p_delivered_at timestamptz,
  p_expires_at timestamptz,
  p_delivery_notes text
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_order public.digital_orders%rowtype;
  v_delivered_at timestamptz;
  v_expires_at timestamptz;
begin
  if not coalesce(public.is_admin(), false) then
    raise exception using errcode = '42501', message = 'ADMIN_REQUIRED';
  end if;

  if p_payment_status not in ('PENDING', 'VERIFIED', 'REJECTED', 'CANCELLED')
    or p_delivery_status not in ('PENDING', 'DELIVERED', 'CANCELLED')
  then
    raise exception using errcode = '22023', message = 'INVALID_ORDER_STATUS';
  end if;

  select * into v_order
  from public.digital_orders
  where id = p_order_id
  for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'ORDER_NOT_FOUND';
  end if;

  if p_delivery_status = 'DELIVERED' and p_payment_status <> 'VERIFIED' then
    raise exception using errcode = '22023', message = 'PAYMENT_MUST_BE_VERIFIED';
  end if;

  v_delivered_at := case
    when p_delivery_status = 'DELIVERED' then coalesce(p_delivered_at, v_order.delivered_at, now())
    else null
  end;
  v_expires_at := case
    when p_delivery_status <> 'DELIVERED' then null
    when p_expires_at is not null then p_expires_at
    when v_order.duration_unit = 'DAY' then v_delivered_at + make_interval(days => v_order.duration_value)
    when v_order.duration_unit = 'MONTH' then v_delivered_at + make_interval(months => v_order.duration_value)
    when v_order.duration_unit = 'YEAR' then v_delivered_at + make_interval(years => v_order.duration_value)
    else null
  end;

  if v_expires_at is not null and v_expires_at <= v_delivered_at then
    raise exception using errcode = '22023', message = 'INVALID_EXPIRY_DATE';
  end if;

  if v_order.stock_reserved
    and (
      p_payment_status in ('REJECTED', 'CANCELLED')
      or p_delivery_status = 'CANCELLED'
    )
  then
    update public.services
      set stock_quantity = stock_quantity + 1
      where id = v_order.service_id
        and stock_mode = 'LIMITED';
  end if;

  update public.digital_orders
  set payment_status = p_payment_status,
      payment_verified_at = case
        when p_payment_status = 'VERIFIED' then coalesce(v_order.payment_verified_at, now())
        else null
      end,
      delivery_status = p_delivery_status,
      delivered_at = v_delivered_at,
      expires_at = v_expires_at,
      delivery_notes = left(coalesce(p_delivery_notes, ''), 2000),
      stock_reserved = v_order.stock_reserved
        and p_payment_status not in ('REJECTED', 'CANCELLED')
        and p_delivery_status not in ('DELIVERED', 'CANCELLED')
  where id = p_order_id;
end;
$$;
