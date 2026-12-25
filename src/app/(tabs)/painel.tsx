import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Banco } from '@/data/db';
import {
  limiteDoMei,
  resumoDoPeriodo,
  ultimasSemanas,
  type ResumoDoPeriodo,
} from '@/data/painel';
import type { Venda } from '@/data/vendas';
import { melhorDia, melhorHorario } from '@/domain/mei';
import { Botao } from '@/ui/botao';
import { Cartao } from '@/ui/cartao';
import { CartaoLimite } from '@/ui/cartao-limite';
import { alturas, cantos, cores, fontes, tamanhos } from '@/ui/tema';
import { useAoFocar } from '@/ui/use-ao-focar';
import { DIAS, diaDaSemana } from '@/utils/datas';
import { formatarReais } from '@/utils/dinheiro';
import type { TipoPeriodo } from '@/utils/periodos';

const PERIODOS: Record<
  TipoPeriodo,
  { nome: string; vendido: string; queAnterior: string; igualAnterior: string }
> = {
  semana: {
    nome: 'Semana',
    vendido: 'Vendido esta semana',
    queAnterior: 'que a semana passada',
    igualAnterior: 'Igual à semana passada',
  },
  mes: {
    nome: 'Mês',
    vendido: 'Vendido este mês',
    queAnterior: 'que o mês passado',
    igualAnterior: 'Igual ao mês passado',
  },
};

export default function TelaPainel() {
  const [tipo, setTipo] = useState<TipoPeriodo>('semana');
  const { dados, falhou } = useAoFocar(
    useCallback(
      async (db: Banco, hoje: string) => ({
        tipo,
        ano: Number(hoje.slice(0, 4)),
        resumo: await resumoDoPeriodo(db, tipo, hoje),
        vendasRecentes: (await ultimasSemanas(db, hoje)).vendas,
        limite: await limiteDoMei(db, hoje),
      }),
      [tipo],
    ),
  );

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Text style={styles.titulo} accessibilityRole="header">
          Painel
        </Text>
        <View style={styles.periodos}>
          {(['semana', 'mes'] as const).map((opcao) => {
            const escolhido = opcao === tipo;
            return (
              <Pressable
                key={opcao}
                accessibilityRole="button"
                accessibilityState={{ selected: escolhido }}
                onPress={() => setTipo(opcao)}
                style={[styles.periodo, escolhido && styles.periodoEscolhido]}>
                <Text style={[styles.textoPeriodo, escolhido && styles.textoPeriodoEscolhido]}>
                  {PERIODOS[opcao].nome}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {falhou && (
          <Text style={styles.texto} accessibilityRole="alert">
            Não deu para mostrar o painel. Feche o app e abra de novo.
          </Text>
        )}
        {dados && (
          <>
            <Vendido tipo={dados.tipo} resumo={dados.resumo} />
            <QuandoVende vendas={dados.vendasRecentes} />
            {dados.limite && <CartaoLimite limite={dados.limite} ano={dados.ano} />}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/** "até quinta" na semana, "até o dia 24" no mês */
function ateQuando(tipo: TipoPeriodo, data: string): string {
  return tipo === 'semana'
    ? `até ${DIAS[diaDaSemana(data)].toLowerCase()}`
    : `até o dia ${Number(data.slice(8))}`;
}

function Vendido({ tipo, resumo }: { tipo: TipoPeriodo; resumo: ResumoDoPeriodo }) {
  const { totais, comparacao } = resumo;
  const { vendido, queAnterior, igualAnterior } = PERIODOS[tipo];
  return (
    <Cartao titulo={vendido}>
      <Text style={styles.total} numberOfLines={1} adjustsFontSizeToFit>
        {formatarReais(totais.totalCent)}
      </Text>
      {totais.quantidade > 0 && (
        <Text style={styles.texto}>
          {totais.quantidade} {totais.quantidade === 1 ? 'venda' : 'vendas'}
        </Text>
      )}
      {comparacao && (
        <Text style={styles.comparacao}>
          {comparacao.diferencaCent === 0
            ? igualAnterior
            : `${formatarReais(Math.abs(comparacao.diferencaCent))} a ${comparacao.diferencaCent > 0 ? 'mais' : 'menos'} ${queAnterior}`}{' '}
          {ateQuando(tipo, comparacao.ate)}
        </Text>
      )}
    </Cartao>
  );
}

function QuandoVende({ vendas }: { vendas: readonly Venda[] }) {
  const horario = melhorHorario(vendas);
  const dia = melhorDia(vendas);
  return (
    <Cartao titulo="Quando você mais vende">
      {dia ? (
        <>
          {/* São duas contas separadas: o melhor horário não é só daquele dia da semana. */}
          <Melhor rotulo="Melhor dia" valor={DIAS[dia.diaSemana]} />
          {horario && (
            <Melhor rotulo="Melhor horário" valor={`${horario.hora}h às ${horario.hora + 1}h`} />
          )}
          <Text style={styles.texto}>Nas últimas 4 semanas</Text>
          <Botao texto="Ver detalhes" onPress={() => router.navigate('/detalhes')} />
        </>
      ) : (
        <Text style={styles.texto}>Aparece aqui depois da primeira venda.</Text>
      )}
    </Cartao>
  );
}

function Melhor({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={styles.melhor} accessible>
      <Text style={styles.texto}>{rotulo}</Text>
      <Text style={styles.destaque}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16, gap: 12 },
  titulo: { fontFamily: fontes.extraForte, fontSize: tamanhos.titulo, color: cores.texto },
  periodos: { flexDirection: 'row', gap: 8 },
  periodo: {
    flex: 1,
    minHeight: alturas.botao,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: cantos.botao,
    backgroundColor: cores.menta,
  },
  periodoEscolhido: { backgroundColor: cores.primaria },
  textoPeriodo: { fontFamily: fontes.forte, fontSize: tamanhos.textoGrande, color: cores.primaria },
  textoPeriodoEscolhido: { color: cores.superficie },
  total: {
    fontFamily: fontes.extraForte,
    fontSize: tamanhos.valorPrincipal,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  melhor: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 12,
  },
  destaque: { fontFamily: fontes.extraForte, fontSize: 22, color: cores.texto },
  texto: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
  comparacao: { fontFamily: fontes.forte, fontSize: tamanhos.texto, color: cores.texto },
});
