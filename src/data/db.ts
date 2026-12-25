import type { SQLiteDatabase } from 'expo-sqlite';

import { migracoes } from './migrations';

export const NOME_BANCO = 'feira-vendas.db';

/** Só o que os repositórios usam, para que os testes possam rodar com o SQLite do Node. */
export type Banco = Pick<
  SQLiteDatabase,
  'execAsync' | 'runAsync' | 'getFirstAsync' | 'getAllAsync' | 'withTransactionAsync'
>;

/** Roda ao abrir o app, antes de qualquer tela usar o banco. */
export async function prepararBanco(db: Banco): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const linha = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let versao = linha?.user_version ?? 0; versao < migracoes.length; versao++) {
    // A versão muda na mesma transação: se algo falhar, nada fica pela metade.
    await db.withTransactionAsync(async () => {
      await db.execAsync(migracoes[versao]);
      await db.execAsync(`PRAGMA user_version = ${versao + 1}`);
    });
  }
}
