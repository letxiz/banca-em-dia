import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import type { Banco } from '@/data/db';
import { dataLocal } from '@/utils/datas';

/**
 * Lê do banco sempre que a tela aparece. Use uma função fixa ou com `useCallback`.
 * Os dados anteriores continuam na tela até os novos chegarem.
 */
export function useAoFocar<T>(ler: (db: Banco, hoje: string) => Promise<T>) {
  const db = useSQLiteContext();
  const [dados, setDados] = useState<T | null>(null);
  const [falhou, setFalhou] = useState(false);

  useFocusEffect(
    useCallback(() => {
      // Se a tela sair ou o pedido mudar, a resposta antiga não vale mais.
      let valendo = true;
      ler(db, dataLocal(new Date()))
        .then((lidos) => {
          if (valendo) {
            setDados(lidos);
            setFalhou(false);
          }
        })
        .catch((erro) => {
          console.error('Falha ao ler o painel:', erro);
          if (valendo) setFalhou(true);
        });
      return () => {
        valendo = false;
      };
    }, [db, ler]),
  );

  return { dados, falhou };
}
