import { contarDias, periodoAte } from './periodos';

describe('periodoAte', () => {
  it.each([
    // quinta: compara de segunda a quinta
    ['2026-12-24', ['2026-12-21', '2026-12-24'], ['2026-12-14', '2026-12-17']],
    // segunda: a semana está começando
    ['2026-12-21', ['2026-12-21', '2026-12-21'], ['2026-12-14', '2026-12-14']],
    // domingo ainda é da semana que começou na segunda
    ['2027-01-03', ['2026-12-28', '2027-01-03'], ['2026-12-21', '2026-12-27']],
  ])('semana em %s', (hoje, atual, anterior) => {
    const periodo = periodoAte('semana', hoje);
    expect(Object.values(periodo.atual)).toEqual(atual);
    expect(Object.values(periodo.anterior)).toEqual(anterior);
  });

  it.each([
    ['2026-12-24', ['2026-12-01', '2026-12-24'], ['2026-11-01', '2026-11-24']],
    ['2027-01-10', ['2027-01-01', '2027-01-10'], ['2026-12-01', '2026-12-10']],
    ['2027-03-31', ['2027-03-01', '2027-03-31'], ['2027-02-01', '2027-02-28']],
  ])('mês em %s', (hoje, atual, anterior) => {
    const periodo = periodoAte('mes', hoje);
    expect(Object.values(periodo.atual)).toEqual(atual);
    expect(Object.values(periodo.anterior)).toEqual(anterior);
  });
});

it('conta os dias com as duas pontas', () => {
  expect(contarDias('2027-01-01', '2027-01-01')).toBe(1);
  expect(contarDias('2027-01-01', '2027-12-31')).toBe(365);
  expect(contarDias('2028-02-28', '2028-03-01')).toBe(3);
});
