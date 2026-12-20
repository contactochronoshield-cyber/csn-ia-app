/* Libro: Computación cuántica (es · en · pt). Contenido original de CSN. */
(function (W) {
  function C(id, es, en, pt, r) {
    return { id: id, r: r || [],
      t: { es: es[0], en: en[0], pt: pt[0] }, k: { es: es[1], en: en[1], pt: pt[1] }, x: { es: es[2], en: en[2], pt: pt[2] } };
  }
  var libro = {
    id: 'cuantica',
    titulo: { es: 'Computación cuántica', en: 'Quantum computing', pt: 'Computação quântica' },
    capitulos: [
      C('cuan_que_es',
        ['Qué es la computación cuántica', ['que es la computacion cuantica', 'computacion cuantica', 'que es un qubit', 'computador cuantico', 'ordenador cuantico', 'superposicion', 'entrelazamiento'],
          'Un computador cuántico usa qubits en lugar de bits. Un bit vale 0 o 1; un qubit puede estar en una mezcla de ambos (superposición) y varios qubits pueden quedar ligados entre sí (entrelazamiento). No es "un computador normal más rápido": solo gana en ciertos problemas, como factorizar números enormes o simular moléculas. Hoy las máquinas son pequeñas y propensas a errores.'],
        ['What quantum computing is', ['what is quantum computing', 'quantum computing', 'what is a qubit', 'quantum computer', 'superposition', 'entanglement'],
          'A quantum computer uses qubits instead of bits. A bit is 0 or 1; a qubit can be in a mix of both (superposition) and several qubits can be linked together (entanglement). It is not just a faster normal computer: it only wins on certain problems, such as factoring huge numbers or simulating molecules. Today the machines are small and error-prone.'],
        ['O que é computação quântica', ['o que e computacao quantica', 'computacao quantica', 'o que e um qubit', 'computador quantico', 'superposicao', 'emaranhamento'],
          'Um computador quântico usa qubits em vez de bits. Um bit vale 0 ou 1; um qubit pode estar numa mistura dos dois (superposição) e vários qubits podem ficar ligados entre si (emaranhamento). Não é "um computador normal mais rápido": só ganha em certos problemas, como fatorar números enormes ou simular moléculas. Hoje as máquinas são pequenas e propensas a erros.'],
        ['cuan_amenaza', 'comp_bits']),
      C('cuan_amenaza',
        ['La amenaza cuántica a la criptografía', ['computacion cuantica y seguridad', 'puede la computacion cuantica romper contrasenas', 'algoritmo de shor', 'cosechar ahora descifrar despues', 'amenaza cuantica', 'rompe rsa'],
          'El algoritmo de Shor, ejecutado en un computador cuántico grande y con corrección de errores, podría romper RSA y la criptografía de curva elíptica, que protegen casi todo internet hoy. Esa máquina todavía no existe y nadie sabe con certeza cuándo llegará. El riesgo ya existe: "cosechar ahora, descifrar después", es decir, guardar datos cifrados hoy para abrirlos cuando haya máquina. Contra algoritmos simétricos como AES-256 el golpe es mucho menor.'],
        ['The quantum threat to cryptography', ['quantum computing and security', 'can quantum computers break passwords', 'shor algorithm', 'harvest now decrypt later', 'quantum threat', 'breaks rsa'],
          'Shor algorithm, run on a large error-corrected quantum computer, could break RSA and elliptic-curve cryptography, which protect almost all of the internet today. That machine does not exist yet and nobody knows for sure when it will. The risk already exists: "harvest now, decrypt later", meaning storing encrypted data today to open it once the machine exists. Against symmetric algorithms like AES-256 the blow is much smaller.'],
        ['A ameaça quântica à criptografia', ['computacao quantica e seguranca', 'computador quantico quebra senhas', 'algoritmo de shor', 'colher agora decifrar depois', 'ameaca quantica', 'quebra rsa'],
          'O algoritmo de Shor, rodando num computador quântico grande e com correção de erros, poderia quebrar o RSA e a criptografia de curva elíptica, que protegem quase toda a internet hoje. Essa máquina ainda não existe e ninguém sabe ao certo quando chegará. O risco já existe: "colher agora, decifrar depois", ou seja, guardar dados cifrados hoje para abri-los quando houver a máquina. Contra algoritmos simétricos como o AES-256 o impacto é bem menor.'],
        ['cuan_defensa', 'cuan_que_es']),
      C('cuan_defensa',
        ['Criptografía poscuántica', ['criptografia poscuantica', 'criptografia post cuantica', 'como protegerse de la computacion cuantica', 'kyber', 'ml-kem', 'que algoritmos resisten a los computadores cuanticos'],
          'La criptografía poscuántica son algoritmos que corren en computadores normales pero resisten ataques cuánticos. En 2024 el NIST estandarizó los primeros: ML-KEM (acuerdo de claves) y ML-DSA y SLH-DSA (firmas), basados en retículos y funciones hash. Qué hacer: usar AES-256, mantener todo actualizado y diseñar los sistemas para poder cambiar de algoritmo sin rehacerlo todo. Regla de oro: no inventes tu propia criptografía, usa algoritmos revisados por la comunidad.'],
        ['Post-quantum cryptography', ['post quantum cryptography', 'quantum safe cryptography', 'how to protect against quantum computing', 'kyber', 'ml-kem', 'which algorithms resist quantum computers'],
          'Post-quantum cryptography means algorithms that run on normal computers but resist quantum attacks. In 2024 NIST standardized the first ones: ML-KEM (key agreement) and ML-DSA and SLH-DSA (signatures), based on lattices and hash functions. What to do: use AES-256, keep everything updated and design systems so you can swap algorithms without rebuilding everything. Golden rule: do not invent your own cryptography, use algorithms reviewed by the community.'],
        ['Criptografia pós-quântica', ['criptografia pos quantica', 'como se proteger da computacao quantica', 'kyber', 'ml-kem', 'quais algoritmos resistem a computadores quanticos'],
          'Criptografia pós-quântica são algoritmos que rodam em computadores comuns mas resistem a ataques quânticos. Em 2024 o NIST padronizou os primeiros: ML-KEM (acordo de chaves) e ML-DSA e SLH-DSA (assinaturas), baseados em reticulados e funções hash. O que fazer: usar AES-256, manter tudo atualizado e projetar os sistemas para trocar de algoritmo sem refazer tudo. Regra de ouro: não invente sua própria criptografia, use algoritmos revisados pela comunidade.'],
        ['cuan_amenaza', 'maya_muro_csn'])
    ]
  };
  (W.CSNLibros ? W.CSNLibros.registrar(libro) : ((W.CSN_LIBROS3_PENDIENTES = W.CSN_LIBROS3_PENDIENTES || []).push(libro)));
})(typeof window !== 'undefined' ? window : globalThis);
