const { createPrng } = require('./prng');
const { TIPOS } = require('./caso');
const { gerarEncomenda } = require('./documentos');
const { normalizarParametros } = require('./parametros');

function createGeradorCasos({ criarBuilder, valoresPorOmissao }) {
  function gerarCasos({ activityID, tentativa = 1, parametros = {} }) {
    const { tolerancias, numeroCasos, percentagemDiscrepancias } = normalizarParametros(
      parametros,
      valoresPorOmissao
    );
    const rng = createPrng(`${activityID}:${tentativa}`);
    const comDiscrepancia = new Set(
      rng
        .baralhar([...Array(numeroCasos).keys()])
        .slice(0, Math.round((numeroCasos * percentagemDiscrepancias) / 100))
    );

    return Array.from({ length: numeroCasos }, (_, indice) => {
      const builder = criarBuilder({ rng, tolerancias })
        .comEncomenda(gerarEncomenda(rng))
        .comEntradaMercadoria()
        .comFatura();
      if (comDiscrepancia.has(indice)) {
        builder.comDiscrepancia(rng.escolher(TIPOS));
      }
      return builder.construir();
    });
  }

  return { gerarCasos };
}

module.exports = { createGeradorCasos };
