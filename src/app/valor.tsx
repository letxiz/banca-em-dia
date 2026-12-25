import * as Haptics from 'expo-haptics';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { salvarVenda, type Forma } from '@/data/vendas';
import { ehForma, formas } from '@/ui/formas';
import { Teclado } from '@/ui/teclado';
import { alturas, cantos, cores, fontes, tamanhos } from '@/ui/tema';
import { Topo } from '@/ui/topo';
import { useVendaRecente } from '@/ui/venda-recente';
import { dataFalada, dataLocal } from '@/utils/datas';
import { digitar, formatarDigitado, lerReais } from '@/utils/dinheiro';

export default function TelaValor() {
  const { forma, data } = useLocalSearchParams<{ forma: string; data?: string }>();
  return ehForma(forma) ? <ValorDaVenda forma={forma} data={data} /> : <Redirect href="/" />;
}

/** `data` só vem quando é uma venda esquecida de outro dia. */
function ValorDaVenda({ forma, data }: { forma: Forma; data?: string }) {
  const db = useSQLiteContext();
  const { setRecente } = useVendaRecente();
  const [texto, setTexto] = useState('');
  const salvando = useRef(false);
  const valorCent = lerReais(texto) ?? 0;
  const podeSalvar = valorCent > 0;

  async function salvar() {
    // Dois toques rápidos não podem salvar a mesma venda duas vezes.
    if (!podeSalvar || salvando.current) {
      return;
    }
    salvando.current = true;
    try {
      const venda = await salvarVenda(db, { valorCent, forma, data });
      // O aviso com "Desfazer" fica na tela Vender, que só mostra as vendas de hoje.
      if (!data) {
        setRecente(venda);
      }
    } catch (erro) {
      console.error('Falha ao salvar a venda:', erro);
      salvando.current = false;
      Alert.alert('A venda não foi salva', 'Toque em Salvar venda para tentar de novo.');
      return;
    }
    // Sem vibração em alguns aparelhos: não é motivo para avisar erro.
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (data) {
      router.back();
    } else {
      router.dismissTo('/');
    }
  }

  return (
    <SafeAreaView style={styles.tela}>
      <Topo titulo={`Venda ${formas[forma].comPreposicao}`} />

      {/* Rola em telas baixas; nas altas, o valor ocupa o espaço que sobra. */}
      <ScrollView contentContainerStyle={styles.conteudo}>
        <View style={styles.areaValor} accessible accessibilityLiveRegion="polite">
          {data && (
            <Text style={styles.rotulo}>
              Venda de {dataFalada(data, dataLocal(new Date()))}
            </Text>
          )}
          <Text style={styles.rotulo}>Quanto foi?</Text>
          <Text
            style={[styles.valor, texto === '' && styles.valorVazio]}
            numberOfLines={1}
            adjustsFontSizeToFit>
            {formatarDigitado(texto)}
          </Text>
        </View>
        <Teclado onTecla={(tecla) => setTexto((atual) => digitar(atual, tecla))} />
      </ScrollView>

      <View style={styles.rodape}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !podeSalvar }}
          disabled={!podeSalvar}
          onPress={salvar}
          style={({ pressed }) => [
            styles.salvar,
            !podeSalvar && styles.salvarDesligado,
            pressed && styles.apertado,
          ]}>
          <Text style={[styles.textoSalvar, !podeSalvar && styles.textoDesligado]}>
            Salvar venda
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { flexGrow: 1, paddingHorizontal: 16 },
  areaValor: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhos.textoGrande,
    color: cores.textoSuave,
  },
  valor: {
    fontFamily: fontes.extraForte,
    fontSize: 52,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  valorVazio: { color: cores.textoSuave },
  rodape: { padding: 16 },
  salvar: {
    minHeight: alturas.botaoSalvar,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: cantos.botao,
    backgroundColor: cores.primaria,
  },
  salvarDesligado: { backgroundColor: cores.borda },
  textoSalvar: { fontFamily: fontes.extraForte, fontSize: 20, color: cores.superficie },
  textoDesligado: { color: cores.textoSuave },
  apertado: { opacity: 0.7 },
});
