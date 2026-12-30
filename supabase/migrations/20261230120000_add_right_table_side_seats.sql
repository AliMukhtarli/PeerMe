-- Add the three missing computers on the upper-left side of right tables 2, 3, and 4.
-- Existing seats, labels, and student assignments are left unchanged.
-- Safe to rerun: matching layout/label rows only refresh coordinates.

insert into public.campus_seats (layout_id, label, x, y, width, height)
values
  ('holberton-campus-main', 'R2-09', 474, 240, 32, 32),
  ('holberton-campus-main', 'R3-09', 474, 388, 32, 32),
  ('holberton-campus-main', 'R4-09', 474, 536, 32, 32)
on conflict (layout_id, label) do update
set
  x = excluded.x,
  y = excluded.y,
  width = excluded.width,
  height = excluded.height;
