#!/usr/bin/env node
/* CI Ayuda — convierte un fallo de CI en una explicación clara, en español, para quien quiera ayudar.
 *
 * Reglas locales: sin IA externa, sin dependencias, sin ejecutar código del PR (solo lee texto del log).
 * Prueba local (no publica nada, solo imprime):
 *   LOG_FILE=log.txt WORKFLOW="Guardian CI" BRANCH=main node scripts/ci_ayuda.js
 * En CI: PUBLICAR=1 + GH_TOKEN + REPO (+ SHA, EVENT, PR_NUM) publica un issue o un comentario con gh.
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');

var E = process.env;
var WORKFLOW = E.WORKFLOW || 'workflow';
var BRANCH = E.BRANCH || 'desconocida';
var SHA = E.SHA || '';
var RUN_URL = E.RUN_URL || '';
var EVENT = E.EVENT || '';
var REPO = E.REPO || '';
var PR_NUM = (E.PR_NUM || '').replace(/\D/g, '');
var OUT = E.OUT_DIR || '.';

/* ---------- reglas (de más específica a más general) ---------- */
var REGLAS = [
  { id: 'transitorio', titulo: 'Fallo transitorio de red o servicio', gfi: false, dif: 'ninguna', cmd: '',
    re: /(Connection (reset|refused|timed out)|Read timed out|Temporary failure in name resolution|Could not GET|ECONNRESET|ETIMEDOUT|HTTP (502|503|504)|rate limit exceeded)/i,
    causa: 'Parece un problema pasajero de red o de un servicio externo, no del código.',
    accion: 'Vuelve a ejecutar el workflow (Re-run failed jobs). Si se repite varias veces, cuéntalo en un issue.' },
  { id: 'firma', titulo: 'Falló la firma del APK', gfi: false, dif: 'mantenedor', cmd: '',
    re: /(keystore|Keystore was tampered|apksigner|jarsigner|Failed to read key|CSN_KS|CSN_KEYSTORE)/i,
    causa: 'Faltan o son incorrectos los secretos de firma. Solo los mantenedores pueden arreglarlo.',
    accion: 'No cambies nada en tu PR por esto: un mantenedor revisará los secretos.' },
  { id: 'integridad', titulo: 'Falló la verificación de integridad (SHA-256 o procedencia)', gfi: false, dif: 'mantenedor', cmd: '',
    re: /(sha256sum|attestation|signer-workflow|checksum)/i,
    causa: 'La verificación de integridad no coincide con el artefacto esperado (nombre, ejecución o firma).',
    accion: 'Revisa que el nombre del artefacto y del workflow coincidan con los que usa el build actual.' },
  { id: 'biblioteca', titulo: 'La validación de la biblioteca encontró un problema', gfi: true, dif: 'fácil',
    cmd: 'node scripts/validar_biblioteca.js', archivos: ['android/app/src/main/assets/biblioteca*.js'],
    re: /(validar_biblioteca|biblioteca.*(inv[aá]lid|error|falta|duplicad)|cap[ií]tulo.*(inv[aá]lid|falta|duplicad))/i,
    causa: 'Los datos de los libros o capítulos no cumplen las reglas de validación.',
    accion: 'Corre el comando de abajo, lee el mensaje del validador y corrige el dato que señala.' },
  { id: 'precheck', titulo: 'El chequeo previo (precheck) falló', gfi: true, dif: 'fácil',
    cmd: 'bash scripts/precheck.sh', archivos: ['scripts/precheck.sh'],
    re: /precheck/i,
    causa: 'El chequeo previo encontró algo que no cumple las reglas del proyecto.',
    accion: 'Corre el comando de abajo; el mensaje dice qué regla falló.' },
  { id: 'version', titulo: 'La versión no coincide', gfi: true, dif: 'fácil',
    cmd: 'grep -n "versionName" android/app/build.gradle', archivos: ['android/app/build.gradle'],
    re: /(versionName|Verify version|Version .* verified)/i,
    causa: 'La versión declarada en build.gradle no coincide con la que espera el workflow.',
    accion: 'Alinea versionName (y versionCode) con la versión que se quiere publicar.' },
  { id: 'compilacion', titulo: 'Error de compilación', gfi: false, dif: 'media',
    cmd: 'cd android && gradle --no-daemon assembleDebug',
    re: /(error: |\be: file:|Compilation failed|Execution failed for task|FAILURE: Build failed|Unresolved reference|cannot find symbol)/,
    causa: 'El código no compila.',
    accion: 'Reproduce con el comando de abajo; el primer error de la lista suele ser el verdadero.' },
  { id: 'seguridad', titulo: 'El análisis de seguridad (CodeQL) encontró algo', gfi: false, dif: 'media', cmd: '',
    re: /codeql/i,
    causa: 'CodeQL reportó un hallazgo o no pudo completar el análisis.',
    accion: 'Mira la pestaña Security → Code scanning para ver el hallazgo exacto.' },
  { id: 'llama', titulo: 'Falló la compilación de llama.cpp para Android', gfi: false, dif: 'media', cmd: '',
    re: /(llama\.cpp|cmake|NDK)/i,
    causa: 'La compilación nativa (NDK/CMake) de llama.cpp falló.',
    accion: 'Revisa la versión de llama.cpp y las banderas de arquitectura.' }
];
var DESCONOCIDO = { id: 'desconocido', titulo: 'Fallo sin clasificar', gfi: false, dif: 'por revisar', cmd: '',
  causa: 'Todavía no reconozco este tipo de fallo.', accion: 'Mira las últimas líneas del log y cuéntanos qué encuentras.' };

/* ---------- utilidades ---------- */
function limpiar(s) {
  return String(s)
    .replace(/\x1b\[[0-9;]*[A-Za-z]/g, '')                       // colores ANSI
    .replace(/\d{4}-\d\d-\d\dT[\d:.]+Z\s?/g, '')                 // marcas de tiempo
    .replace(/gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/g, '[oculto]')
    .replace(/`{3,}/g, "'''")                                    // no romper el bloque de código
    .replace(/@/g, '@\u200b')                                    // no mencionar usuarios
    .replace(/<!--/g, '< !--')
    .replace(/[^\S\n]+$/gm, '');
}
function cola(texto, n) {
  var l = texto.split('\n').map(function (x) {
    var p = x.split('\t'); x = p.length >= 3 ? p.slice(2).join('\t') : x;
    return limpiar(x).slice(0, 300);
  }).filter(function (x) { return x.trim(); });
  return l.slice(-n).join('\n');
}
function archivosDelLog(texto) {
  var m = texto.match(/(?:android|scripts|backend|backend-pro|\.github|docs)\/[\w@.\-\/]+\.\w{1,6}/g) || [], vistos = {}, r = [];
  m.forEach(function (f) { f = f.replace(/[.:,;)]+$/, ''); if (!vistos[f] && fs.existsSync(f)) { vistos[f] = 1; r.push(f); } });
  return r;
}
function clasificar(texto) {
  for (var i = 0; i < REGLAS.length; i++) if (REGLAS[i].re.test(texto)) return REGLAS[i];
  return DESCONOCIDO;
}
function esc(s) { return limpiar(s).replace(/[`*_<>|]/g, '').slice(0, 120); }

/* ---------- análisis ---------- */
var texto = '';
try { texto = fs.readFileSync(E.LOG_FILE || 'log.txt', 'utf8'); } catch (e) { texto = ''; }
var regla = texto.trim() ? clasificar(texto) : DESCONOCIDO;
var huella = crypto.createHash('sha1').update(WORKFLOW + '|' + regla.id + '|' + BRANCH).digest('hex').slice(0, 8);
var archivos = archivosDelLog(texto).slice(0, 3);
if (!archivos.length && regla.archivos) archivos = regla.archivos;
var sha7 = SHA.slice(0, 7);
var wf = esc(WORKFLOW), br = esc(BRANCH);

var cuerpoIssue = [
  '## 🛠️ ' + regla.titulo,
  '',
  '**Qué pasó:** ' + regla.causa,
  '**Dónde:** workflow *' + wf + '*, rama `' + br + '`' + (sha7 ? ' (' + sha7 + ')' : '') + (RUN_URL ? ' → [ver ejecución](' + RUN_URL + ')' : ''),
  '**Dificultad:** ' + regla.dif,
  '**Qué hacer:** ' + regla.accion
];
if (archivos.length) cuerpoIssue.push('**Archivos probables:** ' + archivos.map(function (f) { return '`' + f + '`'; }).join(', '));
if (regla.cmd) cuerpoIssue.push('', '**Cómo reproducirlo en tu máquina:**', '```', regla.cmd, '```');
if (texto.trim()) cuerpoIssue.push('', '<details><summary>Últimas líneas del log</summary>', '', '```', cola(texto, 25), '```', '</details>');
if (regla.gfi) cuerpoIssue.push('', '**¿Quieres ayudar?** Comenta "lo tomo" y abre un PR que mencione este issue. El CI lo validará solo.');
cuerpoIssue.push('', 'Huella: ' + huella, '_Análisis automático por reglas (CI Ayuda v1). No modifica código ni arregla por sí solo._');
var md = cuerpoIssue.join('\n');

var cuerpoPR = [
  '## 🛠️ Tu PR no pasó el CI',
  '',
  '**Parece:** ' + regla.titulo + '. ' + regla.causa,
  '**Qué hacer:** ' + regla.accion
];
if (regla.cmd) cuerpoPR.push('', 'Para reproducirlo:', '```', regla.cmd, '```');
cuerpoPR.push('', '[Ver la ejecución](' + RUN_URL + ')', '', 'Huella: ' + huella, '_CI Ayuda v1: análisis automático por reglas._');
var mdPR = cuerpoPR.join('\n');

/* ---------- salida ---------- */
function gh(args) { return cp.execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
function resumen(t) { if (E.GITHUB_STEP_SUMMARY) { try { fs.appendFileSync(E.GITHUB_STEP_SUMMARY, t + '\n'); } catch (e) {} } }

if (!E.PUBLICAR) { console.log(md); process.exit(0); }
if (!REPO) { console.error('Falta REPO'); process.exit(1); }

fs.mkdirSync(OUT, { recursive: true });
var fIssue = path.join(OUT, 'issue.md'), fPR = path.join(OUT, 'pr.md');
fs.writeFileSync(fIssue, md); fs.writeFileSync(fPR, mdPR);
resumen(md);

try {
  if (EVENT === 'pull_request') {
    var n = PR_NUM;
    if (!n && SHA) { try { n = (gh(['api', 'repos/' + REPO + '/commits/' + SHA + '/pulls', '--jq', '.[0].number']).trim() || '').replace(/\D/g, ''); } catch (e) { n = ''; } }
    if (!n) { console.log('Sin PR asociado; solo resumen.'); process.exit(0); }
    var previos = '';
    try { previos = gh(['pr', 'view', n, '--repo', REPO, '--json', 'comments', '--jq', '.comments[].body']); } catch (e) {}
    if (previos.indexOf('Huella: ' + huella) >= 0) { console.log('Ya se avisó en el PR #' + n); process.exit(0); }
    gh(['pr', 'comment', n, '--repo', REPO, '--body-file', fPR]);
    console.log('Comentario en PR #' + n);
  } else if (regla.id === 'transitorio') {
    console.log('Fallo transitorio: sin issue.');
  } else if (EVENT === 'push' || EVENT === 'schedule') {
    if (!(BRANCH === 'main' || /^v\d/.test(BRANCH))) { console.log('Rama de trabajo: solo resumen.'); process.exit(0); }
    var etiquetas = [['ci-ayuda', '0E8A16', 'Fallo de CI explicado por el bot'], ['good first issue', '7057ff', 'Bueno para empezar'], ['help wanted', '008672', 'Se busca ayuda'], ['mantenedor', 'd4c5f9', 'Solo mantenedores']];
    etiquetas.forEach(function (l) { try { gh(['label', 'create', l[0], '--repo', REPO, '--color', l[1], '--description', l[2], '--force']); } catch (e) {} });
    var existente = '';
    try { existente = gh(['issue', 'list', '--repo', REPO, '--label', 'ci-ayuda', '--state', 'open', '--search', huella + ' in:body', '--json', 'number', '--jq', '.[0].number']).trim(); } catch (e) {}
    if (existente) {
      gh(['issue', 'comment', existente, '--repo', REPO, '--body-file', fIssue]);
      console.log('Comentario en issue #' + existente);
    } else {
      var args = ['issue', 'create', '--repo', REPO, '--title', 'CI falló: ' + regla.titulo + ' (' + br + ')', '--body-file', fIssue, '--label', 'ci-ayuda'];
      if (regla.gfi) args.push('--label', 'good first issue', '--label', 'help wanted');
      if (regla.dif === 'mantenedor') args.push('--label', 'mantenedor');
      console.log(gh(args).trim());
    }
  } else {
    console.log('Evento ' + EVENT + ': solo resumen.');
  }
} catch (e) {
  console.error('No se pudo publicar: ' + (e.stderr || e.message));
  process.exit(0); // el bot de ayuda nunca debe volver roja la CI
}
