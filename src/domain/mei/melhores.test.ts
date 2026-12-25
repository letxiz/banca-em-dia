import { melhorDia, melhorHorario, somaPorDiaDaSemana, somaPorHora } from './melhores';

const venda = (data: string, hora: string, valorCent: number) => ({ data, hora, valorCent });

describe('melhorHorario', () => {
  it('escolhe pela soma, não pela quantidade', () => {
    const vendas = [
      venda('2027-01-04', '08:10', 1000),
      venda('2027-01-04', '08:20', 1000),
      venda('2027-01-04', '08:30', 1000),
      venda('2027-01-04', '19:05', 5000),
    ];
    expect(melhorHorario(vendas)).toEqual({ hora: 19, totalCent: 5000 });
  });

  it('junta a mesma hora de dias diferentes', () => {
    const vendas = [
      venda('2027-01-04', '09:00', 3000),
      venda('2027-01-05', '09:59', 3000),
      venda('2027-01-05', '10:00', 5000),
    ];
    expect(melhorHorario(vendas)).toEqual({ hora: 9, totalCent: 6000 });
  });

  it('no empate, fica com o mais cedo', () => {
    const vendas = [venda('2027-01-04', '18:00', 2000), venda('2027-01-04', '07:00', 2000)];
    expect(melhorHorario(vendas)).toEqual({ hora: 7, totalCent: 2000 });
  });

  it('sem vendas, não há melhor horário', () => {
    expect(melhorHorario([])).toBeNull();
  });
});

describe('melhorDia', () => {
  it('soma o mesmo dia da semana em semanas diferentes', () => {
    const vendas = [
      venda('2027-01-02', '08:00', 4000), // sábado
      venda('2027-01-09', '08:00', 4000), // sábado
      venda('2027-01-03', '08:00', 7000), // domingo
    ];
    expect(melhorDia(vendas)).toEqual({ diaSemana: 6, totalCent: 8000 });
  });

  it('sem vendas, não há melhor dia', () => {
    expect(melhorDia([])).toBeNull();
  });
});

it('soma por hora e por dia da semana', () => {
  const vendas = [
    venda('2027-01-03', '06:59', 100), // domingo
    venda('2027-01-09', '07:00', 200), // sábado
    venda('2027-01-09', '07:59', 300),
  ];
  expect(somaPorHora(vendas).slice(5, 9)).toEqual([0, 100, 500, 0]);
  expect(somaPorDiaDaSemana(vendas)).toEqual([100, 0, 0, 0, 0, 0, 500]);
});

it('venda sem hora conhecida conta no melhor dia, mas não no melhor horário', () => {
  const vendas = [
    { data: '2027-01-04', hora: null, valorCent: 9000 },
    { data: '2027-01-05', hora: '08:10', valorCent: 1000 },
  ];
  expect(melhorHorario(vendas)).toEqual({ hora: 8, totalCent: 1000 });
  expect(melhorDia(vendas)).toEqual({ diaSemana: 1, totalCent: 9000 });
  expect(melhorHorario([vendas[0]])).toBeNull();
});
