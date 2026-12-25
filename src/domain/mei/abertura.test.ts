import { formatarDataDigitada } from '@/utils/datas';

import { lerDataDeAbertura } from './abertura';

it('põe as barras enquanto digita, sem atrapalhar quem apaga', () => {
  expect(formatarDataDigitada('04')).toBe('04');
  expect(formatarDataDigitada('040')).toBe('04/0');
  expect(formatarDataDigitada('04/012')).toBe('04/01/2');
  expect(formatarDataDigitada('04012027')).toBe('04/01/2027');
  expect(formatarDataDigitada('04/01/20279')).toBe('04/01/2027');
  expect(formatarDataDigitada('')).toBe('');
});

it('lê a data de abertura, mesmo marcada para o ano que vem', () => {
  expect(lerDataDeAbertura('04/01/2027', '2026-12-25')).toBe('2027-01-04');
  expect(lerDataDeAbertura('29/02/2024', '2026-12-25')).toBe('2024-02-29');
});

it.each(['', '04/01', '31/02/2026', '29/02/2026', '10/13/2026', '00/01/2026', '04/01/2028', '04/01/1927'])(
  'não aceita "%s"',
  (texto) => expect(lerDataDeAbertura(texto, '2026-12-25')).toBeNull(),
);
