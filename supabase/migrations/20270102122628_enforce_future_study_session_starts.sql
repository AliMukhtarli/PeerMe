-- Require newly created study sessions to start in the future.
-- Host ownership on insert is preserved. Existing session updates stay unrestricted.

drop policy if exists study_sessions_insert_own on public.study_sessions;

create policy study_sessions_insert_own
on public.study_sessions
for insert
to authenticated
with check (
  (select auth.uid()) = host_id
  and starts_at > now()
);
