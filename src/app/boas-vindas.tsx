import { router } from 'expo-router';
import { PencilLine, Timer, WifiOff, type LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LogoBanca } from '@/ui/logo-banca';
import { usePrimeiraVez } from '@/ui/primeira-vez';
import { alturas, cantos, cores, fontes, tamanhos } from '@/ui/tema';

const BENEFICIOS: readonly { texto: string; Icone: LucideIcon }[] = [
  { texto: 'Anote cada venda em 3 toques', Icone: Timer },
  { texto: 'Funciona sem internet', Icone: WifiOff },
  { texto: 'Errou? É fácil corrigir', Icone: PencilLine },
];

export default function TelaBoasVindas() {
  const { concluir } = usePrimeiraVez();

  function comecar() {
    concluir();
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.tela}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <View style={styles.marca}>
          <LogoBanca tamanho={140} />
          <Text style={styles.nome} accessibilityRole="header">
            Banca em Dia
          </Text>
          <Text style={styles.frase}>O caderno de vendas da sua banca, agora no celular.</Text>
        </View>
        <View style={styles.beneficios}>
          {BENEFICIOS.map(({ texto, Icone }) => (
            <View key={texto} style={styles.beneficio}>
              <View style={styles.icone}>
                <Icone color={cores.primaria} size={26} />
              </View>
              <Text style={styles.texto}>{texto}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={styles.rodape}>
        <Pressable
          accessibilityRole="button"
          onPress={comecar}
          style={({ pressed }) => [styles.comecar, pressed && styles.apertado]}>
          <Text style={styles.textoComecar}>Começar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  // Centraliza quando sobra espaço e rola quando a letra do celular é grande.
  conteudo: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 32 },
  marca: { alignItems: 'center', gap: 8 },
  nome: {
    textAlign: 'center',
    fontFamily: fontes.extraForte,
    fontSize: 34,
    color: cores.primaria,
  },
  frase: {
    textAlign: 'center',
    fontFamily: fontes.media,
    fontSize: tamanhos.textoGrande,
    color: cores.textoSuave,
  },
  beneficios: { gap: 14 },
  beneficio: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  icone: {
    width: alturas.botao,
    height: alturas.botao,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: cantos.botao,
    backgroundColor: cores.menta,
  },
  texto: { flex: 1, fontFamily: fontes.forte, fontSize: tamanhos.textoGrande, color: cores.texto },
  rodape: { padding: 16 },
  comecar: {
    minHeight: alturas.botaoSalvar,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: cantos.botao,
    backgroundColor: cores.primaria,
  },
  textoComecar: { fontFamily: fontes.extraForte, fontSize: 20, color: cores.superficie },
  apertado: { opacity: 0.7 },
});
 