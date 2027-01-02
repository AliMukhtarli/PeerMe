begin;
select plan(6);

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
) values
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-1111-1111-111111111111',
    'authenticated',
    'authenticated',
    'host@students.peerme.test',
    crypt('password', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Host","last_name":"Student","education_program_slug":"cyber"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '22222222-2222-2222-2222-222222222222',
    'authenticated',
    'authenticated',
    'joiner@students.peerme.test',
    crypt('password', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Joiner","last_name":"Student","education_program_slug":"cyber"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '33333333-3333-3333-3333-333333333333',
    'authenticated',
    'authenticated',
    'other@students.peerme.test',
    crypt('password', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Other","last_name":"Student","education_program_slug":"cyber"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  );

insert into public.study_sessions (id, host_id, title, topic, starts_at, status)
values (
  'aaaaaaaa-0007-4000-8000-000000000007',
  '11111111-1111-1111-1111-111111111111',
  'Host delete session',
  'Topic',
  now() + interval '1 day',
  'scheduled'
);

insert into public.study_session_members (session_id, user_id)
values
  (
    'aaaaaaaa-0007-4000-8000-000000000007',
    '11111111-1111-1111-1111-111111111111'
  ),
  (
    'aaaaaaaa-0007-4000-8000-000000000007',
    '22222222-2222-2222-2222-222222222222'
  );

set local role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}',
  true
);

select results_eq(
  $$
    with deleted as (
      delete from public.study_sessions
      where id = 'aaaaaaaa-0007-4000-8000-000000000007'
      returning id
    )
    select count(*)::integer from deleted
  $$,
  array[0],
  'a participant cannot delete the host session'
);

select results_eq(
  $$select count(*)::integer from public.study_sessions
    where id = 'aaaaaaaa-0007-4000-8000-000000000007'$$,
  array[1],
  'the session remains after a participant delete attempt'
);

select set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}',
  true
);

select results_eq(
  $$
    with deleted as (
      delete from public.study_sessions
      where id = 'aaaaaaaa-0007-4000-8000-000000000007'
      returning id
    )
    select count(*)::integer from deleted
  $$,
  array[0],
  'an outsider cannot delete the host session'
);

select results_eq(
  $$select count(*)::integer from public.study_sessions
    where id = 'aaaaaaaa-0007-4000-8000-000000000007'$$,
  array[1],
  'the session remains after an outsider delete attempt'
);

select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select lives_ok(
  $$delete from public.study_sessions
    where id = 'aaaaaaaa-0007-4000-8000-000000000007'$$,
  'a host can delete their own session'
);

select results_eq(
  $$select count(*)::integer from public.study_sessions
    where id = 'aaaaaaaa-0007-4000-8000-000000000007'$$,
  array[0],
  'the host session is removed after deletion'
);

select * from finish();
rollback;
