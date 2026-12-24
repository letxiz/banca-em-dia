import { createContext, useContext, useState, type PropsWithChildren } from 'react';

import type { Venda } from '@/data/vendas';

type VendaRecente = {
  /** Venda que acabou de ser salva, enquanto o aviso com "Desfazer" está na tela. */
  recente: Venda | null;
  setRecente: (venda: Venda | null) => void;
};

const Contexto = createContext<VendaRecente | null>(null);

export function VendaRecenteProvider({ children }: PropsWithChildren) {
  const [recente, setRecente] = useState<Venda | null>(null);
  return <Contexto value={{ recente, setRecente }}>{children}</Contexto>;
}

export function useVendaRecente(): VendaRecente {
  const valor = useContext(Contexto);
  if (valor === null) {
    throw new Error('useVendaRecente precisa do VendaRecenteProvider');
  }
  return valor;
}
