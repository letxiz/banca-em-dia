import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { alturas, cantos, cores, fontes, tamanhos } from './tema';

/** Botão de voltar e título das telas que abrem por cima das abas. */
export function Topo({ titulo }: { titulo: string }) {
  return (
    <View style={styles.topo}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={({ pressed }) => [styles.voltar, pressed && styles.apertado]}>
        <ArrowLeft color={cores.primaria} size={26} />
      </Pressable>
      <Text style={styles.titulo} accessibilityRole="header">
        {titulo}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  voltar: {
    width: alturas.botao,
    height: alturas.botao,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: cantos.botao,
    backgroundColor: cores.menta,
  },
  titulo: {
    flex: 1,
    fontFamily: fontes.extraForte,
    fontSize: tamanhos.titulo,
    color: cores.texto,
  },
  apertado: { opacity: 0.7 },
});
