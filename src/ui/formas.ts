import { Banknote, CreditCard, QrCode, WalletCards, type LucideIcon } from 'lucide-react-native';

import type { Forma } from '@/data/vendas';

import { cores } from './tema';

type DadosDaForma = { nome: string; comPreposicao: string; cor: string; Icone: LucideIcon };

export const formas: Record<Forma, DadosDaForma> = {
  dinheiro: {
    nome: 'Dinheiro',
    comPreposicao: 'em dinheiro',
    cor: cores.dinheiro,
    Icone: Banknote,
  },
  pix: { nome: 'Pix', comPreposicao: 'no Pix', cor: cores.pix, Icone: QrCode },
  debito: { nome: 'Débito', comPreposicao: 'no débito', cor: cores.debito, Icone: CreditCard },
  credito: {
    nome: 'Crédito',
    comPreposicao: 'no crédito',
    cor: cores.credito,
    Icone: WalletCards,
  },
};

export const ordemDasFormas: readonly Forma[] = ['dinheiro', 'pix', 'debito', 'credito'];

export function ehForma(valor: unknown): valor is Forma {
  return typeof valor === 'string' && Object.hasOwn(formas, valor);
}
