import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import BlockView from '../components/BlockView'

function onlyDigits(s) {
  return (s || '').replace(/\D/g, '')
}

export default function PublicSite() {
  const [blocks, setBlocks] = useState([])
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [logoBroken, setLogoBroken] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      const [{ data: blocksData, error: bErr }, { data: setData }] = await Promise.all([
        supabase.from('blocks').select('*').order('position', { ascending: true }),
        supabase.from('settings').select('data').eq('id', 1).maybeSingle(),
      ])
      if (!active) return
      if (bErr) setError('Não foi possível carregar o conteúdo.')
      setBlocks(blocksData || [])
      setSettings(setData?.data || {})
      setLoading(false)
    }
    load()
    return () => { active = false }
  }, [])

  // Aplica as cores da marca
  const primary = settings?.primaryColor || '#E2211C'
  const secondary = settings?.secondaryColor || '#272B8C'
  const style = { '--brand-primary': primary, '--brand-secondary': secondary }

  const siteName = settings?.siteName || 'Cerâmica Campo Maior'
  const tagline = settings?.tagline || 'desde 1983'
  const logoUrl = settings?.logoUrl || ''

  // Sempre que o endereço do logo mudar, tentar carregar de novo
  useEffect(() => { setLogoBroken(false) }, [logoUrl])

  return (
    <div className="site" style={style}>
      <header className="site-header">
        <div className="container site-header-inner">
          <div className="brand">
            {!loading && logoUrl && !logoBroken ? (
              <img
                key={logoUrl}
                className="brand-logo"
                src={logoUrl}
                alt={siteName}
                onError={() => setLogoBroken(true)}
              />
            ) : (
              <div className="brand-text">
                <strong>{siteName}</strong>
                {tagline ? <span>{tagline}</span> : null}
              </div>
            )}
          </div>
          {settings?.whatsapp ? (
            <a
              className="header-cta"
              href={`https://wa.me/${onlyDigits(settings.whatsapp)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Fale conosco
            </a>
          ) : null}
        </div>
      </header>

      <main className="container site-main">
        {loading ? (
          <p className="muted">Carregando...</p>
        ) : error ? (
          <p className="muted">{error}</p>
        ) : blocks.length === 0 ? (
          <p className="muted">Site ainda sem conteúdo. Entre em <Link to="/admin">/admin</Link> para começar.</p>
        ) : (
          blocks.map((b) => <BlockView key={b.id} block={b} />)
        )}
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-contact">
            {settings?.address ? <span>📍 {settings.address}</span> : null}
            {settings?.whatsapp ? (
              <a href={`https://wa.me/${onlyDigits(settings.whatsapp)}`} target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
            ) : null}
            {settings?.email ? <a href={`mailto:${settings.email}`}>✉️ {settings.email}</a> : null}
            {settings?.instagram ? (
              <a href={settings.instagram} target="_blank" rel="noopener noreferrer">📷 Instagram</a>
            ) : null}
          </div>
          <p className="footer-copy">
            © {new Date().getFullYear()} {siteName} — {tagline}
          </p>
          <Link className="admin-link" to="/admin">Área administrativa</Link>
        </div>
      </footer>
    </div>
  )
}
