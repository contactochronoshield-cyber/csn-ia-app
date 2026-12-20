/* Libro: Matemática Maya y el muro de CSN (es · en · pt). Contenido original de CSN. */
(function (W) {
  function C(id, es, en, pt, r) {
    return { id: id, r: r || [],
      t: { es: es[0], en: en[0], pt: pt[0] }, k: { es: es[1], en: en[1], pt: pt[1] }, x: { es: es[2], en: en[2], pt: pt[2] } };
  }
  var libro = {
    id: 'maya',
    titulo: { es: 'Matemática Maya y el muro de CSN', en: 'Maya mathematics and the CSN wall', pt: 'Matemática Maia e o muro da CSN' },
    capitulos: [
      C('maya_numeros',
        ['Los números mayas', ['numeros mayas', 'sistema vigesimal maya', 'como contaban los mayas', 'matematicas mayas', 'base 20', 'sistema numerico maya'],
          'Los mayas contaban en base 20 (vigesimal) con solo tres símbolos: un punto vale 1, una raya vale 5 y una concha representa el cero. Los números se escribían en vertical, y cada nivel hacia arriba multiplica por 20, igual que en nuestro sistema cada lugar multiplica por 10. Con tres símbolos podían escribir cantidades enormes.'],
        ['Maya numbers', ['maya numbers', 'maya vigesimal system', 'how did the maya count', 'maya mathematics', 'base 20', 'maya number system'],
          'The Maya counted in base 20 (vigesimal) with only three symbols: a dot is 1, a bar is 5 and a shell is zero. Numbers were written vertically, and each level going up multiplies by 20, just as in our system each place multiplies by 10. With three symbols they could write huge quantities.'],
        ['Os números maias', ['numeros maias', 'sistema vigesimal maia', 'como os maias contavam', 'matematica maia', 'base 20', 'sistema numerico maia'],
          'Os maias contavam em base 20 (vigesimal) com apenas três símbolos: um ponto vale 1, uma barra vale 5 e uma concha representa o zero. Os números eram escritos na vertical, e cada nível acima multiplica por 20, assim como no nosso sistema cada casa multiplica por 10. Com três símbolos podiam escrever quantidades enormes.'],
        ['maya_cero_calendario', 'comp_bits']),
      C('maya_cero_calendario',
        ['El cero y el calendario maya', ['cero maya', 'calendario maya', 'cuenta larga', 'por que los mayas usaban el cero', 'tzolkin', 'haab'],
          'Los mayas usaron el cero como marcador de posición hace unos 2000 años, uno de los primeros usos en la historia, y lo combinaron con la Cuenta Larga para medir miles de años con exactitud. Su calendario mezclaba ciclos: el Tzolkin de 260 días y el Haab de 365 se alineaban cada 52 años. Esa idea de ciclos que engranan se parece a las ruedas de un mecanismo.'],
        ['Zero and the Maya calendar', ['maya zero', 'maya calendar', 'long count', 'why did the maya use zero', 'tzolkin', 'haab'],
          'The Maya used zero as a placeholder about 2000 years ago, one of its earliest uses in history, and combined it with the Long Count to measure thousands of years precisely. Their calendar mixed cycles: the 260-day Tzolkin and the 365-day Haab realigned every 52 years. That idea of interlocking cycles looks like the wheels of a mechanism.'],
        ['O zero e o calendário maia', ['zero maia', 'calendario maia', 'contagem longa', 'por que os maias usavam o zero', 'tzolkin', 'haab'],
          'Os maias usaram o zero como marcador de posição há cerca de 2000 anos, um dos primeiros usos da história, e o combinaram com a Contagem Longa para medir milhares de anos com exatidão. O calendário misturava ciclos: o Tzolkin de 260 dias e o Haab de 365 se alinhavam a cada 52 anos. Essa ideia de ciclos que se encaixam lembra as rodas de um mecanismo.'],
        ['maya_numeros', 'maya_muro_csn']),
      C('maya_muro_csn',
        ['Matemática maya y el muro de CSN', ['lenguaje maya y csn', 'muro contra la computacion cuantica', 'muro de computacion', 'por que csn estudia a los mayas', 'maya y criptografia', 'proteccion contra corporaciones y actores ciberneticos', 'lenguaje de programacion maya'],
          'CSN estudia la matemática y el lenguaje maya como base de identidad e inspiración para su propio sistema de números, símbolos y lenguaje de programación, pensado para no depender de herramientas ajenas. El muro tiene capas: 1) soberanía de infraestructura frente a las corporaciones, 2) defensa contra actores cibernéticos con cifrado, actualizaciones y monitoreo, 3) criptografía poscuántica estandarizada contra la amenaza cuántica y la IA ofensiva. Lo maya aporta identidad y diseño; la seguridad real viene de algoritmos revisados, no de esconder el método.'],
        ['Maya mathematics and the CSN wall', ['maya language and csn', 'wall against quantum computing', 'computing wall', 'why does csn study the maya', 'maya and cryptography', 'protection against corporations and cyber actors', 'maya programming language'],
          'CSN studies Maya mathematics and language as a basis of identity and inspiration for its own number system, symbols and programming language, built to avoid depending on outside tools. The wall has layers: 1) infrastructure sovereignty against corporations, 2) defense against cyber actors with encryption, updates and monitoring, 3) standardized post-quantum cryptography against the quantum threat and offensive AI. The Maya side brings identity and design; real security comes from reviewed algorithms, not from hiding the method.'],
        ['Matemática maia e o muro da CSN', ['linguagem maia e csn', 'muro contra a computacao quantica', 'muro de computacao', 'por que a csn estuda os maias', 'maia e criptografia', 'protecao contra corporacoes e atores ciberneticos', 'linguagem de programacao maia'],
          'A CSN estuda a matemática e a língua maia como base de identidade e inspiração para seu próprio sistema de números, símbolos e linguagem de programação, pensado para não depender de ferramentas alheias. O muro tem camadas: 1) soberania de infraestrutura frente às corporações, 2) defesa contra atores cibernéticos com criptografia, atualizações e monitoramento, 3) criptografia pós-quântica padronizada contra a ameaça quântica e a IA ofensiva. O lado maia traz identidade e design; a segurança real vem de algoritmos revisados, não de esconder o método.'],
        ['cuan_defensa', 'maya_cero_calendario'])
    ]
  };
  (W.CSNLibros ? W.CSNLibros.registrar(libro) : ((W.CSN_LIBROS3_PENDIENTES = W.CSN_LIBROS3_PENDIENTES || []).push(libro)));
})(typeof window !== 'undefined' ? window : globalThis);
