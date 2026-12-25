import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { totaisEntre, vendasEntre, type Totais, type Venda } from '@/data/vendas';
import { dataLocal } from '@/utils/datas';

type VendasDoDia = { dia: string; hoje: string; vendas: Venda[]; totais: Totais };

/** Vendas de uma data 'YYYY-MM-DD'. Sem data, acompanha o dia de hoje. */
export function useVendasDoDia(data?: string) {
  const db = useSQLiteContext();
  const [dados, setDados] = useState<VendasDoDia | null>(null);
  const [falhou, setFalhou] = useState(false);
  const ultimoPedido = useRef(0);

  const recarregar = useCallback(async () => {
    // Trocando de dia depressa, só vale a resposta do último dia pedido.
    const pedido = ++ultimoPedido.current;
    try {
      const hoje = dataLocal(new Date());
      const dia = data ?? hoje;
      const vendas = await vendasEntre(db, dia, dia);
      const totais = await totaisEntre(db, dia, dia);
      if (pedido === ultimoPedido.current) {
        setDados({ dia, hoje, vendas, totais });
        setFalhou(false);
      }
    } catch (erro) {
      console.error('Falha ao ler as vendas:', erro);
      if (pedido === ultimoPedido.current) {
        setFalhou(true);
      }
    }
  }, [db, data]);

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
