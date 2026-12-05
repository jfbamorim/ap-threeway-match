const { TIPOS } = require('./caso');

function excedeTolerancia(referencia, valor, toleranciaCentesimos) {
  return Math.abs(valor - referencia) * 10000 > toleranciaCentesimos * referencia;
}

const REGRAS = {
  PRECO: ({ encomenda, fatura }, tolerancias) =>
    excedeTolerancia(encomenda.precoUnitario, fatura.precoUnitario, tolerancias.precoCentesimos),
  QUANTIDADE: ({ entradaMercadoria, fatura }, tolerancias) =>
    excedeTolerancia(entradaMercadoria.quantidade, fatura.quantidade, tolerancias.quantidadeCentesimos),
  IVA: ({ encomenda, fatura }) => encomenda.taxaIva !== fatura.taxaIva,
};

function detetarDiferencas(documentos, tolerancias) {
  return TIPOS.filter((tipo) => REGRAS[tipo](documentos, tolerancias));
}

module.exports = { detetarDiferencas };
