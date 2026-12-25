import { Banknote, CreditCard, QrCode, WalletCards, type LucideIcon } from 'lucide-react-native';

import type { Forma } from '@/data/vendas';

import { cores } from './tema';

type DadosDaForma = {
  nome: string;
  comPreposicao: string;
  cor: string;
  fundo: string;
  Icone: LucideIcon;
};

export const formas: Record<Forma, DadosDaForma> = {
  dinheiro: {
    nome: 'Dinheiro',
    comPreposicao: 'em dinheiro',
    cor: cores.dinheiro,
    fundo: cores.dinheiroFundo,
    Icone: Banknote,
  },
  pix: {
    nome: 'Pix',
    comPreposicao: 'no Pix',
    cor: cores.pix,
    fundo: cores.pixFundo,
    Icone: QrCode,
  },
  debito: {
    nome: 'Débito',
    comPreposicao: 'no débito',
    cor: cores.debito,
    fundo: cores.debitoFundo,
    Icone: CreditCard,
  },
  credito: {
    nome: 'Crédito',
    comPreposicao: 'no crédito',
    cor: cores.credito,
    fundo: cores.creditoFundo,
    Icone: WalletCards,
  },
};

export const ordemDasFormas: readonly Forma[] = ['dinheiro', 'pix', 'debito', 'credito'];

export function ehForma(valor: unknown): valor is Forma {
  return typeof valor === 'string' && Object.hasOwn(formas, valor);
}
