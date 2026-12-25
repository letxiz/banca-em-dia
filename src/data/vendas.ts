import { randomUUID } from 'expo-crypto';

import { dataHoraLocal, dataLocal, horaLocal } from '@/utils/datas';

import type { Banco } from './db';

export type Forma = 'dinheiro' | 'pix' | 'debito' | 'credito';

export type Venda = {
  id: string;
  data: string; // 'YYYY-MM-DD'
  hora: string; // 'HH:MM'
  valorCent: number;
  forma: Forma;
  apagada: boolean;
  corrigida: boolean;
};

export type Totais = {
  totalCent: number;
  quantidade: number;
  porForma: Record<Forma, number>;
};

type LinhaVenda = {
  id: string;
  data: string;
  hora: string;
  valor_cent: number;
  forma: Forma;
  apagada: number;
  editada_em: string | null;
};

const COLUNAS = 'id, data, hora, valor_cent, forma, apagada, editada_em';

function paraVenda(linha: LinhaVenda): Venda {
  return {
    id: linha.id,
    data: linha.data,
    hora: linha.hora,
    valorCent: linha.valor_cent,
    forma: linha.forma,
    apagada: linha.apagada === 1,
    corrigida: linha.editada_em !== null,
  };
}

function conferirValor(valorCent: number): void {
  // O SQLite aceitaria 10.5 numa coluna INTEGER, então a conferência é feita aqui.
  if (!Number.isSafeInteger(valorCent) || valorCent <= 0) {
    throw new Error('O valor da venda precisa ser em centavos inteiros e maior que zero');
  }
}

export async function salvarVenda(
  db: Banco,
  { valorCent, forma }: { valorCent: number; forma: Forma },
  agora = new Date(),
): Promise<Venda> {
  conferirValor(valorCent);
  const venda: Venda = {
    id: randomUUID(),
    data: dataLocal(agora),
    hora: horaLocal(agora),
    valorCent,
    forma,
    apagada: false,
    corrigida: false,
  };
  await db.runAsync(
    'INSERT INTO venda (id, data, hora, valor_cent, forma, criado_em) VALUES (?, ?, ?, ?, ?, ?)',
    [venda.id, venda.data, venda.hora, valorCent, forma, dataHoraLocal(agora)],
  );
  return venda;
}

/** Inclui vendas apagadas: o histórico também leva até elas. */
export async function buscarVenda(db: Banco, id: string): Promise<Venda | null> {
  const linha = await db.getFirstAsync<LinhaVenda>(`SELECT ${COLUNAS} FROM venda WHERE id = ?`, [
    id,
  ]);
  return linha && paraVenda(linha);
}

/** Vendas não apagadas, da mais nova para a mais antiga. As duas datas entram na conta. */
export async function vendasEntre(db: Banco, inicio: string, fim: string): Promise<Venda[]> {
  const linhas = await db.getAllAsync<LinhaVenda>(
    `SELECT ${COLUNAS} FROM venda
     WHERE apagada = 0 AND data BETWEEN ? AND ?
     ORDER BY data DESC, hora DESC, rowid DESC`,
    [inicio, fim],
  );
  return linhas.map(paraVenda);
}

/** Totais das vendas não apagadas. As duas datas entram na conta. */
export async function totaisEntre(db: Banco, inicio: string, fim: string): Promise<Totais> {
  const linhas = await db.getAllAsync<{ forma: Forma; total: number; quantidade: number }>(
    `SELECT forma, SUM(valor_cent) AS total, COUNT(*) AS quantidade FROM venda
     WHERE apagada = 0 AND data BETWEEN ? AND ?
     GROUP BY forma`,
    [inicio, fim],
  );
  const totais: Totais = {
    totalCent: 0,
    quantidade: 0,
    porForma: { dinheiro: 0, pix: 0, debito: 0, credito: 0 },
  };
  for (const { forma, total, quantidade } of linhas) {
    totais.totalCent += total;
    totais.quantidade += quantidade;
    totais.porForma[forma] = total;
  }
  return totais;
}

/**
 * Corrige o valor e a forma de pagamento. A data e a hora são as do registro e não mudam.
 * O histórico é gravado pelo gatilho do banco.
 * Devolve `false` se nada mudou ou se a venda não existe ou está apagada.
 */
export async function corrigirVenda(
  db: Banco,
  id: string,
  { valorCent, forma }: { valorCent: number; forma: Forma },
  agora = new Date(),
): Promise<boolean> {
  conferirValor(valorCent);
  // Salvar sem mudar nada não deve criar uma "correção" no histórico.
  const { changes } = await db.runAsync(
    `UPDATE venda SET valor_cent = ?, forma = ?, editada_em = ?
     WHERE id = ? AND apagada = 0 AND (valor_cent <> ? OR forma <> ?)`,
    [valorCent, forma, dataHoraLocal(agora), id, valorCent, forma],
  );
  return changes > 0;
}

/** Tira a venda dos totais. Ela continua no banco e pode ser restaurada. */
export async function apagarVenda(db: Banco, id: string): Promise<boolean> {
  const { changes } = await db.runAsync(
    'UPDATE venda SET apagada = 1 WHERE id = ? AND apagada = 0',
    [id],
  );
  return changes > 0;
}

export async function restaurarVenda(db: Banco, id: string): Promise<boolean> {
  const { changes } = await db.runAsync(
    'UPDATE venda SET apagada = 0 WHERE id = ? AND apagada = 1',
    [id],
  );
  return changes > 0;
}
