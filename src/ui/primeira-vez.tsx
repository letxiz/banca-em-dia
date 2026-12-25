import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { gravarConfig, lerConfig } from '@/data/config';

type PrimeiraVez = { primeiraVez: boolean; concluir: () => void };

const Contexto = createContext<PrimeiraVez | null>(null);

/** Só mostra o app depois de saber se é a primeira abertura, para a tela não trocar de repente. */
export function PrimeiraVezProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [primeiraVez, setPrimeiraVez] = useState<boolean | null>(null);

  useEffect(() => {
    lerConfig(db)
      .then(({ boas_vindas_vista }) => setPrimeiraVez(boas_vindas_vista !== '1'))
      .catch((erro) => {
        console.error('Falha ao ler as configurações:', erro);
        setPrimeiraVez(false);
      });
  }, [db]);

  function concluir() {
    setPrimeiraVez(false);
    // Se não gravar, as boas-vindas só aparecem mais uma vez: não vale interromper a pessoa.
    gravarConfig(db, 'boas_vindas_vista', '1').catch((erro) =>
      console.error('Falha ao gravar as boas-vindas:', erro),
    );
  }

  return primeiraVez === null ? null : (
    <Contexto value={{ primeiraVez, concluir }}>{children}</Contexto>
  );
}

export function usePrimeiraVez(): PrimeiraVez {
  const valor = useContext(Contexto);
  if (valor === null) {
    throw new Error('usePrimeiraVez precisa do PrimeiraVezProvider');
  }
  return valor;
}
