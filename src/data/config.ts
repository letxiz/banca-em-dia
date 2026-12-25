import type { Banco } from './db';

export type Atividade = 'comercio' | 'servicos' | 'ambos';

/** Chaves da tabela `config` e o que cada uma guarda. */
export type Config = {
  modo_mei: '1' | '0';
  data_abertura: string; // 'YYYY-MM-DD'
  atividade: Atividade;
  ultimo_backup: string; // 'YYYY-MM-DD HH:MM:SS'
  boas_vindas_vista: '1' | '0';
};

/** Só vêm preenchidas as chaves que já foram gravadas. */
export async function lerConfig(db: Banco): Promise<Partial<Config>> {
  const linhas = await db.getAllAsync<{ chave: string; valor: string }>(
    'SELECT chave, valor FROM config',
  );
  return Object.fromEntries(linhas.map(({ chave, valor }) => [chave, valor]));
}

export async function gravarConfig<C extends keyof Config>(
  db: Banco,
  chave: C,
  valor: Config[C],
): Promise<void> {
  await db.runAsync(
    `INSERT INTO config (chave, valor) VALUES (?, ?)
     ON CONFLICT (chave) DO UPDATE SET valor = excluded.valor`,
    [chave, valor],
  );
}
