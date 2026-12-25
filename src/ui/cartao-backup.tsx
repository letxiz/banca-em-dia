import { useSQLiteContext } from 'expo-sqlite';
import { useRef } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { restaurarCopia, vendasQueFaltam, type Copia } from '@/data/backup';
import { gravarConfig } from '@/data/config';
import { compartilharBackup, escolherBackup } from '@/services/backup';
import { dataFalada, dataHoraLocal } from '@/utils/datas';

import { Botao } from './botao';
import { Cartao } from './cartao';
import { cores, fontes, tamanhos } from './tema';

type Props = { ultimo: string | null; hoje: string; aoMudar: () => void };

const quantas = (numero: number) => `${numero} ${numero === 1 ? 'venda' : 'vendas'}`;

export function CartaoBackup({ ultimo, hoje, aoMudar }: Props) {
  const db = useSQLiteContext();
  const ocupado = useRef(false);

  async function fazer(tarefa: () => Promise<void>, seFalhar: string) {
    // Dois toques rápidos abririam duas janelas.
    if (ocupado.current) {
      return;
    }
    ocupado.current = true;
    try {
      await tarefa();
    } catch (erro) {
      console.error(`${seFalhar}:`, erro);
      Alert.alert(seFalhar, 'Tente de novo.');
    } finally {
      ocupado.current = false;
    }
  }

  async function guardar() {
    const agora = new Date();
    await compartilharBackup(db, agora);
    // Marcar como feito sem perguntar daria uma segurança falsa a quem desistiu no meio.
    Alert.alert('Conseguiu guardar a cópia?', 'Guarde fora do celular, como no Google Drive.', [
      { text: 'Não', style: 'cancel' },
      {
        text: 'Sim, guardei',
        onPress: () =>
          fazer(async () => {
            await gravarConfig(db, 'ultimo_backup', dataHoraLocal(agora));
            aoMudar();
          }, 'A data da cópia não foi salva'),
      },
    ]);
  }

  async function escolher() {
    const copia = await escolherBackup();
    if (copia === null) {
      return;
    }
    if (copia === 'invalida') {
      Alert.alert(
        'Este arquivo não é uma cópia das vendas',
        'Procure o arquivo que começa com "banca-em-dia-backup".',
      );
      return;
    }
    if (copia === 'mais-nova') {
      Alert.alert('Atualize o aplicativo', 'Esta cópia foi feita numa versão mais nova.');
      return;
    }
    const faltam = (await vendasQueFaltam(db, copia)).length;
    const dia = dataFalada(copia.feitoEm.slice(0, 10), hoje);
    if (faltam === 0) {
      Alert.alert('Nada para trazer', `As vendas da cópia de ${dia} já estão neste celular.`);
      return;
    }
    Alert.alert(
      'Trazer as vendas desta cópia?',
      `Cópia de ${dia}. Vai trazer ${quantas(faltam)}. O que já está no celular não muda.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Trazer',
          onPress: () => fazer(() => restaurar(copia), 'As vendas não voltaram'),
        },
      ],
    );
  }

  async function restaurar(copia: Copia) {
    const trazidas = await restaurarCopia(db, copia);
    aoMudar();
    Alert.alert('Pronto!', `${quantas(trazidas)} de volta no celular.`);
  }

  return (
    <Cartao titulo="Cópia de segurança">
      <Text style={styles.texto}>
        {ultimo
          ? `Última cópia: ${dataFalada(ultimo.slice(0, 10), hoje)}`
          : 'Guarde uma cópia para não perder nada se trocar de celular.'}
      </Text>
      <Botao
        texto="Guardar cópia das vendas"
        onPress={() => fazer(guardar, 'A cópia não foi feita')}
      />
      <Botao
        texto="Trazer vendas de uma cópia"
        onPress={() => fazer(escolher, 'Não deu para abrir o arquivo')}
      />
    </Cartao>
  );
}

const styles = StyleSheet.create({
  texto: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
});
