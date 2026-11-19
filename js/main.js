/**
 * Healthy-Focus · Cronómetro
 *
 * Controla el estado del cronómetro, el tema visual y el diálogo de cierre.
 * Se comunica con pausas.js exclusivamente mediante eventos del window:
 *
 *   Emitidos
 *     - cronometro:segundo  Cada segundo completo con el cronómetro en marcha.
 *     - cronometro:inicio   Al pulsar Iniciar desde cero.
 *     - cronometro:reset    Al iniciar desde cero o al reiniciar con el logo.
 *
 *   Escuchados
 *     - pausa:solicitar-pausa      Detiene el cronómetro mientras dura una pausa.
 *     - pausa:solicitar-reanudar   Reanuda el cronómetro al terminar la pausa.
 *
 * Detalles de implementación:
 *   - El tiempo se calcula con performance.now() (reloj monótono), por lo que
 *     no depende de la frecuencia del temporizador ni del reloj del sistema.
 *   - El DOM solo se actualiza cuando cambia el segundo.
 */
(() => {
  'use strict';

  const CLAVE_TEMA = 'tema';
  const COLOR_TEMA = { light: '#FFFDF5', dark: '#0F1B33' };
  const INTERVALO_MS = 100;
  const AVISO_MS = 2000;
  const ESPERA_CIERRE_MS = 450;

  const ESTADOS = {
    ready: 'Listo',
    running: 'Corriendo',
    paused: 'Pausado',
    stopped: 'Detenido',
    pausa: 'En pausa',
  };

  const $ = (id) => document.getElementById(id);

  const root = document.documentElement;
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
  const modalCierre = $('modalCierre');
  const modalActions = $('modalActions');
  const fallback = $('fallback');
  const reloadNotice = $('reloadNotice');
  const btnScroll = $('btnScroll');
  const descripcion = $('descripcion');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  /* ------------------------------------------------------------------
     Estado
     status: ready | running | paused | stopped | pausa
     ------------------------------------------------------------------ */
  let status = 'ready';
  let elapsed = 0; // Milisegundos mostrados en pantalla.
  let baseElapsed = 0; // Milisegundos acumulados antes del último inicio.
  let startAt = 0; // Valor de performance.now() en el último inicio.
  let lastSecond = -1;
  let intervalId = null;
  let noticeTimer = null;

  /* ------------------------------------------------------------------
     Formato
     ------------------------------------------------------------------ */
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

  /* ------------------------------------------------------------------
     Renderizado
     ------------------------------------------------------------------ */
  function render() {
    timeEl.textContent = formatTime(elapsed);
    totalBox.textContent = formatTotal(elapsed);

    badgeTexto.textContent = ESTADOS[status];
    badge.className = `badge badge-${status}`;

    const etiquetas = { running: 'Pausar', paused: 'Reanudar', pausa: 'En pausa' };
    toggleTexto.textContent = etiquetas[status] ?? 'Iniciar';
    toggleIcon.textContent = status === 'running' || status === 'pausa' ? '⏸' : '▶';

    // Durante una pausa activa solo su diálogo puede reanudar el cronómetro.
    btnToggle.disabled = status === 'pausa';
    btnStop.disabled = status === 'ready' || status === 'stopped' || status === 'pausa';
  }

  /* ------------------------------------------------------------------
     Control del tiempo
     ------------------------------------------------------------------ */
  function detenerLoop() {
    if (intervalId === null) return;
    clearInterval(intervalId);
    intervalId = null;
  }

  function tick() {
    if (status !== 'running') return;

    const actual = baseElapsed + (performance.now() - startAt);
    const seg = Math.floor(actual / 1000);
    if (seg === lastSecond) return;

    lastSecond = seg;
    elapsed = actual;
    render();
    window.dispatchEvent(new CustomEvent('cronometro:segundo', {
      detail: { elapsedMs: actual, elapsedSec: seg, status },
    }));
  }

  function start() {
    startAt = performance.now();
    lastSecond = Math.floor(baseElapsed / 1000);
    status = 'running';
    detenerLoop();
    intervalId = setInterval(tick, INTERVALO_MS);
    render();
  }

  /** Suma el tiempo transcurrido desde el último inicio y detiene el temporizador. */
  function acumular() {
    baseElapsed += performance.now() - startAt;
    elapsed = baseElapsed;
    lastSecond = Math.floor(baseElapsed / 1000);
    detenerLoop();
  }

  function iniciarDesdeCero() {
    baseElapsed = 0;
    elapsed = 0;
    window.dispatchEvent(new CustomEvent('cronometro:reset'));
    start();
    window.dispatchEvent(new CustomEvent('cronometro:inicio'));
  }

  function toggle() {
    switch (status) {
      case 'running':
        acumular();
        status = 'paused';
        render();
        break;
      case 'paused':
        start();
        break;
      case 'ready':
      case 'stopped':
        iniciarDesdeCero();
        break;
      default:
        break;
    }
  }

  function stop() {
    if (status === 'running') {
      acumular();
    } else if (status !== 'paused') {
      return;
    }
    status = 'stopped';
    render();
  }

  /* ------------------------------------------------------------------
     Integración con pausas.js
     ------------------------------------------------------------------ */
  window.addEventListener('pausa:solicitar-pausa', () => {
    if (status !== 'running') return;
    acumular();
    status = 'pausa';
    render();
  });

  window.addEventListener('pausa:solicitar-reanudar', () => {
    if (status !== 'pausa') return;
    start();
  });

  // Al volver a la pestaña se comprueba el tiempo sin esperar al siguiente ciclo.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });

  /* ------------------------------------------------------------------
     Reinicio
     ------------------------------------------------------------------ */
  function mostrarAviso(texto) {
    reloadNotice.textContent = texto;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { reloadNotice.textContent = ''; }, AVISO_MS);
  }

  function reiniciar() {
    detenerLoop();
    baseElapsed = 0;
    elapsed = 0;
    lastSecond = -1;
    status = 'ready';
    cerrarModalCierre();
    render();
    window.dispatchEvent(new CustomEvent('cronometro:reset'));
    mostrarAviso('Cronómetro reiniciado');
  }

  /* ------------------------------------------------------------------
     Tema visual
     ------------------------------------------------------------------ */
  function aplicarTema(tema, persistir) {
    root.dataset.theme = tema;
    btnTheme.setAttribute('aria-pressed', String(tema === 'dark'));
    if (metaThemeColor) metaThemeColor.setAttribute('content', COLOR_TEMA[tema]);

    if (!persistir) return;
    try {
      localStorage.setItem(CLAVE_TEMA, tema);
    } catch {
      // Almacenamiento no disponible: el tema solo aplica a esta sesión.
    }
  }

  /* ------------------------------------------------------------------
     Diálogo de cierre
     ------------------------------------------------------------------ */
  function abrirModalCierre() {
    fallback.hidden = true;
    modalActions.hidden = false;
    if (!modalCierre.open) modalCierre.showModal();
  }

  function cerrarModalCierre() {
    if (modalCierre.open) modalCierre.close();
  }

  function confirmarCierre() {
    window.close();
    // Si el navegador bloquea window.close(), se muestra una alternativa manual.
    setTimeout(() => {
      modalActions.hidden = true;
      fallback.hidden = false;
    }, ESPERA_CIERRE_MS);
  }

  // Un clic sobre el fondo (::backdrop) se registra con el propio diálogo como destino.
  modalCierre.addEventListener('click', (e) => {
    if (e.target !== modalCierre) return;
    const r = modalCierre.getBoundingClientRect();
    const dentro = e.clientX >= r.left && e.clientX <= r.right
      && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!dentro) cerrarModalCierre();
  });

  /* ------------------------------------------------------------------
     Eventos de la interfaz
     ------------------------------------------------------------------ */
  btnToggle.addEventListener('click', toggle);
  btnStop.addEventListener('click', stop);
  btnLogo.addEventListener('click', reiniciar);
  btnTheme.addEventListener('click', () => {
    aplicarTema(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });

  btnOpenModal.addEventListener('click', abrirModalCierre);
  btnCloseModal.addEventListener('click', cerrarModalCierre);
  btnCancel.addEventListener('click', cerrarModalCierre);
  btnFallback.addEventListener('click', cerrarModalCierre);
  btnConfirmClose.addEventListener('click', confirmarCierre);

  // El desplazamiento respeta prefers-reduced-motion mediante la regla CSS scroll-behavior.
  btnScroll.addEventListener('click', () => {
    descripcion.scrollIntoView({ block: 'start' });
  });

  // Espacio o Enter alternan Iniciar / Pausar cuando el foco no está en un control.
  window.addEventListener('keydown', (e) => {
    const esTeclaDeControl = e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter';
    if (!esTeclaDeControl || e.defaultPrevented || e.repeat) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (status === 'pausa' || document.querySelector('dialog[open]')) return;

    // Los controles nativos gestionan su propio clic con estas teclas.
    if (e.target instanceof Element && e.target.closest('button, a, input, select, textarea, summary')) return;

    if (e.code === 'Space') e.preventDefault();
    toggle();
  });

  /* ------------------------------------------------------------------
     Inicialización
     ------------------------------------------------------------------ */
  aplicarTema(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
  render();
})();
