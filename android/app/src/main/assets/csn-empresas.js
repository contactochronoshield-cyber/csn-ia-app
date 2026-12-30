(function(W){
function n(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
var C='\n\nEscríbenos a contactochronoshield@gmail.com con: nombre de la empresa, ciudad, número de sedes y personas, y el problema.';
var T=[
['emp_incidente','Mi empresa fue hackeada',/hacke|ransomware|secuestr\w* (los )?(datos|archivos)|nos atacaron|virus en (la|mi) empresa|robaron (los )?datos/,'Actúa en este orden:\n1. Desconecta de la red los equipos afectados, sin apagarlos ni borrarlos.\n2. No pagues ni respondas al atacante.\n3. Cambia claves desde un equipo limpio y activa doble verificación.\n4. Guarda capturas, mensajes y horas.\n5. Reporta al CAI Virtual de la Policía. Si hay datos personales, revisa tu deber de reportar a la SIC (Ley 1581).'],
['emp_cotizar','Cotizar o contratar CSN',/cotiz|contratar|precio|cuanto (cuesta|vale|cobran)|quiero (su|sus|el) servicio|adquirir/,'Con gusto. El precio depende de sedes, usuarios y equipos, así que no te doy una cifra sin conocer el caso. Proponemos empezar con un diagnóstico y un piloto pequeño.'],
['emp_sedes','Conectar sedes y trabajo remoto',/sedes|sucursal|trabajo remoto|teletrabajo|desde (la )?casa/,'Para unir sedes o trabajar a distancia: VPN o SD-WAN con IPsec, doble verificación y permisos según el cargo. Empieza conectando una sede como piloto.'],
['emp_red','Red lenta o caída en la empresa',/(red|internet|wifi)\b.*(lent|caid|cae|falla)|(lent|caid|falla)\w*.*\b(red|internet|wifi)|sin internet en/,'Revisa: si falla en todos los equipos o en uno, router y cables, cuántos usuarios hay y la señal en cada zona. Podemos hacer un estudio de sitio, separar la red de invitados y poner un enlace de respaldo.'],
['emp_equipos','Proteger empleados',/(capacit|entrenar|proteger).*(empleados|trabajadores|personal|equipo)|phishing (en|para) (la |mi )?empresa/,'Lo que más reduce riesgo: doble verificación, gestor de contraseñas, copias de seguridad probadas y práctica contra phishing. Chrono Tech Nation es nuestro programa de formación.'],
['emp_camaras','Cámaras e IoT de la empresa',/camaras de (seguridad|la empresa)|sensores|iot (en|para)/,'Pon cámaras y sensores en su propia VLAN, cambia las claves de fábrica, actualiza su firmware y no los expongas a internet; entra por VPN.'],
['emp_ayuda','Ayuda para empresas',/(mi|nuestra|una) (empresa|negocio|pyme|local|tienda)|para empresas|necesito ayuda.*(empresa|negocio)/,'Te ayudo. Trabajamos redes privadas y 5G, VPN entre sedes, IoT seguro, monitoreo con Sentinel Civic y formación.\n¿Cuál se parece más a tu caso?\n• Nos hackearon\n• Red lenta o caída\n• Conectar sedes\n• Capacitar empleados\n• Cotizar']];
var B=W.CSN_BIBLIOTECA=[].concat(W.CSN_BIBLIOTECA||[]);
T.forEach(function(t){B.push({id:t[0],titulo:t[1],claves:[n(t[1])],respuesta:t[3]+C});});
function responder(q){var x=n(q);for(var i=0;i<T.length;i++){if(!T[i][2].test(x))continue;
 if(i===6&&W.CSN17&&W.CSN17.responder(q))return null;return T[i][3]+C;}return null;}
W.CSNEmpresas={responder:responder};
if(W.addEventListener)W.addEventListener('load',function(){var prev=W.localAsk;W.localAsk=function(q){var r=responder(q);if(r){setTimeout(function(){W.add(r,'bot');},180);return;}return prev(q);};});
})(typeof window!=='undefined'?window:globalThis);
