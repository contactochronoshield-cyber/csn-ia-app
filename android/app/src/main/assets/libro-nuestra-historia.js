/* Libro: Matemática Maya y el muro de CSN (es · en · pt). Contenido original de CSN. */
(function (W) {
  function C(id, es, en, pt, r) {
    return { id: id, r: r || [],
      t: { es: es[0], en: en[0], pt: pt[0] }, k: { es: es[1], en: en[1], pt: pt[1] }, x: { es: es[2], en: en[2], pt: pt[2] } };
  }
  var libro = {
    id: "nuestra_historia",
    titulo: {"es":"Chrono: el tiempo nos une","en":"Chrono: el tiempo nos une","pt":"Chrono: el tiempo nos une"},
    capitulos: [
C("nuestra_historia_0",["Por qué Chrono",["por qué chrono","chrono: el tiempo nos une"],"Chrono significa tiempo. Chrono Shield Networks es un escudo que acompaña en el tiempo: cuidar hoy los datos que seguirán importando mañana."],["Por qué Chrono",["por qué chrono","chrono: el tiempo nos une"],"Chrono significa tiempo. Chrono Shield Networks es un escudo que acompaña en el tiempo: cuidar hoy los datos que seguirán importando mañana."],["Por qué Chrono",["por qué chrono","chrono: el tiempo nos une"],"Chrono significa tiempo. Chrono Shield Networks es un escudo que acompaña en el tiempo: cuidar hoy los datos que seguirán importando mañana."]),
C("nuestra_historia_1",["De los Mayas a la red",["de los mayas a la red","chrono: el tiempo nos une"],"Nos inspiran los Mayas: contaron el tiempo en ciclos con gran precisión. La criptografía moderna no viene de ellos, pero su orden nos recuerda que la constancia protege."],["De los Mayas a la red",["de los mayas a la red","chrono: el tiempo nos une"],"Nos inspiran los Mayas: contaron el tiempo en ciclos con gran precisión. La criptografía moderna no viene de ellos, pero su orden nos recuerda que la constancia protege."],["De los Mayas a la red",["de los mayas a la red","chrono: el tiempo nos une"],"Nos inspiran los Mayas: contaron el tiempo en ciclos con gran precisión. La criptografía moderna no viene de ellos, pero su orden nos recuerda que la constancia protege."]),
C("nuestra_historia_2",["Lo que construimos",["lo que construimos","chrono: el tiempo nos une"],"Somos de Colombia y miramos a Latinoamérica: redes privadas, ciberseguridad, CSN IA y Chrono Tech Nation."],["Lo que construimos",["lo que construimos","chrono: el tiempo nos une"],"Somos de Colombia y miramos a Latinoamérica: redes privadas, ciberseguridad, CSN IA y Chrono Tech Nation."],["Lo que construimos",["lo que construimos","chrono: el tiempo nos une"],"Somos de Colombia y miramos a Latinoamérica: redes privadas, ciberseguridad, CSN IA y Chrono Tech Nation."])
    ]
  };
  (W.CSNLibros ? W.CSNLibros.registrar(libro) : ((W.CSN_LIBROS3_PENDIENTES = W.CSN_LIBROS3_PENDIENTES || []).push(libro)));
})(typeof window !== 'undefined' ? window : globalThis);
