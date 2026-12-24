import { prepararBanco, type Banco } from './db';
import { migracoes } from './migrations';
import { criarBancoDeTeste } from './testes/banco-de-teste';

const versao = async (db: Banco) =>
  (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version;

describe('prepararBanco', () => {
  it('cria o banco na versão mais nova', async () => {
    const db = criarBancoDeTeste();
    await prepararBanco(db);
    expect(await versao(db)).toBe(migracoes.length);
  });

  it('abrir o app de novo mantém as vendas', async () => {
    const db = criarBancoDeTeste();
    await prepararBanco(db);
    await db.execAsync(
      `INSERT INTO venda (id, data, hora, valor_cent, forma, criado_em)
       VALUES ('a', '2027-01-04', '21:30', 3200, 'pix', '2027-01-04 21:30:00')`,
    );
    await prepararBanco(db);
    expect(await db.getAllAsync('SELECT id FROM venda')).toHaveLength(1);
  });

  it('se a migração falhar, não deixa nada pela metade', async () => {
    const db = criarBancoDeTeste();
    // Esta tabela já existir faz a migração parar no meio.
    await db.execAsync('CREATE TABLE config (x TEXT)');
    await expect(prepararBanco(db)).rejects.toThrow();
    expect(await versao(db)).toBe(0);
    expect(await db.getAllAsync("SELECT 1 FROM sqlite_master WHERE name = 'venda'")).toEqual([]);
  });
});
