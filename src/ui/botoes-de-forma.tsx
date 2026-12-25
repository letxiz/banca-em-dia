import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import type { Forma } from '@/data/vendas';

import { formas, ordemDasFormas } from './formas';
import { alturas, cantos, cores, fontes } from './tema';

// Abaixo disso, "Dinheiro" não cabe em meia tela, e os botões ficam um embaixo do outro.
const LARGURA_PARA_DUAS_COLUNAS = 290;

/** Primeiro toque de uma venda nova: como a pessoa pagou. */
export function BotoesDeForma({ aoEscolher }: { aoEscolher: (forma: Forma) => void }) {
  const { width, fontScale } = useWindowDimensions();
  const duasColunas = width / fontScale >= LARGURA_PARA_DUAS_COLUNAS;

  return (
    <View style={styles.botoes}>
      {ordemDasFormas.map((forma) => {
        const { nome, comPreposicao, cor, fundo, Icone } = formas[forma];
        return (
          <Pressable
            key={forma}
            accessibilityRole="button"
            accessibilityLabel={`Nova venda ${comPreposicao}`}
            onPress={() => aoEscolher(forma)}
            style={({ pressed }) => [
              styles.botao,
              { backgroundColor: fundo, flexBasis: duasColunas ? '45%' : '100%' },
              pressed && styles.apertado,
            ]}>
            <Icone color={cor} size={28} />
            <Text style={styles.texto}>{nome}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  botao: {
    flexGrow: 1,
    minHeight: alturas.botaoForma,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: cantos.botao,
  },
  texto: { fontFamily: fontes.extraForte, fontSize: 20, color: cores.texto },
  apertado: { opacity: 0.7 },
});
