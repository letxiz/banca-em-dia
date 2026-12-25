import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';

import { totaisEntre, vendasEntre, type Totais, type Venda } from '@/data/vendas';
import { dataLocal } from '@/utils/datas';

type VendasDeHoje = { hoje: string; vendas: Venda[]; totais: Totais };

export function useVendasDeHoje() {
  const db = useSQLiteContext();
  const [dados, setDados] = useState<VendasDeHoje | null>(null);
  const [falhou, setFalhou] = useState(false);

  const recarregar = useCallback(async () => {
    try {
      const hoje = dataLocal(new Date());
      const vendas = await vendasEntre(db, hoje, hoje);
      const totais = await totaisEntre(db, hoje, hoje);
      setDados({ hoje, vendas, totais });
      setFalhou(false);
    } catch (erro) {
      console.error('Falha ao ler as vendas:', erro);
      setFalhou(true);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      recarregar();
      // O app pode ficar aberto de um dia para o outro: ao voltar, confere a data de novo.
      const escuta = AppState.addEventListener('change', (estado) => {
        if (estado === 'active') {
          recarregar();
        }
      });
      return () => escuta.remove();
    }, [recarregar]),
  );

  return { dados, falhou, recarregar };
}
