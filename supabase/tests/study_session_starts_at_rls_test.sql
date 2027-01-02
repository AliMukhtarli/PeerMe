begin;
select plan(4);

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
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select results_eq(
  $$
    insert into public.study_sessions (id, host_id, title, topic, starts_at, status)
    values (
      'aaaaaaaa-0008-4000-8000-000000000008',
      '11111111-1111-1111-1111-111111111111',
      'Future session',
      'Topic',
      now() + interval '1 day',
      'scheduled'
    )
    returning id
  $$,
  array['aaaaaaaa-0008-4000-8000-000000000008'::uuid],
  'a host can create a session that starts in the future'
);

select results_eq(
  $$select count(*)::integer from public.study_sessions
    where id = 'aaaaaaaa-0008-4000-8000-000000000008'$$,
  array[1],
  'the future session is stored after insert'
);

select throws_ok(
  $$
    insert into public.study_sessions (id, host_id, title, topic, starts_at, status)
    values (
      'aaaaaaaa-0009-4000-8000-000000000009',
      '11111111-1111-1111-1111-111111111111',
      'Past session',
      'Topic',
      now() - interval '1 hour',
      'scheduled'
    )
  $$,
  '42501',
  null,
  'a host cannot create a session that starts in the past'
);

select results_eq(
  $$select count(*)::integer from public.study_sessions
    where id = 'aaaaaaaa-0009-4000-8000-000000000009'$$,
  array[0],
  'the past session is not stored after a rejected insert'
);

select * from finish();
rollback;
