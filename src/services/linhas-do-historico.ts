import type { Alteracao } from '@/data/historico';
import { formas } from '@/ui/formas';
import { mudancas } from '@/ui/mudancas';
import { formatarReais } from '@/utils/dinheiro';

const ACOES = { editada: 'Corrigida', apagada: 'Apagada', restaurada: 'Trazida de volta' } as const;

/** O que mudou em cada alteração, igual no Excel e no PDF. */
export function descreverAlteracao(alteracao: Alteracao) {
  const { acao, antes } = alteracao;
  const lista = acao === 'editada' ? mudancas(alteracao) : [];
  const juntar = (textos: string[]) => textos.join(', ');
  return {
    acao: ACOES[acao],
    antes: lista.length
      ? juntar(lista.map((mudanca) => mudanca.antes))
      : `${formatarReais(antes.valorCent)} ${formas[antes.forma].comPreposicao}`,
    depois: juntar(lista.map((mudanca) => mudanca.depois)),
  };
}
