import { digitar, formatarDigitado, formatarReais, lerReais, type Tecla } from './dinheiro';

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

describe('teclado do valor', () => {
  const tocar = (...teclas: Tecla[]) => teclas.reduce(digitar, '');

  it.each<[Tecla[], string]>([
    [['3', '2'], '32'],
    [['3', '2', ',', '5', '0'], '32,50'],
    [[',', '5'], '0,5'],
    [['0', '0', '7'], '7'],
    [['3', ',', ',', '5'], '3,5'],
    [['1', ',', '2', '3', '4'], '1,23'],
    [['1', '2', '3', '4', '5', '6', '7'], '123456'],
    [['3', '2', 'apagar'], '3'],
    [['3', ',', 'apagar'], '3'],
    [[',', 'apagar'], ''],
    [['apagar'], ''],
  ])('%j mostra "%s"', (teclas, esperado) => {
    expect(tocar(...teclas)).toBe(esperado);
  });

  it('tudo o que dá para digitar pode ser lido', () => {
    expect(lerReais(tocar('3', ','))).toBe(300);
    expect(lerReais(tocar(',', '5'))).toBe(50);
    expect(lerReais(tocar('9', '9', '9', '9', '9', '9', ',', '9', '9'))).toBe(99999999);
  });

  it.each([
    ['', 'R$ 0'],
    ['32,', 'R$ 32,'],
    ['1234,5', 'R$ 1.234,5'],
  ])('"%s" aparece como "%s"', (texto, esperado) => {
    expect(formatarDigitado(texto)).toBe(esperado);
  });
});
