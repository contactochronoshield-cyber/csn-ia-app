/* Libro: Matemática Maya y el muro de CSN (es · en · pt). Contenido original de CSN. */
(function (W) {
  function C(id, es, en, pt, r) {
    return { id: id, r: r || [],
      t: { es: es[0], en: en[0], pt: pt[0] }, k: { es: es[1], en: en[1], pt: pt[1] }, x: { es: es[2], en: en[2], pt: pt[2] } };
  }
  var libro = {
    id: "historia_ia",
    titulo: {"es":"Historia de la inteligencia artificial","en":"Historia de la inteligencia artificial","pt":"Historia de la inteligencia artificial"},
    capitulos: [
C("historia_ia_0",["La pregunta de Turing",["la pregunta de turing","historia de la inteligencia artificial"],"En 1950 Alan Turing propuso una prueba: si al conversar no distingues la máquina de una persona, ¿podemos decir que piensa?"],["La pregunta de Turing",["la pregunta de turing","historia de la inteligencia artificial"],"En 1950 Alan Turing propuso una prueba: si al conversar no distingues la máquina de una persona, ¿podemos decir que piensa?"],["La pregunta de Turing",["la pregunta de turing","historia de la inteligencia artificial"],"En 1950 Alan Turing propuso una prueba: si al conversar no distingues la máquina de una persona, ¿podemos decir que piensa?"]),
C("historia_ia_1",["Nace el nombre",["nace el nombre","historia de la inteligencia artificial"],"En 1956, en el taller de Dartmouth, se popularizó el término inteligencia artificial. Luego hubo inviernos: épocas de promesas incumplidas y poco dinero."],["Nace el nombre",["nace el nombre","historia de la inteligencia artificial"],"En 1956, en el taller de Dartmouth, se popularizó el término inteligencia artificial. Luego hubo inviernos: épocas de promesas incumplidas y poco dinero."],["Nace el nombre",["nace el nombre","historia de la inteligencia artificial"],"En 1956, en el taller de Dartmouth, se popularizó el término inteligencia artificial. Luego hubo inviernos: épocas de promesas incumplidas y poco dinero."]),
C("historia_ia_2",["El salto moderno",["el salto moderno","historia de la inteligencia artificial"],"En 1997 Deep Blue venció a Kasparov. En 2012 las redes profundas arrasaron en reconocimiento de imágenes. En 2017 llegaron los transformers y en 2022 ChatGPT llevó la IA al público."],["El salto moderno",["el salto moderno","historia de la inteligencia artificial"],"En 1997 Deep Blue venció a Kasparov. En 2012 las redes profundas arrasaron en reconocimiento de imágenes. En 2017 llegaron los transformers y en 2022 ChatGPT llevó la IA al público."],["El salto moderno",["el salto moderno","historia de la inteligencia artificial"],"En 1997 Deep Blue venció a Kasparov. En 2012 las redes profundas arrasaron en reconocimiento de imágenes. En 2017 llegaron los transformers y en 2022 ChatGPT llevó la IA al público."])
    ]
  };
  (W.CSNLibros ? W.CSNLibros.registrar(libro) : ((W.CSN_LIBROS3_PENDIENTES = W.CSN_LIBROS3_PENDIENTES || []).push(libro)));
})(typeof window !== 'undefined' ? window : globalThis);
