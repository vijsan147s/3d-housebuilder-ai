import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

  // Validate credentials in development
  if (process.env.NODE_ENV === 'development') {
    const isPlaceholder = supabaseUrl === 'https://placeholder.supabase.co' || supabaseKey === 'placeholder-key'
    
    if (isPlaceholder) {
      console.error(
        '🚨 Supabase Configuration Error:\n' +
        'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local\n' +
        'Authentication will not work until you add valid Supabase credentials.\n\n' +
        'To fix this:\n' +
        '1. Create a Supabase project at https://supabase.com\n' +
        '2. Add these variables to your .env.local file:\n' +
        '   NEXT_PUBLIC_SUPABASE_URL=your-project-url\n' +
        '   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key\n' +
        '3. Restart the dev server (npm run dev)'
      )
    } else {
      console.log('✅ Supabase client configured successfully')
    }
  }

  return createBrowserClient(supabaseUrl, supabaseKey)
}
