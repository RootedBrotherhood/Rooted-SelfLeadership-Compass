-- The two daily rounds are implicit. Only reserved seats need storage.
begin;
create table if not exists public.rooted_fire_seats (
  starts timestamptz not null,
  member uuid not null references auth.users (id) on delete cascade,
  primary key (starts, member)
);
alter table public.rooted_fire_seats enable row level security;
revoke all on public.rooted_fire_seats from public, anon, authenticated;
create index if not exists rooted_fire_by_member on public.rooted_fire_seats (member, starts);

-- Never expose names, other members' IDs, profiles or journal data.
create or replace function public.rooted_fire_list()
returns table(starts timestamptz, taken int, mine boolean)
language sql stable security definer set search_path = ''
as $$
  select s.starts, count(*)::int, bool_or(s.member = auth.uid())
  from public.rooted_fire_seats s
  where auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false') = 'false'
    and s.starts > now() - interval '30 minutes'
    and s.starts <= now() + interval '29 days'
  group by s.starts order by s.starts;
$$;

create or replace function public.rooted_fire_reserve(slot_time timestamptz, reserve boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  if actor is null or coalesce(auth.jwt()->>'is_anonymous','false') <> 'false'
     or reserve is null or slot_time is null then raise exception 'authentication required'; end if;
  if slot_time <= now() - interval '30 minutes' or slot_time > now() + interval '29 days'
     or (slot_time at time zone 'Europe/Berlin')::time not in (time '08:00', time '20:00')
     or (not reserve and slot_time <= now()) then raise exception 'invalid start'; end if;

  -- Clear expired reservations on the next change, even without a cron job.
  delete from public.rooted_fire_seats where starts <= now() - interval '30 minutes';

  -- Serialize changes both for this member and for the final seat of a round.
  perform pg_advisory_xact_lock(171, hashtext(actor::text));
  perform pg_advisory_xact_lock(172, hashtext(extract(epoch from slot_time)::text));
  if not reserve then
    delete from public.rooted_fire_seats where starts = slot_time and member = actor;
    return;
  end if;
  if exists (select 1 from public.rooted_fire_seats where starts = slot_time and member = actor) then return; end if;
  if (select count(*) from public.rooted_fire_seats where starts = slot_time) >= 8 then
    raise exception 'round full';
  end if;
  insert into public.rooted_fire_seats (starts, member) values (slot_time, actor);
end;
$$;
revoke all on function public.rooted_fire_list() from public, anon;
revoke all on function public.rooted_fire_reserve(timestamptz, boolean) from public, anon;
grant execute on function public.rooted_fire_list() to authenticated;
grant execute on function public.rooted_fire_reserve(timestamptz, boolean) to authenticated;
commit;
