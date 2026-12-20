/* Libro: CSN vs mega centros de datos (es · en · pt). Contenido original de CSN. */
(function (W) {
  function C(id, es, en, pt, r) {
    return { id: id, r: r || [],
      t: { es: es[0], en: en[0], pt: pt[0] }, k: { es: es[1], en: en[1], pt: pt[1] }, x: { es: es[2], en: en[2], pt: pt[2] } };
  }
  var libro = {
    id: 'csn_vs_dc',
    titulo: { es: 'CSN vs mega centros de datos', en: 'CSN vs mega data centers', pt: 'CSN vs mega data centers' },
    capitulos: [
      C('dc_central',
        ['La IA de los mega centros de datos', ['mega centros de datos', 'centros de datos de openai', 'como funciona chatgpt', 'por que la ia gasta tanta energia', 'ia en la nube', 'data center ia'],
          'Las IA más grandes (las de OpenAI y otras empresas) se entrenan y se ejecutan en enormes centros de datos con miles de chips especializados (GPU). Eso exige mucha electricidad, refrigeración y dinero, y tu pregunta viaja por internet hasta esos servidores, donde la empresa la procesa. A cambio ofrecen modelos muy capaces en casi cualquier tema.'],
        ['AI in the mega data centers', ['mega data centers', 'openai data centers', 'how does chatgpt work', 'why does ai use so much energy', 'cloud ai', 'ai data center'],
          'The biggest AIs (those of OpenAI and other companies) are trained and run in huge data centers with thousands of specialized chips (GPUs). That takes a lot of electricity, cooling and money, and your question travels over the internet to those servers, where the company processes it. In exchange they offer very capable models on almost any topic.'],
        ['A IA dos mega data centers', ['mega data centers', 'data centers da openai', 'como funciona o chatgpt', 'por que a ia gasta tanta energia', 'ia na nuvem'],
          'As maiores IAs (as da OpenAI e de outras empresas) são treinadas e executadas em enormes data centers com milhares de chips especializados (GPU). Isso exige muita eletricidade, refrigeração e dinheiro, e a sua pergunta viaja pela internet até esses servidores, onde a empresa a processa. Em troca oferecem modelos muito capazes em quase qualquer assunto.'],
        ['dc_csn', 'dc_comparacion']),
      C('dc_csn',
        ['La IA soberana de CSN', ['ia soberana', 'como funciona csn ia', 'csn ia es privada', 'ia sin internet', 'ia local', 'ia offline', 'que hace diferente a csn'],
          'CSN IA corre en tu teléfono: sin internet, sin cuenta y sin enviar tus preguntas a ningún servidor. Usa una biblioteca propia y revisada en vez de un modelo gigante, así que es pequeña, rápida, barata y especializada en ciberseguridad y redes. La idea es soberanía: tus datos y tu infraestructura quedan bajo tu control, no bajo el de un proveedor extranjero.'],
        ['The sovereign AI of CSN', ['sovereign ai', 'how does csn ia work', 'is csn ia private', 'ai without internet', 'local ai', 'offline ai', 'what makes csn different'],
          'CSN IA runs on your phone: no internet, no account and no questions sent to any server. It uses its own reviewed library instead of a giant model, so it is small, fast, cheap and specialized in cybersecurity and networks. The idea is sovereignty: your data and your infrastructure stay under your control, not under a foreign provider.'],
        ['A IA soberana da CSN', ['ia soberana', 'como funciona a csn ia', 'a csn ia e privada', 'ia sem internet', 'ia local', 'ia offline', 'o que faz a csn diferente'],
          'A CSN IA roda no seu celular: sem internet, sem conta e sem enviar suas perguntas a nenhum servidor. Usa uma biblioteca própria e revisada em vez de um modelo gigante, por isso é pequena, rápida, barata e especializada em cibersegurança e redes. A ideia é soberania: seus dados e sua infraestrutura ficam sob o seu controle, não de um provedor estrangeiro.'],
        ['dc_central', 'dc_comparacion']),
      C('dc_comparacion',
        ['CSN vs mega centros: comparación honesta', ['csn vs openai', 'comparacion csn y openai', 'csn contra los mega centros de datos', 'como se compara esta empresa con otras del planeta', 'diferencia entre ia local y ia en la nube', 'nuestra revolucion en la ia'],
          'Mega centros: más potencia y conocimiento general, pero consumo enorme, dependencia de un proveedor y tus datos viajan fuera. CSN: menos potencia general, pero privacidad, funciona sin conexión, costo mínimo y control local. No competimos en tamaño sino en un camino distinto: IA pequeña, especializada y propia, que corre cerca de la gente. A futuro lo ideal es combinar ambas según la tarea.'],
        ['CSN vs mega data centers: an honest comparison', ['csn vs openai', 'csn compared to openai', 'csn against mega data centers', 'how does this company compare to others in the world', 'difference between local ai and cloud ai', 'our ai revolution'],
          'Mega centers: more power and general knowledge, but huge consumption, dependence on one provider and your data travels out. CSN: less general power, but privacy, works offline, minimal cost and local control. We do not compete on size but on a different path: small, specialized, own-built AI that runs close to people. Going forward the ideal is to combine both depending on the task.'],
        ['CSN vs mega data centers: comparação honesta', ['csn vs openai', 'comparacao csn e openai', 'csn contra os mega data centers', 'como esta empresa se compara com outras do planeta', 'diferenca entre ia local e ia na nuvem'],
          'Mega centros: mais potência e conhecimento geral, mas consumo enorme, dependência de um provedor e seus dados viajam para fora. CSN: menos potência geral, mas privacidade, funciona offline, custo mínimo e controle local. Não competimos em tamanho e sim em outro caminho: IA pequena, especializada e própria, que roda perto das pessoas. No futuro o ideal é combinar as duas conforme a tarefa.'],
        ['dc_csn', 'dc_central'])
    ]
  };
  (W.CSNLibros ? W.CSNLibros.registrar(libro) : ((W.CSN_LIBROS3_PENDIENTES = W.CSN_LIBROS3_PENDIENTES || []).push(libro)));
})(typeof window !== 'undefined' ? window : globalThis);
