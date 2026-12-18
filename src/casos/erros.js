class CasoInvalidoError extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'CasoInvalidoError';
  }
}

class InstanciaNaoRegistadaError extends Error {
  constructor(activityID) {
    super(`A instância ${activityID} não está registada.`);
    this.name = 'InstanciaNaoRegistadaError';
  }
}

module.exports = { CasoInvalidoError, InstanciaNaoRegistadaError };