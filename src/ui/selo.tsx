import { StyleSheet, Text } from 'react-native';

import type { Acao } from '@/data/historico';

import { cores, fontes } from './tema';

const TIPOS: Record<Acao, { nome: string; fundo: string; texto: string }> = {
  editada: { nome: 'corrigida', fundo: cores.corrigidaFundo, texto: cores.corrigidaTexto },
  apagada: { nome: 'apagada', fundo: cores.apagadaFundo, texto: cores.apagadaTexto },
  restaurada: { nome: 'restaurada', fundo: cores.menta, texto: cores.primaria },
};

export function Selo({ tipo }: { tipo: Acao }) {
  const { nome, fundo, texto } = TIPOS[tipo];
  return <Text style={[styles.selo, { backgroundColor: fundo, color: texto }]}>{nome}</Text>;
}

const styles = StyleSheet.create({
  selo: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
    fontFamily: fontes.forte,
    fontSize: 14,
  },
});
