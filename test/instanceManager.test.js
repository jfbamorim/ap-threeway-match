const test = require('node:test');
const assert = require('node:assert/strict');
const { createRepository } = require('../src/repository');
const { createInstanceManager } = require('../src/instanceManager');

function novoGestor() {
  return createInstanceManager({ repository: createRepository() });
}

test('instância sem deploy não existe', () => {
  assert.equal(novoGestor().existe('abc123'), false);
});

test('instância passa a existir depois do deploy', () => {
  const gestor = novoGestor();
  gestor.deploy('abc123');
  assert.equal(gestor.existe('abc123'), true);
  assert.equal(gestor.existe('outra'), false);
});