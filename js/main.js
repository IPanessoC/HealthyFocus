/* ============================================================
   cronometro, main.js
   Vanilla JS. Misma lógica del prototipo V3.
   Conectado con pausas.js solo con eventos:
   - Emite cronometro:segundo cada segundo que corre.
   - Escucha pausa:solicitar-pausa y pausa:solicitar-reanudar.
   - Emite cronometro:reset cuando el ciclo vuelve a cero.
   - Emite cronometro:inicio cuando se pulsa Iniciar desde cero.
   ============================================================
   - Preciso con requestAnimationFrame + performance.now()
   - Solo actualiza el DOM cuando cambia el segundo
   - Total adaptativo: S / M / H
   - Espacio / Enter = Iniciar / Pausar
   - Logo = reiniciar (como F5, sin recargar la pestaña)
   - Tema claro / oscuro
   - Modal de cierre con fallback si el navegador bloquea window.close()
   ============================================================ */

const $ = (id) => document.getElementById(id);

const appShell = $('appShell');
const timeEl = $('time');
const totalBox = $('totalBox');
const badge = $('badge');
const badgeTexto = $('badgeTexto');
const btnToggle = $('btnToggle');
const toggleIcon = $('toggleIcon');
const toggleTexto = $('toggleTexto');
const btnStop = $('btnStop');
const btnLogo = $('btnLogo');
const btnTheme = $('btnTheme');
const btnOpenModal = $('btnOpenModal');
const btnCloseModal = $('btnCloseModal');
const btnCancel = $('btnCancel');
const btnConfirmClose = $('btnConfirmClose');
const btnFallback = $('btnFallback');
const overlay = $('overlay');
const modalActions = $('modalActions');
const fallback = $('fallback');
const reloadNotice = $('reloadNotice');
const btnScroll = $('btnScroll');
const descripcion = $('descripcion');

const ESTADOS = {
  ready: 'Listo',
  running: 'Corriendo',
  paused: 'Pausado',
  stopped: 'Detenido',
  pausa: 'En pausa',
};

// --- Estado ---
let status = 'ready'; // ready | running | paused | stopped
let isDark = false;
let isModalOpen = false;
let elapsed = 0; // ms mostrados

// Refs para el cálculo preciso (como en el prototipo)
let baseElapsed = 0; // ms acumulados antes del último start
let startAt = 0; // performance.now() del último start
let rafId = null;
let lastSecond = -1;
let noticeTimer = null;

// --- Formato ---
const pad2 = (n) => String(n).padStart(2, '0');

function formatTime(ms) {
  const totalSeg = Math.floor(ms / 1000);
  const s = totalSeg % 60;
  const m = Math.floor(totalSeg / 60) % 60;
  const h = Math.floor(totalSeg / 3600);
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

function formatTotal(ms) {
  const totalSeg = Math.floor(ms / 1000);
  if (totalSeg < 60) return `${totalSeg} S EN TOTAL`;
  if (totalSeg < 3600) return `${Math.floor(totalSeg / 60)} M EN TOTAL`;
  return `${Math.floor(totalSeg / 3600)} H EN TOTAL`;
}

// --- Render ---
function render() {
  const texto = formatTime(elapsed);
  timeEl.textContent = texto;
  timeEl.setAttribute('aria-label', `Tiempo ${texto}`);
  totalBox.textContent = formatTotal(elapsed);

  badgeTexto.textContent = ESTADOS[status];
  badge.className = `badge badge-${status}`;

  const label = status === 'running' ? 'Pausar' : status === 'paused' ? 'Reanudar' : status === 'pausa' ? 'En pausa' : 'Iniciar';
  toggleTexto.textContent = label;
  toggleIcon.textContent = status === 'running' || status === 'pausa' ? '⏸' : '▶';

  // Durante la pausa del PDF, los controles del cronometro quedan
  // bloqueados: solo el modal de la pausa puede reanudar.
  btnToggle.disabled = status === 'pausa';
  btnStop.disabled = status === 'ready' || status === 'stopped' || status === 'pausa';
}

// --- Loop preciso ---
function tick() {
  const ahora = performance.now();
  const actual = baseElapsed + (ahora - startAt);
  const seg = Math.floor(actual / 1000);
  if (seg !== lastSecond) {
    lastSecond = seg;
    elapsed = actual;
    render();
    window.dispatchEvent(new CustomEvent('cronometro:segundo', {
      detail: { elapsedMs: elapsed, elapsedSec: seg, status },
    }));
  }
  rafId = requestAnimationFrame(tick);
}

function start() {
  startAt = performance.now();
  lastSecond = Math.floor(baseElapsed / 1000);
  status = 'running';
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(tick);
  render();
}

function toggle() {
  if (status === 'pausa') return;
  if (status === 'running') {
    // Pausar: acumular lo que pasó
    baseElapsed += performance.now() - startAt;
    if (rafId) cancelAnimationFrame(rafId);
    lastSecond = Math.floor(baseElapsed / 1000);
    elapsed = baseElapsed;
    status = 'paused';
  } else if (status === 'paused') {
    start();
    return;
  } else if (status === 'ready' || status === 'stopped') {
    baseElapsed = 0;
    elapsed = 0;
    window.dispatchEvent(new CustomEvent('cronometro:reset'));
    start();
    // Al iniciar desde cero, pausas.js abre la postura inicial.
    // No es reanudar desde Pausado, es un inicio nuevo.
    window.dispatchEvent(new CustomEvent('cronometro:inicio'));
    // Respaldo: si el evento se perdio y el cronometro siguio
    // corriendo sin abrir la postura, llamarla directo.
    // Si el evento ya la abrio, status es pausa y no hace nada.
    if (status === 'running' && window.Pausas && typeof window.Pausas.abrirPosturaInicial === 'function') {
      window.Pausas.abrirPosturaInicial();
    }
    return;
  }
  render();
}

function stop() {
  if (status === 'pausa') return;
  if (status === 'running') {
    baseElapsed += performance.now() - startAt;
    if (rafId) cancelAnimationFrame(rafId);
    elapsed = baseElapsed;
  }
  if (status === 'running' || status === 'paused') {
    status = 'stopped';
    render();
  }
}

// --- Pausas del PDF: pausar y reanudar desde pausas.js ---
function pausarParaPausa() {
  if (status !== 'running') return;
  baseElapsed += performance.now() - startAt;
  if (rafId) cancelAnimationFrame(rafId);
  lastSecond = Math.floor(baseElapsed / 1000);
  elapsed = baseElapsed;
  status = 'pausa';
  render();
}

function reanudarTrasPausa() {
  if (status !== 'pausa') return;
  start();
}

window.addEventListener('pausa:solicitar-pausa', pausarParaPausa);
window.addEventListener('pausa:solicitar-reanudar', reanudarTrasPausa);

// --- Logo: reiniciar como F5 ---
function resetComoRecarga() {
  if (rafId) cancelAnimationFrame(rafId);
  baseElapsed = 0;
  elapsed = 0;
  lastSecond = -1;
  status = 'ready';
  isDark = false;
  appShell.classList.remove('dark');
  closeModal();
  render();
  window.dispatchEvent(new CustomEvent('cronometro:reset'));

  // Aviso temporal
  reloadNotice.hidden = false;
  if (noticeTimer) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { reloadNotice.hidden = true; }, 2000);
}

// --- Modal ---
function openModal() {
  isModalOpen = true;
  fallback.hidden = true;
  modalActions.hidden = false;
  overlay.hidden = false;
  btnCloseModal.focus();
}

function closeModal() {
  isModalOpen = false;
  overlay.hidden = true;
  fallback.hidden = true;
  modalActions.hidden = false;
}

function confirmClose() {
  window.close();
  // Si el navegador bloquea el cierre, a los 450ms mostramos el fallback
  setTimeout(() => {
    modalActions.hidden = true;
    fallback.hidden = false;
  }, 450);
}

// --- Eventos ---
btnToggle.addEventListener('click', toggle);
btnStop.addEventListener('click', stop);
btnLogo.addEventListener('click', resetComoRecarga);
btnTheme.addEventListener('click', () => {
  isDark = !isDark;
  appShell.classList.toggle('dark', isDark);
});

btnOpenModal.addEventListener('click', openModal);
btnCloseModal.addEventListener('click', closeModal);
btnCancel.addEventListener('click', closeModal);
btnFallback.addEventListener('click', closeModal);
btnConfirmClose.addEventListener('click', confirmClose);

// Clic fuera del modal lo cierra
overlay.addEventListener('click', (e) => {
  if (e.target === overlay) closeModal();
});

btnScroll.addEventListener('click', () => {
  descripcion.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// Teclado: Espacio / Enter = Iniciar / Pausar, Escape cierra modal
window.addEventListener('keydown', (e) => {
  if (isModalOpen) {
    if (e.code === 'Escape') closeModal();
    return;
  }
  // Durante la pausa, Espacio y Enter no tocan el cronometro.
  // Escape lo maneja pausas.js como Terminar pausa.
  if (status === 'pausa') return;
  if (e.code === 'Space' || e.code === 'Enter') {
    const t = e.target;
    // Si el foco esta en un boton o enlace, ese boton hace su clic
    // nativo (Iniciar, Logo, Tema, Cerrar). No llamar a toggle aqui,
    // o Enter en Logo abriria el cronometro en vez de reiniciar,
    // y Enter en Cerrar lo iniciaria en vez de cerrar.
    if (t && (t.tagName === 'BUTTON' || t.tagName === 'A')) {
      return;
    }
    // Solo cuando el foco esta en el cuerpo, Espacio o Enter inician.
    if (e.code === 'Space') {
      e.preventDefault();
    }
    toggle();
  }
});

// Limpieza al salir
window.addEventListener('beforeunload', () => {
  if (rafId) cancelAnimationFrame(rafId);
});

// Estado inicial
render();