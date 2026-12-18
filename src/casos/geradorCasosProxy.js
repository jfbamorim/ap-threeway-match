const { InstanciaNaoRegistadaError } = require('./erros');

function createGeradorCasosProxy({ geradorCasos, instanceManager }) {
  function gerarCasos(pedido) {
    if (!instanceManager.existe(pedido.activityID)) {
      throw new InstanciaNaoRegistadaError(pedido.activityID);
    }
    return geradorCasos.gerarCasos(pedido);
  }

  return { gerarCasos };
}

module.exports = { createGeradorCasosProxy };