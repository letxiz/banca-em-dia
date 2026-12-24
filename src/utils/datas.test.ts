import { dataHoraLocal, dataLocal, dataPorExtenso, diaDaSemana, horaLocal } from './datas';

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
