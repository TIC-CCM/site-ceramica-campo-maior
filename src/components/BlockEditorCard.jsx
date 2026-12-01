import { BLOCK_TYPES } from '../blocks'
import ImageField from './ImageField'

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
