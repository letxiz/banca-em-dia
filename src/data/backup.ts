import { dataHoraLocal } from '@/utils/datas';
import { contarDias } from '@/utils/periodos';

import { lerConfig } from './config';
import type { Banco } from './db';

const APP = 'banca-em-dia';
/** Aumente quando o formato mudar, e continue lendo os antigos. */
const VERSAO = 1;

/** Iguais às colunas das tabelas, para que o backup guarde tudo o que o banco tem. */
type LinhaVenda = {
  id: string;
  data: string;
  hora: string;
  valor_cent: number;
  forma: string;
  apagada: number;
  criado_em: string;
  editada_em: string | null;
};
type LinhaHistorico = {
  venda_id: string;
  acao: string;
  antes: string;
  depois: string;
  feito_em: string;
};
type LinhaConfig = { chave: string; valor: string };

export type Copia = {
  app: typeof APP;
  versao: number;
  feitoEm: string; // 'YYYY-MM-DD HH:MM:SS'
  vendas: LinhaVenda[];
  historico: LinhaHistorico[];
  config: LinhaConfig[];
};

/** As outras configurações são do aparelho, e não da pessoa. */
const CONFIG_DO_MEI = "('modo_mei', 'data_abertura', 'atividade')";

/** Tudo o que precisa voltar num celular novo, inclusive vendas apagadas e o histórico. */
export async function montarCopia(db: Banco, agora = new Date()): Promise<Copia> {
  return {
    app: APP,
    versao: VERSAO,
    feitoEm: dataHoraLocal(agora),
    vendas: await db.getAllAsync<LinhaVenda>(
      `SELECT id, data, hora, valor_cent, forma, apagada, criado_em, editada_em
       FROM venda ORDER BY rowid`,
    ),
    historico: await db.getAllAsync<LinhaHistorico>(
      'SELECT venda_id, acao, antes, depois, feito_em FROM venda_historico ORDER BY id',
    ),
    config: await db.getAllAsync<LinhaConfig>(
      `SELECT chave, valor FROM config WHERE chave IN ${CONFIG_DO_MEI}`,
    ),
  };
}

const DATA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^\d{2}:\d{2}$/;
const DATA_HORA = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
const FORMAS = ['dinheiro', 'pix', 'debito', 'credito'];
const ACOES = ['editada', 'apagada', 'restaurada'];

type Objeto = Record<string, unknown>;
const ehObjeto = (x: unknown): x is Objeto =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const combina = (x: unknown, formato: RegExp) => typeof x === 'string' && formato.test(x);
const ehUmDe = (x: unknown, opcoes: readonly string[]) =>
  typeof x === 'string' && opcoes.includes(x);
const listaDe = (x: unknown, serve: (item: Objeto) => boolean) =>
  Array.isArray(x) && x.every((item) => ehObjeto(item) && serve(item));

function lerJson(texto: unknown): unknown {
  try {
    return typeof texto === 'string' ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

const temDadosDaVenda = (x: Objeto) =>
  Number.isSafeInteger(x.valor_cent) &&
  Number(x.valor_cent) > 0 &&
  ehUmDe(x.forma, FORMAS) &&
  combina(x.data, DATA) &&
  combina(x.hora, HORA);

const ehVenda = (x: Objeto) =>
  typeof x.id === 'string' &&
  x.id !== '' &&
  temDadosDaVenda(x) &&
  (x.apagada === 0 || x.apagada === 1) &&
  combina(x.criado_em, DATA_HORA) &&
  (x.editada_em === null || combina(x.editada_em, DATA_HORA));

const ehHistorico = (x: Objeto) => {
  const antes = lerJson(x.antes);
  const depois = lerJson(x.depois);
  return (
    typeof x.venda_id === 'string' &&
    ehUmDe(x.acao, ACOES) &&
    ehObjeto(antes) &&
    temDadosDaVenda(antes) &&
    ehObjeto(depois) &&
    temDadosDaVenda(depois) &&
    combina(x.feito_em, DATA_HORA)
  );
};

const ehConfig = ({ chave, valor }: Objeto) =>
  (chave === 'modo_mei' && ehUmDe(valor, ['0', '1'])) ||
  (chave === 'data_abertura' && combina(valor, DATA)) ||
  (chave === 'atividade' && ehUmDe(valor, ['comercio', 'servicos', 'ambos']));

/** Confere tudo antes de tocar no banco: a pessoa pode escolher qualquer arquivo do celular. */
export function lerCopia(texto: string): Copia | 'invalida' | 'mais-nova' {
  const lida = lerJson(texto);
  if (!ehObjeto(lida) || lida.app !== APP || typeof lida.versao !== 'number') {
    return 'invalida';
  }
  if (lida.versao > VERSAO) {
    return 'mais-nova';
  }
  const serve =
    combina(lida.feitoEm, DATA_HORA) &&
    listaDe(lida.vendas, ehVenda) &&
    listaDe(lida.historico, ehHistorico) &&
    listaDe(lida.config, ehConfig);
  return serve ? (lida as Copia) : 'invalida';
}

/** Vendas da cópia que ainda não estão neste celular. */
export async function vendasQueFaltam(db: Banco, copia: Copia): Promise<LinhaVenda[]> {
  const linhas = await db.getAllAsync<{ id: string }>('SELECT id FROM venda');
  const jaTem = new Set(linhas.map(({ id }) => id));
  return copia.vendas.filter(({ id }) => !jaTem.has(id));
}

/**
 * Acrescenta as vendas que faltam, com o histórico delas. O que já está no celular não muda:
 * uma cópia antiga não pode desfazer correções mais novas. Devolve quantas vendas entraram.
 */
export async function restaurarCopia(db: Banco, copia: Copia): Promise<number> {
  const vendas = await vendasQueFaltam(db, copia);
  const ids = new Set(vendas.map(({ id }) => id));
  const historico = copia.historico.filter(({ venda_id }) => ids.has(venda_id));

  // Um comando por tabela: gravar milhares de vendas uma a uma demoraria no celular.
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO venda (id, data, hora, valor_cent, forma, apagada, criado_em, editada_em)
       SELECT value ->> 'id', value ->> 'data', value ->> 'hora', value ->> 'valor_cent',
              value ->> 'forma', value ->> 'apagada', value ->> 'criado_em', value ->> 'editada_em'
       FROM json_each(?)`,
      [JSON.stringify(vendas)],
    );
    await db.runAsync(
      `INSERT INTO venda_historico (venda_id, acao, antes, depois, feito_em)
       SELECT value ->> 'venda_id', value ->> 'acao', value ->> 'antes', value ->> 'depois',
              value ->> 'feito_em'
       FROM json_each(?)`,
      [JSON.stringify(historico)],
    );
    await db.runAsync(
      `INSERT OR IGNORE INTO config (chave, valor)
       SELECT value ->> 'chave', value ->> 'valor' FROM json_each(?)`,
      [JSON.stringify(copia.config)],
    );
  });
  return vendas.length;
}

const DIAS_SEM_COPIA = 7;

/** Só avisa se há vendas novas desde a última cópia: quem não vendeu não tem o que guardar. */
export async function precisaDeCopia(db: Banco, hoje: string): Promise<boolean> {
  const { ultimo_backup } = await lerConfig(db);
  const linha = await db.getFirstAsync<{ primeira: string | null }>(
    'SELECT MIN(criado_em) AS primeira FROM venda WHERE criado_em > ?',
    [ultimo_backup ?? ''],
  );
  if (!linha?.primeira) {
    return false;
  }
  const desde = ultimo_backup ?? linha.primeira;
  return contarDias(desde.slice(0, 10), hoje) > DIAS_SEM_COPIA;
}
