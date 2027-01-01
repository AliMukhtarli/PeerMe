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
) values
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-1111-1111-111111111111',
    'authenticated',
    'authenticated',
    'dm-a@students.peerme.test',
    crypt('password', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Dm","last_name":"Alpha","education_program_slug":"cyber"}',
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
    'dm-b@students.peerme.test',
    crypt('password', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Dm","last_name":"Bravo","education_program_slug":"cyber"}',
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

select throws_ok(
  $$select public.get_or_create_direct_conversation('11111111-1111-1111-1111-111111111111')$$,
  'P0001',
  'Cannot start a direct conversation with yourself',
  'self direct conversations are rejected'
);

select results_eq(
  $$select public.get_or_create_direct_conversation('22222222-2222-2222-2222-222222222222')$$,
  $$select public.get_or_create_direct_conversation('22222222-2222-2222-2222-222222222222')$$,
  'sequential calls for the same pair return the same conversation id'
);

select results_eq(
  $$select count(*)::integer
    from public.conversations
    where type = 'direct'
      and id in (
        select conversation_id
        from public.conversation_members
        where user_id in (
          '11111111-1111-1111-1111-111111111111',
          '22222222-2222-2222-2222-222222222222'
        )
        group by conversation_id
        having count(*) = 2
      )$$,
  array[1],
  'only one direct conversation exists for the pair after sequential reuse'
);

select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}',
  true
);

select results_eq(
  $$select public.get_or_create_direct_conversation('11111111-1111-1111-1111-111111111111') = (
    select conversation_id
    from public.conversation_members
    where user_id = '11111111-1111-1111-1111-111111111111'
    order by joined_at asc
    limit 1
  )$$,
  array[true],
  'the peer can reuse the same conversation when starting from the other account'
);

select throws_ok(
  $$select public.get_or_create_direct_conversation('33333333-3333-3333-3333-333333333333')$$,
  'P0001',
  'Peer student profile not found',
  'unknown peers are rejected'
);

select * from finish();
rollback;