import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { listarHistorico } from '@/data/historico';
import {
  apagarVenda,
  buscarVenda,
  corrigirVenda,
  restaurarVenda,
  type Venda,
} from '@/data/vendas';
import { Botao } from '@/ui/botao';
import { formas, ordemDasFormas } from '@/ui/formas';
import { Teclado } from '@/ui/teclado';
import { alturas, cantos, cores, fontes, tamanhos } from '@/ui/tema';
import { Topo } from '@/ui/topo';
import { dataFalada, dataLocal, horaFalada } from '@/utils/datas';
import { digitar, formatarDigitado, formatarReais, lerReais } from '@/utils/dinheiro';

export default function TelaCorrigir() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [venda, setVenda] = useState<Venda | 'carregando' | 'erro'>('carregando');
  const [temHistorico, setTemHistorico] = useState(false);

  useEffect(() => {
    let valendo = true;
    Promise.all([buscarVenda(db, id), listarHistorico(db, { vendaId: id })])
      .then(([achada, alteracoes]) => {
        if (valendo) {
          setTemHistorico(alteracoes.length > 0);
          setVenda(achada ?? 'erro');
        }
      })
      .catch((erro) => {
        console.error('Falha ao abrir a venda:', erro);
        if (valendo) setVenda('erro');
      });
    return () => {
      valendo = false;
    };
  }, [db, id]);

  return (
    <SafeAreaView style={styles.tela}>
      <Topo titulo="Corrigir venda" />
      {venda === 'erro' && (
        <Text style={[styles.texto, styles.conteudo]}>Não deu para abrir esta venda.</Text>
      )}
      {typeof venda === 'object' &&
        (venda.apagada ? (
          <VendaApagada venda={venda} />
        ) : (
          <Correcao venda={venda} temHistorico={temHistorico} />
        ))}
    </SafeAreaView>
  );
}

const verHistorico = (venda: Venda) =>
  router.navigate({ pathname: '/historico', params: { venda: venda.id } });

function QualVenda({ venda }: { venda: Venda }) {
  return (
    <Text style={styles.texto}>
      Venda de {dataFalada(venda.data, dataLocal(new Date()))}, {horaFalada(venda.hora)}
    </Text>
  );
}

function Correcao({ venda, temHistorico }: { venda: Venda; temHistorico: boolean }) {
  const db = useSQLiteContext();
  // Vazio quer dizer "não mexeu": a tela mostra o que está salvo, e o primeiro toque começa do zero.
  const [texto, setTexto] = useState('');
  const [forma, setForma] = useState(venda.forma);
  const ocupado = useRef(false);

  const valorCent = texto === '' ? venda.valorCent : (lerReais(texto) ?? 0);
  const mudouValor = valorCent !== venda.valorCent;
  const podeSalvar = valorCent > 0 && (mudouValor || forma !== venda.forma);

  async function gravar(acao: () => Promise<boolean>, titulo: string) {
    // Dois toques rápidos não podem gravar duas vezes.
    if (ocupado.current) {
      return;
    }
    ocupado.current = true;
    try {
      if (!(await acao())) {
        throw new Error('nenhuma venda foi alterada');
      }
    } catch (erro) {
      console.error(`${titulo}:`, erro);
      ocupado.current = false;
      Alert.alert(titulo, 'Volte e tente de novo.');
      return;
    }
    // Sem vibração em alguns aparelhos: não é motivo para avisar erro.
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    router.back();
  }

  function salvar() {
    if (podeSalvar) {
      gravar(
        () => corrigirVenda(db, venda.id, { valorCent, forma }),
        'A correção não foi salva',
      );
    }
  }

  function confirmarApagar() {
    Alert.alert(
      'Apagar esta venda?',
      `${formatarReais(venda.valorCent)} ${formas[venda.forma].comPreposicao}, ${horaFalada(venda.hora)}. Ela sai dos totais, mas continua no histórico.`,
      [
        { text: 'Não apagar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: () => gravar(() => apagarVenda(db, venda.id), 'A venda não foi apagada'),
        },
      ],
    );
  }

  return (
    <>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <QualVenda venda={venda} />

        <View style={styles.valorCerto} accessible accessibilityLiveRegion="polite">
          <Text style={styles.rotulo}>Valor certo</Text>
          <Text style={styles.valor} numberOfLines={1} adjustsFontSizeToFit>
            {texto === '' ? formatarReais(venda.valorCent) : formatarDigitado(texto)}
          </Text>
          {/* A linha existe sempre, para o teclado não pular quando o "Antes" aparece. */}
          <Text style={styles.antes}>
            {mudouValor ? (
              <>
                Antes: <Text style={styles.riscado}>{formatarReais(venda.valorCent)}</Text>
              </>
            ) : (
              ' '
            )}
          </Text>
        </View>
        <Teclado onTecla={(tecla) => setTexto((atual) => digitar(atual, tecla))} />

        <Text style={styles.titulo} accessibilityRole="header">
          Como pagou
        </Text>
        <View style={styles.formas} accessibilityRole="radiogroup">
          {ordemDasFormas.map((opcao) => {
            const { nome, cor, fundo, Icone } = formas[opcao];
            const escolhida = opcao === forma;
            return (
              <Pressable
                key={opcao}
                accessibilityRole="radio"
                accessibilityState={{ checked: escolhida }}
                onPress={() => setForma(opcao)}
                style={[
                  styles.forma,
                  { backgroundColor: fundo, borderColor: fundo },
                  escolhida && { backgroundColor: cor, borderColor: cor },
                ]}>
                <Icone color={escolhida ? cores.superficie : cor} size={24} />
                <Text style={[styles.textoForma, escolhida && styles.textoFormaEscolhida]}>
                  {nome}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {temHistorico && (
          <Botao texto="Ver histórico desta venda" onPress={() => verHistorico(venda)} />
        )}
        <Botao texto="Apagar venda" tipo="perigo" onPress={confirmarApagar} />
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
            Salvar correção
          </Text>
        </Pressable>
      </View>
    </>
  );
}

function VendaApagada({ venda }: { venda: Venda }) {
  const db = useSQLiteContext();

  async function restaurar() {
    try {
      await restaurarVenda(db, venda.id);
      router.back();
    } catch (erro) {
      console.error('Falha ao restaurar a venda:', erro);
      Alert.alert('A venda não voltou', 'Tente de novo.');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <QualVenda venda={venda} />
      <Text style={styles.titulo}>
        {formatarReais(venda.valorCent)} {formas[venda.forma].comPreposicao}
      </Text>
      <Text style={styles.texto}>Esta venda foi apagada e não entra nos totais.</Text>
      <Botao texto="Trazer a venda de volta" onPress={restaurar} />
      <Botao texto="Ver histórico desta venda" onPress={() => verHistorico(venda)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  texto: { fontFamily: fontes.media, fontSize: tamanhos.textoGrande, color: cores.texto },
  titulo: { fontFamily: fontes.extraForte, fontSize: 22, color: cores.texto },
  valorCerto: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: cantos.cartao,
    borderWidth: 2,
    borderColor: cores.primaria,
    backgroundColor: cores.menta,
  },
  rotulo: { fontFamily: fontes.media, fontSize: tamanhos.texto, color: cores.textoSuave },
  valor: {
    fontFamily: fontes.extraForte,
    fontSize: 38,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  antes: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
  riscado: { textDecorationLine: 'line-through' },
  formas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  forma: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: cantos.botao,
    borderWidth: 2,
  },
  textoForma: {
    flexShrink: 1,
    fontFamily: fontes.forte,
    fontSize: tamanhos.textoGrande,
    color: cores.texto,
  },
  textoFormaEscolhida: { color: cores.superficie },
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
