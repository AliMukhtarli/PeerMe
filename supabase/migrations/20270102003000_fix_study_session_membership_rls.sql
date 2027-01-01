-- Restrict study session self-join to scheduled and active sessions.

create or replace function private.is_study_session_host(target_session_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.study_sessions
    where id = target_session_id
      and host_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_study_session_host(uuid) from public, anon;
grant execute on function private.is_study_session_host(uuid) to authenticated;

drop policy if exists study_session_members_insert_own on public.study_session_members;

create policy study_session_members_insert_own
on public.study_session_members
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.study_sessions
    where id = session_id
      and status in ('scheduled', 'active')
  )
);