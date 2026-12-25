import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { precisaDeCopia } from '@/data/backup';

import { Botao } from './botao';
import { cantos, cores, fontes, tamanhos } from './tema';
import { useAoFocar } from './use-ao-focar';

/** Some sozinho quando a cópia é guardada. */
export function AvisoCopia() {
  const { dados: precisa } = useAoFocar(precisaDeCopia);
  if (!precisa) {
    return null;
  }
  return (
    <View style={styles.aviso}>
      <Text style={styles.texto}>
        Faz tempo que você não guarda uma cópia. Se o celular quebrar, as vendas se perdem.
      </Text>
      <Botao texto="Guardar cópia" onPress={() => router.navigate('/mais')} />
    </View>
  );
}

const styles = StyleSheet.create({
  aviso: {
    gap: 12,
    marginTop: 8,
    padding: 16,
    borderRadius: cantos.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  texto: { fontFamily: fontes.media, fontSize: tamanhos.texto, color: cores.texto },
});
