import { formatarReais, lerReais } from './dinheiro';

describe('formatarReais', () => {
  it.each([
    [0, 'R$ 0,00'],
    [5, 'R$ 0,05'],
    [3200, 'R$ 32,00'],
    [99999, 'R$ 999,99'],
    [123456, 'R$ 1.234,56'],
    [11000000, 'R$ 110.000,00'],
    [123456789, 'R$ 1.234.567,89'],
    [-1850, '-R$ 18,50'],
  ])('%i centavos vira %s', (centavos, esperado) => {
    expect(formatarReais(centavos)).toBe(esperado);
  });
});

describe('lerReais', () => {
  it.each([
    ['32', 3200],
    ['32,', 3200],
    ['32,5', 3250],
    ['32,05', 3205],
    ['0,29', 29],
    ['1,15', 115],
    ['0', 0],
  ])('"%s" vira %i centavos', (texto, esperado) => {
    expect(lerReais(texto)).toBe(esperado);
  });

  it.each(['', ',', ',50', '1,234', '1,2,3', '12.50', '-5', 'abc', '99999999999999999'])(
    'recusa "%s"',
    (texto) => {
      expect(lerReais(texto)).toBeNull();
    },
  );
});
