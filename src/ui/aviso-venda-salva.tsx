import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Venda } from '@/data/vendas';
import { formatarReais } from '@/utils/dinheiro';

import { formas } from './formas';
import { alturas, cantos, cores, fontes, tamanhos } from './tema';

const DURACAO_MS = 5000;

type Props = {
  venda: Venda;
  onDesfazer: () => void;
  onFechar: () => void;
};

/** Use com `key={venda.id}`, para o tempo recomeçar a cada venda. */
export function AvisoVendaSalva({ venda, onDesfazer, onFechar }: Props) {
  useEffect(() => {
    const tempo = setTimeout(onFechar, DURACAO_MS);
    return () => clearTimeout(tempo);
  }, [onFechar]);

  return (
    <View style={styles.aviso} accessibilityLiveRegion="polite">
      <Text style={styles.texto}>
        Venda de {formatarReais(venda.valorCent)} {formas[venda.forma].comPreposicao} salva
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onDesfazer}
        style={({ pressed }) => [styles.botao, pressed && styles.apertado]}>
        <Text style={styles.textoBotao}>Desfazer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  aviso: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: cantos.botao,
    backgroundColor: cores.texto,
    elevation: 6,
  },
  texto: {
    flex: 1,
    fontFamily: fontes.media,
    fontSize: tamanhos.texto,
    color: cores.superficie,
  },
  botao: { minHeight: alturas.botao, justifyContent: 'center', paddingHorizontal: 12 },
  textoBotao: { fontFamily: fontes.extraForte, fontSize: tamanhos.texto, color: cores.destaque },
  apertado: { opacity: 0.6 },
});
