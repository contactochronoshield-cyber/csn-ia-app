/* Libro: Matemática Maya y el muro de CSN (es · en · pt). Contenido original de CSN. */
(function (W) {
  function C(id, es, en, pt, r) {
    return { id: id, r: r || [],
      t: { es: es[0], en: en[0], pt: pt[0] }, k: { es: es[1], en: en[1], pt: pt[1] }, x: { es: es[2], en: en[2], pt: pt[2] } };
  }
  var libro = {
    id: "maya_desde_cero",
    titulo: {"es":"Números mayas desde cero","en":"Maya numbers from scratch","pt":"Números maias do zero"},
    capitulos: [
C("mn_simbolos",
["Tres símbolos",["simbolos mayas","punto raya concha"],"Los mayas escribían con tres signos: el punto vale 1, la barra vale 5 y la concha vale 0. Con puntos y barras se llega hasta 19. Por ejemplo, 13 son dos barras y tres puntos.\nReto: escribe el 17."],
["Three symbols",["maya symbols"],"The Maya used three signs: a dot is 1, a bar is 5 and a shell is 0. Dots and bars reach 19. For example, 13 is two bars and three dots.\nChallenge: write 17."],
["Três símbolos",["simbolos maias"],"Os maias usavam três sinais: o ponto vale 1, a barra vale 5 e a concha vale 0. Com pontos e barras chega-se a 19. Por exemplo, 13 são duas barras e três pontos.\nDesafio: escreva 17."]),
C("mn_posiciones",
["Base 20 por pisos",["base veinte","posiciones mayas"],"Los números se leen de abajo hacia arriba. El primer piso vale unidades y el segundo, veintenas. Un punto arriba y una concha abajo es 20. En el calendario de Cuenta Larga el tercer nivel vale 360 y no 400.\nReto: ¿cuánto es 3 arriba y 7 abajo? Respuesta: 67."],
["Base 20 in levels",["base twenty"],"Numbers are read bottom to top. The first level counts units and the second counts twenties. A dot over a shell is 20. In the Long Count calendar the third level is worth 360, not 400.\nChallenge: 3 above and 7 below? Answer: 67."],
["Base 20 em andares",["base vinte"],"Os números são lidos de baixo para cima. O primeiro andar conta unidades e o segundo, vintenas. Um ponto sobre uma concha é 20. No calendário de Contagem Longa o terceiro nível vale 360, não 400.\nDesafio: 3 em cima e 7 embaixo? Resposta: 67."])
    ]
  };
  (W.CSNLibros ? W.CSNLibros.registrar(libro) : ((W.CSN_LIBROS3_PENDIENTES = W.CSN_LIBROS3_PENDIENTES || []).push(libro)));
})(typeof window !== 'undefined' ? window : globalThis);
