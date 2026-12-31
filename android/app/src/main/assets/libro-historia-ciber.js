/* Libro: Matemática Maya y el muro de CSN (es · en · pt). Contenido original de CSN. */
(function (W) {
  function C(id, es, en, pt, r) {
    return { id: id, r: r || [],
      t: { es: es[0], en: en[0], pt: pt[0] }, k: { es: es[1], en: en[1], pt: pt[1] }, x: { es: es[2], en: en[2], pt: pt[2] } };
  }
  var libro = {
    id: "historia_ciber",
    titulo: {"es":"Historia de la ciberseguridad","en":"Historia de la ciberseguridad","pt":"Historia de la ciberseguridad"},
    capitulos: [
C("historia_ciber_0",["Los primeros gusanos",["los primeros gusanos","historia de la ciberseguridad"],"En 1971 el programa Creeper saltaba entre computadores; Reaper se creó para borrarlo. En 1988 el gusano Morris afectó miles de equipos en internet."],["Los primeros gusanos",["los primeros gusanos","historia de la ciberseguridad"],"En 1971 el programa Creeper saltaba entre computadores; Reaper se creó para borrarlo. En 1988 el gusano Morris afectó miles de equipos en internet."],["Los primeros gusanos",["los primeros gusanos","historia de la ciberseguridad"],"En 1971 el programa Creeper saltaba entre computadores; Reaper se creó para borrarlo. En 1988 el gusano Morris afectó miles de equipos en internet."]),
C("historia_ciber_1",["Del correo a la industria",["del correo a la industria","historia de la ciberseguridad"],"En 2000 ILOVEYOU se propagó por correo. En 2010 se descubrió Stuxnet, diseñado para dañar equipos industriales."],["Del correo a la industria",["del correo a la industria","historia de la ciberseguridad"],"En 2000 ILOVEYOU se propagó por correo. En 2010 se descubrió Stuxnet, diseñado para dañar equipos industriales."],["Del correo a la industria",["del correo a la industria","historia de la ciberseguridad"],"En 2000 ILOVEYOU se propagó por correo. En 2010 se descubrió Stuxnet, diseñado para dañar equipos industriales."]),
C("historia_ciber_2",["Secuestro de datos",["secuestro de datos","historia de la ciberseguridad"],"En 2017 WannaCry cifró equipos en más de 100 países. La lección: actualizar y tener copias probadas. En 2024 el NIST publicó estándares poscuánticos."],["Secuestro de datos",["secuestro de datos","historia de la ciberseguridad"],"En 2017 WannaCry cifró equipos en más de 100 países. La lección: actualizar y tener copias probadas. En 2024 el NIST publicó estándares poscuánticos."],["Secuestro de datos",["secuestro de datos","historia de la ciberseguridad"],"En 2017 WannaCry cifró equipos en más de 100 países. La lección: actualizar y tener copias probadas. En 2024 el NIST publicó estándares poscuánticos."])
    ]
  };
  (W.CSNLibros ? W.CSNLibros.registrar(libro) : ((W.CSN_LIBROS3_PENDIENTES = W.CSN_LIBROS3_PENDIENTES || []).push(libro)));
})(typeof window !== 'undefined' ? window : globalThis);
