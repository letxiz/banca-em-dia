import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { montarRelatorio } from '@/data/relatorio';
import { exportarRelatorio, type Formato } from '@/services/exportar';
import { CampoData } from '@/ui/campo-data';
import { Opcoes } from '@/ui/opcoes';
import { alturas, cantos, cores, fontes, tamanhos } from '@/ui/tema';
import { Topo } from '@/ui/topo';
import { dataCompleta, dataLocal, lerDataDigitada } from '@/utils/datas';
import { periodoAte, type Intervalo, type TipoPeriodo } from '@/utils/periodos';

type Periodo = TipoPeriodo | 'datas';

const PERIODOS: readonly { valor: Periodo; nome: string }[] = [
  { valor: 'semana', nome: 'Esta semana' },
  { valor: 'mes', nome: 'Este mês' },
  { valor: 'datas', nome: 'Escolher datas' },
];
const FORMATOS: readonly { valor: Formato; nome: string }[] = [
  { valor: 'excel', nome: 'Excel' },
  { valor: 'pdf', nome: 'PDF' },
];
const PARA_QUE: Record<Formato, string> = {
  excel: 'Bom para fazer contas no computador.',
  pdf: 'Bom para ler, imprimir ou mandar para alguém.',
};

export default function TelaBaixar() {
  const db = useSQLiteContext();
  const [periodo, setPeriodo] = useState<Periodo>('mes');
  const [formato, setFormato] = useState<Formato>('pdf');
  const [comHistorico, setComHistorico] = useState(false);
  const [de, setDe] = useState(() =>
    dataCompleta(periodoAte('mes', dataLocal(new Date())).atual.inicio),
  );
  const [ate, setAte] = useState(() => dataCompleta(dataLocal(new Date())));
  const [preparando, setPreparando] = useState(false);
  const ocupado = useRef(false);

  const inicio = lerDataDigitada(de);
  const fim = lerDataDigitada(ate);
  const trocadas = inicio !== null && fim !== null && inicio > fim;
  const podeBaixar =
    !preparando && (periodo !== 'datas' || (inicio !== null && fim !== null && !trocadas));

  function intervalo(): Intervalo | null {
    if (periodo !== 'datas') {
      return periodoAte(periodo, dataLocal(new Date())).atual;
    }
    return inicio && fim ? { inicio, fim } : null;
  }

  async function baixar() {
    const escolhido = intervalo();
    // Dois toques rápidos abririam duas janelas.
    if (!escolhido || ocupado.current) {
      return;
    }
    ocupado.current = true;
    setPreparando(true);
    try {
      const relatorio = await montarRelatorio(db, escolhido, comHistorico);
      if (relatorio.vendas.length === 0 && !relatorio.historico?.length) {
        Alert.alert('Nenhuma venda neste período', 'Escolha outras datas.');
      } else {
        await exportarRelatorio(relatorio, formato);
      }
    } catch (erro) {
      console.error('Falha ao baixar as vendas:', erro);
      Alert.alert('O arquivo não foi feito', 'Tente de novo.');
    }
    ocupado.current = false;
    setPreparando(false);
  }

  return (
    <SafeAreaView style={styles.tela}>
      <Topo titulo="Baixar vendas" />
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>Quais vendas</Text>
        <Opcoes opcoes={PERIODOS} escolhida={periodo} aoEscolher={setPeriodo} />
        {periodo === 'datas' && (
          <>
            <CampoData
              rotulo="Do dia"
              texto={de}
              aoMudar={setDe}
              erro={de.length === 10 && !inicio ? 'Esta data não existe.' : null}
            />
            <CampoData
              rotulo="Até o dia"
              texto={ate}
              aoMudar={setAte}
              erro={
                ate.length === 10 && !fim
                  ? 'Esta data não existe.'
                  : trocadas
                    ? 'Esta data precisa ser depois da primeira.'
                    : null
              }
            />
          </>
        )}

        <Text style={styles.titulo}>Tipo de arquivo</Text>
        <Opcoes opcoes={FORMATOS} escolhida={formato} aoEscolher={setFormato} />
        <Text style={styles.texto}>{PARA_QUE[formato]}</Text>

        <View style={styles.linha}>
          <Text style={styles.textoDaLinha}>Incluir histórico de alterações</Text>
          <Switch
            accessibilityLabel="Incluir histórico de alterações"
            value={comHistorico}
            onValueChange={setComHistorico}
            trackColor={{ false: cores.borda, true: cores.primaria }}
            thumbColor={cores.superficie}
          />
        </View>
      </ScrollView>

      <View style={styles.rodape}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !podeBaixar, busy: preparando }}
          disabled={!podeBaixar}
          onPress={baixar}
          style={({ pressed }) => [
            styles.baixar,
            !podeBaixar && styles.desligado,
            pressed && styles.apertado,
          ]}>
          <Text style={[styles.textoBaixar, !podeBaixar && styles.textoDesligado]}>
            {preparando ? 'Preparando…' : 'Baixar arquivo'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16, gap: 12 },
  titulo: { fontFamily: fontes.extraForte, fontSize: tamanhos.textoGrande, color: cores.texto },
  texto: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
  linha: { minHeight: alturas.botao, flexDirection: 'row', alignItems: 'center', gap: 12 },
  textoDaLinha: {
    flex: 1,
    fontFamily: fontes.media,
    fontSize: tamanhos.texto,
    color: cores.texto,
  },
  rodape: { padding: 16 },
  baixar: {
    minHeight: alturas.botaoSalvar,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: cantos.botao,
    backgroundColor: cores.primaria,
  },
  desligado: { backgroundColor: cores.borda },
  textoBaixar: { fontFamily: fontes.extraForte, fontSize: 20, color: cores.superficie },
  textoDesligado: { color: cores.textoSuave },
  apertado: { opacity: 0.7 },
});
