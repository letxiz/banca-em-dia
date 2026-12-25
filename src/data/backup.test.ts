import { lerCopia, montarCopia, precisaDeCopia, restaurarCopia, type Copia } from './backup';
import { gravarConfig, lerConfig } from './config';
import { prepararBanco, type Banco } from './db';
import { listarHistorico } from './historico';
import { criarBancoDeTeste } from './testes/banco-de-teste';
import { apagarVenda, buscarVenda, corrigirVenda, salvarVenda, vendasEntre } from './vendas';

let mockSequencia = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `venda-${++mockSequencia}` }));

const NOITE = new Date(2026, 11, 24, 21, 30);

async function celular(): Promise<Banco> {
  const db = criarBancoDeTeste();
  await prepararBanco(db);
  return db;
}

/** Passa pelo texto do arquivo, como no uso de verdade. */
async function copiaPeloArquivo(db: Banco): Promise<Copia> {
  const copia = lerCopia(JSON.stringify(await montarCopia(db, NOITE)));
  if (typeof copia === 'string') throw new Error(copia);
  return copia;
}

let antigo: Banco;
beforeEach(async () => {
  antigo = await celular();
});

it('num celular novo, volta tudo: vendas, apagadas, histórico e dados do MEI', async () => {
  const corrigida = await salvarVenda(antigo, { valorCent: 1800, forma: 'pix' }, NOITE);
  const apagada = await salvarVenda(antigo, { valorCent: 500, forma: 'credito' }, NOITE);
  await corrigirVenda(antigo, corrigida.id, { valorCent: 3200, forma: 'debito' }, NOITE);
  await apagarVenda(antigo, apagada.id);
  await gravarConfig(antigo, 'data_abertura', '2027-01-04');
  await gravarConfig(antigo, 'ultimo_backup', '2026-12-01 10:00:00');

  const novo = await celular();
  expect(await restaurarCopia(novo, await copiaPeloArquivo(antigo))).toBe(2);

  expect(await vendasEntre(novo, '2026-12-24', '2026-12-24')).toEqual(
    await vendasEntre(antigo, '2026-12-24', '2026-12-24'),
  );
  expect(await buscarVenda(novo, corrigida.id)).toMatchObject({ hora: '21:30', corrigida: true });
  expect(await buscarVenda(novo, apagada.id)).toMatchObject({ apagada: true });
  expect(await listarHistorico(novo)).toEqual(await listarHistorico(antigo));
  // O último backup é do outro aparelho.
  expect(await lerConfig(novo)).toEqual({ data_abertura: '2027-01-04' });
});

it('restaurar no mesmo celular não repete nada nem desfaz correções mais novas', async () => {
  const venda = await salvarVenda(antigo, { valorCent: 1800, forma: 'pix' }, NOITE);
  await gravarConfig(antigo, 'atividade', 'comercio');
  const copia = await copiaPeloArquivo(antigo);
  await corrigirVenda(antigo, venda.id, { valorCent: 3200, forma: 'pix' }, NOITE);
  await gravarConfig(antigo, 'atividade', 'ambos');

  expect(await restaurarCopia(antigo, copia)).toBe(0);
  expect(await buscarVenda(antigo, venda.id)).toMatchObject({ valorCent: 3200 });
  expect(await listarHistorico(antigo)).toHaveLength(1);
  expect(await lerConfig(antigo)).toEqual({ atividade: 'ambos' });
});

it('junta com as vendas que já existem e mantém o histórico em ordem de data', async () => {
  const velha = await salvarVenda(antigo, { valorCent: 1000, forma: 'pix' }, NOITE);
  await apagarVenda(antigo, velha.id);
  const copia = await copiaPeloArquivo(antigo);
  copia.historico[0].feito_em = '2026-12-01 08:00:00';

  const novo = await celular();
  const nova = await salvarVenda(novo, { valorCent: 2000, forma: 'dinheiro' }, NOITE);
  await apagarVenda(novo, nova.id);
  expect(await restaurarCopia(novo, copia)).toBe(1);
  expect((await listarHistorico(novo)).map(({ vendaId }) => vendaId)).toEqual([nova.id, velha.id]);
});

it('se algo falhar no meio, nada entra', async () => {
  await salvarVenda(antigo, { valorCent: 1000, forma: 'pix' }, NOITE);
  const copia = await copiaPeloArquivo(antigo);
  copia.vendas.push(copia.vendas[0]);
  const novo = await celular();
  await expect(restaurarCopia(novo, copia)).rejects.toThrow();
  expect(await vendasEntre(novo, '2000-01-01', '2100-01-01')).toEqual([]);
});

it('aguenta muitos anos de vendas', async () => {
  await salvarVenda(antigo, { valorCent: 1000, forma: 'pix' }, NOITE);
  const copia = await copiaPeloArquivo(antigo);
  const [modelo] = copia.vendas;
  copia.vendas = Array.from({ length: 50000 }, (_, i) => ({ ...modelo, id: `muitas-${i}` }));
  expect(await restaurarCopia(await celular(), copia)).toBe(50000);
});

describe('arquivo errado', () => {
  it.each(['', 'uma foto qualquer', '[]', 'null', '{"app":"outro","versao":1}'])(
    'recusa %j',
    (texto) => expect(lerCopia(texto)).toBe('invalida'),
  );

  it('recusa valores que o banco não deveria ter', async () => {
    await salvarVenda(antigo, { valorCent: 1000, forma: 'pix' }, NOITE);
    const copia = await montarCopia(antigo, NOITE);
    const com = (mudanca: object) =>
      lerCopia(JSON.stringify({ ...copia, vendas: [{ ...copia.vendas[0], ...mudanca }] }));
    expect(com({})).not.toBe('invalida');
    expect(com({ valor_cent: 10.5 })).toBe('invalida');
    expect(com({ valor_cent: -1 })).toBe('invalida');
    expect(com({ forma: 'cheque' })).toBe('invalida');
    expect(com({ data: '24/12/2026' })).toBe('invalida');
  });

  it('reconhece um backup feito por uma versão mais nova do app', async () => {
    const copia = await montarCopia(antigo, NOITE);
    expect(lerCopia(JSON.stringify({ ...copia, versao: 2 }))).toBe('mais-nova');
  });
});

describe('aviso para guardar uma cópia', () => {
  it('aparece uma semana depois da primeira venda', async () => {
    expect(await precisaDeCopia(antigo, '2026-12-31')).toBe(false); // nada para guardar
    await salvarVenda(antigo, { valorCent: 1000, forma: 'pix' }, NOITE);
    expect(await precisaDeCopia(antigo, '2026-12-30')).toBe(false);
    expect(await precisaDeCopia(antigo, '2026-12-31')).toBe(true);
  });

  it('some depois da cópia e só volta se houver venda nova', async () => {
    await salvarVenda(antigo, { valorCent: 1000, forma: 'pix' }, NOITE);
    await gravarConfig(antigo, 'ultimo_backup', '2026-12-25 10:00:00');
    expect(await precisaDeCopia(antigo, '2027-02-01')).toBe(false);
    await salvarVenda(antigo, { valorCent: 1000, forma: 'pix' }, new Date(2026, 11, 26, 9));
    expect(await precisaDeCopia(antigo, '2026-12-31')).toBe(false);
    expect(await precisaDeCopia(antigo, '2027-01-01')).toBe(true);
  });
});
