import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { lerConfig } from '@/data/config';
import type { Banco } from '@/data/db';
import { dadosDoMei } from '@/data/mei';
import { Botao } from '@/ui/botao';
import { CartaoBackup } from '@/ui/cartao-backup';
import { CartaoMei } from '@/ui/cartao-mei';
import { cores, fontes, tamanhos } from '@/ui/tema';
import { useAoFocar } from '@/ui/use-ao-focar';

const ler = async (db: Banco, hoje: string) => ({
  hoje,
  mei: await dadosDoMei(db, hoje),
  ultimoBackup: (await lerConfig(db)).ultimo_backup ?? null,
});

export default function TelaMais() {
  const { dados, falhou, recarregar } = useAoFocar(ler);

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo} accessibilityRole="header">
          Mais
        </Text>
        {falhou && (
          <Text style={styles.texto} accessibilityRole="alert">
            Não deu para mostrar esta parte. Feche o app e abra de novo.
          </Text>
        )}
        {dados && (
          <>
            <CartaoMei mei={dados.mei} hoje={dados.hoje} aoMudar={recarregar} />
            <Botao
              texto="Baixar vendas (Excel ou PDF)"
              tipo="principal"
              onPress={() => router.navigate('/baixar')}
            />
            <CartaoBackup ultimo={dados.ultimoBackup} hoje={dados.hoje} aoMudar={recarregar} />
          </>
        )}
        <Botao texto="Histórico de alterações" onPress={() => router.navigate('/historico')} />
        <Text style={styles.texto}>
          Este app ajuda na organização, mas não substitui um contador.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16, gap: 12 },
  titulo: { fontFamily: fontes.extraForte, fontSize: tamanhos.titulo, color: cores.texto },
  texto: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
});
