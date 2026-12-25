import { Pressable, StyleSheet, Text } from 'react-native';

import { alturas, cantos, cores, fontes, tamanhos } from './tema';

type Props = {
  texto: string;
  onPress: () => void;
  tipo?: 'normal' | 'perigo' | 'destaque';
};

/** Os de salvar são maiores e ficam no rodapé das telas. */
export function Botao({ texto, onPress, tipo = 'normal' }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.botao,
        tipo === 'perigo' && styles.perigo,
        tipo === 'destaque' && styles.destaque,
        pressed && styles.apertado,
      ]}>
      <Text
        style={[
          styles.texto,
          tipo === 'perigo' && styles.textoPerigo,
          tipo === 'destaque' && styles.textoDestaque,
        ]}>
        {texto}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    minHeight: alturas.botao,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: cantos.botao,
    backgroundColor: cores.menta,
  },
  perigo: { backgroundColor: cores.apagadaFundo },
  destaque: { backgroundColor: cores.destaque },
  texto: {
    textAlign: 'center',
    fontFamily: fontes.forte,
    fontSize: tamanhos.textoGrande,
    color: cores.primaria,
  },
  textoPerigo: { color: cores.apagadaTexto },
  textoDestaque: { color: cores.texto },
  apertado: { opacity: 0.7 },
});
