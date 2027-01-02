-- Allow a study session host to delete only their own session.

grant delete on table public.study_sessions to authenticated;

create policy study_sessions_delete_host
on public.study_sessions
for delete
to authenticated
using ((select auth.uid()) = host_id);
