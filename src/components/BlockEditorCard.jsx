import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { BLOCK_TYPES } from '../blocks'

async function uploadImage(file) {
  const ext = (file.name.split('.').pop() || 'png').toLowerCase()
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const { error } = await supabase.storage
    .from('site-images')
    .upload(path, file, { cacheControl: '3600', upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from('site-images').getPublicUrl(path)
  return data.publicUrl
}

function ImageField({ value, onChange }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setErr('')
    try {
      const url = await uploadImage(file)
      onChange(url)
    } catch (e2) {
      setErr('Falha no envio: ' + (e2.message || 'erro'))
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  return (
    <div className="img-field">
      {value ? <img className="img-preview" src={value} alt="" /> : <div className="img-empty">Sem imagem</div>}
      <div className="img-actions">
        <label className="btn btn-small">
          {busy ? 'Enviando...' : value ? 'Trocar imagem' : 'Enviar imagem'}
          <input type="file" accept="image/*" onChange={handleFile} hidden disabled={busy} />
        </label>
        {value ? (
          <button type="button" className="btn btn-small btn-ghost" onClick={() => onChange('')}>Remover</button>
        ) : null}
      </div>
      {err ? <p className="field-error">{err}</p> : null}
    </div>
  )
}

function ImagesField({ value, onChange }) {
  const list = Array.isArray(value) ? value : []
  return (
    <div className="images-field">
      <div className="images-grid">
        {list.map((url, i) => (
          <div key={i} className="images-item">
            <img src={url} alt="" />
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={() => onChange(list.filter((_, j) => j !== i))}
            >Remover</button>
          </div>
        ))}
      </div>
      <ImageField value="" onChange={(url) => url && onChange([...list, url])} />
      <p className="muted small">Envie uma imagem por vez; ela é adicionada à galeria.</p>
    </div>
  )
}

function Field({ field, value, onChange }) {
  if (field.type === 'textarea') {
    return (
      <label className="field">
        <span>{field.label}</span>
        <textarea rows={4} value={value || ''} onChange={(e) => onChange(e.target.value)} />
      </label>
    )
  }
  if (field.type === 'image') {
    return (
      <div className="field">
        <span>{field.label}</span>
        <ImageField value={value} onChange={onChange} />
      </div>
    )
  }
  if (field.type === 'images') {
    return (
      <div className="field">
        <span>{field.label}</span>
        <ImagesField value={value} onChange={onChange} />
      </div>
    )
  }
  return (
    <label className="field">
      <span>{field.label}</span>
      <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

export default function BlockEditorCard({
  block, index, total, dirty, saving,
  onChange, onSave, onDelete, onMoveUp, onMoveDown,
}) {
  const def = BLOCK_TYPES[block.type]
  if (!def) return null

  function setField(key, val) {
    onChange({ ...block.content, [key]: val })
  }

  return (
    <div className={'edit-card' + (dirty ? ' is-dirty' : '')}>
      <div className="edit-card-head">
        <span className="edit-card-type">
          <span className="type-icon">{def.icon}</span> {def.label}
        </span>
        <div className="edit-card-actions">
          <button type="button" className="btn btn-icon" disabled={index === 0} onClick={onMoveUp} title="Mover para cima">↑</button>
          <button type="button" className="btn btn-icon" disabled={index === total - 1} onClick={onMoveDown} title="Mover para baixo">↓</button>
          <button type="button" className="btn btn-icon btn-danger" onClick={onDelete} title="Excluir bloco">✕</button>
        </div>
      </div>

      <div className="edit-card-body">
        {def.fields.map((f) => (
          <Field key={f.key} field={f} value={block.content?.[f.key]} onChange={(v) => setField(f.key, v)} />
        ))}
      </div>

      <div className="edit-card-foot">
        {dirty ? <span className="dirty-dot">Alterações não salvas</span> : <span className="saved-dot">Salvo</span>}
        <button type="button" className="btn btn-primary btn-small" disabled={!dirty || saving} onClick={onSave}>
          {saving ? 'Salvando...' : 'Salvar bloco'}
        </button>
      </div>
    </div>
  )
}
