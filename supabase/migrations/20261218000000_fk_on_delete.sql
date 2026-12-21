BEGIN;
ALTER TABLE public.saved_cards DROP CONSTRAINT IF EXISTS saved_cards_user_id_fkey,
  ADD CONSTRAINT saved_cards_user_id_fkey FOREIGN KEY (user_id)
  REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.saved_cards DROP CONSTRAINT IF EXISTS saved_cards_saved_profile_id_fkey,
  ADD CONSTRAINT saved_cards_saved_profile_id_fkey FOREIGN KEY (saved_profile_id)
  REFERENCES public.profiles(id) ON DELETE CASCADE;
ALTER TABLE public.card_views DROP CONSTRAINT IF EXISTS card_views_profile_id_fkey,
  ADD CONSTRAINT card_views_profile_id_fkey FOREIGN KEY (profile_id)
  REFERENCES public.profiles(id) ON DELETE CASCADE;
ALTER TABLE public.card_views ALTER COLUMN viewer_id DROP NOT NULL;
ALTER TABLE public.card_views DROP CONSTRAINT IF EXISTS card_views_viewer_id_fkey,
  ADD CONSTRAINT card_views_viewer_id_fkey FOREIGN KEY (viewer_id)
  REFERENCES auth.users(id) ON DELETE SET NULL;
COMMIT;
