import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { cantos, cores, fontes, tamanhos } from './tema';

export function Cartao({ titulo, children }: PropsWithChildren<{ titulo: string }>) {
  return (
    <View style={styles.cartao}>
      <Text style={styles.titulo} accessibilityRole="header">
        {titulo}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: {
    gap: 8,
    padding: 16,
    borderRadius: cantos.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  titulo: { fontFamily: fontes.forte, fontSize: tamanhos.textoGrande, color: cores.texto },
});
