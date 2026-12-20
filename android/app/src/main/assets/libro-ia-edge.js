/* Libro: IA local, chips y máquinas virtuales (es · en · pt). Contenido original de CSN. */
(function (W) {
  function C(id, es, en, pt, r) {
    return { id: id, r: r || [],
      t: { es: es[0], en: en[0], pt: pt[0] }, k: { es: es[1], en: en[1], pt: pt[1] }, x: { es: es[2], en: en[2], pt: pt[2] } };
  }
  var libro = {
    id: 'ia_edge',
    titulo: { es: 'IA local, chips y máquinas virtuales', en: 'Local AI, chips and virtual machines', pt: 'IA local, chips e máquinas virtuais' },
    capitulos: [
      C('edge_general',
        ['Lo que no hacen bien las IA grandes', ['problemas de la ia', 'fallas de chatgpt', 'por que la ia alucina', 'limites de la ia en la nube', 'que hacen mal las ia grandes', 'desventajas de la ia general'],
          'Las IA grandes en la nube tienen límites reales: a veces inventan datos con mucha seguridad (alucinan), cuestan mucho dinero y energía, dependen de internet y de un solo proveedor, y tu consulta sale de tu teléfono hacia servidores ajenos. Además el proveedor puede cambiar precios, reglas o servicio sin avisarte, y suelen tener menos contexto de realidades locales como la de Latinoamérica.'],
        ['What the big AIs do poorly', ['problems with ai', 'chatgpt failures', 'why does ai hallucinate', 'limits of cloud ai', 'what do big ais do badly', 'disadvantages of general ai'],
          'Big cloud AIs have real limits: they sometimes invent facts with great confidence (hallucinate), they cost a lot of money and energy, they depend on the internet and on a single provider, and your query leaves your phone for servers that belong to someone else. The provider can also change prices, rules or service without warning, and they often have less context about local realities such as Latin America.'],
        ['O que as IAs grandes fazem mal', ['problemas da ia', 'falhas do chatgpt', 'por que a ia alucina', 'limites da ia na nuvem', 'o que as ias grandes fazem mal', 'desvantagens da ia geral'],
          'As IAs grandes na nuvem têm limites reais: às vezes inventam dados com muita segurança (alucinam), custam muito dinheiro e energia, dependem da internet e de um único provedor, e sua consulta sai do celular para servidores de terceiros. Além disso o provedor pode mudar preços, regras ou serviço sem avisar, e costumam ter menos contexto de realidades locais como a da América Latina.'],
        ['edge_local', 'dc_comparacion']),
      C('edge_local',
        ['Lo que no hacen bien las IA locales', ['problemas de la ia local', 'limites de la ia en el celular', 'por que la ia local es limitada', 'desventajas de la ia offline', 'fallas de la edge ai', 'que le falta a la ia local'],
          'La IA local (edge) también tiene límites, y conviene decirlos: poca memoria RAM, modelos pequeños que saben menos que los gigantes, pérdida de precisión al comprimirlos (cuantización), consumo de batería y calor, y chips muy distintos entre celulares que complican las pruebas. Muchas apps locales además responden con frases enlatadas que se notan robóticas. Por eso el reto es hacerlas útiles, honestas y naturales.'],
        ['What local AIs do poorly', ['local ai problems', 'limits of ai on the phone', 'why is local ai limited', 'disadvantages of offline ai', 'edge ai failures', 'what does local ai lack'],
          'Local (edge) AI also has limits, and it is worth saying so: little RAM, small models that know less than the giants, loss of accuracy when compressing them (quantization), battery drain and heat, and chips that differ a lot between phones, which complicates testing. Many local apps also answer with canned phrases that feel robotic. So the challenge is to make them useful, honest and natural.'],
        ['O que as IAs locais fazem mal', ['problemas da ia local', 'limites da ia no celular', 'por que a ia local e limitada', 'desvantagens da ia offline', 'falhas da edge ai', 'o que falta na ia local'],
          'A IA local (edge) também tem limites, e convém dizê-los: pouca memória RAM, modelos pequenos que sabem menos que os gigantes, perda de precisão ao comprimi-los (quantização), consumo de bateria e calor, e chips muito diferentes entre celulares que complicam os testes. Muitos apps locais ainda respondem com frases prontas que soam robóticas. Por isso o desafio é torná-las úteis, honestas e naturais.'],
        ['edge_chips', 'edge_csn']),
      C('edge_chips',
        ['Chips de celular y IA', ['chips de celular', 'que es una npu', 'npu', 'procesador neuronal', 'puede un celular correr ia', 'cuantizacion', 'ia en el telefono'],
          'Un celular moderno tiene CPU (tareas generales), GPU (cálculo en paralelo) y a menudo una NPU, un chip diseñado para operaciones de redes neuronales con poco consumo. La cuantización guarda los números del modelo con menos bits (por ejemplo 8 o 4) para que quepa en la RAM y corra más rápido. Gracias a eso, modelos de pocos miles de millones de parámetros ya pueden correr en celulares recientes, aunque lo limitante suele ser la memoria y el calor.'],
        ['Phone chips and AI', ['phone chips', 'what is an npu', 'npu', 'neural processor', 'can a phone run ai', 'quantization', 'ai on the phone'],
          'A modern phone has a CPU (general tasks), a GPU (parallel computing) and often an NPU, a chip designed for neural network operations with low power use. Quantization stores the model numbers with fewer bits (for example 8 or 4) so it fits in RAM and runs faster. Thanks to that, models with a few billion parameters can already run on recent phones, although the limit is usually memory and heat.'],
        ['Chips de celular e IA', ['chips de celular', 'o que e uma npu', 'npu', 'processador neural', 'um celular roda ia', 'quantizacao', 'ia no celular'],
          'Um celular moderno tem CPU (tarefas gerais), GPU (cálculo em paralelo) e muitas vezes uma NPU, um chip projetado para operações de redes neurais com pouco consumo. A quantização guarda os números do modelo com menos bits (por exemplo 8 ou 4) para caber na RAM e rodar mais rápido. Graças a isso, modelos com poucos bilhões de parâmetros já rodam em celulares recentes, embora o limite costume ser a memória e o calor.'],
        ['comp_ram_almacenamiento', 'edge_vm']),
      C('edge_vm',
        ['Máquinas virtuales y nodos propios', ['que es una maquina virtual', 'maquinas virtuales', 'contenedores docker', 'diferencia entre maquina virtual y contenedor', 'servidor casero', 'ia en servidor propio', 'virtualizacion'],
          'Una máquina virtual simula un computador completo dentro de otro, con su propio sistema operativo. Un contenedor comparte el sistema del anfitrión y es más liviano. Con ambos puedes repartir cargas de IA en mini PC, servidores pequeños o varios nodos propios, sin alquilar un mega centro de datos. Ojo: entrenar modelos de frontera sí exige cómputo enorme; lo que se puede hacer cerca de la gente es ejecutar modelos pequeños y especializados.'],
        ['Virtual machines and own nodes', ['what is a virtual machine', 'virtual machines', 'docker containers', 'difference between virtual machine and container', 'home server', 'ai on own server', 'virtualization'],
          'A virtual machine simulates a whole computer inside another one, with its own operating system. A container shares the host system and is lighter. With both you can spread AI workloads across mini PCs, small servers or several own nodes, without renting a mega data center. Note: training frontier models does require enormous computing; what can be done close to people is running small, specialized models.'],
        ['Máquinas virtuais e nós próprios', ['o que e uma maquina virtual', 'maquinas virtuais', 'containers docker', 'diferenca entre maquina virtual e container', 'servidor caseiro', 'ia em servidor proprio', 'virtualizacao'],
          'Uma máquina virtual simula um computador completo dentro de outro, com seu próprio sistema operacional. Um container compartilha o sistema do hospedeiro e é mais leve. Com ambos você pode repartir cargas de IA em mini PCs, servidores pequenos ou vários nós próprios, sem alugar um mega data center. Atenção: treinar modelos de fronteira exige sim computação enorme; o que dá para fazer perto das pessoas é rodar modelos pequenos e especializados.'],
        ['edge_chips', 'dc_csn']),
      C('edge_csn',
        ['Cómo CSN responde a estos problemas', ['como mejora csn la ia', 'que hace csn mejor', 'ia hibrida', 'revolucion de la ia sin mega centros', 'ia soberana y local', 'csn sin mega centros de datos', 'por que csn es diferente en ia'],
          'CSN responde con un camino híbrido y honesto: una biblioteca revisada para que los datos clave no se inventen, conversación natural para no sonar como robot, modelos pequeños y especializados que corren en el teléfono, y nodos propios para la carga más pesada. No dependemos de mega centros de datos de terceros para lo esencial, y cuando una consulta lo amerita se puede usar un modelo más grande de forma opcional y consciente. Menos dependencia, más privacidad y más control.'],
        ['How CSN responds to these problems', ['how does csn improve ai', 'what does csn do better', 'hybrid ai', 'ai revolution without mega data centers', 'sovereign and local ai', 'csn without mega data centers', 'why is csn different in ai'],
          'CSN responds with a hybrid and honest path: a reviewed library so key facts are not invented, natural conversation so it does not sound like a robot, small specialized models that run on the phone, and own nodes for the heavier load. We do not depend on third-party mega data centers for the essentials, and when a query calls for it a bigger model can be used optionally and knowingly. Less dependence, more privacy and more control.'],
        ['Como a CSN responde a esses problemas', ['como a csn melhora a ia', 'o que a csn faz melhor', 'ia hibrida', 'revolucao da ia sem mega data centers', 'ia soberana e local', 'csn sem mega data centers', 'por que a csn e diferente em ia'],
          'A CSN responde com um caminho híbrido e honesto: uma biblioteca revisada para que dados-chave não sejam inventados, conversa natural para não soar como robô, modelos pequenos e especializados que rodam no celular, e nós próprios para a carga mais pesada. Não dependemos de mega data centers de terceiros para o essencial, e quando uma consulta pede, um modelo maior pode ser usado de forma opcional e consciente. Menos dependência, mais privacidade e mais controle.'],
        ['dc_csn', 'dc_comparacion'])
    ]
  };
  (W.CSNLibros ? W.CSNLibros.registrar(libro) : ((W.CSN_LIBROS3_PENDIENTES = W.CSN_LIBROS3_PENDIENTES || []).push(libro)));
})(typeof window !== 'undefined' ? window : globalThis);
