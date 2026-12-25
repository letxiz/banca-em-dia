import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cores, fontes, tamanhos } from '@/ui/tema';

type Props = PropsWithChildren<{ titulo: string }>;

// Provisória: sai quando as telas de verdade entrarem.
export function TelaEmConstrucao({ titulo, children }: Props) {
  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <View style={styles.conteudo}>
        <Text style={styles.titulo} accessibilityRole="header">
          {titulo}
        </Text>
        <Text style={styles.texto}>Esta parte ainda está sendo feita.</Text>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 20, gap: 16 },
  titulo: { fontFamily: fontes.extraForte, fontSize: tamanhos.titulo, color: cores.texto },
  texto: { fontFamily: fontes.normal, fontSize: tamanhos.textoGrande, color: cores.textoSuave },
});
