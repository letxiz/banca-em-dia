import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { gravarConfig, type Atividade, type Config } from '@/data/config';
import type { DadosDoMei } from '@/data/mei';
import { formatarDataDigitada, lerDataDeAbertura } from '@/domain/mei';
import { formatarReais } from '@/utils/dinheiro';

import { Cartao } from './cartao';
import { alturas, cantos, cores, fontes, tamanhos } from './tema';

const ATIVIDADES: readonly { valor: Atividade; nome: string }[] = [
  { valor: 'comercio', nome: 'Vendo produtos' },
  { valor: 'servicos', nome: 'Presto serviços' },
  { valor: 'ambos', nome: 'Os dois' },
];

const comBarras = (data: string) => data.split('-').reverse().join('/');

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
          <View style={styles.opcoes} accessibilityRole="radiogroup">
            {ATIVIDADES.map(({ valor, nome }) => {
              const escolhida = valor === mei.atividade;
              return (
                <Pressable
                  key={valor}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: escolhida }}
                  onPress={() => gravar('atividade', valor)}
                  style={[styles.opcao, escolhida && styles.opcaoEscolhida]}>
                  <Text style={[styles.textoOpcao, escolhida && styles.textoOpcaoEscolhida]}>
                    {nome}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Valores mei={mei} hoje={hoje} />
        </>
      )}
    </Cartao>
  );
}

type PropsData = { data: string | null; hoje: string; aoSalvar: (data: string) => void };

function DataDeAbertura({ data, hoje, aoSalvar }: PropsData) {
  const [texto, setTexto] = useState(data ? comBarras(data) : '');
  const errada = texto.length === 10 && lerDataDeAbertura(texto, hoje) === null;

  function mudar(digitado: string) {
    const novo = formatarDataDigitada(digitado);
    setTexto(novo);
    const lida = lerDataDeAbertura(novo, hoje);
    if (lida && lida !== data) {
      aoSalvar(lida);
    }
  }

  return (
    <>
      <Text style={styles.rotulo}>Dia em que o MEI foi aberto</Text>
      <TextInput
        accessibilityLabel="Dia em que o MEI foi aberto"
        value={texto}
        onChangeText={mudar}
        // Data pela metade não foi salva: volta a mostrar a que vale.
        onBlur={() => data && setTexto(comBarras(data))}
        keyboardType="number-pad"
        maxLength={10}
        placeholder="dia/mês/ano"
        placeholderTextColor={cores.textoSuave}
        style={[styles.campo, errada && styles.campoErrado]}
      />
      {errada && (
        <Text style={styles.erro} accessibilityRole="alert">
          Confira a data. Exemplo: 04/01/2027
        </Text>
      )}
    </>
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
          O limite aparece no Painel a partir de {comBarras(dataAbertura)}.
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
  campo: {
    minHeight: 56,
    paddingHorizontal: 14,
    borderRadius: cantos.botao,
    borderWidth: 2,
    borderColor: cores.borda,
    fontFamily: fontes.forte,
    fontSize: 20,
    color: cores.texto,
  },
  campoErrado: { borderColor: cores.alerta },
  erro: { fontFamily: fontes.forte, fontSize: tamanhos.texto, color: cores.alerta },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcao: {
    flexGrow: 1,
    minHeight: alturas.botao,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: cantos.botao,
    backgroundColor: cores.menta,
  },
  opcaoEscolhida: { backgroundColor: cores.primaria },
  textoOpcao: { fontFamily: fontes.forte, fontSize: tamanhos.texto, color: cores.primaria },
  textoOpcaoEscolhida: { color: cores.superficie },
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
