-- Keep the host in their session, and add host membership in the same insert transaction.

create or replace function private.add_study_session_host_member()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.study_session_members (session_id, user_id)
  values (new.id, new.host_id)
  on conflict do nothing;

  return new;
end;
$$;

revoke execute on function private.add_study_session_host_member() from public, anon, authenticated;

drop trigger if exists study_sessions_add_host_member on public.study_sessions;

create trigger study_sessions_add_host_member
after insert on public.study_sessions
for each row execute procedure private.add_study_session_host_member();

insert into public.study_session_members (session_id, user_id)
select id, host_id
from public.study_sessions
on conflict do nothing;

drop policy if exists study_session_members_delete_own on public.study_session_members;

create policy study_session_members_delete_own
on public.study_session_members
for delete
to authenticated
using (
  (select auth.uid()) = user_id
  and not (select private.is_study_session_host(session_id))
);
