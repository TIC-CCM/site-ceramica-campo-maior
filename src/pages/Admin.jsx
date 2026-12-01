import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { BLOCK_TYPES, newBlockContent } from '../blocks'
import BlockEditorCard from '../components/BlockEditorCard'
import ImageField from '../components/ImageField'

// ----------------------------------------------------------------
// Tela de login
// ----------------------------------------------------------------
function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setErr('E-mail ou senha incorretos.')
    setBusy(false)
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <h1>Área administrativa</h1>
        <p className="muted">Entre para editar o site da Cerâmica Campo Maior.</p>
        <label className="field">
          <span>E-mail</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        </label>
        <label className="field">
          <span>Senha</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        {err ? <p className="field-error">{err}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Entrando...' : 'Entrar'}
        </button>
        <Link className="muted small" to="/">← Voltar ao site</Link>
      </form>
    </div>
  )
}

// ----------------------------------------------------------------
// Menu para adicionar blocos
// ----------------------------------------------------------------
function AddBlockMenu({ onAdd }) {
  return (
    <div className="add-menu">
      <span className="add-menu-title">Adicionar bloco:</span>
      <div className="add-menu-buttons">
        {Object.entries(BLOCK_TYPES).map(([type, def]) => (
          <button key={type} type="button" className="add-btn" onClick={() => onAdd(type)} title={def.description}>
            <span className="type-icon">{def.icon}</span> {def.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// ----------------------------------------------------------------
// Painel de configurações (nome, logo, cores, contato)
// ----------------------------------------------------------------
const SETTING_FIELDS = [
  { key: 'siteName', label: 'Nome da empresa', type: 'text' },
  { key: 'tagline', label: 'Slogan / Desde', type: 'text' },
  { key: 'logoUrl', label: 'Logo da empresa (aparece no topo do site)', type: 'image' },
  { key: 'whatsapp', label: 'WhatsApp (só números)', type: 'text' },
  { key: 'email', label: 'E-mail', type: 'text' },
  { key: 'instagram', label: 'Link do Instagram', type: 'text' },
  { key: 'address', label: 'Endereço', type: 'text' },
  { key: 'primaryColor', label: 'Cor principal (vermelho)', type: 'color' },
  { key: 'secondaryColor', label: 'Cor secundária (azul)', type: 'color' },
]

function SettingsPanel({ settings, onSave }) {
  const [local, setLocal] = useState(settings)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  function set(key, val) {
    setLocal((s) => ({ ...s, [key]: val }))
    setSaved(false)
  }

  async function save() {
    setSaving(true)
    await onSave(local)
    setSaving(false)
    setSaved(true)
  }

  return (
    <details className="settings-panel">
      <summary>⚙️ Configurações do site (nome, logo, cores, contato)</summary>
      <div className="settings-grid">
        {SETTING_FIELDS.map((f) => {
          if (f.type === 'image') {
            return (
              <div key={f.key} className="field settings-logo">
                <span>{f.label}</span>
                <ImageField value={local[f.key]} onChange={(url) => set(f.key, url)} label="Enviar logo" />
              </div>
            )
          }
          return (
            <label key={f.key} className="field">
              <span>{f.label}</span>
              {f.type === 'color' ? (
                <input type="color" value={local[f.key] || '#000000'} onChange={(e) => set(f.key, e.target.value)} />
              ) : (
                <input type="text" value={local[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />
              )}
            </label>
          )
        })}
      </div>
      <button className="btn btn-primary btn-small" onClick={save} disabled={saving}>
        {saving ? 'Salvando...' : saved ? 'Salvo ✓' : 'Salvar configurações'}
      </button>
    </details>
  )
}

// ----------------------------------------------------------------
// Editor principal
// ----------------------------------------------------------------
function Editor({ session }) {
  const [blocks, setBlocks] = useState([])
  const [settings, setSettings] = useState({})
  const [dirtyIds, setDirtyIds] = useState(new Set())
  const [savingId, setSavingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    async function load() {
      const [{ data: blocksData }, { data: setData }] = await Promise.all([
        supabase.from('blocks').select('*').order('position', { ascending: true }),
        supabase.from('settings').select('data').eq('id', 1).maybeSingle(),
      ])
      setBlocks(blocksData || [])
      setSettings(setData?.data || {})
      setLoading(false)
    }
    load()
  }, [])

  function markDirty(id) {
    setDirtyIds((s) => new Set(s).add(id))
  }
  function clearDirty(id) {
    setDirtyIds((s) => { const n = new Set(s); n.delete(id); return n })
  }

  function updateContent(id, content) {
    setBlocks((bs) => bs.map((b) => (b.id === id ? { ...b, content } : b)))
    markDirty(id)
  }

  async function saveBlock(id) {
    const block = blocks.find((b) => b.id === id)
    if (!block) return
    setSavingId(id)
    const { error } = await supabase
      .from('blocks')
      .update({ content: block.content, updated_at: new Date().toISOString() })
      .eq('id', id)
    setSavingId(null)
    if (error) { setMsg('Erro ao salvar. Verifique se você está logado.'); return }
    clearDirty(id)
  }

  async function addBlock(type) {
    const position = blocks.length
    const content = newBlockContent(type)
    const { data, error } = await supabase
      .from('blocks')
      .insert({ type, content, position })
      .select()
      .single()
    if (error) { setMsg('Erro ao adicionar bloco.'); return }
    setBlocks((bs) => [...bs, data])
    markDirty(data.id)
  }

  async function deleteBlock(id) {
    if (!window.confirm('Excluir este bloco? Essa ação não pode ser desfeita.')) return
    const { error } = await supabase.from('blocks').delete().eq('id', id)
    if (error) { setMsg('Erro ao excluir.'); return }
    setBlocks((bs) => bs.filter((b) => b.id !== id))
    clearDirty(id)
  }

  async function move(index, dir) {
    const target = index + dir
    if (target < 0 || target >= blocks.length) return
    const reordered = [...blocks]
    const tmp = reordered[index]
    reordered[index] = reordered[target]
    reordered[target] = tmp
    setBlocks(reordered)
    // persiste as duas posições trocadas
    await Promise.all([
      supabase.from('blocks').update({ position: index }).eq('id', reordered[index].id),
      supabase.from('blocks').update({ position: target }).eq('id', reordered[target].id),
    ])
  }

  async function saveSettings(data) {
    setSettings(data)
    await supabase.from('settings').update({ data }).eq('id', 1)
  }

  async function logout() {
    await supabase.auth.signOut()
  }

  const brandStyle = useMemo(() => ({
    '--brand-primary': settings.primaryColor || '#E2211C',
    '--brand-secondary': settings.secondaryColor || '#272B8C',
  }), [settings.primaryColor, settings.secondaryColor])

  if (loading) return <div className="admin"><p className="muted">Carregando editor...</p></div>

  return (
    <div className="admin" style={brandStyle}>
      <div className="admin-bar">
        <div className="container admin-bar-inner">
          <strong>Editor — {settings.siteName || 'Cerâmica Campo Maior'}</strong>
          <div className="admin-bar-actions">
            <a className="btn btn-small btn-ghost" href="/" target="_blank" rel="noopener noreferrer">Ver site ↗</a>
            <span className="muted small">{session.user?.email}</span>
            <button className="btn btn-small" onClick={logout}>Sair</button>
          </div>
        </div>
      </div>

      <div className="container admin-content">
        {msg ? <p className="field-error">{msg}</p> : null}

        <SettingsPanel settings={settings} onSave={saveSettings} />

        <AddBlockMenu onAdd={addBlock} />

        {blocks.length === 0 ? (
          <p className="muted">Nenhum bloco ainda. Use "Adicionar bloco" acima para começar.</p>
        ) : (
          <div className="edit-list">
            {blocks.map((b, i) => (
              <BlockEditorCard
                key={b.id}
                block={b}
                index={i}
                total={blocks.length}
                dirty={dirtyIds.has(b.id)}
                saving={savingId === b.id}
                onChange={(content) => updateContent(b.id, content)}
                onSave={() => saveBlock(b.id)}
                onDelete={() => deleteBlock(b.id)}
                onMoveUp={() => move(i, -1)}
                onMoveDown={() => move(i, 1)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ----------------------------------------------------------------
export default function Admin() {
  const [session, setSession] = useState(undefined) // undefined = carregando

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <div className="admin"><p className="muted" style={{ padding: 32 }}>Carregando...</p></div>
  if (!session) return <Login />
  return <Editor session={session} />
}
