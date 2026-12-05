function misturar(texto) {
  let estado = 1779033703 ^ texto.length;
  for (let i = 0; i < texto.length; i += 1) {
    estado = Math.imul(estado ^ texto.charCodeAt(i), 3432918353);
    estado = (estado << 13) | (estado >>> 19);
  }
  estado = Math.imul(estado ^ (estado >>> 16), 2246822507);
  estado = Math.imul(estado ^ (estado >>> 13), 3266489909);
  return (estado ^ (estado >>> 16)) >>> 0;
}

function createPrng(semente) {
  let estado = misturar(String(semente));

  function proximo() {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function entre(minimo, maximo) {
    return minimo + Math.floor(proximo() * (maximo - minimo + 1));
  }

  function escolher(lista) {
    return lista[entre(0, lista.length - 1)];
  }

  function baralhar(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i -= 1) {
      const j = entre(0, i);
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  return { entre, escolher, baralhar };
}

module.exports = { createPrng };
