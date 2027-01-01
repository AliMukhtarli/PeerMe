-- Reposition the three extra computers as one-person desks on the left short
-- side of right tables 2, 3, and 4. Existing labels and student assignments
-- stay in place. Safe to rerun.

insert into public.campus_seats (layout_id, label, x, y, width, height)
values
  ('holberton-campus-main', 'R2-09', 474, 288, 38, 26),
  ('holberton-campus-main', 'R3-09', 474, 436, 38, 26),
  ('holberton-campus-main', 'R4-09', 474, 584, 38, 26)
on conflict (layout_id, label) do update
set
  x = excluded.x,
  y = excluded.y,
  width = excluded.width,
  height = excluded.height;
