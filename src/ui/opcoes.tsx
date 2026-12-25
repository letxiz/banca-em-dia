import { Pressable, StyleSheet, Text, View } from 'react-native';

import { alturas, cantos, cores, fontes, tamanhos } from './tema';

type Props<T extends string> = {
  opcoes: readonly { valor: T; nome: string }[];
  escolhida: T;
  aoEscolher: (valor: T) => void;
};

/** Escolha de uma entre poucas opções, todas à vista. */
export function Opcoes<T extends string>({ opcoes, escolhida, aoEscolher }: Props<T>) {
  return (
    <View style={styles.opcoes} accessibilityRole="radiogroup">
      {opcoes.map(({ valor, nome }) => {
        const marcada = valor === escolhida;
        return (
          <Pressable
            key={valor}
            accessibilityRole="radio"
            accessibilityState={{ checked: marcada }}
            onPress={() => aoEscolher(valor)}
            style={[styles.opcao, marcada && styles.marcada]}>
            <Text style={[styles.texto, marcada && styles.textoMarcada]}>{nome}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcao: {
    flexGrow: 1,
    minHeight: alturas.botao,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: cantos.botao,
    backgroundColor: cores.menta,
  },
  marcada: { backgroundColor: cores.primaria },
  texto: { fontFamily: fontes.forte, fontSize: tamanhos.texto, color: cores.primaria },
  textoMarcada: { color: cores.superficie },
});
