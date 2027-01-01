begin;
select plan(16);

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
    'creator@students.peerme.test',
    crypt('password', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Creator","last_name":"Student","education_program_slug":"cyber"}',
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
    'member@students.peerme.test',
    crypt('password', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Member","last_name":"Student","education_program_slug":"cyber"}',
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
    'outsider@students.peerme.test',
    crypt('password', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Outsider","last_name":"Student","education_program_slug":"cyber"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  );

insert into public.conversations (id, type, title, created_by)
values (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'group',
  'Secure thread',
  '11111111-1111-1111-1111-111111111111'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select lives_ok(
  $$insert into public.conversation_members (conversation_id, user_id)
    values (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      '11111111-1111-1111-1111-111111111111'
    )$$,
  'the creator can add themselves to a conversation they created'
);

select lives_ok(
  $$insert into public.conversation_members (conversation_id, user_id)
    values (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      '22222222-2222-2222-2222-222222222222'
    )$$,
  'the creator can add another student to a conversation they created'
);

select lives_ok(
  $$insert into public.messages (conversation_id, sender_id, body)
    values (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      '11111111-1111-1111-1111-111111111111',
      'Hello from the creator'
    )$$,
  'a conversation member can send a message'
);

select results_eq(
  $$select count(*)::integer from public.messages
    where conversation_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'$$,
  array[1],
  'a conversation member can read messages'
);

select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}',
  true
);

select lives_ok(
  $$insert into public.messages (conversation_id, sender_id, body)
    values (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      '22222222-2222-2222-2222-222222222222',
      'Hello from a member'
    )$$,
  'an added member can send a message'
);

select throws_ok(
  $$insert into public.conversation_members (conversation_id, user_id)
    values (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      '33333333-3333-3333-3333-333333333333'
    )$$,
  '42501',
  null,
  'a non-creator member cannot add another student'
);

select set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}',
  true
);

select throws_ok(
  $$insert into public.conversation_members (conversation_id, user_id)
    values (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      '33333333-3333-3333-3333-333333333333'
    )$$,
  '42501',
  null,
  'an outsider cannot add themselves to a conversation they know the ID of'
);

select throws_ok(
  $$insert into public.conversation_members (conversation_id, user_id)
    values (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      '22222222-2222-2222-2222-222222222222'
    )$$,
  '42501',
  null,
  'an outsider cannot add another student to a conversation'
);

select results_eq(
  $$select count(*)::integer from public.conversations
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'$$,
  array[0],
  'an outsider cannot read a conversation they are not a member of'
);

select results_eq(
  $$select count(*)::integer from public.messages
    where conversation_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'$$,
  array[0],
  'an outsider cannot read conversation messages'
);

select throws_ok(
  $$insert into public.messages (conversation_id, sender_id, body)
    values (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      '33333333-3333-3333-3333-333333333333',
      'I should not be able to send this'
    )$$,
  '42501',
  null,
  'an outsider cannot send a message to a conversation'
);

select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}',
  true
);

update public.conversation_members
set last_read_at = now()
where conversation_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
  and user_id = '22222222-2222-2222-2222-222222222222';

select results_eq(
  $$select last_read_at is not null
    from public.conversation_members
    where conversation_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
      and user_id = '22222222-2222-2222-2222-222222222222'$$,
  array[true],
  'a member can update their own last_read_at'
);

reset role;

insert into public.conversations (id, type, title, created_by)
values (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'direct',
  'Other thread',
  '11111111-1111-1111-1111-111111111111'
);

insert into public.conversation_members (conversation_id, user_id)
values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111');

set local role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}',
  true
);

select throws_ok(
  $$update public.conversation_members
    set conversation_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
    where conversation_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
      and user_id = '22222222-2222-2222-2222-222222222222'$$,
  '42501',
  null,
  'a member cannot move their membership into another conversation'
);

select throws_ok(
  $$update public.conversations
    set created_by = '22222222-2222-2222-2222-222222222222'
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'$$,
  '42501',
  null,
  'a member cannot take over conversation ownership'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select lives_ok(
  $$insert into public.conversations (type, title, created_by)
    values ('direct', 'New direct chat', '11111111-1111-1111-1111-111111111111')$$,
  'an authenticated student can still create a conversation they own'
);

select throws_ok(
  $$insert into public.conversations (type, title, created_by)
    values ('direct', 'Spoofed owner', '22222222-2222-2222-2222-222222222222')$$,
  '42501',
  null,
  'an authenticated student cannot create a conversation owned by another student'
);

select * from finish();
rollback;
