/* ============================================================
   cronometro, pausas.js
   Script aparte para las pausas activas del PDF.
   Se conecta con main.js solo con eventos, sin tocar su
   calculo preciso del tiempo.

   Como se conecta:
   - main.js emite "cronometro:segundo" cada segundo que corre.
   - main.js emite "cronometro:inicio" al pulsar Iniciar desde cero.
   - pausas.js escucha ese evento y abre la postura inicial.
   - pausas.js emite "pausa:solicitar-pausa" y main.js pausa
     el cronometro. Al terminar la cuenta, pausas.js emite
     "pausa:solicitar-reanudar" y main.js lo reanuda.
   - main.js emite "cronometro:reset" y pausas.js reinicia
     su ciclo.

   Ciclo de 2 horas, sin reiniciar el cronometro:
   - 0: postura inicial al pulsar Iniciar. Dura 30 segundos.
     Es el primer disparo del mismo ciclo, no un caso aparte.
   - Postura cada 15 min que no coincide con otra pausa:
     15, 45, 75, 105. Dura 30 segundos.
   - 30: micro-pausa de 1 minuto.
   - 60: micro-pausa de 2 minutos.
   - 90: pausa activa de 5 minutos.
   - 120: pausa larga de 10 minutos, con nota de que
     puedes quedarte hasta 15. Al terminar, el ciclo
     vuelve a empezar en 135, 150, etc, sin reiniciar.
   ============================================================ */

const PAUSAS = {
  postura: {
    id: 'postura',
    etiqueta: 'Recordatorio de postura',
    titulo: 'Postura inicial',
    imagen: 'assets/postura-inicial.png',
    alt: 'Persona sentada frente al computador con espalda recta y pies apoyados',
    pieImagen: 'Pies apoyados, espalda recta, pantalla a la altura de los ojos',
    duracionSeg: 30,
    duracionTexto: '30 segundos',
    descripcion: 'Pies apoyados, espalda recta, pantalla a la altura de los ojos, hombros bajos y muñecas rectas sin apoyar todo el peso en ellas. Ajusta la postura cada vez que reinicias el cronometro.',
    pasos: [
      'Pies apoyados en el suelo',
      'Espalda recta, hombros bajos',
      'Pantalla a la altura de los ojos',
      'Muñecas rectas, sin cargar todo el peso en ellas',
    ],
    nota: '',
    permitePosponer: true,
  },
  micro1: {
    id: 'micro1',
    etiqueta: '30:00 Micro-pausa de 1 minuto',
    titulo: 'Micro-pausa de 1 minuto',
    imagen: 'assets/micro-pausa-1min.png',
    alt: 'Tres dibujos: de pie, circulos de tobillo y paso corto caminando',
    pieImagen: '1. Stand . 2. Ankle circles . 3. Small walking step',
    duracionSeg: 60,
    duracionTexto: '1 minuto',
    descripcion: 'Ponte de pie, mira a lo lejos unos segundos, parpadea, mueve los tobillos 10 veces por lado y da unos pasos dentro de la habitacion. Sin prisa, respirando por la nariz.',
    pasos: [
      'Ponte de pie',
      'Mira a lo lejos y parpadea',
      'Mueve los tobillos 10 veces por lado',
      'Da unos pasos dentro de la habitacion',
    ],
    nota: '',
    permitePosponer: true,
  },
  micro2: {
    id: 'micro2',
    etiqueta: '60:00 Micro-pausa de 2 minutos',
    titulo: 'Micro-pausa de 2 minutos',
    imagen: 'assets/micro-pausa-2min.png',
    alt: 'Tres dibujos: circulos de hombros, inclinacion de cabeza y abrir y cerrar manos',
    pieImagen: 'Shoulder circles . Head tilt side to side . Open and close hands',
    duracionSeg: 120,
    duracionTexto: '2 minutos',
    descripcion: 'De pie, haz circulos lentos de hombros sin peso, inclina la cabeza suave de lado a lado, abre y cierra las manos sin apretar, y sacude los brazos sueltos.',
    pasos: [
      'Circulos lentos de hombros, sin peso',
      'Inclina la cabeza suave de lado a lado',
      'Abre y cierra las manos sin apretar',
      'Sacude los brazos sueltos',
    ],
    nota: '',
    permitePosponer: true,
  },
  activa: {
    id: 'activa',
    etiqueta: '90:00 Pausa activa de 5 minutos',
    titulo: 'Pausa activa de 5 minutos',
    imagen: 'assets/pausa-activa-5min.png',
    alt: 'Tres dibujos con apoyo en silla: talones, bisagra de cadera y estiramiento de pantorrilla',
    pieImagen: 'Heel raises . Hip hinge . Calf stretch, con apoyo en silla',
    duracionSeg: 300,
    duracionTexto: '5 minutos',
    descripcion: 'Camina, sube y baja los talones 10 veces con apoyo, haz una bisagra de cadera muy suave sin peso y estira pantorrillas 30 segundos por lado.',
    pasos: [
      'Camina un momento',
      'Sube y baja los talones 10 veces con apoyo en la silla',
      'Bisagra de cadera muy suave, sin peso',
      'Estira pantorrillas 30 segundos por lado',
    ],
    nota: '',
    permitePosponer: false,
  },
  larga: {
    id: 'larga',
    etiqueta: '120:00 Pausa larga de 10 a 15 minutos',
    titulo: 'Pausa larga de 10 a 15 minutos',
    imagen: 'assets/pausa-larga.png',
    alt: 'Tres dibujos: caminar lejos del escritorio, tomar agua y piernas elevadas',
    pieImagen: 'Alejate, toma agua, camina y piernas elevadas',
    duracionSeg: 600,
    duracionTexto: '10 minutos',
    descripcion: 'Alejate de la pantalla, toma agua, camina, y si puedes, sientate un momento con las piernas elevadas. Al terminar, el ciclo vuelve a empezar sin reiniciar el cronometro.',
    pasos: [
      'Alejate de la pantalla',
      'Toma agua y camina',
      'Sientate un momento con las piernas elevadas, si puedes',
      'Al terminar, empieza un ciclo nuevo sin reiniciar el cronometro',
    ],
    nota: 'La cuenta cierra a los 10 minutos. Si quieres, puedes quedarte hasta 15 minutos y volver cuando estes listo.',
    permitePosponer: false,
  },
};

const $pausa = (id) => document.getElementById(id);

let nextRegularSec = 0; // 0 es la postura inicial. Despues 900, 1800, etc.
let postponed = null;
let postponedSec = null;
let enPausa = false;
let pausaActual = null;
let haIniciado = false;
let ultimoElapsedSec = 0;
let finCuentaEn = 0;
let cuentaId = null;

function formatoCuenta(seg) {
  const s = Math.max(0, Math.floor(seg));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function pausaParaResto(resto, elapsedSec) {
  // 0 al iniciar es postura, no larga. 0 en 7200, 14400 es larga.
  if (elapsedSec === 0) return PAUSAS.postura;
  if (resto === 0) return PAUSAS.larga;
  if (resto === 1800) return PAUSAS.micro1;
  if (resto === 3600) return PAUSAS.micro2;
  if (resto === 5400) return PAUSAS.activa;
  return PAUSAS.postura;
}

function getNextTriggerSec() {
  if (postponedSec !== null) return Math.min(postponedSec, nextRegularSec);
  return nextRegularSec;
}

function actualizarProxima() {
  const el = $pausa('proximaPausa');
  if (!el) return;
  if (!haIniciado && !enPausa) {
    el.textContent = 'Al iniciar, postura inicial. Luego, ciclo de 2 horas, sin reiniciar.';
    return;
  }
  if (enPausa && pausaActual) {
    const queda = Math.ceil((finCuentaEn - Date.now()) / 1000);
    el.textContent = `En pausa: ${pausaActual.titulo}. Quedan ${formatoCuenta(queda)} para reanudar.`;
    return;
  }
  const proximo = getNextTriggerSec();
  const falta = Math.max(0, proximo - ultimoElapsedSec);
  let nombre = '';
  if (postponedSec !== null && postponedSec <= nextRegularSec && postponed) {
    nombre = postponed.titulo;
  } else {
    const resto = proximo % 7200;
    nombre = pausaParaResto(resto, proximo).titulo;
  }
  el.textContent = `Proxima pausa: ${nombre} en ${formatoCuenta(falta)}. Ciclo de 2 horas, sin reiniciar.`;
}

function pintarPausa(pausa) {
  $pausa('pausaEyebrow').textContent = 'Pausa activa . Ciclo de 2 horas';
  $pausa('pausaTitulo').textContent = pausa.etiqueta;
  $pausa('pausaImagen').src = pausa.imagen;
  $pausa('pausaImagen').alt = pausa.alt;
  $pausa('pausaImagenCaption').textContent = pausa.pieImagen;
  $pausa('pausaDescripcion').textContent = pausa.descripcion;
  const lista = $pausa('pausaPasos');
  lista.innerHTML = '';
  pausa.pasos.forEach((paso) => {
    const li = document.createElement('li');
    li.textContent = paso;
    lista.appendChild(li);
  });
  const notaEl = $pausa('pausaNota');
  notaEl.textContent = pausa.nota;
  notaEl.hidden = !pausa.nota;
  $pausa('btnPosponerPausa').hidden = !pausa.permitePosponer;
  $pausa('pausaDuracion').textContent = `Duracion: ${pausa.duracionTexto}`;
}

function pintarCuenta() {
  const queda = Math.max(0, Math.ceil((finCuentaEn - Date.now()) / 1000));
  $pausa('pausaCuenta').textContent = formatoCuenta(queda);
  const total = pausaActual.duracionSeg;
  const avance = Math.min(100, ((total - queda) / total) * 100);
  $pausa('pausaBarra').style.width = `${avance}%`;
  actualizarProxima();
  if (queda <= 0) terminarPausa();
}

function abrirPausa(pausa) {
  if (enPausa) return;
  enPausa = true;
  pausaActual = pausa;
  pintarPausa(pausa);
  const overlay = $pausa('overlayPausa');
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  $pausa('btnTerminarPausa').focus();
  const duracion = pausa.duracionSeg;
  finCuentaEn = Date.now() + duracion * 1000;
  pintarCuenta();
  if (cuentaId) clearInterval(cuentaId);
  cuentaId = setInterval(pintarCuenta, 250);
  window.dispatchEvent(new CustomEvent('pausa:solicitar-pausa'));
}

function terminarPausa(opciones = {}) {
  if (!enPausa) return;
  const pausaQueTermina = pausaActual;
  if (cuentaId) clearInterval(cuentaId);
  cuentaId = null;
  enPausa = false;
  pausaActual = null;
  $pausa('overlayPausa').hidden = true;
  document.body.style.overflow = '';
  if (opciones.posponer && pausaQueTermina) {
    postponed = pausaQueTermina;
    postponedSec = ultimoElapsedSec + 300;
  }
  actualizarProxima();
  window.dispatchEvent(new CustomEvent('pausa:solicitar-reanudar'));
}

function resetPausas() {
  if (cuentaId) clearInterval(cuentaId);
  cuentaId = null;
  enPausa = false;
  pausaActual = null;
  haIniciado = false;
  postponed = null;
  postponedSec = null;
  nextRegularSec = 0;
  ultimoElapsedSec = 0;
  const overlay = $pausa('overlayPausa');
  if (overlay) overlay.hidden = true;
  document.body.style.overflow = '';
  actualizarProxima();
}

// Un solo camino para abrir la pausa que toca, lo use onInicio (0)
// o onSegundo (15, 30, 60...). Asi 00:00 no depende de un evento distinto.
function revisarTrigger(elapsedSec) {
  if (enPausa) {
    actualizarProxima();
    return;
  }
  const proximo = getNextTriggerSec();
  if (elapsedSec < proximo) {
    actualizarProxima();
    return;
  }
  if (postponedSec !== null && postponedSec <= nextRegularSec && postponed) {
    const pausa = postponed;
    postponed = null;
    postponedSec = null;
    abrirPausa(pausa);
    return;
  }
  const resto = proximo % 7200;
  const pausa = pausaParaResto(resto, proximo);
  // Despues del 0, el siguiente es 900. Despues de 900, 1800, etc.
  // Si proximo era 0, el siguiente es 900. Si era 900, 1800.
  nextRegularSec = proximo === 0 ? 900 : proximo + 900;
  abrirPausa(pausa);
}

function onInicio() {
  if (enPausa) return;
  haIniciado = true;
  ultimoElapsedSec = 0;
  revisarTrigger(0);
}

function onSegundo(e) {
  const elapsedSec = e.detail.elapsedSec;
  haIniciado = true;
  ultimoElapsedSec = elapsedSec;
  revisarTrigger(elapsedSec);
}

window.addEventListener('cronometro:segundo', onSegundo);
window.addEventListener('cronometro:inicio', onInicio);
window.addEventListener('cronometro:reset', resetPausas);

document.addEventListener('DOMContentLoaded', () => {
  const btnTerminar = $pausa('btnTerminarPausa');
  const btnCerrarX = $pausa('btnCerrarPausaX');
  const btnPosponer = $pausa('btnPosponerPausa');
  if (btnTerminar) btnTerminar.addEventListener('click', () => terminarPausa());
  if (btnCerrarX) btnCerrarX.addEventListener('click', () => terminarPausa());
  if (btnPosponer) btnPosponer.addEventListener('click', () => terminarPausa({ posponer: true }));
  window.addEventListener('keydown', (e) => {
    if (!enPausa) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      terminarPausa();
    }
  });
  actualizarProxima();
});

window.Pausas = {
  abrirPosturaInicial: onInicio,
  reset: resetPausas,
  PAUSAS,
};