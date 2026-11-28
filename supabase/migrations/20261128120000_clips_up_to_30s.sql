-- Clips may now be 5–30 seconds long (was 5–20). Existing clips all fit.
alter table public.clips drop constraint clips_duration_ms_check;
alter table public.clips add constraint clips_duration_ms_check check (duration_ms between 5000 and 30000);
