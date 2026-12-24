import { DatabaseSync, type Valor } from 'node:sqlite';

import type { Banco } from '../db';

/** Banco em memória com o SQLite do Node, para testar o SQL e os gatilhos de verdade. */
export function criarBancoDeTeste(): Banco {
  const sqlite = new DatabaseSync(':memory:');
  const todas = (sql: string, valores: unknown) =>
    sqlite.prepare(sql).all(...((valores ?? []) as Valor[]));

  const banco = {
    execAsync: async (sql: string) => sqlite.exec(sql),
    runAsync: async (sql: string, valores?: unknown) => {
      const { changes, lastInsertRowid } = sqlite
        .prepare(sql)
        .run(...((valores ?? []) as Valor[]));
      return { changes, lastInsertRowId: lastInsertRowid };
    },
    getFirstAsync: async (sql: string, valores?: unknown) => todas(sql, valores)[0] ?? null,
    getAllAsync: async (sql: string, valores?: unknown) => todas(sql, valores),
    withTransactionAsync: async (tarefa: () => Promise<void>) => {
      sqlite.exec('BEGIN');
      try {
        await tarefa();
        sqlite.exec('COMMIT');
      } catch (erro) {
        sqlite.exec('ROLLBACK');
        throw erro;
      }
    },
  };
  return banco as Banco;
}
