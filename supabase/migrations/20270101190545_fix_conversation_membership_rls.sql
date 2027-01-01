-- Fix conversation membership authorization.
-- The previous insert policy allowed any authenticated student to add
-- themselves to any conversation if they knew its ID.

create or replace function private.is_conversation_creator(target_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.conversations
    where id = target_conversation_id
      and created_by = (select auth.uid())
  );
$$;

create or replace function private.conversation_created_by(target_conversation_id uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select created_by
  from public.conversations
  where id = target_conversation_id
    and (
      created_by = (select auth.uid())
      or exists (
        select 1
        from public.conversation_members
        where conversation_id = target_conversation_id
          and user_id = (select auth.uid())
      )
    );
$$;

revoke execute on function private.is_conversation_creator(uuid) from public, anon;
revoke execute on function private.conversation_created_by(uuid) from public, anon;
grant execute on function private.is_conversation_creator(uuid) to authenticated;
grant execute on function private.conversation_created_by(uuid) to authenticated;

drop policy if exists conversation_members_insert_self_or_creator on public.conversation_members;

create policy conversation_members_insert_creator
on public.conversation_members
for insert
to authenticated
with check ((select private.is_conversation_creator(conversation_id)));

drop policy if exists conversation_members_update_own on public.conversation_members;

create policy conversation_members_update_own
on public.conversation_members
for update
to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and (select private.is_conversation_member(conversation_id))
);

drop policy if exists conversations_update_members on public.conversations;

create policy conversations_update_members
on public.conversations
for update
to authenticated
using ((select private.is_conversation_member(id)))
with check (
  (select private.is_conversation_member(id))
  and created_by = (select private.conversation_created_by(id))
);
