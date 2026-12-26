-- Downloads tracking table
CREATE TABLE IF NOT EXISTS public.downloads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('png', 'glb', 'render')),
  file_url TEXT,
  file_name TEXT,
  file_size INTEGER,
  resolution TEXT,
  status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Render queue table
CREATE TABLE IF NOT EXISTS public.render_queue (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  resolution TEXT NOT NULL,
  quality TEXT DEFAULT 'high' CHECK (quality IN ('medium', 'high', 'ultra')),
  status TEXT DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  progress INTEGER DEFAULT 0,
  result_url TEXT,
  error_message TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_downloads_user_id ON public.downloads(user_id);
CREATE INDEX IF NOT EXISTS idx_downloads_project_id ON public.downloads(project_id);
CREATE INDEX IF NOT EXISTS idx_downloads_created_at ON public.downloads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_render_queue_user_id ON public.render_queue(user_id);
CREATE INDEX IF NOT EXISTS idx_render_queue_status ON public.render_queue(status);
CREATE INDEX IF NOT EXISTS idx_render_queue_created_at ON public.render_queue(created_at DESC);

-- RLS Policies

-- Enable RLS
ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.render_queue ENABLE ROW LEVEL SECURITY;

-- Downloads policies
CREATE POLICY "Users can view own downloads" ON public.downloads
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own downloads" ON public.downloads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Render queue policies
CREATE POLICY "Users can view own renders" ON public.render_queue
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own renders" ON public.render_queue
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own renders" ON public.render_queue
  FOR UPDATE USING (auth.uid() = user_id);
