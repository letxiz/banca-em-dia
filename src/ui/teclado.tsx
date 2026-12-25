import { Delete } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Tecla } from '@/utils/dinheiro';

import { alturas, cantos, cores, fontes } from './tema';

const LINHAS: readonly (readonly Tecla[])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  [',', '0', 'apagar'],
];

const NOMES: Partial<Record<Tecla, string>> = { ',': 'vírgula', apagar: 'Apagar último número' };

export function Teclado({ onTecla }: { onTecla: (tecla: Tecla) => void }) {
  return (
    <View style={styles.teclado}>
      {LINHAS.map((linha) => (
        <View key={linha[0]} style={styles.linha}>
          {linha.map((tecla) => (
            <Pressable
              key={tecla}
              accessibilityRole="button"
              accessibilityLabel={NOMES[tecla] ?? tecla}
              onPress={() => onTecla(tecla)}
              style={({ pressed }) => [
                styles.tecla,
                tecla === 'apagar' && styles.apagar,
                pressed && styles.apertada,
              ]}>
              {tecla === 'apagar' ? (
                <Delete color={cores.primaria} size={30} />
              ) : (
                <Text style={styles.numero} maxFontSizeMultiplier={1.4}>
                  {tecla}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  teclado: { gap: 8 },
  linha: { flexDirection: 'row', gap: 8 },
  tecla: {
    flex: 1,
    minHeight: alturas.tecla,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: cantos.botao,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  apagar: { backgroundColor: cores.menta },
  apertada: { backgroundColor: cores.borda },
  numero: { fontFamily: fontes.forte, fontSize: 28, color: cores.texto },
});
