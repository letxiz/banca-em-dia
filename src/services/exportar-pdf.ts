import type { Relatorio } from '@/data/relatorio';
import type { Venda } from '@/data/vendas';
import { formas, ordemDasFormas } from '@/ui/formas';
import { cores } from '@/ui/tema';
import { dataCompleta, DIAS, diaDaSemana } from '@/utils/datas';
import { formatarReais } from '@/utils/dinheiro';

import { descreverAlteracao } from './linhas-do-historico';

// Nada aqui é digitado livremente (só datas, valores e nomes fixos), então não há o que escapar.

const ESTILO = `
  @page { size: A4; margin: 16mm; }
  body { margin: 0; font-family: sans-serif; font-size: 11pt; color: ${cores.texto}; }
  h1 { margin: 0; font-size: 20pt; color: ${cores.primaria}; }
  h2 { margin: 20px 0 6px; font-size: 13pt; }
  p { margin: 4px 0; }
  .total { font-size: 22pt; font-weight: bold; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 5px 6px; text-align: left; border-bottom: 1px solid ${cores.borda}; }
  tr { break-inside: avoid; }
  .dia { break-after: avoid; }
  .dia td { font-weight: bold; background: ${cores.menta}; }
  .valor { text-align: right; white-space: nowrap; }
  .aviso { margin-top: 20px; font-size: 9pt; color: ${cores.textoSuave}; }
`;

function porDia(vendas: readonly Venda[]): Map<string, Venda[]> {
  const dias = new Map<string, Venda[]>();
  for (const venda of vendas) {
    const doDia = dias.get(venda.data);
    if (doDia) doDia.push(venda);
    else dias.set(venda.data, [venda]);
  }
  return dias;
}

function linhasDoDia([data, vendas]: [string, Venda[]]): string {
  const total = vendas.reduce((soma, { valorCent }) => soma + valorCent, 0);
  const linhas = vendas.map(
    ({ hora, forma, valorCent }) =>
      `<tr><td>${hora ?? 'Anotada depois'}</td><td>${formas[forma].nome}</td><td class="valor">${formatarReais(valorCent)}</td></tr>`,
  );
  return `<tr class="dia"><td colspan="2">${DIAS[diaDaSemana(data)]}, ${dataCompleta(data)}</td><td class="valor">${formatarReais(total)}</td></tr>${linhas.join('')}`;
}

function tabelaDoHistorico(historico: NonNullable<Relatorio['historico']>): string {
  if (historico.length === 0) {
    return '<p>Nenhuma alteração nas vendas deste período.</p>';
  }
  const linhas = historico.map((alteracao) => {
    const { acao, antes, depois } = descreverAlteracao(alteracao);
    const { data, hora } = alteracao.antes;
    const quando = `${dataCompleta(alteracao.feitoEm.slice(0, 10))} ${alteracao.feitoEm.slice(11, 16)}`;
    return `<tr><td>${dataCompleta(data)} ${hora ?? ''}</td><td>${acao}</td><td>${antes}</td><td>${depois}</td><td>${quando}</td></tr>`;
  });
  return `<table><thead><tr><th>Venda</th><th>O que houve</th><th>Antes</th><th>Depois</th><th>Mudou em</th></tr></thead><tbody>${linhas.join('')}</tbody></table>`;
}

export function montarHtml({ inicio, fim, vendas, totais, historico }: Relatorio): string {
  const formasUsadas = ordemDasFormas.filter((forma) => totais.porForma[forma] > 0);
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Vendas</title><style>${ESTILO}</style></head><body>
<h1>Vendas</h1>
<p>De ${dataCompleta(inicio)} a ${dataCompleta(fim)}</p>
<p class="total">${formatarReais(totais.totalCent)}</p>
<p>${totais.quantidade} ${totais.quantidade === 1 ? 'venda' : 'vendas'}</p>
<table>${formasUsadas.map((forma) => `<tr><td>${formas[forma].nome}</td><td class="valor">${formatarReais(totais.porForma[forma])}</td></tr>`).join('')}</table>
<h2>Vendas de cada dia</h2>
<table>${[...porDia(vendas)].map(linhasDoDia).join('')}</table>
${historico ? `<h2>Histórico de alterações</h2>${tabelaDoHistorico(historico)}` : ''}
<p class="aviso">Feito pelo app Banca em Dia. Não substitui a orientação de um contador.</p>
</body></html>`;
}
