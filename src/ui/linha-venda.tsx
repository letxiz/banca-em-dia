import { Pencil } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Venda } from '@/data/vendas';
import { horaFalada } from '@/utils/datas';
import { formatarReais } from '@/utils/dinheiro';

import { formas } from './formas';
import { Selo } from './selo';
import { alturas, cantos, cores, fontes, tamanhos } from './tema';

type Props = {
  venda: Venda;
  destacada?: boolean;
  onCorrigir: () => void;
};

export function LinhaVenda({ venda, destacada = false, onCorrigir }: Props) {
  const { nome, cor, Icone } = formas[venda.forma];
  const valor = formatarReais(venda.valorCent);

  return (
    <View style={[styles.linha, destacada && styles.destacada]}>
      <Icone color={cor} size={26} />
      <View style={styles.textos}>
        <Text style={styles.valor}>{valor}</Text>
        <Text style={styles.detalhe}>
          {nome}
          {venda.hora === null ? ', ' : ' '}
          {horaFalada(venda.hora)}
        </Text>
        {venda.corrigida && <Selo tipo="editada" />}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Corrigir venda de ${valor}, ${horaFalada(venda.hora)}`}
        onPress={onCorrigir}
        style={({ pressed }) => [styles.lapis, pressed && styles.apertado]}>
        <Pencil color={cores.primaria} size={22} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    paddingLeft: 16,
    borderRadius: cantos.cartao,
    borderWidth: 2,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  destacada: { borderColor: cores.primaria, backgroundColor: cores.menta },
  // Encolhe e quebra a linha em vez de empurrar o lápis para fora da tela.
  textos: { flex: 1 },
  valor: {
    fontFamily: fontes.extraForte,
    fontSize: 20,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  detalhe: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
  lapis: {
    width: alturas.botao,
    height: alturas.botao,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: cantos.botao,
    backgroundColor: cores.menta,
  },
  apertado: { opacity: 0.6 },
});
