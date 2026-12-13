-- =====================================================================
-- Streak-protected days
--
-- When something on our side stops players from solving a day (e.g. on
-- 13 Dec 2026 the answer "Premalu" was missing from the search list), the
-- operator can mark that challenge as streak-protected. For a player who
-- PLAYED that day but didn't solve it, the day is skipped: it neither breaks
-- nor extends their streak. Nobody gets points for it, and players who won
-- it keep it as a normal solved day. Players who didn't play it are treated
-- as usual.
--
-- Set it with SQL (service role / operator), e.g.:
--   update public.daily_challenges set streak_protected = true where challenge_date = '2026-12-13';
-- =====================================================================

alter table public.daily_challenges
  add column streak_protected boolean not null default false;
comment on column public.daily_challenges.streak_protected is
  'If true, a played-but-unsolved game on this day does not break the player''s streak.';

create or replace function private.streaks(p_user uuid)
returns table (current_streak int, best_streak int)
language sql
stable
security definer
set search_path = ''
as $$
  with days as (
    -- Published days, minus protected days this player played but didn't solve,
    -- renumbered so the days on either side count as consecutive.
    select d.challenge_id, d.challenge_date, row_number() over (order by d.challenge_date) as idx
    from private.published_days() d
    join public.daily_challenges c on c.id = d.challenge_id
    where not (
      c.streak_protected and exists (
        select 1 from public.plays p
        where p.challenge_id = d.challenge_id and p.user_id = p_user
          and p.mode = 'daily' and p.status <> 'won'
      )
    )
  ),
  wins as (
    select d.idx from days d
    join public.plays p on p.challenge_id = d.challenge_id
    where p.user_id = p_user and p.mode = 'daily' and p.status = 'won'
  ),
  islands as (
    select idx, idx - row_number() over (order by idx) as grp from wins
  ),
  runs as (
    select min(idx) as first_idx, max(idx) as last_idx, count(*)::int as len from islands group by grp
  ),
  latest as (
    select d.idx, d.challenge_date,
           (select p.status from public.plays p
            where p.challenge_id = d.challenge_id and p.user_id = p_user and p.mode = 'daily') as status
    from days d order by d.idx desc limit 1
  ),
  -- The streak may end on the latest day (if won) or on the day before it
  -- (if the latest day is today and not yet finished).
  anchor as (
    select case
      when l.status = 'won' then l.idx
      when l.challenge_date = private.ist_today() and coalesce(l.status::text, 'playing') = 'playing' then l.idx - 1
      else null
    end as idx
    from latest l
  )
  select
    coalesce((select r.len from runs r, anchor a where r.last_idx = a.idx), 0),
    coalesce((select max(len) from runs), 0)
$$;
