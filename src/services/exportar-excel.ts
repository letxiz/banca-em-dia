import * as XLSX from 'xlsx';

import type { Relatorio } from '@/data/relatorio';
import { formas, ordemDasFormas } from '@/ui/formas';
import { dataCompleta } from '@/utils/datas';
import { contarDias } from '@/utils/periodos';

import { descreverAlteracao } from './linhas-do-historico';

type Celula = XLSX.CellObject;

// Número com formato, e não texto: assim o Excel soma os valores e ordena as datas.
const dinheiro = (centavos: number): Celula => ({ t: 'n', v: centavos / 100, z: '"R$" #,##0.00' });
// O Excel conta os dias desde 30/12/1899. Passar um `Date` dependeria do fuso.
const dia = (data: string): Celula => ({
  t: 'n',
  v: contarDias('1899-12-30', data) - 1,
  z: 'dd/mm/yyyy',
});
const hora = (texto: string | null): Celula | string => {
  if (texto === null) {
    return '';
  }
  const [horas, minutos] = texto.split(':').map(Number);
  return { t: 'n', v: (horas * 60 + minutos) / 1440, z: 'hh:mm' };
};

function folha(linhas: (string | number | Celula)[][], larguras: number[]): XLSX.WorkSheet {
  const planilha = XLSX.utils.aoa_to_sheet(linhas);
  planilha['!cols'] = larguras.map((wch) => ({ wch }));
  return planilha;
}

export function montarExcel({ inicio, fim, vendas, totais, historico }: Relatorio): Uint8Array {
  const livro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    livro,
    folha(
      [
        ['Data', 'Hora', 'Como pagou', 'Valor'],
        ...vendas.map((venda) => [
          dia(venda.data),
          hora(venda.hora),
          formas[venda.forma].nome,
          dinheiro(venda.valorCent),
        ]),
      ],
      [12, 8, 14, 14],
    ),
    'Vendas',
  );
  XLSX.utils.book_append_sheet(
    livro,
    folha(
      [
        ['Período', `${dataCompleta(inicio)} a ${dataCompleta(fim)}`],
        ['Número de vendas', totais.quantidade],
        ['Total vendido', dinheiro(totais.totalCent)],
        ...ordemDasFormas.map((forma) => [formas[forma].nome, dinheiro(totais.porForma[forma])]),
      ],
      [18, 26],
    ),
    'Resumo',
  );
  if (historico) {
    XLSX.utils.book_append_sheet(
      livro,
      folha(
        [
          ['Dia da venda', 'Hora da venda', 'O que houve', 'Antes', 'Depois', 'Mudou em', 'Às'],
          ...historico.map((alteracao) => {
            const { acao, antes, depois } = descreverAlteracao(alteracao);
            return [
              dia(alteracao.antes.data),
              hora(alteracao.antes.hora),
              acao,
              antes,
              depois,
              dia(alteracao.feitoEm.slice(0, 10)),
              hora(alteracao.feitoEm.slice(11, 16)),
            ];
          }),
        ],
        [13, 14, 16, 26, 26, 12, 8],
      ),
      'Histórico',
    );
  }
  return new Uint8Array(XLSX.write(livro, { type: 'array', bookType: 'xlsx', compression: true }));
}
