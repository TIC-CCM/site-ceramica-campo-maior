import { useState } from 'react'
import { supabase } from '../supabaseClient'

export async function uploadImage(file) {
  const ext = (file.name.split('.').pop() || 'png').toLowerCase()
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const { error } = await supabase.storage
    .from('site-images')
    .upload(path, file, { cacheControl: '3600', upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from('site-images').getPublicUrl(path)
  return data.publicUrl
}

export default function ImageField({ value, onChange, label }) {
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
          {busy ? 'Enviando...' : value ? 'Trocar imagem' : (label || 'Enviar imagem')}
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
