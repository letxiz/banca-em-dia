export const cores = {
  primaria: '#2F6B45', // botões principais, aba ativa, barra de limite
  menta: '#E3F1E6', // cartões de destaque, botão do lápis, teclado apagar
  fundo: '#F5FAF6',
  superficie: '#FFFFFF',
  destaque: '#F2C14E', // Salvar venda, Salvar correção, Baixar vendas (texto escuro)
  texto: '#1F2A22',
  textoSuave: '#55665A',
  borda: '#DCE8DF',
  trilho: '#EEF3EF', // fundo das barras
  dinheiro: '#8A6D1F',
  pix: '#2B6CB0',
  debito: '#7A5AA6',
  credito: '#A3466B',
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
