const { criarCaso } = require('./caso');
const { CasoInvalidoError } = require('./erros');
const { injetarDiscrepancia } = require('./discrepancias');
const { detetarDiferencas } = require('./diferencas');
const { derivarEntradaMercadoria, derivarFatura } = require('./documentos');

function createCasoBuilder({ rng, tolerancias }) {
  const partes = { solucao: [] };

  return {
    comEncomenda(encomenda) {
      partes.encomenda = encomenda;
      return this;
    },

    comEntradaMercadoria(entradaMercadoria = derivarEntradaMercadoria(partes.encomenda)) {
      partes.entradaMercadoria = entradaMercadoria;
      return this;
    },

    comFatura(fatura = derivarFatura(partes.encomenda, partes.entradaMercadoria)) {
      partes.fatura = fatura;
      return this;
    },

    comDiscrepancia(tipo) {
      partes.fatura = injetarDiscrepancia(tipo, partes, { rng, tolerancias });
      partes.solucao.push(tipo);
      return this;
    },

    construir() {
      const documentos = {
        encomenda: partes.encomenda,
        entradaMercadoria: partes.entradaMercadoria,
        fatura: partes.fatura,
      };
      const caso = criarCaso({ documentos, solucao: partes.solucao });
      const detetadas = detetarDiferencas(caso.documentos, tolerancias);
      const injetadas = [...caso.solucao].sort();
      if (detetadas.length !== injetadas.length || [...detetadas].sort().some((t, i) => t !== injetadas[i])) {
        throw new CasoInvalidoError('as discrepâncias detetadas não coincidem com as injetadas');
      }
      return caso;
    },
  };
}

module.exports = { createCasoBuilder };
