import { gravarConfig, lerConfig } from './config';
import { prepararBanco, type Banco } from './db';
import { regraDoAno } from './regras';
import { criarBancoDeTeste } from './testes/banco-de-teste';

let db: Banco;
beforeEach(async () => {
  db = criarBancoDeTeste();
  await prepararBanco(db);
});

it('grava, troca e lê as configurações', async () => {
  expect(await lerConfig(db)).toEqual({});
  await gravarConfig(db, 'atividade', 'comercio');
  await gravarConfig(db, 'atividade', 'ambos');
  await gravarConfig(db, 'modo_mei', '1');
  expect(await lerConfig(db)).toEqual({ atividade: 'ambos', modo_mei: '1' });
});

it('traz os valores do MEI de cada ano', async () => {
  expect(await regraDoAno(db, 2026)).toEqual({
    ano: 2026,
    limiteAnualCent: 8100000,
    dasCent: { comercio: 8205, servicos: 8605, ambos: 8705 },
  });
  expect(await regraDoAno(db, 2027)).toEqual({
    ano: 2027,
    limiteAnualCent: 11000000,
    dasCent: { comercio: 8915, servicos: 9315, ambos: 9415 },
  });
});

it('ano sem valores usa o último conhecido, e ano antigo demais não tem regra', async () => {
  expect(await regraDoAno(db, 2030)).toMatchObject({ ano: 2027 });
  expect(await regraDoAno(db, 2025)).toBeNull();
});
