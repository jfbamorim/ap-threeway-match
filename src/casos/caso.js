const { CasoInvalidoError } = require('./erros');

const TIPOS = Object.freeze(['PRECO', 'QUANTIDADE', 'IVA']);
const TAXAS_IVA = Object.freeze([6, 13, 23]);

function exigir(condicao, mensagem) {
  if (!condicao) {
    throw new CasoInvalidoError(mensagem);
  }
}

function inteiroPositivo(valor) {
  return Number.isInteger(valor) && valor > 0;
}

function validarLinha(documento, nome, { comPreco }) {
  exigir(
    documento && typeof documento.artigo === 'string' && documento.artigo !== '',
    `${nome}: artigo em falta`
  );
  exigir(inteiroPositivo(documento.quantidade), `${nome}: quantidade inválida`);
  if (comPreco) {
    exigir(inteiroPositivo(documento.precoUnitario), `${nome}: preço inválido`);
    exigir(TAXAS_IVA.includes(documento.taxaIva), `${nome}: taxa de IVA inválida`);
  }
}

function criarCaso({ documentos, solucao }) {
  const { encomenda, entradaMercadoria, fatura } = documentos;
  validarLinha(encomenda, 'encomenda', { comPreco: true });
  validarLinha(entradaMercadoria, 'entrada de mercadoria', { comPreco: false });
  validarLinha(fatura, 'fatura', { comPreco: true });
  exigir(
    encomenda.artigo === entradaMercadoria.artigo && encomenda.artigo === fatura.artigo,
    'o artigo tem de ser o mesmo nos três documentos'
  );
  exigir(
    solucao.every((tipo) => TIPOS.includes(tipo)) && new Set(solucao).size === solucao.length,
    'solução inválida'
  );

  return Object.freeze({
    documentos: Object.freeze({
      encomenda: Object.freeze({ ...encomenda }),
      entradaMercadoria: Object.freeze({ ...entradaMercadoria }),
      fatura: Object.freeze({ ...fatura }),
    }),
    solucao: Object.freeze([...solucao]),
  });
}

module.exports = { TIPOS, TAXAS_IVA, criarCaso };
