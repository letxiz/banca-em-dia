import { Pressable, StyleSheet, Text } from 'react-native';

import { alturas, cantos, cores, fontes, tamanhos } from './tema';

type Props = {
  texto: string;
  onPress: () => void;
  tipo?: 'normal' | 'perigo' | 'principal';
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
        tipo === 'principal' && styles.principal,
        pressed && styles.apertado,
      ]}>
      <Text
        style={[
          styles.texto,
          tipo === 'perigo' && styles.textoPerigo,
          tipo === 'principal' && styles.textoPrincipal,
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
  principal: { backgroundColor: cores.primaria },
  texto: {
    textAlign: 'center',
    fontFamily: fontes.forte,
    fontSize: tamanhos.textoGrande,
    color: cores.primaria,
  },
  textoPerigo: { color: cores.apagadaTexto },
  textoPrincipal: { color: cores.superficie },
  apertado: { opacity: 0.7 },
});
