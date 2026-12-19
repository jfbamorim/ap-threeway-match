const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

function comServidor(fn) {
  return new Promise((resolve, reject) => {
    const servidor = createApp().listen(0, async () => {
      try {
        await fn(`http://localhost:${servidor.address().port}`);
        resolve();
      } catch (erro) {
        reject(erro);
      } finally {
        servidor.close();
      }
    });
  });
}

test('GET /casos devolve os casos', () =>
  comServidor(async (base) => {
    await fetch(`${base}/deploy?activityID=abc123`);
    const resposta = await fetch(`${base}/casos?activityID=abc123&numeroCasos=4`);
    assert.equal(resposta.status, 200);
    const casos = await resposta.json();
    assert.equal(casos.length, 4);
    assert.ok(casos.every((c) => c.documentos.encomenda && c.documentos.entradaMercadoria && c.documentos.fatura));
  }));

test('GET /casos sem activityID devolve 400', () =>
  comServidor(async (base) => {
    const resposta = await fetch(`${base}/casos`);
    assert.equal(resposta.status, 400);
  }));

test('GET /casos é determinístico por tentativa', () =>
  comServidor(async (base) => {
    await fetch(`${base}/deploy?activityID=k`);
    const url = `${base}/casos?activityID=k&tentativa=2`;
    const a = await (await fetch(url)).json();
    const b = await (await fetch(url)).json();
    assert.deepEqual(a, b);
  }));

test('GET /casos sem deploy devolve 404', () =>
  comServidor(async (base) => {
    const resposta = await fetch(`${base}/casos?activityID=semdeploy`);
    assert.equal(resposta.status, 404);
  }));