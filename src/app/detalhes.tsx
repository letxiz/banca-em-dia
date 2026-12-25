import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Banco } from '@/data/db';
import { projecaoDoAno, ultimasSemanas } from '@/data/painel';
import { somaPorDiaDaSemana, somaPorHora } from '@/domain/mei';
import { Barras } from '@/ui/barras';
import { Cartao } from '@/ui/cartao';
import { formas, ordemDasFormas } from '@/ui/formas';
import { cores, fontes, tamanhos } from '@/ui/tema';
import { Topo } from '@/ui/topo';
import { useAoFocar } from '@/ui/use-ao-focar';
import { DIAS } from '@/utils/datas';
import { formatarReais } from '@/utils/dinheiro';

const SEGUNDA_A_DOMINGO = [1, 2, 3, 4, 5, 6, 0];

async function lerDetalhes(db: Banco, hoje: string) {
  return {
    ...(await ultimasSemanas(db, hoje)),
    projecaoCent: await projecaoDoAno(db, hoje),
  };
}

export default function TelaDetalhes() {
  const { dados, falhou } = useAoFocar(lerDetalhes);
  const semHora = dados?.vendas.some(({ hora }) => hora === null) && (
    <Text style={styles.texto}>Sem contar as vendas anotadas depois.</Text>
  );

  return (
    <SafeAreaView style={styles.tela}>
      <Topo titulo="Últimas 4 semanas" />
      {falhou && (
        <Text style={[styles.texto, styles.conteudo]} accessibilityRole="alert">
          Não deu para mostrar os detalhes. Volte e tente de novo.
        </Text>
      )}
      {dados && (
        <ScrollView contentContainerStyle={styles.conteudo}>
          <Cartao titulo="Dia da semana">
            <Barras barras={porDia(dados.vendas)} />
          </Cartao>
          {dados.vendas.some(({ hora }) => hora !== null) && (
            <Cartao titulo="Horário">
              <Barras barras={porHora(dados.vendas)} />
              {semHora}
            </Cartao>
          )}
          <Cartao titulo="Como pagaram">
            <Barras
              barras={ordemDasFormas.map((forma) => ({
                nome: formas[forma].nome,
                cor: formas[forma].cor,
                Icone: formas[forma].Icone,
                valorCent: dados.totais.porForma[forma],
              }))}
            />
          </Cartao>
          {dados.mediaCent !== null && (
            <Cartao titulo="Média por venda">
              <Text style={styles.numero}>{formatarReais(dados.mediaCent)}</Text>
              {semHora}
            </Cartao>
          )}
          <Cartao titulo="Até o fim do ano">
            {dados.projecaoCent === null ? (
              <Text style={styles.texto}>
                Depois de duas semanas de vendas, o app mostra aqui quanto você deve vender no ano.
              </Text>
            ) : (
              <>
                <Text style={styles.numero}>{formatarReais(dados.projecaoCent)}</Text>
                <Text style={styles.texto}>
                  É quanto você deve vender no ano, se continuar neste ritmo.
                </Text>
              </>
            )}
          </Cartao>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

type Vendas = Parameters<typeof somaPorHora>[0];

function porDia(vendas: Vendas) {
  const somas = somaPorDiaDaSemana(vendas);
  return SEGUNDA_A_DOMINGO.map((dia) => ({ nome: DIAS[dia], valorCent: somas[dia] }));
}

/** Da primeira à última hora com venda, para a lista não ficar cheia de linhas vazias. */
function porHora(vendas: Vendas) {
  const somas = somaPorHora(vendas);
  const primeira = somas.findIndex((soma) => soma > 0);
  const ultima = somas.findLastIndex((soma) => soma > 0);
  return somas
    .map((valorCent, hora) => ({ nome: `${hora}h`, valorCent }))
    .slice(Math.max(primeira, 0), ultima + 1);
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  numero: {
    fontFamily: fontes.extraForte,
    fontSize: 28,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  texto: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
});
