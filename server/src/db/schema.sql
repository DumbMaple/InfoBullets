-- =====================================================================
-- InfoBullets Supabase PostgreSQL Schema & Security Policies (RLS)
-- Run this complete script in your Supabase Dashboard: SQL Editor -> New Query -> Run
-- =====================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================================
-- 1. PROFILES TABLE (Mirrors auth.users with app-level preferences)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  preferences JSONB NOT NULL DEFAULT '{"categories":["all","ai","technology","science","india"],"readingMode":"comfortable"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Profiles RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Automatic Profile Creation Trigger on Supabase Auth Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, preferences)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    '{"categories":["all","ai","technology","science","india"],"readingMode":"comfortable"}'::jsonb
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email,
      name = COALESCE(EXCLUDED.name, public.profiles.name);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================================
-- 2. BOOKMARKS TABLE
-- =====================================================================
DROP TABLE IF EXISTS public.bookmarks CASCADE;
CREATE TABLE public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  article_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  source_name TEXT NOT NULL DEFAULT 'InfoBullets Wire',
  source_icon TEXT,
  url TEXT NOT NULL,
  image_url TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_bookmarks_user_article UNIQUE (user_id, article_id)
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user_created ON public.bookmarks(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookmarks_article ON public.bookmarks(article_id);

-- Bookmarks RLS
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own bookmarks" ON public.bookmarks;
CREATE POLICY "Users can view their own bookmarks"
  ON public.bookmarks FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can save their own bookmark" ON public.bookmarks;
CREATE POLICY "Users can save their own bookmark"
  ON public.bookmarks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own bookmark" ON public.bookmarks;
CREATE POLICY "Users can update their own bookmark"
  ON public.bookmarks FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own bookmark" ON public.bookmarks;
CREATE POLICY "Users can delete their own bookmark"
  ON public.bookmarks FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================================
-- 3. ARTICLE VOTES TABLE
-- =====================================================================
DROP TABLE IF EXISTS public.article_votes CASCADE;
CREATE TABLE public.article_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  article_id TEXT NOT NULL,
  direction SMALLINT NOT NULL CHECK (direction IN (-1, 1)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_votes_user_article UNIQUE (user_id, article_id)
);

CREATE INDEX IF NOT EXISTS idx_votes_article_dir ON public.article_votes(article_id, direction);
CREATE INDEX IF NOT EXISTS idx_votes_user_article ON public.article_votes(user_id, article_id);

-- Article Votes RLS
ALTER TABLE public.article_votes ENABLE ROW LEVEL SECURITY;

-- Public can read aggregated votes across all stories
DROP POLICY IF EXISTS "Anyone can view votes" ON public.article_votes;
CREATE POLICY "Anyone can view votes"
  ON public.article_votes FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can cast vote" ON public.article_votes;
CREATE POLICY "Users can cast vote"
  ON public.article_votes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can change their vote" ON public.article_votes;
CREATE POLICY "Users can change their vote"
  ON public.article_votes FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove their vote" ON public.article_votes;
CREATE POLICY "Users can remove their vote"
  ON public.article_votes FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================================
-- 4. TOPIC SUBSCRIPTIONS TABLE
-- =====================================================================
DROP TABLE IF EXISTS public.topic_subscriptions CASCADE;
CREATE TABLE public.topic_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL,
  topic_label TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_topic_user_sub UNIQUE (user_id, topic_id)
);

CREATE INDEX IF NOT EXISTS idx_topic_subs_user ON public.topic_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_topic_subs_topic ON public.topic_subscriptions(topic_id);

-- Topic Subscriptions RLS
ALTER TABLE public.topic_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their subscriptions" ON public.topic_subscriptions;
CREATE POLICY "Users can view their subscriptions"
  ON public.topic_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can follow a topic" ON public.topic_subscriptions;
CREATE POLICY "Users can follow a topic"
  ON public.topic_subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can unfollow a topic" ON public.topic_subscriptions;
CREATE POLICY "Users can unfollow a topic"
  ON public.topic_subscriptions FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================================
-- 5. NOTIFICATIONS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  article_id TEXT,
  topic_id TEXT NOT NULL,
  url TEXT,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_notifs_user_read ON public.notifications(user_id, read, created_at DESC);

-- Notifications RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can mark their notifications as read" ON public.notifications;
CREATE POLICY "Users can mark their notifications as read"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role or user can create notification" ON public.notifications;
CREATE POLICY "Service role or user can create notification"
  ON public.notifications FOR INSERT
  WITH CHECK (auth.role() = 'service_role' OR auth.uid() = user_id);
