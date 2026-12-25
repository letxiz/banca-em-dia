import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { listarHistorico, type Acao, type Alteracao } from '@/data/historico';
import { formas } from '@/ui/formas';
import { agruparPorDiaEVenda, mudancas, type AlteracoesDaVenda } from '@/ui/mudancas';
import { Selo } from '@/ui/selo';
import { alturas, cantos, cores, fontes, tamanhos } from '@/ui/tema';
import { Topo } from '@/ui/topo';
import { dataFalada, dataLocal, horaFalada } from '@/utils/datas';
import { formatarReais } from '@/utils/dinheiro';

const FILTROS: readonly { nome: string; acao?: Acao }[] = [
  { nome: 'Todas' },
  { nome: 'Corrigidas', acao: 'editada' },
  { nome: 'Apagadas', acao: 'apagada' },
];

export default function TelaHistorico() {
  const db = useSQLiteContext();
  const { venda: vendaId } = useLocalSearchParams<{ venda?: string }>();
  const [acao, setAcao] = useState<Acao>();
  const [alteracoes, setAlteracoes] = useState<Alteracao[] | null>(null);
  const [falhou, setFalhou] = useState(false);

  useFocusEffect(
    useCallback(() => {
      // Trocando de filtro depressa, só vale a resposta do último.
      let valendo = true;
      listarHistorico(db, { vendaId, acao })
        .then((lista) => {
          if (valendo) {
            setAlteracoes(lista);
            setFalhou(false);
          }
        })
        .catch((erro) => {
          console.error('Falha ao ler o histórico:', erro);
          if (valendo) setFalhou(true);
        });
      return () => {
        valendo = false;
      };
    }, [db, vendaId, acao]),
  );

  const hoje = dataLocal(new Date());
  const daVenda = vendaId ? alteracoes?.[0]?.antes : undefined;

  return (
    <SafeAreaView style={styles.tela}>
      <Topo titulo={vendaId ? 'Histórico desta venda' : 'Histórico de alterações'} />
      {!vendaId && (
        <View style={styles.filtros}>
          {FILTROS.map((filtro) => {
            const escolhido = filtro.acao === acao;
            return (
              <Pressable
                key={filtro.nome}
                accessibilityRole="button"
                accessibilityState={{ selected: escolhido }}
                onPress={() => setAcao(filtro.acao)}
                style={[styles.filtro, escolhido && styles.filtroEscolhido]}>
                <Text style={[styles.textoFiltro, escolhido && styles.textoFiltroEscolhido]}>
                  {filtro.nome}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <SectionList
        sections={agruparPorDiaEVenda(alteracoes ?? [])}
        keyExtractor={(daVenda) => String(daVenda.alteracoes[0].id)}
        contentContainerStyle={styles.lista}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          daVenda && (
            <Text style={styles.nomeDaVenda}>
              Venda de {dataFalada(daVenda.data, hoje)}, {horaFalada(daVenda.hora)}
            </Text>
          )
        }
        renderSectionHeader={({ section }) => (
          <Text style={styles.dia} accessibilityRole="header">
            {comMaiuscula(dataFalada(section.dia, hoje))}
          </Text>
        )}
        renderItem={({ item, section }) =>
          vendaId ? (
            <View style={styles.cartao}>
              <Alteracoes lista={item.alteracoes} />
            </View>
          ) : (
            <CartaoDaVenda daVenda={item} dia={section.dia} hoje={hoje} />
          )
        }
        ListEmptyComponent={
          falhou || alteracoes ? (
            <Text style={styles.texto}>
              {falhou
                ? 'Não deu para mostrar o histórico. Feche o app e abra de novo.'
                : 'Nenhuma alteração por aqui.'}
            </Text>
          ) : undefined
        }
        ListFooterComponent={
          <Text style={styles.rodape}>O histórico não pode ser apagado.</Text>
        }
      />
    </SafeAreaView>
  );
}

const comMaiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

type PropsCartao = { daVenda: AlteracoesDaVenda; dia: string; hoje: string };

function CartaoDaVenda({ daVenda: { vendaId, alteracoes }, dia, hoje }: PropsCartao) {
  const { data, hora } = alteracoes[0].antes;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Abre esta venda"
      onPress={() => router.navigate({ pathname: '/corrigir/[id]', params: { id: vendaId } })}
      style={({ pressed }) => [styles.cartao, pressed && styles.apertado]}>
      {/* O dia da venda só aparece quando é diferente do dia da alteração, que já está no título. */}
      <Text style={styles.nomeDaVenda}>
        {hora === null
          ? `Venda de ${dataFalada(data, hoje)}, ${horaFalada(hora)}`
          : `Venda das ${hora}${data === dia ? '' : ` de ${dataFalada(data, hoje)}`}`}
      </Text>
      <Alteracoes lista={alteracoes} />
    </Pressable>
  );
}

function Alteracoes({ lista }: { lista: readonly Alteracao[] }) {
  return lista.map((alteracao) => (
    <View key={alteracao.id} style={styles.alteracao}>
      {/* Numa correção, o "antes → depois" já diz tudo. */}
      {alteracao.acao !== 'editada' && <Selo tipo={alteracao.acao} />}
      <View style={styles.oQueMudou}>
        <OQueMudou alteracao={alteracao} />
      </View>
      <Text style={styles.textoSuave}>{alteracao.feitoEm.slice(11, 16)}</Text>
    </View>
  ));
}

function OQueMudou({ alteracao }: { alteracao: Alteracao }) {
  const { acao, antes } = alteracao;
  if (acao !== 'editada') {
    return (
      <Text style={styles.mudanca}>
        {formatarReais(antes.valorCent)} {formas[antes.forma].comPreposicao}
      </Text>
    );
  }
  return mudancas(alteracao).map((mudanca) => (
    <Text
      key={mudanca.antes}
      style={styles.mudanca}
      accessibilityLabel={`De ${mudanca.antes} para ${mudanca.depois}`}>
      <Text style={styles.riscado}>{mudanca.antes}</Text> → {mudanca.depois}
    </Text>
  ));
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16 },
  filtro: {
    flexGrow: 1,
    minHeight: alturas.botao,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: cantos.botao,
    backgroundColor: cores.menta,
  },
  filtroEscolhido: { backgroundColor: cores.primaria },
  textoFiltro: { fontFamily: fontes.forte, fontSize: tamanhos.texto, color: cores.primaria },
  textoFiltroEscolhido: { color: cores.superficie },
  lista: { padding: 16, gap: 12 },
  dia: {
    marginTop: 4,
    fontFamily: fontes.extraForte,
    fontSize: tamanhos.textoGrande,
    color: cores.texto,
  },
  cartao: {
    gap: 8,
    padding: 16,
    borderRadius: cantos.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  nomeDaVenda: { fontFamily: fontes.media, fontSize: tamanhos.texto, color: cores.texto },
  // Quebra para a linha de baixo quando a letra do celular é grande.
  alteracao: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  oQueMudou: { flexGrow: 1, flexShrink: 1 },
  texto: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.texto },
  textoSuave: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
  mudanca: {
    fontFamily: fontes.extraForte,
    fontSize: tamanhos.textoGrande,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  riscado: {
    fontFamily: fontes.normal,
    color: cores.textoSuave,
    textDecorationLine: 'line-through',
  },
  rodape: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
  apertado: { opacity: 0.7 },
});
