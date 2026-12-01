// Definição dos tipos de bloco disponíveis no editor.
// Para criar um novo tipo de bloco, basta adicionar um item aqui
// e tratar a renderização em BlockView.jsx.

export const BLOCK_TYPES = {
  title: {
    label: 'Título',
    icon: 'H',
    description: 'Um título grande com subtítulo opcional',
    defaults: { text: 'Novo título', subtitle: '' },
    fields: [
      { key: 'text', label: 'Título', type: 'text' },
      { key: 'subtitle', label: 'Subtítulo (opcional)', type: 'text' },
    ],
  },
  text: {
    label: 'Texto',
    icon: '¶',
    description: 'Um parágrafo de texto',
    defaults: { body: 'Escreva seu texto aqui...' },
    fields: [
      { key: 'body', label: 'Texto', type: 'textarea' },
    ],
  },
  image: {
    label: 'Imagem',
    icon: '🖼',
    description: 'Uma imagem com legenda opcional',
    defaults: { url: '', caption: '' },
    fields: [
      { key: 'url', label: 'Imagem', type: 'image' },
      { key: 'caption', label: 'Legenda (opcional)', type: 'text' },
    ],
  },
  gallery: {
    label: 'Galeria',
    icon: '▦',
    description: 'Várias imagens lado a lado',
    defaults: { images: [] },
    fields: [
      { key: 'images', label: 'Imagens', type: 'images' },
    ],
  },
  button: {
    label: 'Botão / Link',
    icon: '⬛',
    description: 'Um botão clicável que leva a um link',
    defaults: { label: 'Clique aqui', href: '' },
    fields: [
      { key: 'label', label: 'Texto do botão', type: 'text' },
      { key: 'href', label: 'Link (https://... ou https://wa.me/55...)', type: 'text' },
    ],
  },
  contact: {
    label: 'Contato',
    icon: '✆',
    description: 'Telefone, WhatsApp, e-mail e endereço',
    defaults: { phone: '', whatsapp: '', email: '', address: '' },
    fields: [
      { key: 'phone', label: 'Telefone', type: 'text' },
      { key: 'whatsapp', label: 'WhatsApp (só números, ex: 5586999998888)', type: 'text' },
      { key: 'email', label: 'E-mail', type: 'text' },
      { key: 'address', label: 'Endereço', type: 'text' },
    ],
  },
  map: {
    label: 'Mapa',
    icon: '📍',
    description: 'Mapa do Google com o endereço',
    defaults: { query: '' },
    fields: [
      { key: 'query', label: 'Endereço para o mapa', type: 'text' },
    ],
  },
  video: {
    label: 'Vídeo',
    icon: '▶',
    description: 'Um vídeo do YouTube',
    defaults: { url: '' },
    fields: [
      { key: 'url', label: 'Link do YouTube', type: 'text' },
    ],
  },
}

export function newBlockContent(type) {
  const def = BLOCK_TYPES[type]
  return def ? JSON.parse(JSON.stringify(def.defaults)) : {}
}
