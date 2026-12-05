const { TAXAS_IVA } = require('./caso');
function afastamentoMinimo(referencia, toleranciaCentesimos) {
  return Math.floor((toleranciaCentesimos * referencia) / 10000) + 1;
}

function afastar(referencia, toleranciaCentesimos, rng) {
  const folga = Math.max(1, Math.ceil(referencia / 10));
  const distancia = afastamentoMinimo(referencia, toleranciaCentesimos) + rng.entre(0, folga);
  const abaixo = referencia - distancia;
  if (abaixo > 0 && rng.entre(0, 1) === 0) {
    return abaixo;
  }
  return referencia + distancia;
}

const INJETORES = {
  PRECO: ({ encomenda, fatura }, { rng, tolerancias }) => ({
    ...fatura,
    precoUnitario: afastar(encomenda.precoUnitario, tolerancias.precoCentesimos, rng),
  }),
  QUANTIDADE: ({ entradaMercadoria, fatura }, { rng, tolerancias }) => ({
    ...fatura,
    quantidade: afastar(entradaMercadoria.quantidade, tolerancias.quantidadeCentesimos, rng),
  }),
  IVA: ({ encomenda, fatura }, { rng }) => ({
    ...fatura,
    taxaIva: rng.escolher(TAXAS_IVA.filter((taxa) => taxa !== encomenda.taxaIva)),
  }),
};

function injetarDiscrepancia(tipo, documentos, contexto) {
  const injetor = INJETORES[tipo];
  if (!injetor) {
    throw new Error(`tipo de discrepância desconhecido: ${tipo}`);
  }
  return injetor(documentos, contexto);
}

module.exports = { injetarDiscrepancia };
