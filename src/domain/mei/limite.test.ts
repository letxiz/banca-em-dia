import { limiteDoAno, projecaoAnual, status } from './limite';

const LIMITE_2027 = 11000000;

describe('limiteDoAno', () => {
  it.each([
    ['2027-01-04', 11000000],
    ['2027-07-01', 5500000],
    ['2027-07-31', 5500000],
    ['2027-12-31', 916667],
  ])('abertura em %s', (abertura, esperado) => {
    expect(limiteDoAno(2027, abertura, LIMITE_2027)).toBe(esperado);
  });

  it('é cheio nos anos seguintes', () => {
    expect(limiteDoAno(2028, '2027-07-15', LIMITE_2027)).toBe(LIMITE_2027);
  });

  it('é zero antes da abertura', () => {
    expect(limiteDoAno(2026, '2027-01-04', 8100000)).toBe(0);
  });
});

describe('status', () => {
  it.each([
    [0, 'ok'],
    [8800000, 'ok'],
    [8800001, 'atencao'],
    [11000000, 'atencao'],
    [11000001, 'tolerancia'],
    [13200000, 'tolerancia'],
    [13200001, 'acima20'],
  ])('%i centavos de 11000000: %s', (faturado, esperado) => {
    expect(status(faturado, LIMITE_2027)).toBe(esperado);
  });

  it('com limite zero, só alerta se houver venda', () => {
    expect(status(0, 0)).toBe('ok');
    expect(status(1, 0)).toBe('acima20');
  });
});

describe('projecaoAnual', () => {
  it('mantém o ritmo até o fim do ano', () => {
    expect(projecaoAnual(3000000, 3, 12)).toBe(12000000);
  });

  it('considera só os meses ativos', () => {
    expect(projecaoAnual(1000000, 2, 6)).toBe(3000000);
  });

  it('devolve centavos inteiros', () => {
    expect(projecaoAnual(100, 7, 12)).toBe(171);
  });

  it('é zero sem meses decorridos', () => {
    expect(projecaoAnual(5000, 0, 12)).toBe(0);
  });
});
