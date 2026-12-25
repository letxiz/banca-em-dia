import {
  dataCurta,
  dataFalada,
  dataHoraLocal,
  dataLocal,
  dataPorExtenso,
  diaDaSemana,
  horaLocal,
  somarDias,
} from './datas';

describe('datas no fuso do aparelho', () => {
  it('venda às 21:30 fica no mesmo dia', () => {
    const venda = new Date(2027, 0, 4, 21, 30);
    expect(dataLocal(venda)).toBe('2027-01-04');
    expect(horaLocal(venda)).toBe('21:30');
  });

  it('vale do primeiro ao último minuto do dia, em qualquer fuso', () => {
    expect(dataLocal(new Date(2027, 11, 31, 0, 0))).toBe('2027-12-31');
    expect(dataLocal(new Date(2027, 11, 31, 23, 59))).toBe('2027-12-31');
  });

  it('completa com zeros', () => {
    expect(dataHoraLocal(new Date(2027, 2, 5, 7, 8, 9))).toBe('2027-03-05 07:08:09');
  });

  it('descobre o dia da semana', () => {
    expect(diaDaSemana('2027-01-03')).toBe(0); // domingo
    expect(diaDaSemana('2027-01-04')).toBe(1); // segunda
    expect(diaDaSemana('2027-01-09')).toBe(6); // sábado
  });

  it('escreve a data por extenso', () => {
    expect(dataPorExtenso('2027-01-04')).toBe('Segunda, 4 de janeiro');
    expect(dataPorExtenso('2026-12-26')).toBe('Sábado, 26 de dezembro');
  });
});

describe('andar entre os dias', () => {
  it.each([
    ['2027-01-01', -1, '2026-12-31'],
    ['2028-02-28', 1, '2028-02-29'],
    ['2027-02-28', 1, '2027-03-01'],
  ])('%s com %i dia vira %s', (data, dias, esperado) => {
    expect(somarDias(data, dias)).toBe(esperado);
  });

  it('fala hoje, ontem ou a data', () => {
    expect(dataFalada('2027-01-01', '2027-01-01')).toBe('hoje, 01/01');
    expect(dataFalada('2026-12-31', '2027-01-01')).toBe('ontem, 31/12/2026');
    expect(dataFalada('2027-01-01', '2027-01-04')).toBe('01/01');
    expect(dataCurta('2026-12-16', '2026-12-24')).toBe('16/12');
  });
});
