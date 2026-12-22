var fs=require('fs'),F='biblioteca-cursos.js',s=fs.readFileSync(F,'utf8');
if(s.indexOf('nation_que_es')<0){
var D=[
['nation_que_es','Chrono Tech Nation','chrono tech nation|curso|programa','Chrono Tech Nation es el programa de formación de Chrono Shield Networks para toda Latinoamérica, con fuerte enfoque en Colombia. Dura 6 meses y los participantes se certifican.\n[img:logo]\n[img:nation]',['nation_certificado','github_primeros_pasos']],
['nation_certificado','Certificado y sede de Chrono Tech Nation','certificado|certificacion|sede|atrio|ministerio','Todos los participantes reciben certificado del programa de Chrono Shield Networks. No es un título oficial del Ministerio de Educación. La sede prevista es el edificio Atrio, aún por confirmar.',['nation_que_es']],
['github_primeros_pasos','GitHub desde cero','github|nunca he usado github|como usar github|repositorio','GitHub guarda proyectos y su historial.\n1. Crea tu cuenta en github.com\n2. Abre el repositorio y lee el README\n3. Para descargar: botón Code, Download ZIP\n4. Para instalar apps: entra a Releases\nPregúntame por cualquier paso.\n[img:nation]',['csn_como_usar']],
['csn_como_usar','Cómo usar los servicios CSN','como usar|como funciona|no se usar|servicios|ayuda','Te guío paso a paso. Tenemos la app CSN IA, redes 5G privadas, redes VPN privadas, IoT segmentado y Chrono Sentinel Civic. Dime cuál quieres usar y qué equipo tienes.',['csn_5g','csn_vpn','csn_iot','csn_sentinel']],
['csn_5g','Redes 5G privadas SA','5g privada|esim|open5gs','Diseñamos arquitecturas 5G SA privadas con Open5GS, gestión de SIM/eSIM y seguridad AAA, para laboratorios, educación y empresas.\n[img:5g]',['csn_como_usar']],
['csn_vpn','VPN y red privada CSN','vpn|tipos de vpn|mpls|sd-wan|ipsec','Las VPN pueden ser del proveedor o del cliente, de sitio a sitio o de acceso remoto. Nuestras redes privadas combinan MPLS, SD-WAN e IPsec.\n[img:vpn]',['csn_como_usar']],
['csn_iot','IoT seguro con VLAN','iot|vlan|trunk|camara iot|vtp','Separamos los equipos IoT en su propia VLAN. Los puertos de equipos van en modo access y los enlaces entre switches en trunk.\n[img:iot]',['csn_como_usar']],
['csn_sentinel','Chrono Sentinel Civic','sentinel|monitoreo|torre|latencia','Monitorea cambios de IP, latencia, pérdida de paquetes y equipos desconocidos, con alertas por Telegram. Usa Python 3 en Android con Termux.\nhttps://github.com/contactochronoshield-cyber/Sentinel-Civil\n[img:sentinel]',['github_primeros_pasos']],
['csn_node_mesh_foto','Foto del hardware Chrono Node Mesh','foto node mesh|imagen node mesh|hardware node mesh','Este es nuestro hardware Chrono Node Mesh.\n[img:nodemesh]',['csn_como_usar']],
['cisco_hypershield','Cisco Hypershield','hypershield|cisco','Hypershield es una tecnología de Cisco (no de CSN) para segmentación y protección contra exploits.\n[img:hypershield]',['csn_iot']],
['csn_navidad','Navidad con CSN','navidad|feliz navidad','¡Viva la Navidad con Chrono Shield Networks! Protege tu red esta Navidad.\n[img:navidad]',['csn_como_usar']]];
var arr=/claves["']?\s*:\s*\[/.test(s);
var ini=s.search(/\bE\s*=\s*\[/);if(ini<0)throw Error('no encuentro el array E');
var m=/\n[ \t]*\];/.exec(s.slice(ini));var p=ini+m.index;
var antes=s.slice(0,p).replace(/\s+$/,'');if(!/[,\[]$/.test(antes))antes+=',';
var nuevo=D.map(function(d){return JSON.stringify({id:d[0],titulo:d[1],claves:arr?d[2].split('|'):d[2].split('|').join(' '),respuesta:d[3],relacionados:d[4]});}).join(',\n');
fs.copyFileSync(F,'/tmp_bak' in {}?F:F+'.bak');
var out=antes+'\n'+nuevo+s.slice(p);new Function(out);fs.writeFileSync(F,out);fs.unlinkSync(F+'.bak');console.log('11 temas agregados');}
else console.log('ya estaban');
var h=fs.readFileSync('chat.html','utf8');
if(h.indexOf('csn-imagenes.js')<0){fs.writeFileSync('chat.html',h.replace(/<\/body>(?![\s\S]*<\/body>)/,'<script src="csn-imagenes.js"></script>\n</body>'));console.log('chat.html listo');}
