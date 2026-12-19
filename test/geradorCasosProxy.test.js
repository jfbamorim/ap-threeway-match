const test = require('node:test');
const assert = require('node:assert/strict');
const { createGeradorCasosProxy } = require('../src/casos/geradorCasosProxy');
const { InstanciaNaoRegistadaError } = require('../src/casos/erros');

function criarProxy(registadas) {
  const pedidos = [];
  const geradorCasos = {
    gerarCasos(pedido) {
      pedidos.push(pedido);
      return ['caso'];
    },
  };
  const instanceManager = { existe: (activityID) => registadas.includes(activityID) };
  return { proxy: createGeradorCasosProxy({ geradorCasos, instanceManager }), pedidos };
}

test('instância registada: delega no gerador com o mesmo pedido', () => {
  const { proxy, pedidos } = criarProxy(['abc123']);
  const pedido = { activityID: 'abc123', tentativa: 2, parametros: {} };
  assert.deepEqual(proxy.gerarCasos(pedido), ['caso']);
  assert.deepEqual(pedidos, [pedido]);
});

test('instância não registada: recusa sem chamar o gerador', () => {
  const { proxy, pedidos } = criarProxy([]);
  assert.throws(() => proxy.gerarCasos({ activityID: 'xyz' }), InstanciaNaoRegistadaError);
  assert.equal(pedidos.length, 0);
});