import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { apagarVenda, type Venda } from '@/data/vendas';
import { AvisoVendaSalva } from '@/ui/aviso-venda-salva';
import { formas, ordemDasFormas } from '@/ui/formas';
import { LinhaVenda } from '@/ui/linha-venda';
import { alturas, cantos, cores, fontes, tamanhos } from '@/ui/tema';
import { useVendaRecente } from '@/ui/venda-recente';
import { useVendasDoDia } from '@/ui/use-vendas-do-dia';
import { dataPorExtenso } from '@/utils/datas';
import { formatarReais } from '@/utils/dinheiro';

const QUANTAS_ULTIMAS = 3;
// Abaixo disso, "Dinheiro" não cabe em meia tela, e os botões ficam um embaixo do outro.
const LARGURA_PARA_DUAS_COLUNAS = 290;

export default function TelaVender() {
  const db = useSQLiteContext();
  const { top } = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const duasColunas = width / fontScale >= LARGURA_PARA_DUAS_COLUNAS;
  const { dados, falhou, recarregar } = useVendasDoDia();
  const { recente, setRecente } = useVendaRecente();
  const fecharAviso = useCallback(() => setRecente(null), [setRecente]);

  // O cabeçalho é verde-escuro, então a hora e a bateria ficam brancas só nesta tela.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('dark');
    }, []),
  );

  async function desfazer(venda: Venda) {
    fecharAviso();
    try {
      await apagarVenda(db, venda.id);
    } catch (erro) {
      console.error('Falha ao desfazer a venda:', erro);
      Alert.alert('Não deu para desfazer', 'A venda continua salva. Tente de novo.');
    }
    await recarregar();
  }

  function corrigir({ id }: Venda) {
    fecharAviso();
    router.navigate({ pathname: '/corrigir/[id]', params: { id } });
  }

  // Só as formas que já tiveram venda, para o cabeçalho não repetir os botões à toa.
  const formasComVenda = ordemDasFormas.filter((forma) => dados && dados.totais.porForma[forma] > 0);
  const ultimas = dados?.vendas.slice(0, QUANTAS_ULTIMAS) ?? [];

  return (
    <View style={styles.tela}>
      <ScrollView contentContainerStyle={recente && styles.espacoDoAviso}>
        <View style={[styles.cabecalho, { paddingTop: top + 16 }]}>
          <Text style={styles.data}>{dados ? dataPorExtenso(dados.dia) : ' '}</Text>
          <Text style={styles.rotulo}>Vendido hoje</Text>
          <Text style={styles.total} numberOfLines={1} adjustsFontSizeToFit>
            {dados ? formatarReais(dados.totais.totalCent) : ' '}
          </Text>
          {dados && formasComVenda.length > 0 && (
            <View style={styles.chips}>
              {formasComVenda.map((forma) => (
                <View key={forma} style={styles.chip} accessible>
                  <Text style={styles.chipNome}>{formas[forma].nome}</Text>
                  <Text style={styles.chipValor}>
                    {formatarReais(dados.totais.porForma[forma])}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.conteudo}>
          {falhou && (
            <Text style={styles.erro} accessibilityRole="alert">
              Não deu para mostrar as vendas. Feche o app e abra de novo.
            </Text>
          )}

          <View style={styles.botoes}>
            {ordemDasFormas.map((forma) => {
              const { nome, cor, Icone } = formas[forma];
              return (
                <Pressable
                  key={forma}
                  accessibilityRole="button"
                  accessibilityLabel={`Nova venda ${formas[forma].comPreposicao}`}
                  onPress={() => router.navigate({ pathname: '/valor', params: { forma } })}
                  style={({ pressed }) => [
                    styles.botaoForma,
                    { backgroundColor: cor, flexBasis: duasColunas ? '45%' : '100%' },
                    pressed && styles.apertado,
                  ]}>
                  <Icone color={cores.superficie} size={28} />
                  <Text style={styles.textoForma}>{nome}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.topoUltimas}>
            <Text style={styles.titulo} accessibilityRole="header">
              Últimas vendas
            </Text>
            {ultimas.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ver todas as vendas de hoje"
                onPress={() => router.navigate('/vendas')}
                style={({ pressed }) => [styles.verTodas, pressed && styles.apertado]}>
                <Text style={styles.textoVerTodas}>Ver todas</Text>
              </Pressable>
            )}
          </View>
          {ultimas.map((venda) => (
            <LinhaVenda
              key={venda.id}
              venda={venda}
              destacada={venda.id === recente?.id}
              onCorrigir={() => corrigir(venda)}
            />
          ))}
          {dados && (
            <Text style={styles.dica}>
              {ultimas.length > 0
                ? 'Errou o valor? Toque no lápis para corrigir.'
                : 'Nenhuma venda hoje. Toque em Dinheiro, Pix, Débito ou Crédito para começar.'}
            </Text>
          )}
        </View>
      </ScrollView>

      {recente && (
        <AvisoVendaSalva
          key={recente.id}
          venda={recente}
          onDesfazer={() => desfazer(recente)}
          onFechar={fecharAviso}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  espacoDoAviso: { paddingBottom: 88 },
  cabecalho: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    backgroundColor: cores.primaria,
  },
  data: { fontFamily: fontes.media, fontSize: tamanhos.texto, color: cores.menta },
  rotulo: {
    marginTop: 8,
    fontFamily: fontes.forte,
    fontSize: tamanhos.textoGrande,
    color: cores.superficie,
  },
  total: {
    fontFamily: fontes.extraForte,
    fontSize: tamanhos.valorPrincipal,
    color: cores.superficie,
    fontVariant: ['tabular-nums'],
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: {
    flexGrow: 1,
    flexBasis: '45%',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: cores.menta,
  },
  chipNome: { fontFamily: fontes.media, fontSize: 14, color: cores.texto },
  chipValor: {
    fontFamily: fontes.extraForte,
    fontSize: tamanhos.texto,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  conteudo: { padding: 20, gap: 12 },
  titulo: {
    flexShrink: 1,
    fontFamily: fontes.extraForte,
    fontSize: 22,
    color: cores.texto,
  },
  erro: { fontFamily: fontes.forte, fontSize: tamanhos.texto, color: cores.alerta },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  botaoForma: {
    flexGrow: 1,
    minHeight: alturas.botaoForma,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: cantos.botao,
  },
  textoForma: { fontFamily: fontes.extraForte, fontSize: 20, color: cores.superficie },
  topoUltimas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    minHeight: alturas.botao,
    marginTop: 8,
  },
  verTodas: { minHeight: alturas.botao, justifyContent: 'center', paddingHorizontal: 8 },
  textoVerTodas: { fontFamily: fontes.forte, fontSize: tamanhos.texto, color: cores.primaria },
  dica: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
  apertado: { opacity: 0.7 },
});
