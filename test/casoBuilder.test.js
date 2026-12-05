'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createCasoBuilder } = require('../src/casos/casoBuilder');
const { createPrng } = require('../src/casos/prng');
const { gerarEncomenda } = require('../src/casos/documentos');
const { detetarDiferencas } = require('../src/casos/diferencas');
const { CasoInvalidoError } = require('../src/casos/erros');
const { TIPOS } = require('../src/casos/caso');

const tolerancias = { precoCentesimos: 500, quantidadeCentesimos: 500 };

function novoBuilder(semente) {
  const rng = createPrng(semente);
  return { rng, builder: createCasoBuilder({ rng, tolerancias }) };
}

test('caso limpo não tem discrepâncias', () => {
  const { rng, builder } = novoBuilder('a');
  const caso = builder.comEncomenda(gerarEncomenda(rng)).comEntradaMercadoria().comFatura().construir();
  assert.deepEqual(caso.solucao, []);
  assert.deepEqual(detetarDiferencas(caso.documentos, tolerancias), []);
});

test('cada tipo injetado é detetado pelas regras independentes', () => {
  for (const tipo of TIPOS) {
    for (let i = 0; i < 200; i += 1) {
      const { rng, builder } = novoBuilder(`${tipo}${i}`);
      const caso = builder
        .comEncomenda(gerarEncomenda(rng))
        .comEntradaMercadoria()
        .comFatura()
        .comDiscrepancia(tipo)
        .construir();
      assert.deepEqual(caso.solucao, [tipo]);
      assert.deepEqual(detetarDiferencas(caso.documentos, tolerancias), [tipo]);
    }
  }
});

test('tolerância zero também produz discrepâncias válidas', () => {
  const zero = { precoCentesimos: 0, quantidadeCentesimos: 0 };
  const rng = createPrng('zero');
  const caso = createCasoBuilder({ rng, tolerancias: zero })
    .comEncomenda(gerarEncomenda(rng))
    .comEntradaMercadoria()
    .comFatura()
    .comDiscrepancia('PRECO')
    .construir();
  assert.deepEqual(detetarDiferencas(caso.documentos, zero), ['PRECO']);
});

test('o caso construído é imutável', () => {
  const { rng, builder } = novoBuilder('b');
  const caso = builder.comEncomenda(gerarEncomenda(rng)).comEntradaMercadoria().comFatura().construir();
  assert.throws(() => {
    'use strict';
    caso.documentos.fatura.quantidade = 1;
  }, TypeError);
});

test('construir sem partes obrigatórias falha', () => {
  const { builder } = novoBuilder('c');
  assert.throws(() => builder.construir(), CasoInvalidoError);
});

test('construir rejeita discrepância não injetada pelo builder', () => {
  const { rng, builder } = novoBuilder('d');
  const encomenda = gerarEncomenda(rng);
  builder
    .comEncomenda(encomenda)
    .comEntradaMercadoria()
    .comFatura({ ...encomenda, precoUnitario: encomenda.precoUnitario * 3 });
  assert.throws(() => builder.construir(), CasoInvalidoError);
});

test('o caso construído é imutável', () => {
  const { rng, builder } = novoBuilder('b');
  const caso = builder.comEncomenda(gerarEncomenda(rng)).comEntradaMercadoria().comFatura().construir();
  assert.throws(() => {
    caso.documentos.fatura.quantidade = 1;
  }, TypeError);
});