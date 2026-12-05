const { TAXAS_IVA } = require('./caso');

const CATALOGO = [
  { artigo: 'Resma de papel A4', precoMinimo: 350, precoMaximo: 520 },
  { artigo: 'Caixa de parafusos M8', precoMinimo: 480, precoMaximo: 950 },
  { artigo: 'Cartucho de toner preto', precoMinimo: 5900, precoMaximo: 8900 },
  { artigo: 'Cadeira de escritório', precoMinimo: 9900, precoMaximo: 18900 },
  { artigo: 'Luvas de proteção (par)', precoMinimo: 190, precoMaximo: 450 },
  { artigo: 'Garrafão de água 5 L', precoMinimo: 120, precoMaximo: 260 },
  { artigo: 'Cabo de rede 10 m', precoMinimo: 690, precoMaximo: 1490 },
  { artigo: 'Paletes de madeira', precoMinimo: 700, precoMaximo: 1300 },
];

function gerarEncomenda(rng) {
  const { artigo, precoMinimo, precoMaximo } = rng.escolher(CATALOGO);
  return {
    artigo,
    quantidade: rng.entre(5, 200),
    precoUnitario: rng.entre(precoMinimo, precoMaximo),
    taxaIva: rng.escolher(TAXAS_IVA),
  };
}

function derivarEntradaMercadoria(encomenda) {
  return { artigo: encomenda.artigo, quantidade: encomenda.quantidade };
}

function derivarFatura(encomenda, entradaMercadoria) {
  return {
    artigo: encomenda.artigo,
    quantidade: entradaMercadoria.quantidade,
    precoUnitario: encomenda.precoUnitario,
    taxaIva: encomenda.taxaIva,
  };
}

module.exports = { gerarEncomenda, derivarEntradaMercadoria, derivarFatura };
