import { createContext, use, useContext, type PropsWithChildren } from 'react';

import type { Banco } from '@/data/db';
import { criarBancoDeTeste } from '@/data/testes/banco-de-teste';

// Fica no lugar do `expo-sqlite`: mesma forma de usar, com o SQLite de verdade do Node.

let banco = criarBancoDeTeste();
let pronto: Promise<void> | null = null;

/** O banco continua o mesmo quando o app fecha e abre. Um celular novo começa vazio. */
export function celularNovo(): void {
  banco = criarBancoDeTeste();
  pronto = null;
}

export const bancoDoCelular = (): Banco => banco;

const Contexto = createContext<Banco | null>(null);

type Props = PropsWithChildren<{ onInit: (db: Banco) => Promise<void> }>;

export function SQLiteProvider({ onInit, children }: Props) {
  pronto ??= onInit(banco);
  use(pronto);
  return <Contexto value={banco}>{children}</Contexto>;
}

export function useSQLiteContext(): Banco {
  const db = useContext(Contexto);
  if (db === null) {
    throw new Error('Faltou o SQLiteProvider');
  }
  return db;
}
