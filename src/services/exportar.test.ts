import * as XLSX from 'xlsx';

import { prepararBanco, type Banco } from '@/data/db';
import { montarRelatorio } from '@/data/relatorio';
import { criarBancoDeTeste } from '@/data/testes/banco-de-teste';
import { apagarVenda, corrigirVenda, salvarVenda, type Forma } from '@/data/vendas';

import { montarExcel } from './exportar-excel';
import { montarHtml } from './exportar-pdf';

let mockProximoId = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `venda-${++mockProximoId}` }));
jest.mock('lucide-react-native', () => ({}));

const DEZEMBRO = { inicio: '2026-12-01', fim: '2026-12-31' };

let db: Banco;
beforeEach(async () => {
  db = criarBancoDeTeste();
  await prepararBanco(db);
  const vender = (dia: number, hora: number, valorCent: number, forma: Forma) =>
    salvarVenda(db, { valorCent, forma }, new Date(2026, 11, dia, hora, 30));
  await vender(0, 10, 99900, 'pix'); // 30/11: fora do período
  await vender(24, 8, 1234567, 'dinheiro');
  const corrigida = await vender(24, 21, 1800, 'pix');
  const apagada = await vender(25, 9, 500, 'credito');
  await corrigirVenda(db, corrigida.id, { valorCent: 3210, forma: 'debito' });
  await apagarVenda(db, apagada.id);
});

it('o relatório vai da venda mais antiga para a mais nova, sem as apagadas', async () => {
  const { vendas, totais, historico } = await montarRelatorio(db, DEZEMBRO, true);
  expect(vendas.map(({ hora }) => hora)).toEqual(['08:30', '21:30']);
  expect(totais).toMatchObject({ quantidade: 2, totalCent: 1237777 });
  expect(historico?.map(({ acao }) => acao)).toEqual(['editada', 'apagada']);
  expect((await montarRelatorio(db, DEZEMBRO, false)).historico).toBeNull();
});

it('o histórico traz só as vendas do período', async () => {
  const novembro = { inicio: '2026-11-01', fim: '2026-11-30' };
  expect((await montarRelatorio(db, novembro, true)).historico).toEqual([]);
});

describe('Excel', () => {
  const abrir = async (comHistorico: boolean) =>
    XLSX.read(montarExcel(await montarRelatorio(db, DEZEMBRO, comHistorico)), { cellNF: true });
  const textos = (livro: XLSX.WorkBook, nome: string) =>
    XLSX.utils.sheet_to_json(livro.Sheets[nome], { header: 1, raw: false });

  it('mostra datas, horas e valores, e guarda como número para poder somar', async () => {
    const livro = await abrir(false);
    expect(livro.SheetNames).toEqual(['Vendas', 'Resumo']);
    expect(textos(livro, 'Vendas')).toEqual([
      ['Data', 'Hora', 'Como pagou', 'Valor'],
      ['24/12/2026', '08:30', 'Dinheiro', 'R$ 12,345.67'],
      ['24/12/2026', '21:30', 'Débito', 'R$ 32.10'],
    ]);
    expect(livro.Sheets.Vendas.D2).toMatchObject({ t: 'n', v: 12345.67 });
    expect(livro.Sheets.Resumo.B3).toMatchObject({ t: 'n', v: 12377.77 });
  });

  it('leva o histórico quando pedido', async () => {
    const [, corrigida, apagada] = textos(await abrir(true), 'Histórico') as string[][];
    expect(corrigida.slice(0, 5)).toEqual([
      '24/12/2026', '21:30', 'Corrigida', 'R$ 18,00, Pix', 'R$ 32,10, Débito',
    ]);
    expect(apagada.slice(2, 4)).toEqual(['Apagada', 'R$ 5,00 no crédito']);
  });
});

describe('PDF', () => {
  it('mostra o total, cada dia e só as formas usadas', async () => {
    const html = montarHtml(await montarRelatorio(db, DEZEMBRO, false));
    expect(html).toContain('De 01/12/2026 a 31/12/2026');
    expect(html).toContain('R$ 12.377,77');
    expect(html).toContain('Quinta, 24/12/2026');
    expect(html).not.toContain('Crédito');
    expect(html).not.toContain('Histórico');
  });

  it('leva o histórico quando pedido', async () => {
    const html = montarHtml(await montarRelatorio(db, DEZEMBRO, true));
    expect(html).toContain('R$ 18,00, Pix');
    expect(html).toContain('Apagada');
  });
});
