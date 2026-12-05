class CasoInvalidoError extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'CasoInvalidoError';
  }
}

module.exports = { CasoInvalidoError };
