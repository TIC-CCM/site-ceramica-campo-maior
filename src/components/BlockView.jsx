// Renderiza um bloco para o site público (modo leitura).

function youtubeEmbed(url) {
  if (!url) return null
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/)
  return m ? `https://www.youtube.com/embed/${m[1]}` : null
}

function onlyDigits(s) {
  return (s || '').replace(/\D/g, '')
}

export default function BlockView({ block }) {
  const c = block.content || {}

  switch (block.type) {
    case 'title':
      return (
        <header className="blk blk-title">
          <h2>{c.text}</h2>
          {c.subtitle ? <p className="blk-subtitle">{c.subtitle}</p> : null}
        </header>
      )

    case 'text':
      return (
        <div className="blk blk-text">
          {String(c.body || '').split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )

    case 'image':
      if (!c.url) return null
      return (
        <figure className="blk blk-image">
          <img src={c.url} alt={c.caption || ''} loading="lazy" />
          {c.caption ? <figcaption>{c.caption}</figcaption> : null}
        </figure>
      )

    case 'gallery': {
      const imgs = Array.isArray(c.images) ? c.images.filter(Boolean) : []
      if (!imgs.length) return null
      return (
        <div className="blk blk-gallery">
          {imgs.map((src, i) => (
            <img key={i} src={src} alt="" loading="lazy" />
          ))}
        </div>
      )
    }

    case 'button':
      if (!c.href) return null
      return (
        <div className="blk blk-button">
          <a className="btn-cta" href={c.href} target="_blank" rel="noopener noreferrer">
            {c.label || 'Clique aqui'}
          </a>
        </div>
      )

    case 'contact':
      return (
        <div className="blk blk-contact">
          <div className="contact-grid">
            {c.phone ? (
              <a href={`tel:${onlyDigits(c.phone)}`}>📞 {c.phone}</a>
            ) : null}
            {c.whatsapp ? (
              <a href={`https://wa.me/${onlyDigits(c.whatsapp)}`} target="_blank" rel="noopener noreferrer">
                💬 WhatsApp
              </a>
            ) : null}
            {c.email ? <a href={`mailto:${c.email}`}>✉️ {c.email}</a> : null}
            {c.address ? <span>📍 {c.address}</span> : null}
          </div>
        </div>
      )

    case 'map': {
      if (!c.query) return null
      const src = `https://www.google.com/maps?q=${encodeURIComponent(c.query)}&output=embed`
      return (
        <div className="blk blk-map">
          <iframe
            title="Mapa"
            src={src}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      )
    }

    case 'video': {
      const embed = youtubeEmbed(c.url)
      if (!embed) return null
      return (
        <div className="blk blk-video">
          <iframe
            title="Vídeo"
            src={embed}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )
    }

    default:
      return null
  }
}
