-- PeerMe foundation schema
-- Apply with the Supabase CLI or SQL editor after creating a project.
-- Do not put the service role key in the mobile app.

create extension if not exists pgcrypto;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create type public.presence_status as enum (
  'studying',
  'need_help',
  'available_for_help',
  'open_to_collaborate'
);

create type public.conversation_type as enum ('direct', 'group');

create type public.study_session_status as enum (
  'scheduled',
  'active',
  'completed',
  'cancelled'
);

create table public.app_config (
  key text primary key,
  value text not null default '',
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.education_programs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null,
  last_name text not null,
  education_program_id uuid not null references public.education_programs (id),
  bio text,
  skills text[] not null default '{}',
  avatar_path text,
  profile_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_name_length check (
    char_length(first_name) >= 2 and char_length(last_name) >= 2
  ),
  constraint profiles_completed_requires_avatar check (
    profile_completed = false or avatar_path is not null
  )
);

create table public.campus_seats (
  id uuid primary key default gen_random_uuid(),
  layout_id text not null,
  label text not null,
  x numeric not null,
  y numeric not null,
  width numeric not null,
  height numeric not null,
  created_at timestamptz not null default now(),
  constraint campus_seats_layout_label_key unique (layout_id, label)
);

create table public.campus_presence (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  is_on_campus boolean not null default false,
  availability_status public.presence_status not null default 'studying',
  seat_id uuid references public.campus_seats (id) on delete set null,
  checked_in_at timestamptz,
  checked_out_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  type public.conversation_type not null,
  title text,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  last_read_at timestamptz,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete restrict,
  body text,
  attachment_path text,
  created_at timestamptz not null default now(),
  constraint messages_body_or_attachment check (body is not null or attachment_path is not null)
);

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles (id) on delete restrict,
  title text not null,
  topic text not null,
  location_label text,
  starts_at timestamptz not null,
  status public.study_session_status not null default 'scheduled',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.study_session_members (
  session_id uuid not null references public.study_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (session_id, user_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index profiles_education_program_id_idx on public.profiles (education_program_id);
create index campus_presence_is_on_campus_idx on public.campus_presence (is_on_campus);
create index campus_presence_seat_id_idx on public.campus_presence (seat_id);
create index campus_seats_layout_id_idx on public.campus_seats (layout_id);
create index conversations_created_by_idx on public.conversations (created_by);
create index conversation_members_user_id_idx on public.conversation_members (user_id);
create index messages_conversation_id_created_at_idx on public.messages (conversation_id, created_at);
create index messages_sender_id_idx on public.messages (sender_id);
create index study_sessions_host_id_idx on public.study_sessions (host_id);
create index study_sessions_starts_at_idx on public.study_sessions (starts_at);
create index study_session_members_user_id_idx on public.study_session_members (user_id);
create index notifications_user_id_created_at_idx on public.notifications (user_id, created_at desc);

insert into public.education_programs (slug, name) values
  ('machine-learning', 'Machine Learning'),
  ('full-stack-foundation', 'Full Stack Foundation'),
  ('full-stack-web', 'Full Stack Web'),
  ('cyber', 'Cyber');

-- Configure this after deployment. Leave empty until the official student domain is known.
insert into public.app_config (key, value, is_public)
values ('allowed_email_domain', '', false);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute procedure private.set_updated_at();

create trigger campus_presence_set_updated_at
before update on public.campus_presence
for each row execute procedure private.set_updated_at();

create trigger conversations_set_updated_at
before update on public.conversations
for each row execute procedure private.set_updated_at();

create trigger study_sessions_set_updated_at
before update on public.study_sessions
for each row execute procedure private.set_updated_at();

create or replace function private.allowed_email_domain()
returns text
language sql
stable
set search_path = ''
as $$
  select lower(trim(value))
  from public.app_config
  where key = 'allowed_email_domain';
$$;

create or replace function private.email_domain_is_allowed(email text)
returns boolean
language plpgsql
stable
set search_path = ''
as $$
declare
  configured_domain text;
  email_domain text;
begin
  configured_domain := private.allowed_email_domain();

  if configured_domain is null or configured_domain = '' then
    return false;
  end if;

  email_domain := lower(split_part(email, '@', 2));
  return email_domain = configured_domain;
end;
$$;

create or replace function public.hook_restrict_signup_by_email_domain(event jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  email text;
begin
  email := event -> 'user' ->> 'email';

  if private.email_domain_is_allowed(email) then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'Only Holberton student emails can register for PeerMe.'
    )
  );
end;
$$;

grant execute on function public.hook_restrict_signup_by_email_domain(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_restrict_signup_by_email_domain(jsonb) from public, anon, authenticated;

create or replace function private.enforce_allowed_email_domain()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.email_domain_is_allowed(new.email) then
    raise exception 'Only Holberton student emails can register for PeerMe.';
  end if;

  return new;
end;
$$;

create trigger enforce_allowed_email_domain
before insert on auth.users
for each row execute procedure private.enforce_allowed_email_domain();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  program_id uuid;
  first_name text;
  last_name text;
  program_slug text;
begin
  first_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'first_name'), ''), 'Student');
  last_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'last_name'), ''), 'Account');
  program_slug := new.raw_user_meta_data ->> 'education_program_slug';

  select id into program_id
  from public.education_programs
  where slug = program_slug;

  if program_id is null then
    raise exception 'A valid education program is required to create a PeerMe profile.';
  end if;

  insert into public.profiles (
    id,
    first_name,
    last_name,
    education_program_id,
    profile_completed
  ) values (
    new.id,
    first_name,
    last_name,
    program_id,
    false
  );

  insert into public.campus_presence (user_id)
  values (new.id);

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure private.handle_new_user();

revoke execute on function private.handle_new_user() from public, anon, authenticated;
revoke execute on function private.enforce_allowed_email_domain() from public, anon, authenticated;
revoke execute on function private.email_domain_is_allowed(text) from public, anon, authenticated;
revoke execute on function private.allowed_email_domain() from public, anon, authenticated;

create or replace function private.is_conversation_member(target_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.conversation_members
    where conversation_id = target_conversation_id
      and user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_conversation_member(uuid) from public, anon;
grant execute on function private.is_conversation_member(uuid) to authenticated;

alter table public.app_config enable row level security;
alter table public.education_programs enable row level security;
alter table public.profiles enable row level security;
alter table public.campus_presence enable row level security;
alter table public.campus_seats enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.study_sessions enable row level security;
alter table public.study_session_members enable row level security;
alter table public.notifications enable row level security;

revoke all on table public.app_config from anon, authenticated;
grant select on table public.education_programs to authenticated;
grant select, update on table public.profiles to authenticated;
grant select, insert, update on table public.campus_presence to authenticated;
grant select on table public.campus_seats to authenticated;
grant select, insert, update on table public.conversations to authenticated;
grant select, insert, update, delete on table public.conversation_members to authenticated;
grant select, insert on table public.messages to authenticated;
grant select, insert, update on table public.study_sessions to authenticated;
grant select, insert, delete on table public.study_session_members to authenticated;
grant select, update on table public.notifications to authenticated;

create policy education_programs_read_authenticated
on public.education_programs
for select
to authenticated
using (true);

create policy profiles_read_authenticated
on public.profiles
for select
to authenticated
using (true);

create policy profiles_update_own
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy campus_presence_read_authenticated
on public.campus_presence
for select
to authenticated
using (true);

create policy campus_presence_insert_own
on public.campus_presence
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy campus_presence_update_own
on public.campus_presence
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy campus_seats_read_authenticated
on public.campus_seats
for select
to authenticated
using (true);

create policy conversations_read_members
on public.conversations
for select
to authenticated
using ((select private.is_conversation_member(id)));

create policy conversations_insert_authenticated
on public.conversations
for insert
to authenticated
with check ((select auth.uid()) = created_by);

create policy conversations_update_members
on public.conversations
for update
to authenticated
using ((select private.is_conversation_member(id)))
with check ((select private.is_conversation_member(id)));

create policy conversation_members_read_members
on public.conversation_members
for select
to authenticated
using ((select private.is_conversation_member(conversation_id)));

create policy conversation_members_insert_self_or_creator
on public.conversation_members
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  or exists (
    select 1
    from public.conversations
    where conversations.id = conversation_id
      and conversations.created_by = (select auth.uid())
  )
);

create policy conversation_members_update_own
on public.conversation_members
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy messages_read_members
on public.messages
for select
to authenticated
using ((select private.is_conversation_member(conversation_id)));

create policy messages_insert_members
on public.messages
for insert
to authenticated
with check (
  (select auth.uid()) = sender_id
  and (select private.is_conversation_member(conversation_id))
);

create policy study_sessions_read_authenticated
on public.study_sessions
for select
to authenticated
using (true);

create policy study_sessions_insert_own
on public.study_sessions
for insert
to authenticated
with check ((select auth.uid()) = host_id);

create policy study_sessions_update_host
on public.study_sessions
for update
to authenticated
using ((select auth.uid()) = host_id)
with check ((select auth.uid()) = host_id);

create policy study_session_members_read_authenticated
on public.study_session_members
for select
to authenticated
using (true);

create policy study_session_members_insert_own
on public.study_session_members
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy study_session_members_delete_own
on public.study_session_members
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy notifications_read_own
on public.notifications
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy notifications_update_own
on public.notifications
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', false),
  ('message-attachments', 'message-attachments', false)
on conflict (id) do nothing;

create policy avatars_insert_own
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy avatars_update_own
on storage.objects
for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy avatars_select_authenticated
on storage.objects
for select
to authenticated
using (bucket_id = 'avatars');

create policy message_attachments_insert_own
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'message-attachments'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy message_attachments_select_authenticated
on storage.objects
for select
to authenticated
using (bucket_id = 'message-attachments');
