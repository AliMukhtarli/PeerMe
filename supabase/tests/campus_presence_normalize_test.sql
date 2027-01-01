begin;
select plan(5);

update public.app_config
set value = 'students.peerme.test'
where key = 'allowed_email_domain';

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-1111-1111-111111111111',
  'authenticated',
  'authenticated',
  'campus@students.peerme.test',
  crypt('password', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"first_name":"Campus","last_name":"Student","education_program_slug":"cyber"}',
  now(),
  now(),
  '',
  '',
  '',
  ''
);

insert into public.campus_seats (id, layout_id, label, x, y, width, height)
values (
  'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  'holberton-campus-main',
  'TEST-TRIGGER-01',
  1,
  1,
  32,
  32
)
on conflict (layout_id, label) do update
set x = excluded.x;

update public.campus_presence
set
  is_on_campus = true,
  seat_id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  availability_status = 'studying',
  checked_in_at = '2026-01-01 10:00:00+00',
  checked_out_at = null
where user_id = '11111111-1111-1111-1111-111111111111';

update public.campus_presence
set is_on_campus = false
where user_id = '11111111-1111-1111-1111-111111111111';

select results_eq(
  $$select seat_id is null, checked_out_at is not null, checked_in_at = timestamptz '2026-01-01 10:00:00+00'
    from public.campus_presence
    where user_id = '11111111-1111-1111-1111-111111111111'$$,
  array[true, true, true],
  'check-out clears seat_id, sets checked_out_at, and preserves checked_in_at'
);

update public.campus_presence
set is_on_campus = true
where user_id = '11111111-1111-1111-1111-111111111111';

select results_eq(
  $$select checked_out_at is null
    from public.campus_presence
    where user_id = '11111111-1111-1111-1111-111111111111'$$,
  array[true],
  'check-in clears checked_out_at'
);

update public.campus_presence
set availability_status = 'available_for_help'
where user_id = '11111111-1111-1111-1111-111111111111';

select results_eq(
  $$select checked_out_at is null, availability_status = 'available_for_help'
    from public.campus_presence
    where user_id = '11111111-1111-1111-1111-111111111111'$$,
  array[true, true],
  'unrelated updates while checked in do not set checked_out_at'
);

update public.campus_presence
set is_on_campus = false
where user_id = '11111111-1111-1111-1111-111111111111';

update public.campus_presence
set seat_id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'
where user_id = '11111111-1111-1111-1111-111111111111';

select results_eq(
  $$select is_on_campus = false, seat_id is null
    from public.campus_presence
    where user_id = '11111111-1111-1111-1111-111111111111'$$,
  array[true, true],
  'off-campus rows cannot retain a seat'
);

update public.campus_presence
set
  is_on_campus = true,
  seat_id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  checked_out_at = null,
  checked_in_at = '2026-01-02 10:00:00+00'
where user_id = '11111111-1111-1111-1111-111111111111';

update public.campus_presence
set
  is_on_campus = false,
  checked_out_at = '2026-01-02 18:00:00+00'
where user_id = '11111111-1111-1111-1111-111111111111';

select results_eq(
  $$select checked_out_at = timestamptz '2026-01-02 18:00:00+00'
    from public.campus_presence
    where user_id = '11111111-1111-1111-1111-111111111111'$$,
  array[true],
  'check-out keeps an explicit checked_out_at when provided'
);

select * from finish();
rollback;