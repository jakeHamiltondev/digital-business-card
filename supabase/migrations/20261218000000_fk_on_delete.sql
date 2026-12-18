-- Migration: Fix ON DELETE behavior so auth.users rows can be deleted
-- without foreign-key violations.
--
-- Root cause: tables that reference auth.users(id) or profiles(id) carry
-- no ON DELETE rule (Postgres default = NO ACTION / RESTRICT).
-- Supabase's auth.admin.deleteUser() tries to remove the auth.users row;
-- Postgres blocks it when child rows still exist.
--
-- Strategy
--   CASCADE  — data *owned* by the deleted user (their profile, resume
--              entries, views recorded on their card, their own
--              saved-card collection)
--   SET NULL — references to the user FROM other users' rows (viewer_id
--              on a card_view that belongs to a different profile,
--              saved_profile_id on a saved_card that belongs to a
--              different collector)
--
-- Run this in the Supabase SQL editor (postgres role).
-- Each statement takes a brief ACCESS EXCLUSIVE lock on its table.
-- ======================================================================

-- ── Reusable helper: drop a FK by table+column without knowing its name ───────
-- (the Supabase dashboard generates opaque names; we look them up at runtime)

CREATE OR REPLACE FUNCTION _drop_fk(p_schema text, p_table text, p_col text)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_name text;
BEGIN
  SELECT k.conname INTO v_name
  FROM   pg_constraint k
  JOIN   pg_class      t ON t.oid       = k.conrelid
  JOIN   pg_namespace  n ON n.oid       = t.relnamespace
  JOIN   pg_attribute  a ON a.attrelid  = k.conrelid
                        AND a.attnum    = ANY(k.conkey)
  WHERE  n.nspname = p_schema
    AND  t.relname = p_table
    AND  k.contype = 'f'
    AND  a.attname = p_col
  LIMIT 1;

  IF v_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE %I.%I DROP CONSTRAINT %I',
                   p_schema, p_table, v_name);
  END IF;
END $$;


-- ── 1. profiles.id → auth.users(id)  ON DELETE CASCADE ───────────────────────
-- Deleting a Supabase auth user automatically removes their profile row.
SELECT _drop_fk('public', 'profiles', 'id');

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_id_fkey
  FOREIGN KEY (id)
  REFERENCES auth.users(id)
  ON DELETE CASCADE;


-- ── 2. resume_entries.user_id → auth.users(id)  ON DELETE CASCADE ─────────────
-- Resume entries are owned by the user; remove them when the auth row goes.
-- (Referencing auth.users directly so this cascade fires even if the profiles
-- row was already deleted by step 1.)
SELECT _drop_fk('public', 'resume_entries', 'user_id');

ALTER TABLE public.resume_entries
  ADD CONSTRAINT resume_entries_user_id_fkey
  FOREIGN KEY (user_id)
  REFERENCES auth.users(id)
  ON DELETE CASCADE;


-- ── 3. card_views.profile_id → profiles(id)  ON DELETE CASCADE ────────────────
-- Views recorded on a user's public card belong to that profile; delete them
-- when the profile is deleted (which is itself cascaded from auth.users).
SELECT _drop_fk('public', 'card_views', 'profile_id');

ALTER TABLE public.card_views
  ADD CONSTRAINT card_views_profile_id_fkey
  FOREIGN KEY (profile_id)
  REFERENCES public.profiles(id)
  ON DELETE CASCADE;


-- ── 4. card_views.viewer_id → profiles(id)  ON DELETE SET NULL ────────────────
-- viewer_id identifies who looked at someone *else's* card.  When the viewer
-- deletes their account, keep the view record for the card owner's analytics
-- but null out the viewer reference.
-- Column must be nullable for SET NULL; DROP NOT NULL is a no-op if already nullable.
ALTER TABLE public.card_views
  ALTER COLUMN viewer_id DROP NOT NULL;

SELECT _drop_fk('public', 'card_views', 'viewer_id');

ALTER TABLE public.card_views
  ADD CONSTRAINT card_views_viewer_id_fkey
  FOREIGN KEY (viewer_id)
  REFERENCES public.profiles(id)
  ON DELETE SET NULL;


-- ── 5. saved_cards.user_id → profiles(id)  ON DELETE CASCADE ─────────────────
-- The collector: when the collecting user is deleted, remove their entire
-- saved-card collection.
SELECT _drop_fk('public', 'saved_cards', 'user_id');

ALTER TABLE public.saved_cards
  ADD CONSTRAINT saved_cards_user_id_fkey
  FOREIGN KEY (user_id)
  REFERENCES public.profiles(id)
  ON DELETE CASCADE;


-- ── 6. saved_cards.saved_profile_id → profiles(id)  ON DELETE SET NULL ────────
-- Points at the *other* user's profile.  When that user deletes their
-- account, null the reference so the collector's row survives (lets the app
-- show a "profile removed" placeholder rather than silently losing the row).
-- Column must be nullable for SET NULL.
ALTER TABLE public.saved_cards
  ALTER COLUMN saved_profile_id DROP NOT NULL;

SELECT _drop_fk('public', 'saved_cards', 'saved_profile_id');

ALTER TABLE public.saved_cards
  ADD CONSTRAINT saved_cards_saved_profile_id_fkey
  FOREIGN KEY (saved_profile_id)
  REFERENCES public.profiles(id)
  ON DELETE SET NULL;


-- ── 7. feedback.user_id → auth.users(id)  ON DELETE CASCADE ──────────────────
-- User-submitted feedback is personal data; remove it with the user.
SELECT _drop_fk('public', 'feedback', 'user_id');

ALTER TABLE public.feedback
  ADD CONSTRAINT feedback_user_id_fkey
  FOREIGN KEY (user_id)
  REFERENCES auth.users(id)
  ON DELETE CASCADE;


-- ── Clean up helper ───────────────────────────────────────────────────────────
DROP FUNCTION _drop_fk(text, text, text);


-- ======================================================================
-- After this migration the CASCADE chain looks like:
--
--   auth.users (deleted)
--   ├─ CASCADE → public.profiles
--   │   ├─ CASCADE → card_views        (profile_id)   — their card's view log
--   │   ├─ CASCADE → saved_cards       (user_id)      — their collected cards
--   │   ├─ SET NULL → card_views       (viewer_id)    — views they made on others
--   │   └─ SET NULL → saved_cards      (saved_profile_id) — others who saved their card
--   ├─ CASCADE → resume_entries        (user_id → auth.users directly)
--   └─ CASCADE → feedback              (user_id → auth.users directly)
--
-- profiles.referred_by is a plain TEXT column storing a username string
-- (not a UUID FK), so it needs no FK treatment.
-- ======================================================================


-- ======================================================================
-- STORAGE FILES — not covered by SQL cascades
-- ======================================================================
-- Supabase Storage objects live outside Postgres and must be deleted via
-- the Storage API.  Three buckets contain user files:
--
--   Bucket    Path pattern                   deleteAccount cleans it?
--   --------- ------------------------------ -----------------------
--   avatars   {user_id}/avatar.jpg           YES  (step 3)
--   avatars   {user_id}/logo.{ext}           NO — missing
--   avatars   {user_id}/logo-nobg.png        NO — missing
--   resumes   {user_id}/resume.{ext}         NO — missing
--
-- To plug the gaps, add these two blocks to deleteAccount()
-- in src/app/actions/account.ts, BEFORE the profile row is deleted:
--
--   // Fetch resume_url before the profile row is wiped
--   const { data: profileRow } = await admin
--     .from('profiles').select('resume_url').eq('id', user.id).maybeSingle()
--
--   // Delete all files in the user's avatar/logo folder
--   const { data: avatarFiles } = await admin.storage
--     .from('avatars').list(user.id)
--   if (avatarFiles?.length) {
--     await admin.storage.from('avatars')
--       .remove(avatarFiles.map(f => `${user.id}/${f.name}`))
--   }
--
--   // Delete resume file
--   if (profileRow?.resume_url) {
--     await admin.storage.from('resumes').remove([profileRow.resume_url])
--   }
--
-- After those two additions + this SQL migration, auth.admin.deleteUser()
-- should succeed without any manual pre-deletion steps.
-- ======================================================================
