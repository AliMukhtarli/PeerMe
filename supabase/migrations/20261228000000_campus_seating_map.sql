-- Campus seating map: official floor layout, unique occupancy, and own-seat assignment.
-- Apply in the Supabase SQL editor or with the CLI after login.
-- This file does not change student profiles or invent cohort data.

create unique index if not exists campus_presence_one_occupant_per_seat
  on public.campus_presence (seat_id)
  where seat_id is not null;

create index if not exists campus_presence_seat_id_idx
  on public.campus_presence (seat_id);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'campus_presence_seat_requires_checkin'
      and conrelid = 'public.campus_presence'::regclass
  ) then
    alter table public.campus_presence
      add constraint campus_presence_seat_requires_checkin
      check (seat_id is null or is_on_campus = true);
  end if;
end $$;

insert into public.campus_seats (layout_id, label, x, y, width, height)
values
  ('holberton-campus-main', 'L1-01', 72, 92, 32, 32),
  ('holberton-campus-main', 'L1-02', 110, 92, 32, 32),
  ('holberton-campus-main', 'L1-03', 148, 92, 32, 32),
  ('holberton-campus-main', 'L1-04', 186, 92, 32, 32),
  ('holberton-campus-main', 'L1-05', 224, 92, 32, 32),
  ('holberton-campus-main', 'L1-06', 72, 182, 32, 32),
  ('holberton-campus-main', 'L1-07', 110, 182, 32, 32),
  ('holberton-campus-main', 'L1-08', 148, 182, 32, 32),
  ('holberton-campus-main', 'L1-09', 186, 182, 32, 32),
  ('holberton-campus-main', 'L1-10', 224, 182, 32, 32),
  ('holberton-campus-main', 'L2-01', 72, 240, 32, 32),
  ('holberton-campus-main', 'L2-02', 110, 240, 32, 32),
  ('holberton-campus-main', 'L2-03', 148, 240, 32, 32),
  ('holberton-campus-main', 'L2-04', 186, 240, 32, 32),
  ('holberton-campus-main', 'L2-05', 224, 240, 32, 32),
  ('holberton-campus-main', 'L2-06', 72, 330, 32, 32),
  ('holberton-campus-main', 'L2-07', 110, 330, 32, 32),
  ('holberton-campus-main', 'L2-08', 148, 330, 32, 32),
  ('holberton-campus-main', 'L2-09', 186, 330, 32, 32),
  ('holberton-campus-main', 'L2-10', 224, 330, 32, 32),
  ('holberton-campus-main', 'L3-01', 72, 388, 32, 32),
  ('holberton-campus-main', 'L3-02', 110, 388, 32, 32),
  ('holberton-campus-main', 'L3-03', 148, 388, 32, 32),
  ('holberton-campus-main', 'L3-04', 186, 388, 32, 32),
  ('holberton-campus-main', 'L3-05', 224, 388, 32, 32),
  ('holberton-campus-main', 'L3-06', 72, 478, 32, 32),
  ('holberton-campus-main', 'L3-07', 110, 478, 32, 32),
  ('holberton-campus-main', 'L3-08', 148, 478, 32, 32),
  ('holberton-campus-main', 'L3-09', 186, 478, 32, 32),
  ('holberton-campus-main', 'L3-10', 224, 478, 32, 32),
  ('holberton-campus-main', 'L4-01', 72, 536, 32, 32),
  ('holberton-campus-main', 'L4-02', 110, 536, 32, 32),
  ('holberton-campus-main', 'L4-03', 148, 536, 32, 32),
  ('holberton-campus-main', 'L4-04', 186, 536, 32, 32),
  ('holberton-campus-main', 'L4-05', 224, 536, 32, 32),
  ('holberton-campus-main', 'L4-06', 72, 626, 32, 32),
  ('holberton-campus-main', 'L4-07', 110, 626, 32, 32),
  ('holberton-campus-main', 'L4-08', 148, 626, 32, 32),
  ('holberton-campus-main', 'L4-09', 186, 626, 32, 32),
  ('holberton-campus-main', 'L4-10', 224, 626, 32, 32),
  ('holberton-campus-main', 'L5-01', 72, 734, 32, 32),
  ('holberton-campus-main', 'L5-02', 110, 734, 32, 32),
  ('holberton-campus-main', 'L5-03', 148, 734, 32, 32),
  ('holberton-campus-main', 'L5-04', 186, 734, 32, 32),
  ('holberton-campus-main', 'L5-05', 224, 734, 32, 32),
  ('holberton-campus-main', 'R1-01', 512, 92, 32, 32),
  ('holberton-campus-main', 'R1-02', 550, 92, 32, 32),
  ('holberton-campus-main', 'R1-03', 588, 92, 32, 32),
  ('holberton-campus-main', 'R1-04', 626, 92, 32, 32),
  ('holberton-campus-main', 'R1-05', 512, 182, 32, 32),
  ('holberton-campus-main', 'R1-06', 550, 182, 32, 32),
  ('holberton-campus-main', 'R1-07', 588, 182, 32, 32),
  ('holberton-campus-main', 'R1-08', 626, 182, 32, 32),
  ('holberton-campus-main', 'R2-01', 512, 240, 32, 32),
  ('holberton-campus-main', 'R2-02', 550, 240, 32, 32),
  ('holberton-campus-main', 'R2-03', 588, 240, 32, 32),
  ('holberton-campus-main', 'R2-04', 626, 240, 32, 32),
  ('holberton-campus-main', 'R2-05', 512, 330, 32, 32),
  ('holberton-campus-main', 'R2-06', 550, 330, 32, 32),
  ('holberton-campus-main', 'R2-07', 588, 330, 32, 32),
  ('holberton-campus-main', 'R2-08', 626, 330, 32, 32),
  ('holberton-campus-main', 'R3-01', 512, 388, 32, 32),
  ('holberton-campus-main', 'R3-02', 550, 388, 32, 32),
  ('holberton-campus-main', 'R3-03', 588, 388, 32, 32),
  ('holberton-campus-main', 'R3-04', 626, 388, 32, 32),
  ('holberton-campus-main', 'R3-05', 512, 478, 32, 32),
  ('holberton-campus-main', 'R3-06', 550, 478, 32, 32),
  ('holberton-campus-main', 'R3-07', 588, 478, 32, 32),
  ('holberton-campus-main', 'R3-08', 626, 478, 32, 32),
  ('holberton-campus-main', 'R4-01', 512, 536, 32, 32),
  ('holberton-campus-main', 'R4-02', 550, 536, 32, 32),
  ('holberton-campus-main', 'R4-03', 588, 536, 32, 32),
  ('holberton-campus-main', 'R4-04', 626, 536, 32, 32),
  ('holberton-campus-main', 'R4-05', 512, 626, 32, 32),
  ('holberton-campus-main', 'R4-06', 550, 626, 32, 32),
  ('holberton-campus-main', 'R4-07', 588, 626, 32, 32),
  ('holberton-campus-main', 'R4-08', 626, 626, 32, 32),
  ('holberton-campus-main', 'R5-01', 493, 734, 32, 32),
  ('holberton-campus-main', 'R5-02', 531, 734, 32, 32),
  ('holberton-campus-main', 'R5-03', 569, 734, 32, 32),
  ('holberton-campus-main', 'R5-04', 607, 734, 32, 32),
  ('holberton-campus-main', 'R5-05', 645, 734, 32, 32)
on conflict (layout_id, label) do update
set
  x = excluded.x,
  y = excluded.y,
  width = excluded.width,
  height = excluded.height;
