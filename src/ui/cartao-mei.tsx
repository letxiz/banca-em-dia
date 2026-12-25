import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';

import { gravarConfig, type Atividade, type Config } from '@/data/config';
import type { DadosDoMei } from '@/data/mei';
import { lerDataDeAbertura } from '@/domain/mei';
import { dataCompleta } from '@/utils/datas';
import { formatarReais } from '@/utils/dinheiro';

import { CampoData } from './campo-data';
import { Cartao } from './cartao';
import { Opcoes } from './opcoes';
import { alturas, cores, fontes, tamanhos } from './tema';

const ATIVIDADES: readonly { valor: Atividade; nome: string }[] = [
  { valor: 'comercio', nome: 'Vendo produtos' },
  { valor: 'servicos', nome: 'Presto serviços' },
  { valor: 'ambos', nome: 'Os dois' },
];

type Props = { mei: DadosDoMei; hoje: string; aoMudar: () => void };

/** Cada mudança é salva na hora, sem botão de salvar. */
export function CartaoMei({ mei, hoje, aoMudar }: Props) {
  const db = useSQLiteContext();

  async function gravar<C extends keyof Config>(chave: C, valor: Config[C]) {
    try {
      await gravarConfig(db, chave, valor);
    } catch (erro) {
      console.error(`Falha ao gravar ${chave}:`, erro);
      Alert.alert('A mudança não foi salva', 'Tente de novo.');
    }
    aoMudar();
  }

  return (
    <Cartao titulo="Meu MEI">
      <View style={styles.linha}>
        <Text style={styles.texto}>Acompanhar o limite do MEI</Text>
        <Switch
          accessibilityLabel="Acompanhar o limite do MEI"
          value={mei.ligado}
          onValueChange={(ligado) => gravar('modo_mei', ligado ? '1' : '0')}
          trackColor={{ false: cores.borda, true: cores.primaria }}
          thumbColor={cores.superficie}
        />
      </View>
      {mei.ligado && (
        <>
          <DataDeAbertura
            // Quando a data salva muda, o campo recomeça com ela.
            key={mei.dataAbertura}
            data={mei.dataAbertura}
            hoje={hoje}
            aoSalvar={(data) => gravar('data_abertura', data)}
          />
          <Text style={styles.rotulo}>O que você faz</Text>
          <Opcoes
            opcoes={ATIVIDADES}
            escolhida={mei.atividade}
            aoEscolher={(atividade) => gravar('atividade', atividade)}
          />
          <Valores mei={mei} hoje={hoje} />
        </>
      )}
    </Cartao>
  );
}

type PropsData = { data: string | null; hoje: string; aoSalvar: (data: string) => void };

function DataDeAbertura({ data, hoje, aoSalvar }: PropsData) {
  const [texto, setTexto] = useState(data ? dataCompleta(data) : '');
  const errada = texto.length === 10 && lerDataDeAbertura(texto, hoje) === null;

  function mudar(novo: string) {
    setTexto(novo);
    const lida = lerDataDeAbertura(novo, hoje);
    if (lida && lida !== data) {
      aoSalvar(lida);
    }
  }

  return (
    <CampoData
      rotulo="Dia em que o MEI foi aberto"
      texto={texto}
      aoMudar={mudar}
      // Data pela metade não foi salva: volta a mostrar a que vale.
      aoSair={() => data && setTexto(dataCompleta(data))}
      erro={errada ? 'Confira a data. Exemplo: 04/01/2027' : null}
    />
  );
}

function Valores({ mei: { valores, dataAbertura }, hoje }: { mei: DadosDoMei; hoje: string }) {
  if (!valores || !dataAbertura) {
    return <Text style={styles.suave}>Coloque a data para ver o seu limite.</Text>;
  }
  const { ano, anoDaRegra, dasCent, limiteCent } = valores;
  return (
    <View style={styles.valores}>
      <Valor rotulo={`Limite de ${ano}`} valor={formatarReais(limiteCent)} />
      <Valor rotulo="Boleto do MEI (DAS)" valor={`${formatarReais(dasCent)} por mês`} />
      <Text style={styles.suave}>O boleto vence todo dia 20.</Text>
      {anoDaRegra !== ano && (
        <Text style={styles.suave}>Contas feitas com os valores de {anoDaRegra}.</Text>
      )}
      {dataAbertura > hoje && (
        <Text style={styles.suave}>
          O limite aparece no Painel a partir de {dataCompleta(dataAbertura)}.
        </Text>
      )}
    </View>
  );
}

function Valor({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={styles.valor} accessible>
      <Text style={styles.suave}>{rotulo}</Text>
      <Text style={styles.numero}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { minHeight: alturas.botao, flexDirection: 'row', alignItems: 'center', gap: 12 },
  texto: { flex: 1, fontFamily: fontes.media, fontSize: tamanhos.texto, color: cores.texto },
  rotulo: { marginTop: 4, fontFamily: fontes.media, fontSize: tamanhos.texto, color: cores.texto },
  suave: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
  valores: { gap: 4, marginTop: 4 },
  valor: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 12,
  },
  numero: {
    fontFamily: fontes.extraForte,
    fontSize: tamanhos.textoGrande,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
});
