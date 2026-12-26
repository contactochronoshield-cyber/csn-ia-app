/* Libro: Matemática Maya y el muro de CSN (es · en · pt). Contenido original de CSN. */
(function (W) {
  function C(id, es, en, pt, r) {
    return { id: id, r: r || [],
      t: { es: es[0], en: en[0], pt: pt[0] }, k: { es: es[1], en: en[1], pt: pt[1] }, x: { es: es[2], en: en[2], pt: pt[2] } };
  }
  var libro = {
    id: "maya_cifrado",
    titulo: {"es":"De los Mayas al cifrado","en":"From the Maya to encryption","pt":"Dos maias à criptografia"},
    capitulos: [
C("mc_ciclos",
["Ciclos que se encuentran",["calendario maya ciclos","aritmetica modular"],"El calendario ritual tenía 260 días y el civil 365. La misma combinación de ambos vuelve cada 18.980 días, unos 52 años. Contar en ciclos es la idea de la aritmética modular, como en un reloj: 10 más 5 son las 3."],
["Meeting cycles",["maya calendar cycles","modular arithmetic"],"The ritual calendar had 260 days and the civil one 365. The same pairing returns every 18,980 days, about 52 years. Counting in cycles is the idea behind modular arithmetic, like a clock: 10 plus 5 is 3."],
["Ciclos que se encontram",["ciclos maias","aritmetica modular"],"O calendário ritual tinha 260 dias e o civil 365. A mesma combinação volta a cada 18.980 dias, cerca de 52 anos. Contar em ciclos é a ideia da aritmética modular, como num relógio: 10 mais 5 são 3."]),
C("mc_inspiracion",
["La inspiración de CSN",["mayas y ciberseguridad","csn mayas"],"Chrono Shield Networks toma a los Mayas como inspiración: orden, ciclos y precisión. La criptografía moderna no desciende históricamente de ellos; se construyó con matemáticas como la teoría de números y el sistema binario. El puente es la idea de contar en ciclos. Para proteger datos usamos estándares abiertos y revisados."],
["CSN inspiration",["maya and cybersecurity"],"Chrono Shield Networks takes the Maya as inspiration: order, cycles and precision. Modern cryptography does not historically descend from them; it was built on number theory and binary. The bridge is the idea of counting in cycles. To protect data we use open, reviewed standards."],
["A inspiração da CSN",["maias e ciberseguranca"],"A Chrono Shield Networks tem os maias como inspiração: ordem, ciclos e precisão. A criptografia moderna não descende historicamente deles; foi construída com teoria dos números e o sistema binário. A ponte é a ideia de contar em ciclos. Para proteger dados usamos padrões abertos e revisados."])
    ]
  };
  (W.CSNLibros ? W.CSNLibros.registrar(libro) : ((W.CSN_LIBROS3_PENDIENTES = W.CSN_LIBROS3_PENDIENTES || []).push(libro)));
})(typeof window !== 'undefined' ? window : globalThis);
