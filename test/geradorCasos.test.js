const test = require('node:test');
const assert = require('node:assert/strict');
const { createGeradorCasos } = require('../src/casos/geradorCasos');
const { createCasoBuilder } = require('../src/casos/casoBuilder');
const { getDefaultParameters } = require('../src/configManager');

const gerador = createGeradorCasos({
  criarBuilder: createCasoBuilder,
  valoresPorOmissao: getDefaultParameters(),
});

test('mesma atividade e tentativa dão os mesmos casos', () => {
  const a = gerador.gerarCasos({ activityID: 'x', tentativa: 1 });
  const b = gerador.gerarCasos({ activityID: 'x', tentativa: 1 });
  assert.deepEqual(a, b);
});

test('tentativa diferente dá casos novos', () => {
  const a = gerador.gerarCasos({ activityID: 'x', tentativa: 1 });
  const b = gerador.gerarCasos({ activityID: 'x', tentativa: 2 });
  assert.notDeepEqual(a, b);
});

test('respeita número de casos e percentagem de discrepâncias', () => {
  const casos = gerador.gerarCasos({
    activityID: 'y',
    parametros: { numeroCasos: '5', percentagemDiscrepancias: '40' },
  });
  assert.equal(casos.length, 5);
  assert.equal(casos.filter((c) => c.solucao.length > 0).length, 2);
});

test('0% e 100% de discrepâncias', () => {
  const nenhum = gerador.gerarCasos({ activityID: 'z', parametros: { percentagemDiscrepancias: '0' } });
  const todos = gerador.gerarCasos({ activityID: 'z', parametros: { percentagemDiscrepancias: '100' } });
  assert.ok(nenhum.every((c) => c.solucao.length === 0));
  assert.ok(todos.every((c) => c.solucao.length === 1));
});

test('parâmetros inválidos voltam aos valores por omissão', () => {
  const casos = gerador.gerarCasos({
    activityID: 'w',
    parametros: { numeroCasos: '99', percentagemDiscrepancias: 'abc', toleranciaPreco: '-3' },
  });
  assert.equal(casos.length, 3);
  assert.equal(casos.filter((c) => c.solucao.length > 0).length, 2);
});

test('o número de casos com discrepância arredonda para cima', () => {
  const contar = (numeroCasos, percentagem) =>
    gerador
      .gerarCasos({
        activityID: 'r',
        parametros: { numeroCasos: String(numeroCasos), percentagemDiscrepancias: String(percentagem) },
      })
      .filter((c) => c.solucao.length > 0).length;
  assert.equal(contar(3, 40), 2);
  assert.equal(contar(2, 10), 1);
  assert.equal(contar(5, 40), 2);
  assert.equal(contar(5, 45), 3);
  assert.equal(contar(5, 100), 5);
  assert.equal(contar(5, 0), 0);
});

test('tolerâncias com mais de duas casas decimais são inválidas', () => {
  const { normalizarParametros } = require('../src/casos/parametros');
  const omissao = getDefaultParameters();
  assert.equal(normalizarParametros({ toleranciaPreco: '1.005' }, omissao).tolerancias.precoCentesimos, 500);
  assert.equal(normalizarParametros({ toleranciaPreco: '1.01' }, omissao).tolerancias.precoCentesimos, 101);
  assert.equal(normalizarParametros({ toleranciaPreco: '2,5' }, omissao).tolerancias.precoCentesimos, 250);
});