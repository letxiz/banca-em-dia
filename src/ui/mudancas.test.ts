import type { Alteracao, DadosDaVenda } from '@/data/historico';

import { agruparPorDiaEVenda, mudancas } from './mudancas';

// Os ícones vêm num formato que o Jest não lê, e aqui só importam os nomes das formas.
jest.mock('lucide-react-native', () => ({}));

const antes: DadosDaVenda = { valorCent: 1800, forma: 'pix', data: '2027-01-04', hora: '20:58' };

it('mostra só o que mudou', () => {
  expect(mudancas({ antes, depois: { ...antes, valorCent: 2800 } })).toEqual([
    { antes: 'R$ 18,00', depois: 'R$ 28,00' },
  ]);
  expect(mudancas({ antes, depois: { ...antes, forma: 'debito', hora: '20:50' } })).toEqual([
    { antes: 'Pix', depois: 'Débito' },
    { antes: '20:58', depois: '20:50' },
  ]);
  expect(mudancas({ antes, depois: antes })).toEqual([]);
});

it('junta as alterações da mesma venda em cada dia', () => {
  const feitaEm = (id: number, vendaId: string, feitoEm: string): Alteracao => ({
    id,
    vendaId,
    acao: 'editada',
    antes,
    depois: antes,
    feitoEm,
  });
  const dias = agruparPorDiaEVenda([
    feitaEm(5, 'a', '2027-01-05 08:00:00'),
    feitaEm(4, 'a', '2027-01-04 21:30:00'),
    feitaEm(3, 'b', '2027-01-04 20:00:00'),
    feitaEm(2, 'a', '2027-01-04 09:00:00'),
  ]);
  expect(
    dias.map(({ dia, data }) => [dia, data.map((v) => [v.vendaId, v.alteracoes.map((a) => a.id)])]),
  ).toEqual([
    ['2027-01-05', [['a', [5]]]],
    ['2027-01-04', [['a', [4, 2]], ['b', [3]]]],
  ]);
});
