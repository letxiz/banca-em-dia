import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao } from '@/ui/botao';
import { BotoesDeForma } from '@/ui/botoes-de-forma';
import { LinhaVenda } from '@/ui/linha-venda';
import { alturas, cantos, cores, fontes, tamanhos } from '@/ui/tema';
import { Topo } from '@/ui/topo';
import { useVendasDoDia } from '@/ui/use-vendas-do-dia';
import { dataLocal, dataPorExtenso, somarDias } from '@/utils/datas';
import { formatarReais } from '@/utils/dinheiro';

export default function TelaVendasDoDia() {
  const { data } = useLocalSearchParams<{ data?: string }>();
  const [dia, setDia] = useState(() => data ?? dataLocal(new Date()));
  const [anotando, setAnotando] = useState(false);
  const { dados, falhou } = useVendasDoDia(dia);
  const hoje = dados?.hoje ?? dataLocal(new Date());
  // Enquanto o dia novo carrega, não mostra os números do anterior.
  const doDia = dados?.dia === dia ? dados : null;
  const quantidade = doDia?.totais.quantidade ?? 0;

  function mudarDia(dias: number) {
    setDia(somarDias(dia, dias));
    setAnotando(false);
  }

  return (
    <SafeAreaView style={styles.tela}>
      <Topo titulo="Vendas do dia" />
      <FlatList
        data={doDia?.vendas ?? []}
        keyExtractor={(venda) => venda.id}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={
          <View style={styles.cabecalho}>
            <View style={styles.resumo}>
              <View style={styles.textosDoDia} accessible accessibilityLiveRegion="polite">
                <Text style={styles.nomeDoDia}>
                  {dia === hoje ? 'Hoje, ' : ''}
                  {dia === hoje ? dataPorExtenso(dia).toLowerCase() : dataPorExtenso(dia)}
                  {dia.slice(0, 4) !== hoje.slice(0, 4) && ` de ${dia.slice(0, 4)}`}
                </Text>
                <Text style={styles.total} numberOfLines={1} adjustsFontSizeToFit>
                  {doDia ? formatarReais(doDia.totais.totalCent) : ' '}
                </Text>
                <Text style={styles.quantidade}>
                  {doDia ? `${quantidade} ${quantidade === 1 ? 'venda' : 'vendas'}` : ' '}
                </Text>
              </View>
              {/* Longe do botão de voltar e com nome, para um não ser confundido com o outro. */}
              <View style={styles.dias}>
                <BotaoDia sentido="anterior" onPress={() => mudarDia(-1)} />
                <BotaoDia
                  sentido="seguinte"
                  desligado={dia >= hoje}
                  onPress={() => mudarDia(1)}
                />
              </View>
            </View>
            {/* As vendas de hoje são anotadas na tela Vender. */}
            {dia < hoje &&
              (anotando ? (
                <>
                  <Text style={styles.pergunta}>Como a pessoa pagou?</Text>
                  <BotoesDeForma
                    aoEscolher={(forma) => {
                      setAnotando(false);
                      router.navigate({ pathname: '/valor', params: { forma, data: dia } });
                    }}
                  />
                </>
              ) : (
                <Botao texto="Anotar venda neste dia" onPress={() => setAnotando(true)} />
              ))}
          </View>
        }
        ListEmptyComponent={
          falhou || doDia ? (
            <Text style={styles.vazio}>
              {falhou
                ? 'Não deu para mostrar as vendas. Feche o app e abra de novo.'
                : 'Nenhuma venda neste dia.'}
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <LinhaVenda
            venda={item}
            onCorrigir={() =>
              router.navigate({ pathname: '/corrigir/[id]', params: { id: item.id } })
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

type PropsBotaoDia = {
  sentido: 'anterior' | 'seguinte';
  desligado?: boolean;
  onPress: () => void;
};

function BotaoDia({ sentido, desligado = false, onPress }: PropsBotaoDia) {
  const cor = desligado ? cores.textoSuave : cores.superficie;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: desligado }}
      disabled={desligado}
      onPress={onPress}
      style={({ pressed }) => [
        styles.botaoDia,
        desligado && styles.botaoDesligado,
        pressed && styles.apertado,
      ]}>
      {sentido === 'anterior' && <ChevronLeft color={cor} size={22} />}
      <Text style={[styles.textoBotao, { color: cor }]}>Dia {sentido}</Text>
      {sentido === 'seguinte' && <ChevronRight color={cor} size={22} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  textosDoDia: { alignItems: 'center' },
  nomeDoDia: {
    textAlign: 'center',
    fontFamily: fontes.forte,
    fontSize: tamanhos.textoGrande,
    color: cores.texto,
  },
  // Com a letra do celular grande, um botão desce para a linha de baixo.
  dias: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  botaoDia: {
    flexGrow: 1,
    minHeight: alturas.botao,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 8,
    borderRadius: cantos.botao,
    backgroundColor: cores.primaria,
  },
  botaoDesligado: { backgroundColor: cores.borda },
  textoBotao: { fontFamily: fontes.forte, fontSize: tamanhos.texto },
  lista: { padding: 16, gap: 12 },
  cabecalho: { gap: 12 },
  pergunta: { fontFamily: fontes.forte, fontSize: tamanhos.textoGrande, color: cores.texto },
  resumo: {
    gap: 12,
    padding: 16,
    borderRadius: cantos.cartao,
    backgroundColor: cores.menta,
  },
  total: {
    fontFamily: fontes.extraForte,
    fontSize: 38,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  quantidade: {
    fontFamily: fontes.media,
    fontSize: tamanhos.textoGrande,
    color: cores.textoSuave,
  },
  vazio: {
    marginTop: 16,
    textAlign: 'center',
    fontFamily: fontes.normal,
    fontSize: tamanhos.textoGrande,
    color: cores.textoSuave,
  },
  apertado: { opacity: 0.7 },
});
