-- Atomically find or create a two-member direct conversation.

create or replace function public.get_or_create_direct_conversation(peer_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  conversation_id uuid;
  lock_user_a uuid;
  lock_user_b uuid;
begin
  if caller_id is null then
    raise exception 'Not authenticated';
  end if;

  if peer_id is null or peer_id = caller_id then
    raise exception 'Cannot start a direct conversation with yourself';
  end if;

  if not exists (select 1 from public.profiles where id = peer_id) then
    raise exception 'Peer student profile not found';
  end if;

  if caller_id < peer_id then
    lock_user_a := caller_id;
    lock_user_b := peer_id;
  else
    lock_user_a := peer_id;
    lock_user_b := caller_id;
  end if;

  perform pg_advisory_xact_lock(
    hashtext(lock_user_a::text),
    hashtext(lock_user_b::text)
  );

  select c.id
  into conversation_id
  from public.conversations c
  where c.type = 'direct'
    and exists (
      select 1
      from public.conversation_members membership
      where membership.conversation_id = c.id
        and membership.user_id = caller_id
    )
    and exists (
      select 1
      from public.conversation_members membership
      where membership.conversation_id = c.id
        and membership.user_id = peer_id
    )
    and 2 = (
      select count(*)
      from public.conversation_members membership
      where membership.conversation_id = c.id
    )
  order by c.created_at asc
  limit 1;

  if conversation_id is not null then
    return conversation_id;
  end if;

  insert into public.conversations (type, created_by)
  values ('direct', caller_id)
  returning id into conversation_id;

  insert into public.conversation_members (conversation_id, user_id)
  values
    (conversation_id, caller_id),
    (conversation_id, peer_id);

  return conversation_id;
end;
$$;

revoke all on function public.get_or_create_direct_conversation(uuid) from public, anon;
grant execute on function public.get_or_create_direct_conversation(uuid) to authenticated;