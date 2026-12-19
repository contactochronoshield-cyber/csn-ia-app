/* CSN IA · Guía de rescate: datos offline (referencias aproximadas, NO es un mapa).
 * Coordenadas de lugares muy conocidos, con margen de error de varios cientos de metros.
 * Cualquiera puede ampliar esta lista (abre un issue o pull request en GitHub).
 * Números de emergencia contrastados con varias fuentes públicas (Wikipedia, listas de operadores). */
(function (W) {
  W.CSN_RESCATE = {
    paises: {
      CO: { n: { es: 'Colombia', en: 'Colombia', pt: 'Colômbia' }, lang: 'es', box: [-4.3, -79.1, 13.5, -66.8], num: [['123', { es: 'Emergencias (policía, ambulancia, bomberos)', en: 'Emergencies (police, ambulance, fire)', pt: 'Emergências (polícia, ambulância, bombeiros)' }]] },
      MX: { n: { es: 'México', en: 'Mexico', pt: 'México' }, lang: 'es', box: [14.5, -118.5, 32.8, -86.7], num: [['911', { es: 'Emergencias', en: 'Emergencies', pt: 'Emergências' }], ['089', { es: 'Denuncia anónima', en: 'Anonymous report', pt: 'Denúncia anônima' }]] },
      BR: { n: { es: 'Brasil', en: 'Brazil', pt: 'Brasil' }, lang: 'pt', box: [-33.8, -74.0, 5.3, -34.8], num: [['190', { es: 'Policía', en: 'Police', pt: 'Polícia' }], ['192', { es: 'Ambulancia (SAMU)', en: 'Ambulance (SAMU)', pt: 'Ambulância (SAMU)' }], ['193', { es: 'Bomberos', en: 'Fire brigade', pt: 'Bombeiros' }]] },
      PY: { n: { es: 'Paraguay', en: 'Paraguay', pt: 'Paraguai' }, lang: 'es', box: [-27.6, -62.7, -19.3, -54.2], num: [['911', { es: 'Emergencias', en: 'Emergencies', pt: 'Emergências' }]] },
      UA: { n: { es: 'Ucrania', en: 'Ukraine', pt: 'Ucrânia' }, lang: 'uk', box: [44.3, 22.1, 52.4, 40.3], num: [['112', { es: 'Emergencias', en: 'Emergencies', pt: 'Emergências' }], ['101', { es: 'Bomberos', en: 'Fire brigade', pt: 'Bombeiros' }], ['102', { es: 'Policía', en: 'Police', pt: 'Polícia' }], ['103', { es: 'Ambulancia', en: 'Ambulance', pt: 'Ambulância' }]] },
      EE: { n: { es: 'Estonia', en: 'Estonia', pt: 'Estônia' }, lang: 'et', box: [57.5, 21.7, 59.7, 28.2], num: [['112', { es: 'Emergencias', en: 'Emergencies', pt: 'Emergências' }]] }
    },
    ciudades: {
      bogota: { n: { es: 'Bogotá', en: 'Bogotá', pt: 'Bogotá' }, p: 'CO', box: [4.45, -74.25, 4.85, -73.98] },
      cdmx: { n: { es: 'Ciudad de México', en: 'Mexico City', pt: 'Cidade do México' }, p: 'MX', box: [19.15, -99.37, 19.62, -98.95] },
      saopaulo: { n: { es: 'São Paulo', en: 'São Paulo', pt: 'São Paulo' }, p: 'BR', box: [-24.05, -46.9, -23.3, -46.3] },
      brasilia: { n: { es: 'Brasilia', en: 'Brasília', pt: 'Brasília' }, p: 'BR', box: [-16.1, -48.2, -15.5, -47.6] },
      cde: { n: { es: 'Ciudad del Este', en: 'Ciudad del Este', pt: 'Ciudad del Este' }, p: 'PY', box: [-25.62, -54.8, -25.4, -54.55] },
      kyiv: { n: { es: 'Kiev', en: 'Kyiv', pt: 'Kiev' }, p: 'UA', box: [50.2, 30.2, 50.65, 30.85] },
      tallinn: { n: { es: 'Tallin', en: 'Tallinn', pt: 'Tallinn' }, p: 'EE', box: [59.3, 24.5, 59.55, 25.05] }
    },
    /* t: tipo · n: nombre por idioma (+ loc = nombre local para enseñar a la gente) · [lat, lon] */
    lugares: [
      { c: 'bogota', t: 'centro', n: { es: 'Plaza de Bolívar', en: 'Plaza de Bolívar', pt: 'Plaza de Bolívar' }, ll: [4.5981, -74.0760], k: ['plaza de bolivar', 'centro historico', 'candelaria'] },
      { c: 'bogota', t: 'aeropuerto', n: { es: 'Aeropuerto El Dorado', en: 'El Dorado Airport', pt: 'Aeroporto El Dorado' }, ll: [4.7016, -74.1469], k: ['el dorado', 'aeropuerto', 'airport', 'aeroporto'] },
      { c: 'bogota', t: 'terminal', n: { es: 'Terminal de Transporte (Salitre)', en: 'Main Bus Terminal (Salitre)', pt: 'Terminal rodoviário (Salitre)' }, ll: [4.6523, -74.1170], k: ['terminal', 'salitre', 'bus', 'buses', 'rodoviaria'] },
      { c: 'bogota', t: 'estacion', n: { es: 'Estación de la Sabana (tren)', en: 'La Sabana train station', pt: 'Estação da Sabana (trem)' }, ll: [4.6096, -74.0886], k: ['sabana', 'estacion de la sabana', 'tren'] },
      { c: 'bogota', t: 'hospital', n: { es: 'Hospital Universitario San Ignacio', en: 'San Ignacio University Hospital', pt: 'Hospital San Ignacio' }, ll: [4.6287, -74.0636], k: ['hospital', 'san ignacio', 'urgencias'] },
      { c: 'bogota', t: 'centro', n: { es: 'Parque de la 93', en: 'Parque de la 93', pt: 'Parque de la 93' }, ll: [4.6766, -74.0482], k: ['parque de la 93', 'la 93'] },
      { c: 'bogota', t: 'centro', n: { es: 'Monserrate', en: 'Monserrate', pt: 'Monserrate' }, ll: [4.6059, -74.0560], k: ['monserrate'] },

      { c: 'cdmx', t: 'centro', n: { es: 'Zócalo (Plaza de la Constitución)', en: 'Zócalo (Constitution Square)', pt: 'Zócalo (Praça da Constituição)' }, ll: [19.4326, -99.1332], k: ['zocalo', 'centro historico', 'plaza de la constitucion'] },
      { c: 'cdmx', t: 'aeropuerto', n: { es: 'Aeropuerto Internacional (AICM)', en: 'International Airport (AICM)', pt: 'Aeroporto Internacional (AICM)' }, ll: [19.4363, -99.0721], k: ['aicm', 'aeropuerto', 'airport', 'aeroporto'] },
      { c: 'cdmx', t: 'terminal', n: { es: 'Terminal de autobuses TAPO (Oriente)', en: 'TAPO bus terminal (East)', pt: 'Rodoviária TAPO (Leste)' }, ll: [19.4243, -99.1062], k: ['tapo', 'terminal oriente', 'terminal', 'rodoviaria'] },
      { c: 'cdmx', t: 'terminal', n: { es: 'Terminal Central del Norte', en: 'Central del Norte bus terminal', pt: 'Rodoviária Central do Norte' }, ll: [19.4846, -99.1403], k: ['terminal norte', 'central del norte'] },
      { c: 'cdmx', t: 'centro', n: { es: 'Ángel de la Independencia', en: 'Angel of Independence', pt: 'Anjo da Independência' }, ll: [19.4270, -99.1677], k: ['angel de la independencia', 'el angel', 'reforma'] },
      { c: 'cdmx', t: 'hospital', n: { es: 'Hospital General de México', en: 'General Hospital of Mexico', pt: 'Hospital Geral do México' }, ll: [19.4115, -99.1520], k: ['hospital', 'hospital general', 'urgencias'] },

      { c: 'saopaulo', t: 'centro', n: { es: 'Praça da Sé', en: 'Praça da Sé', pt: 'Praça da Sé' }, ll: [-23.5503, -46.6339], k: ['praca da se', 'se', 'centro'] },
      { c: 'saopaulo', t: 'centro', n: { es: 'Avenida Paulista (MASP)', en: 'Avenida Paulista (MASP)', pt: 'Avenida Paulista (MASP)' }, ll: [-23.5614, -46.6559], k: ['paulista', 'masp'] },
      { c: 'saopaulo', t: 'terminal', n: { es: 'Terminal Rodoviário Tietê', en: 'Tietê Bus Terminal', pt: 'Terminal Rodoviário Tietê' }, ll: [-23.5160, -46.6256], k: ['tiete', 'rodoviaria', 'terminal'] },
      { c: 'saopaulo', t: 'aeropuerto', n: { es: 'Aeropuerto de Congonhas', en: 'Congonhas Airport', pt: 'Aeroporto de Congonhas' }, ll: [-23.6261, -46.6564], k: ['congonhas', 'aeropuerto', 'airport', 'aeroporto'] },
      { c: 'saopaulo', t: 'aeropuerto', n: { es: 'Aeropuerto de Guarulhos (GRU)', en: 'Guarulhos Airport (GRU)', pt: 'Aeroporto de Guarulhos (GRU)' }, ll: [-23.4356, -46.4731], k: ['guarulhos', 'gru', 'aeropuerto', 'airport', 'aeroporto'] },
      { c: 'saopaulo', t: 'hospital', n: { es: 'Hospital das Clínicas', en: 'Hospital das Clínicas', pt: 'Hospital das Clínicas' }, ll: [-23.5569, -46.6700], k: ['hospital', 'hospital das clinicas', 'pronto socorro'] },

      { c: 'brasilia', t: 'terminal', n: { es: 'Rodoviária do Plano Piloto', en: 'Plano Piloto Bus Station', pt: 'Rodoviária do Plano Piloto' }, ll: [-15.7942, -47.8825], k: ['rodoviaria', 'terminal', 'plano piloto'] },
      { c: 'brasilia', t: 'centro', n: { es: 'Congreso Nacional (Esplanada)', en: 'National Congress (Esplanada)', pt: 'Congresso Nacional (Esplanada)' }, ll: [-15.7998, -47.8645], k: ['congreso', 'congresso', 'esplanada', 'esplanada dos ministerios'] },
      { c: 'brasilia', t: 'centro', n: { es: 'Catedral de Brasilia', en: 'Brasília Cathedral', pt: 'Catedral de Brasília' }, ll: [-15.7983, -47.8754], k: ['catedral'] },
      { c: 'brasilia', t: 'aeropuerto', n: { es: 'Aeropuerto Internacional de Brasilia', en: 'Brasília International Airport', pt: 'Aeroporto Internacional de Brasília' }, ll: [-15.8711, -47.9186], k: ['aeropuerto', 'airport', 'aeroporto', 'bsb'] },

      { c: 'cde', t: 'centro', n: { es: 'Puente de la Amistad (frontera con Brasil)', en: 'Friendship Bridge (Brazil border)', pt: 'Ponte da Amizade (fronteira com o Brasil)' }, ll: [-25.5099, -54.6023], k: ['puente de la amistad', 'ponte da amizade', 'friendship bridge', 'frontera', 'fronteira', 'border'] },
      { c: 'cde', t: 'aeropuerto', n: { es: 'Aeropuerto Internacional Guaraní', en: 'Guaraní International Airport', pt: 'Aeroporto Internacional Guaraní' }, ll: [-25.4547, -54.8420], k: ['aeropuerto', 'airport', 'aeroporto', 'guarani'] },

      { c: 'kyiv', t: 'centro', n: { es: 'Plaza de la Independencia (Maidán)', en: 'Independence Square (Maidan)', pt: 'Praça da Independência (Maidan)', loc: 'Майдан Незалежності' }, ll: [50.4501, 30.5234], k: ['maidan', 'maidán', 'independencia', 'independence', 'independencia', 'майдан'] },
      { c: 'kyiv', t: 'estacion', n: { es: 'Estación central de trenes (Kyiv-Pasazhyrskyi)', en: 'Central Railway Station (Kyiv-Pasazhyrskyi)', pt: 'Estação central de trens (Kyiv-Pasazhyrskyi)', loc: 'Київ-Пасажирський (вокзал)' }, ll: [50.4411, 30.4888], k: ['estacion', 'station', 'tren', 'train', 'vokzal', 'вокзал'] },
      { c: 'kyiv', t: 'aeropuerto', n: { es: 'Aeropuerto de Boryspil', en: 'Boryspil Airport', pt: 'Aeroporto de Boryspil', loc: 'Аеропорт Бориспіль' }, ll: [50.3450, 30.8947], k: ['boryspil', 'aeropuerto', 'airport', 'aeroporto'] },
      { c: 'kyiv', t: 'centro', n: { es: 'Lavra de las Cuevas de Kiev', en: 'Kyiv Pechersk Lavra', pt: 'Lavra de Kiev-Pechersk', loc: 'Києво-Печерська лавра' }, ll: [50.4347, 30.5575], k: ['lavra'] },

      { c: 'tallinn', t: 'centro', n: { es: 'Plaza de la Libertad', en: 'Freedom Square', pt: 'Praça da Liberdade', loc: 'Vabaduse väljak' }, ll: [59.4337, 24.7433], k: ['plaza de la libertad', 'freedom square', 'vabaduse'] },
      { c: 'tallinn', t: 'centro', n: { es: 'Plaza del Ayuntamiento (casco antiguo)', en: 'Town Hall Square (Old Town)', pt: 'Praça da Câmara (cidade velha)', loc: 'Raekoja plats' }, ll: [59.4372, 24.7454], k: ['casco antiguo', 'old town', 'raekoja', 'ayuntamiento', 'town hall'] },
      { c: 'tallinn', t: 'estacion', n: { es: 'Estación Báltica (trenes)', en: 'Baltic Station (trains)', pt: 'Estação Báltica (trens)', loc: 'Balti jaam' }, ll: [59.4403, 24.7370], k: ['baltic', 'balti jaam', 'estacion', 'station', 'tren', 'train'] },
      { c: 'tallinn', t: 'aeropuerto', n: { es: 'Aeropuerto de Tallin', en: 'Tallinn Airport', pt: 'Aeroporto de Tallinn', loc: 'Tallinna lennujaam' }, ll: [59.4133, 24.8328], k: ['aeropuerto', 'airport', 'aeroporto', 'lennujaam'] },
      { c: 'tallinn', t: 'terminal', n: { es: 'Puerto de pasajeros (Terminal D)', en: 'Passenger port (Terminal D)', pt: 'Porto de passageiros (Terminal D)', loc: 'Reisisadam' }, ll: [59.4455, 24.7680], k: ['puerto', 'port', 'porto', 'ferry', 'reisisadam'] }
    ],
    /* Frases para enseñar a otra persona (en su idioma). {x} = lugar */
    frases: {
      es: { ayuda: 'Necesito ayuda, estoy perdido/a. ¿Me puede indicar cómo llegar a {x}?', policia: '¿Dónde queda la estación de policía más cercana?', hospital: '¿Dónde queda el hospital más cercano?', ambulancia: 'Por favor, llame a una ambulancia.', telefono: '¿Puede prestarme su teléfono, por favor?' },
      pt: { ayuda: 'Preciso de ajuda, estou perdido(a). Pode me dizer como chegar a {x}?', policia: 'Onde fica a delegacia de polícia mais próxima?', hospital: 'Onde fica o hospital mais próximo?', ambulancia: 'Por favor, chame uma ambulância.', telefono: 'Pode me emprestar seu telefone, por favor?' },
      en: { ayuda: 'I need help, I am lost. Could you tell me how to get to {x}?', policia: 'Where is the nearest police station?', hospital: 'Where is the nearest hospital?', ambulancia: 'Please call an ambulance.', telefono: 'Could I please use your phone?' },
      uk: { ayuda: 'Мені потрібна допомога, я заблукав(-ла). Підкажіть, будь ласка, як дістатися до: {x}?', policia: 'Де найближче відділення поліції?', hospital: 'Де найближча лікарня?', ambulancia: 'Будь ласка, викличте швидку допомогу.', telefono: 'Чи можна скористатися вашим телефоном, будь ласка?' },
      et: { ayuda: 'Ma vajan abi, olen eksinud. Palun öelge, kuidas jõuda sihtkohta: {x}.', policia: 'Kus on lähim politseijaoskond?', hospital: 'Kus on lähim haigla?', ambulancia: 'Palun kutsuge kiirabi.', telefono: 'Kas ma võiksin palun teie telefoni kasutada?' }
    },
    /* números por tipo de emergencia (verificados con listas públicas; Colombia y otros países usan una línea única) */
    tipoNum: { CO: { pol: '123', amb: '123', fue: '123' }, MX: { pol: '911', amb: '911', fue: '911' }, BR: { pol: '190', amb: '192', fue: '193' }, PY: { pol: '911', amb: '911', fue: '911' }, UA: { pol: '102', amb: '103', fue: '101' }, EE: { pol: '112', amb: '112', fue: '112' } },
    frasesEmer: {
      es: { robo: 'Me han robado. Necesito ayuda y que llamen a la policía, por favor.', droga: 'Creo que me han drogado. Necesito un médico; por favor llame a una ambulancia.', herido: 'Estoy herido/a y necesito una ambulancia.', incendio: '¡Hay un incendio! Llame a los bomberos.' },
      pt: { robo: 'Fui roubado(a). Preciso de ajuda e que chamem a polícia, por favor.', droga: 'Acho que me drogaram. Preciso de um médico; por favor, chame uma ambulância.', herido: 'Estou ferido(a) e preciso de uma ambulância.', incendio: 'Há um incêndio! Chame os bombeiros.' },
      en: { robo: 'I have been robbed. I need help and the police, please.', droga: 'I think I have been drugged. I need a doctor; please call an ambulance.', herido: 'I am injured and need an ambulance.', incendio: 'There is a fire! Call the fire brigade.' },
      uk: { robo: 'Мене пограбували. Мені потрібна допомога, викличте поліцію, будь ласка.', droga: 'Мені здається, мені щось підсипали. Мені потрібен лікар, викличте швидку, будь ласка.', herido: 'Я поранений(-а), мені потрібна швидка допомога.', incendio: 'Пожежа! Викличте пожежників!' },
      et: { robo: 'Mind rööviti. Vajan abi, palun kutsuge politsei.', droga: 'Ma arvan, et mulle lisati midagi jooki. Vajan arsti, palun kutsuge kiirabi.', herido: 'Olen vigastatud ja vajan kiirabi.', incendio: 'Tulekahju! Kutsuge päästeamet!' }
    },
    langNombre: { es: 'español', pt: 'português', en: 'English', uk: 'українська', et: 'eesti' }
  };
})(typeof window !== 'undefined' ? window : globalThis);
