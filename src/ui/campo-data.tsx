import { StyleSheet, Text, TextInput, View } from 'react-native';

import { formatarDataDigitada } from '@/utils/datas';

import { cantos, cores, fontes, tamanhos } from './tema';

type Props = {
  rotulo: string;
  texto: string;
  /** Recebe o texto já com as barras. */
  aoMudar: (texto: string) => void;
  aoSair?: () => void;
  erro: string | null;
};

export function CampoData({ rotulo, texto, aoMudar, aoSair, erro }: Props) {
  return (
    <View style={styles.tudo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <TextInput
        accessibilityLabel={rotulo}
        value={texto}
        onChangeText={(digitado) => aoMudar(formatarDataDigitada(digitado))}
        onBlur={aoSair}
        keyboardType="number-pad"
        maxLength={10}
        placeholder="dia/mês/ano"
        placeholderTextColor={cores.textoSuave}
        style={[styles.campo, erro !== null && styles.campoErrado]}
      />
      {erro !== null && (
        <Text style={styles.erro} accessibilityRole="alert">
          {erro}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tudo: { gap: 8 },
  rotulo: { marginTop: 4, fontFamily: fontes.media, fontSize: tamanhos.texto, color: cores.texto },
  campo: {
    minHeight: 56,
    paddingHorizontal: 14,
    borderRadius: cantos.botao,
    borderWidth: 2,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    fontFamily: fontes.forte,
    fontSize: 20,
    color: cores.texto,
  },
  campoErrado: { borderColor: cores.alerta },
  erro: { fontFamily: fontes.forte, fontSize: tamanhos.texto, color: cores.alerta },
});
