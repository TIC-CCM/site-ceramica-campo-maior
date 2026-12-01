import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !key) {
  console.warn(
    '[Cerâmica Campo Maior] Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY ' +
    '(copie .env.example para .env e preencha, ou configure no painel da Netlify).'
  )
}

export const supabase = createClient(url || 'http://localhost', key || 'public-anon-key')
