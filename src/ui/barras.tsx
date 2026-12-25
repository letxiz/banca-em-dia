import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { formatarReais } from '@/utils/dinheiro';

import { cores, fontes, tamanhos } from './tema';

export type Barra = {
  nome: string;
  valorCent: number;
  cor?: string;
  Icone?: LucideIcon;
};

/** Barras deitadas, todas na mesma escala: a maior ocupa a largura toda. */
export function Barras({ barras }: { barras: readonly Barra[] }) {
  const maior = Math.max(...barras.map(({ valorCent }) => valorCent), 1);

  return (
    <View style={styles.lista}>
      {barras.map(({ nome, valorCent, cor = cores.primaria, Icone }) => (
        <View key={nome} accessible accessibilityLabel={`${nome}: ${formatarReais(valorCent)}`}>
          <View style={styles.textos}>
            {Icone && <Icone color={cor} size={20} />}
            <Text style={styles.nome}>{nome}</Text>
            {/* Sem venda, a barra vazia já diz: um monte de "R$ 0,00" só atrapalha. */}
            {valorCent > 0 && <Text style={styles.valor}>{formatarReais(valorCent)}</Text>}
          </View>
          <View style={styles.trilho}>
            {valorCent > 0 && (
              <View
                style={[
                  styles.barra,
                  { width: `${(valorCent / maior) * 100}%`, backgroundColor: cor },
                ]}
              />
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  lista: { gap: 8 },
  textos: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  nome: { flexGrow: 1, fontFamily: fontes.media, fontSize: tamanhos.texto, color: cores.texto },
  valor: {
    fontFamily: fontes.forte,
    fontSize: tamanhos.texto,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  trilho: { height: 10, marginTop: 2, backgroundColor: cores.trilho },
  barra: { height: 10, minWidth: 4, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
});
