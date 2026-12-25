export const cores = {
  primaria: '#2F6B45', // botões principais e de salvar, aba ativa, barras
  menta: '#E3F1E6', // cartões de destaque, botão do lápis, teclado apagar
  fundo: '#F5FAF6',
  superficie: '#FFFFFF',
  amarelo: '#F2C14E', // só no desenho da logo
  texto: '#1F2A22',
  textoSuave: '#55665A',
  borda: '#DCE8DF',
  trilho: '#EEF3EF', // fundo das barras
  // Formas de pagamento: ícone forte sobre fundo claro do mesmo tom.
  dinheiro: '#2F6B45',
  dinheiroFundo: '#DDF0E2',
  pix: '#0F6B70',
  pixFundo: '#D6EEEE',
  debito: '#345E93',
  debitoFundo: '#E0EAF6',
  credito: '#8F5512',
  creditoFundo: '#FAEBD3',
  atencao: '#C98A0B',
  alerta: '#B83A2E',
  corrigidaFundo: '#FFF3D1',
  corrigidaTexto: '#6B5413',
  apagadaFundo: '#FBE3E0',
  apagadaTexto: '#8A2A21',
} as const;

// Cada peso da Nunito é uma família própria: use `fontFamily`, nunca `fontWeight`.
export const fontes = {
  normal: 'Nunito_400Regular',
  media: 'Nunito_600SemiBold',
  forte: 'Nunito_700Bold',
  extraForte: 'Nunito_800ExtraBold',
} as const;

export const tamanhos = {
  texto: 16,
  textoGrande: 18,
  titulo: 24,
  valorPrincipal: 44,
} as const;

export const alturas = {
  botao: 48,
  botaoForma: 66,
  botaoSalvar: 60,
  tecla: 68,
} as const;

export const cantos = {
  cartao: 18,
  botao: 16,
} as const;
