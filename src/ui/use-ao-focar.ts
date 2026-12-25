import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useRef, useState } from 'react';

import type { Banco } from '@/data/db';
import { dataLocal } from '@/utils/datas';

/**
 * Lê do banco sempre que a tela aparece, ou quando ela chama `recarregar`. Use uma função
 * fixa ou com `useCallback`. Os dados anteriores continuam na tela até os novos chegarem.
 */
export function useAoFocar<T>(ler: (db: Banco, hoje: string) => Promise<T>) {
  const db = useSQLiteContext();
  const [dados, setDados] = useState<T | null>(null);
  const [falhou, setFalhou] = useState(false);
  // Se a tela sair ou houver um pedido mais novo, a resposta antiga não vale mais.
  const pedido = useRef(0);

  const recarregar = useCallback(async () => {
    const este = ++pedido.current;
    try {
      const lidos = await ler(db, dataLocal(new Date()));
      if (este === pedido.current) {
        setDados(lidos);
        setFalhou(false);
      }
    } catch (erro) {
      console.error('Falha ao ler os dados da tela:', erro);
      if (este === pedido.current) setFalhou(true);
    }
  }, [db, ler]);

  useFocusEffect(
    useCallback(() => {
      recarregar();
      return () => {
        pedido.current++;
      };
    }, [recarregar]),
  );

  return { dados, falhou, recarregar };
}
