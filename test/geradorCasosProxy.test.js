import test from 'node:test';
import { deepEqual, throws, equal } from 'node:assert/strict';
import { createGeradorCasosProxy } from '../src/casos/geradorCasosProxy';
import { InstanciaNaoRegistadaError } from '../src/casos/erros';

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
  deepEqual(proxy.gerarCasos(pedido), ['caso']);
  deepEqual(pedidos, [pedido]);
});

test('instância não registada: recusa sem chamar o gerador', () => {
  const { proxy, pedidos } = criarProxy([]);
  throws(() => proxy.gerarCasos({ activityID: 'xyz' }), InstanciaNaoRegistadaError);
  equal(pedidos.length, 0);
});