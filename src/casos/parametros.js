const LIMITES = {
  toleranciaPreco: { minimo: 0, maximo: 50 },
  toleranciaQuantidade: { minimo: 0, maximo: 50 },
  numeroCasos: { minimo: 2, maximo: 5, inteiro: true },
  percentagemDiscrepancias: { minimo: 0, maximo: 100 },
};

function lerNumero(texto, { minimo, maximo, inteiro }) {
  if (typeof texto !== 'string' && typeof texto !== 'number') {
    return null;
  }
  const textoLimpo = String(texto).trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(textoLimpo)) {
    return null;
  }
  const valor = Number(textoLimpo);
  if (valor < minimo || valor > maximo || (inteiro && !Number.isInteger(valor))) {
    return null;
  }
  return valor;
}

function normalizarParametros(recebidos = {}, valoresPorOmissao) {
  const resultado = {};
  for (const [nome, limites] of Object.entries(LIMITES)) {
    const valor = lerNumero(recebidos[nome], limites);
    resultado[nome] = valor === null ? Number(valoresPorOmissao[nome]) : valor;
  }
  return {
    tolerancias: {
      precoCentesimos: Math.round(resultado.toleranciaPreco * 100),
      quantidadeCentesimos: Math.round(resultado.toleranciaQuantidade * 100),
    },
    numeroCasos: resultado.numeroCasos,
    percentagemDiscrepancias: resultado.percentagemDiscrepancias,
  };
}

module.exports = { normalizarParametros };
