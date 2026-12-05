const { criarCaso } = require('./caso');
const { CasoInvalidoError } = require('./erros');
const { injetarDiscrepancia } = require('./discrepancias');
const { detetarDiferencas } = require('./diferencas');
const { derivarEntradaMercadoria, derivarFatura } = require('./documentos');

function createCasoBuilder({ rng, tolerancias }) {
  const partes = { solucao: [] };

  function documentos() {
    return {
      encomenda: partes.encomenda,
      entradaMercadoria: partes.entradaMercadoria,
      fatura: partes.fatura,
    };
  }

  return {
    comEncomenda(encomenda) {
      partes.encomenda = encomenda;
      return this;
    },

    comEntradaMercadoria() {
      partes.entradaMercadoria = derivarEntradaMercadoria(partes.encomenda);
      return this;
    },

    comFatura(fatura = derivarFatura(partes.encomenda, partes.entradaMercadoria)) {
      partes.fatura = fatura;
      return this;
    },

    comDiscrepancia(tipo) {
      partes.fatura = injetarDiscrepancia(tipo, documentos(), { rng, tolerancias });
      partes.solucao.push(tipo);
      return this;
    },

    construir() {
      const caso = criarCaso({ documentos: documentos(), solucao: partes.solucao });
      const detetadas = detetarDiferencas(caso.documentos, tolerancias);
      if ([...detetadas].sort().join() !== [...caso.solucao].sort().join()) {
        throw new CasoInvalidoError('as discrepâncias detetadas não coincidem com as injetadas');
      }
      return caso;
    },
  };
}

module.exports = { createCasoBuilder };