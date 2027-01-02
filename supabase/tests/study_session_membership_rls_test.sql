begin;
select plan(15);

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
values
  (
    'aaaaaaaa-0001-4000-8000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'Scheduled session',
    'Topic',
    now() + interval '1 day',
    'scheduled'
  ),
  (
    'aaaaaaaa-0002-4000-8000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'Active session',
    'Topic',
    now(),
    'active'
  ),
  (
    'aaaaaaaa-0003-4000-8000-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'Completed session',
    'Topic',
    now() - interval '1 day',
    'completed'
  ),
  (
    'aaaaaaaa-0004-4000-8000-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'Cancelled session',
    'Topic',
    now() + interval '1 day',
    'cancelled'
  ),
  (
    'aaaaaaaa-0005-4000-8000-000000000005',
    '11111111-1111-1111-1111-111111111111',
    'Host cancel session',
    'Topic',
    now() + interval '2 days',
    'scheduled'
  ),
  (
    'aaaaaaaa-0006-4000-8000-000000000006',
    '11111111-1111-1111-1111-111111111111',
    'Leave session',
    'Topic',
    now() + interval '3 days',
    'scheduled'
  );

insert into public.study_session_members (session_id, user_id)
values (
  'aaaaaaaa-0006-4000-8000-000000000006',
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

select lives_ok(
  $$insert into public.study_session_members (session_id, user_id)
    values (
      'aaaaaaaa-0001-4000-8000-000000000001',
      '22222222-2222-2222-2222-222222222222'
    )$$,
  'a student can self-join a scheduled session'
);

select lives_ok(
  $$insert into public.study_session_members (session_id, user_id)
    values (
      'aaaaaaaa-0002-4000-8000-000000000002',
      '22222222-2222-2222-2222-222222222222'
    )$$,
  'a student can self-join an active session'
);

select throws_ok(
  $$insert into public.study_session_members (session_id, user_id)
    values (
      'aaaaaaaa-0003-4000-8000-000000000003',
      '22222222-2222-2222-2222-222222222222'
    )$$,
  '42501',
  null,
  'a student cannot self-join a completed session'
);

select throws_ok(
  $$insert into public.study_session_members (session_id, user_id)
    values (
      'aaaaaaaa-0004-4000-8000-000000000004',
      '22222222-2222-2222-2222-222222222222'
    )$$,
  '42501',
  null,
  'a student cannot self-join a cancelled session'
);

select throws_ok(
  $$insert into public.study_session_members (session_id, user_id)
    values (
      'aaaaaaaa-0001-4000-8000-000000000001',
      '33333333-3333-3333-3333-333333333333'
    )$$,
  '42501',
  null,
  'a student cannot add another student to a session'
);

select throws_ok(
  $$insert into public.study_session_members (session_id, user_id)
    values (
      'aaaaaaaa-0001-4000-8000-000000000001',
      '22222222-2222-2222-2222-222222222222'
    )$$,
  '23505',
  null,
  'a student cannot join the same session twice'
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
      delete from public.study_session_members
      where session_id = 'aaaaaaaa-0006-4000-8000-000000000006'
        and user_id = '22222222-2222-2222-2222-222222222222'
      returning user_id
    )
    select count(*)::integer from deleted
  $$,
  array[0],
  'a student cannot delete another member from a session'
);

select results_eq(
  $$select count(*)::integer from public.study_session_members
    where session_id = 'aaaaaaaa-0006-4000-8000-000000000006'
      and user_id = '22222222-2222-2222-2222-222222222222'$$,
  array[1],
  'the participant membership remains after an unauthorized delete'
);

select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}',
  true
);

select results_eq(
  $$
    delete from public.study_session_members
    where session_id = 'aaaaaaaa-0006-4000-8000-000000000006'
      and user_id = '22222222-2222-2222-2222-222222222222'
    returning user_id
  $$,
  array['22222222-2222-2222-2222-222222222222'::uuid],
  'a participant can leave their own session'
);

select results_eq(
  $$select count(*)::integer from public.study_session_members
    where session_id = 'aaaaaaaa-0006-4000-8000-000000000006'
      and user_id = '22222222-2222-2222-2222-222222222222'$$,
  array[0],
  'the participant membership is removed after leaving'
);

select results_eq(
  $$
    insert into public.study_session_members (session_id, user_id)
    values (
      'aaaaaaaa-0006-4000-8000-000000000006',
      '22222222-2222-2222-2222-222222222222'
    )
    returning user_id
  $$,
  array['22222222-2222-2222-2222-222222222222'::uuid],
  'a participant can rejoin after leaving'
);

select throws_ok(
  $$update public.study_sessions
    set title = 'Hijacked'
    where id = 'aaaaaaaa-0005-4000-8000-000000000005'$$,
  '42501',
  null,
  'a non-host cannot update another student session'
);

select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select lives_ok(
  $$update public.study_sessions
    set status = 'cancelled'
    where id = 'aaaaaaaa-0005-4000-8000-000000000005'$$,
  'a host can cancel their own session'
);

select results_eq(
  $$
    with deleted as (
      delete from public.study_session_members
      where session_id = 'aaaaaaaa-0006-4000-8000-000000000006'
        and user_id = '11111111-1111-1111-1111-111111111111'
      returning user_id
    )
    select count(*)::integer from deleted
  $$,
  array[0],
  'a host cannot leave their own session'
);

select results_eq(
  $$select count(*)::integer from public.study_session_members
    where session_id = 'aaaaaaaa-0006-4000-8000-000000000006'
      and user_id = '11111111-1111-1111-1111-111111111111'$$,
  array[1],
  'the host membership remains after a leave attempt'
);

select * from finish();
rollback;