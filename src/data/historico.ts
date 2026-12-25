import type { Banco } from './db';
import type { Forma } from './vendas';

export type Acao = 'editada' | 'apagada' | 'restaurada';

export type DadosDaVenda = {
  valorCent: number;
  forma: Forma;
  data: string;
  /** `null` se a venda foi anotada em outro dia. */
  hora: string | null;
};

export type Alteracao = {
  id: number;
  vendaId: string;
  acao: Acao;
  antes: DadosDaVenda;
  depois: DadosDaVenda;
  feitoEm: string; // 'YYYY-MM-DD HH:MM:SS'
};

type LinhaHistorico = {
  id: number;
  venda_id: string;
  acao: Acao;
  antes: string;
  depois: string;
  feito_em: string;
  anotada_depois: number;
};

function lerDados(json: string, anotadaDepois: boolean): DadosDaVenda {
  const { valor_cent, forma, data, hora } = JSON.parse(json) as {
    valor_cent: number;
    forma: Forma;
    data: string;
    hora: string;
  };
  return { valorCent: valor_cent, forma, data, hora: anotadaDepois ? null : hora };
}

/** Alterações da mais nova para a mais antiga. Só leitura: quem grava é o gatilho do banco. */
export async function listarHistorico(
  db: Banco,
  filtro: { vendaId?: string; acao?: Acao; vendasEntre?: { inicio: string; fim: string } } = {},
): Promise<Alteracao[]> {
  const vendaId = filtro.vendaId ?? null;
  const acao = filtro.acao ?? null;
  const { inicio, fim } = filtro.vendasEntre ?? { inicio: null, fim: null };
  const linhas = await db.getAllAsync<LinhaHistorico>(
    `SELECT h.id, venda_id, acao, antes, depois, feito_em,
            substr(criado_em, 1, 10) <> data AS anotada_depois
     FROM venda_historico h JOIN venda v ON v.id = venda_id
     WHERE (? IS NULL OR venda_id = ?) AND (? IS NULL OR acao = ?)
       AND (? IS NULL OR venda_id IN (SELECT id FROM venda WHERE data BETWEEN ? AND ?))
     ORDER BY feito_em DESC, h.id DESC`,
    [vendaId, vendaId, acao, acao, inicio, inicio, fim],
  );
  return linhas.map((linha) => ({
    id: linha.id,
    vendaId: linha.venda_id,
    acao: linha.acao,
    antes: lerDados(linha.antes, linha.anotada_depois === 1),
    depois: lerDados(linha.depois, linha.anotada_depois === 1),
    feitoEm: linha.feito_em,
  }));
}
