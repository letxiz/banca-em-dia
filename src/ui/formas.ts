import { Banknote, CreditCard, QrCode, type LucideIcon } from 'lucide-react-native';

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
  cartao: { nome: 'Cartão', comPreposicao: 'no cartão', cor: cores.cartao, Icone: CreditCard },
};

export const ordemDasFormas: readonly Forma[] = ['dinheiro', 'pix', 'cartao'];

export function ehForma(valor: unknown): valor is Forma {
  return typeof valor === 'string' && Object.hasOwn(formas, valor);
}
