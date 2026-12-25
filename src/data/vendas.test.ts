import { prepararBanco, type Banco } from './db';
import { listarHistorico } from './historico';
import { criarBancoDeTeste } from './testes/banco-de-teste';
import {
  apagarVenda,
  buscarVenda,
  corrigirVenda,
  restaurarVenda,
  salvarVenda,
  totaisEntre,
  vendasEntre,
  type Forma,
} from './vendas';

let mockProximoId = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `venda-${++mockProximoId}` }));

const DIA = '2027-01-04';
const as = (hora: number, minuto = 0, dia = 4) => new Date(2027, 0, dia, hora, minuto);

let db: Banco;
beforeEach(async () => {
  db = criarBancoDeTeste();
  await prepararBanco(db);
});

describe('salvar e listar', () => {
  it('grava a venda das 21:30 no mesmo dia', async () => {
    const salva = await salvarVenda(db, { valorCent: 3200, forma: 'pix' }, as(21, 30));
    expect(salva).toMatchObject({ data: DIA, hora: '21:30', valorCent: 3200, forma: 'pix' });
    expect(await buscarVenda(db, salva.id)).toEqual(salva);
  });

  it.each<Forma>(['dinheiro', 'pix', 'debito', 'credito'])('aceita a forma %s', async (forma) => {
    const { id } = await salvarVenda(db, { valorCent: 100, forma }, as(9));
    expect(await buscarVenda(db, id)).toMatchObject({ forma });
  });

  it.each([0, -100, 10.5, NaN])('recusa o valor %p', async (valorCent) => {
    await expect(salvarVenda(db, { valorCent, forma: 'pix' })).rejects.toThrow();
    expect(await db.getAllAsync('SELECT id FROM venda')).toEqual([]);
  });

  it('lista da mais nova para a mais antiga, mesmo no mesmo minuto', async () => {
    const a = await salvarVenda(db, { valorCent: 100, forma: 'pix' }, as(9));
    const b = await salvarVenda(db, { valorCent: 200, forma: 'pix' }, as(10));
    const c = await salvarVenda(db, { valorCent: 300, forma: 'pix' }, as(10));
    expect((await vendasEntre(db, DIA, DIA)).map((v) => v.id)).toEqual([c.id, b.id, a.id]);
  });

  it('só traz o período pedido, com as duas pontas', async () => {
    for (const dia of [3, 4, 5, 6]) {
      await salvarVenda(db, { valorCent: dia, forma: 'pix' }, as(12, 0, dia));
    }
    const vendas = await vendasEntre(db, '2027-01-04', '2027-01-05');
    expect(vendas.map((v) => v.valorCent)).toEqual([5, 4]);
  });
});

describe('totais', () => {
  it('soma por forma de pagamento e ignora as apagadas', async () => {
    await salvarVenda(db, { valorCent: 1000, forma: 'dinheiro' }, as(8));
    await salvarVenda(db, { valorCent: 2000, forma: 'pix' }, as(9));
    await salvarVenda(db, { valorCent: 500, forma: 'pix' }, as(10));
    await salvarVenda(db, { valorCent: 700, forma: 'debito' }, as(10));
    await salvarVenda(db, { valorCent: 4000, forma: 'credito' }, as(10));
    const errada = await salvarVenda(db, { valorCent: 9999, forma: 'debito' }, as(11));
    await apagarVenda(db, errada.id);
    expect(await totaisEntre(db, DIA, DIA)).toEqual({
      totalCent: 8200,
      quantidade: 5,
      porForma: { dinheiro: 1000, pix: 2500, debito: 700, credito: 4000 },
    });
  });

  it('dia sem vendas dá zero', async () => {
    expect(await totaisEntre(db, DIA, DIA)).toEqual({
      totalCent: 0,
      quantidade: 0,
      porForma: { dinheiro: 0, pix: 0, debito: 0, credito: 0 },
    });
  });
});

describe('corrigir, apagar e restaurar', () => {
  it('corrige e guarda o antes e o depois', async () => {
    const { id } = await salvarVenda(db, { valorCent: 1800, forma: 'dinheiro' }, as(20, 58));
    expect(await corrigirVenda(db, id, { valorCent: 2800, forma: 'pix' })).toBe(true);
    expect(await buscarVenda(db, id)).toMatchObject({
      valorCent: 2800,
      hora: '20:58',
      corrigida: true,
    });

    const [alteracao, ...outras] = await listarHistorico(db);
    expect(outras).toEqual([]);
    expect(alteracao).toMatchObject({
      vendaId: id,
      acao: 'editada',
      antes: { valorCent: 1800, forma: 'dinheiro', data: DIA, hora: '20:58' },
      depois: { valorCent: 2800, forma: 'pix', data: DIA, hora: '20:58' },
    });
    expect(alteracao.feitoEm).toMatch(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
  });

  it('salvar sem mudar nada não cria correção', async () => {
    const { id } = await salvarVenda(db, { valorCent: 1800, forma: 'pix' }, as(9));
    expect(await corrigirVenda(db, id, { valorCent: 1800, forma: 'pix' })).toBe(false);
    expect(await buscarVenda(db, id)).toMatchObject({ corrigida: false });
    expect(await listarHistorico(db)).toEqual([]);
  });

  it('não corrige venda apagada nem aceita valor inválido', async () => {
    const { id } = await salvarVenda(db, { valorCent: 1800, forma: 'pix' }, as(9));
    await expect(
      corrigirVenda(db, id, { valorCent: 0, forma: 'pix' }),
    ).rejects.toThrow();
    await apagarVenda(db, id);
    expect(await corrigirVenda(db, id, { valorCent: 1, forma: 'pix' })).toBe(false);
  });

  it('apagar tira da lista, e restaurar traz de volta sem marcar como corrigida', async () => {
    const { id } = await salvarVenda(db, { valorCent: 1800, forma: 'pix' }, as(9));
    expect(await apagarVenda(db, id)).toBe(true);
    expect(await apagarVenda(db, id)).toBe(false);
    expect(await vendasEntre(db, DIA, DIA)).toEqual([]);
    expect(await buscarVenda(db, id)).toMatchObject({ apagada: true });

    expect(await restaurarVenda(db, id)).toBe(true);
    expect(await vendasEntre(db, DIA, DIA)).toMatchObject([{ id, corrigida: false }]);
    expect((await listarHistorico(db)).map((h) => h.acao)).toEqual(['restaurada', 'apagada']);
  });
});

describe('histórico', () => {
  it('filtra por venda e por tipo', async () => {
    const a = await salvarVenda(db, { valorCent: 100, forma: 'pix' }, as(9));
    const b = await salvarVenda(db, { valorCent: 200, forma: 'pix' }, as(9));
    await corrigirVenda(db, a.id, { valorCent: 150, forma: 'pix' });
    await apagarVenda(db, a.id);
    await apagarVenda(db, b.id);
    expect(await listarHistorico(db, { vendaId: a.id })).toHaveLength(2);
    expect(await listarHistorico(db, { acao: 'apagada' })).toHaveLength(2);
    expect(await listarHistorico(db, { vendaId: a.id, acao: 'editada' })).toHaveLength(1);
  });

  it('o banco impede apagar vendas e mexer no histórico', async () => {
    const { id } = await salvarVenda(db, { valorCent: 100, forma: 'pix' }, as(9));
    await apagarVenda(db, id);
    await expect(db.runAsync('DELETE FROM venda')).rejects.toThrow('Use apagada = 1');
    await expect(db.runAsync("UPDATE venda_historico SET antes = '{}'")).rejects.toThrow('alterado');
    await expect(db.runAsync('DELETE FROM venda_historico')).rejects.toThrow('apagado');
    expect(await listarHistorico(db)).toHaveLength(1);
  });
});

describe('venda esquecida, anotada em outro dia', () => {
  const anotar = (data: string) => salvarVenda(db, { valorCent: 5000, forma: 'pix', data }, as(9));

  it('entra no dia certo, sem hora, e continua assim depois de corrigida', async () => {
    const salva = await anotar('2027-01-03');
    expect(salva).toMatchObject({ data: '2027-01-03', hora: null });
    expect(await buscarVenda(db, salva.id)).toEqual(salva);
    expect((await totaisEntre(db, '2027-01-03', '2027-01-03')).totalCent).toBe(5000);
    expect((await totaisEntre(db, DIA, DIA)).quantidade).toBe(0);
    await corrigirVenda(db, salva.id, { valorCent: 6000, forma: 'pix' }, as(10));
    const [alteracao] = await listarHistorico(db);
    expect(alteracao).toMatchObject({ antes: { hora: null }, depois: { hora: null } });
  });

  it('não aceita um dia que ainda não chegou', async () => {
    await expect(anotar('2027-01-05')).rejects.toThrow();
  });
});
