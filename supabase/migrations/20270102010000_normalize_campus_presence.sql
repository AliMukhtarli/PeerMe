-- Normalize campus presence on check-in and check-out so clients cannot leave
-- inconsistent seat or checkout timestamps on their own row.

create or replace function private.normalize_campus_presence()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_on_campus = false then
    new.seat_id := null;
  end if;

  if tg_op = 'UPDATE' then
    if old.is_on_campus is true and new.is_on_campus is false then
      new.checked_out_at := coalesce(new.checked_out_at, now());
    elsif old.is_on_campus is false and new.is_on_campus is true then
      new.checked_out_at := null;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists campus_presence_normalize on public.campus_presence;

create trigger campus_presence_normalize
before insert or update on public.campus_presence
for each row execute procedure private.normalize_campus_presence();