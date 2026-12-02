// Keep-alive do Supabase.
// No plano gratuito, o projeto Supabase PAUSA apos 7 dias sem nenhum acesso.
// Esta funcao agendada faz um acesso automatico 1x por dia, mantendo o
// projeto sempre ativo (o site nunca "cai" por inatividade).
//
// Os valores abaixo sao PUBLICOS por natureza (a chave anon ja vai no
// codigo do site), entao nao ha segredo exposto aqui.

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL || 'https://nrlkwpcbksetgggbhqpt.supabase.co'
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ybGt3cGNia3NldGdnZ2JocXB0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNDgyMjIsImV4cCI6MjExMTcyNDIyMn0.XUz1oXoMEqXKc56ZjkMErEFBGDnp2r_65WkhDnPq6To'

export default async () => {
  try {
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/settings?select=id&limit=1`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
      }
    )
    console.log('keepalive: Supabase respondeu', r.status)
  } catch (e) {
    console.log('keepalive: erro ao acessar o Supabase -', e.message)
  }
  return new Response('ok')
}

// Roda uma vez por dia (bem dentro da janela de 7 dias do Supabase).
export const config = { schedule: '@daily' }
