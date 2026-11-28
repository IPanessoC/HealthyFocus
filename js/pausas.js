/**
 * Healthy-Focus · Pausas activas
 *
 * Gestiona el ciclo de pausas de 2 horas y el diálogo que las presenta.
 * Se comunica con main.js exclusivamente mediante eventos del window:
 *
 *   Escuchados
 *     - cronometro:inicio   Se pulsó Iniciar desde cero.
 *     - cronometro:segundo  Transcurrió un segundo con el cronómetro en marcha.
 *     - cronometro:reset    El cronómetro se reinició; el ciclo vuelve a cero.
 *
 *   Emitidos
 *     - pausa:solicitar-pausa      Se abrió una pausa; el cronómetro debe detenerse.
 *     - pausa:solicitar-reanudar   La pausa terminó; el cronómetro debe continuar.
 *     - pausa:terminada            Indica si se realizó, saltó o pospuso la pausa.
 *
 * Calendario del ciclo (minutos de trabajo, sin reiniciar el cronómetro):
 *   0           Postura inicial (30 s). Es el primer disparo del mismo ciclo.
 *   15, 45, 75, 105
 *               Recordatorio de postura (30 s).
 *   30          Micropausa de 1 minuto.
 *   60          Micropausa de 2 minutos.
 *   90          Pausa activa de 5 minutos.
 *   120         Pausa larga de 10 minutos (opcionalmente hasta 15).
 *               Después el ciclo se repite en 135, 150, etc.
 *
 * Las pausas de postura y las micropausas pueden posponerse 5 minutos de trabajo.
 */
(() => {
  'use strict';

  const SEG_CICLO = 7200;
  const SEG_INTERVALO = 900;
  const SEG_POSPONER = 300;
  const MS_REFRESCO = 250;

  const MARCAS = { micro1: 1800, micro2: 3600, activa: 5400, larga: 0 };

  const AYUDA_CON_POSPONER = 'Posponer solo retrasa esta pausa 5 minutos de trabajo. '
    + 'Terminar pausa la corta y reanuda el cronómetro.';
  const AYUDA_SIN_POSPONER = 'Terminar pausa la corta y reanuda el cronómetro.';
  const TEXTO_INICIAL = 'Al iniciar, postura inicial. Luego, ciclo de 2 horas, sin reiniciar.';

  const PAUSAS = Object.freeze({
    postura: {
      titulo: 'Recordatorio de postura',
      imagen: new URL('../assets/postura-inicial.png', import.meta.url).href,
      alt: 'Persona sentada frente al computador con la espalda recta y los pies apoyados',
      pieImagen: 'Pies apoyados, espalda recta, pantalla a la altura de los ojos',
      duracionSeg: 30,
      duracionTexto: '30 segundos',
      descripcion: 'Pies apoyados, espalda recta, pantalla a la altura de los ojos, hombros bajos y muñecas rectas sin apoyar todo el peso en ellas. Revisa tu postura cada vez que aparezca este recordatorio.',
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
      titulo: 'Micropausa de 1 minuto',
      imagen: new URL('../assets/micro-pausa-1min.png', import.meta.url).href,
      alt: 'Tres dibujos: de pie, círculos de tobillo y paso corto caminando',
      pieImagen: '1. De pie · 2. Círculos de tobillo · 3. Paso corto',
      duracionSeg: 60,
      duracionTexto: '1 minuto',
      descripcion: 'Ponte de pie, mira a lo lejos unos segundos, parpadea, mueve los tobillos 10 veces por lado y da unos pasos dentro de la habitación. Sin prisa, respirando por la nariz.',
      pasos: [
        'Ponte de pie',
        'Mira a lo lejos y parpadea',
        'Mueve los tobillos 10 veces por lado',
        'Da unos pasos dentro de la habitación',
      ],
      nota: '',
      permitePosponer: true,
    },
    micro2: {
      titulo: 'Micropausa de 2 minutos',
      imagen: new URL('../assets/micro-pausa-2min.png', import.meta.url).href,
      alt: 'Tres dibujos: círculos de hombros, inclinación de cabeza y apertura y cierre de manos',
      pieImagen: 'Círculos de hombros · Inclinación lateral de cabeza · Abrir y cerrar las manos',
      duracionSeg: 120,
      duracionTexto: '2 minutos',
      descripcion: 'De pie, haz círculos lentos de hombros sin peso, inclina la cabeza suavemente de lado a lado, abre y cierra las manos sin apretar y sacude los brazos sueltos.',
      pasos: [
        'Círculos lentos de hombros, sin peso',
        'Inclina la cabeza suavemente de lado a lado',
        'Abre y cierra las manos sin apretar',
        'Sacude los brazos sueltos',
      ],
      nota: '',
      permitePosponer: true,
    },
    activa: {
      titulo: 'Pausa activa de 5 minutos',
      imagen: new URL('../assets/pausa-activa-5min.png', import.meta.url).href,
      alt: 'Tres dibujos con apoyo en silla: talones, bisagra de cadera y estiramiento de pantorrilla',
      pieImagen: 'Elevación de talones · Bisagra de cadera · Estiramiento de pantorrilla, con apoyo en silla',
      duracionSeg: 300,
      duracionTexto: '5 minutos',
      descripcion: 'Camina, sube y baja los talones 10 veces con apoyo, haz una bisagra de cadera muy suave sin peso y estira las pantorrillas 30 segundos por lado.',
      pasos: [
        'Camina un momento',
        'Sube y baja los talones 10 veces con apoyo en la silla',
        'Bisagra de cadera muy suave, sin peso',
        'Estira las pantorrillas 30 segundos por lado',
      ],
      nota: '',
      permitePosponer: false,
    },
    larga: {
      titulo: 'Pausa larga de 10 a 15 minutos',
      imagen: new URL('../assets/pausa-larga.png', import.meta.url).href,
      alt: 'Tres dibujos: caminar lejos del escritorio, tomar agua y piernas elevadas',
      pieImagen: 'Aléjate, toma agua, camina y eleva las piernas',
      duracionSeg: 600,
      duracionTexto: '10 minutos',
      descripcion: 'Aléjate de la pantalla, toma agua, camina y, si puedes, siéntate un momento con las piernas elevadas. Al terminar, el ciclo vuelve a empezar sin reiniciar el cronómetro.',
      pasos: [
        'Aléjate de la pantalla',
        'Toma agua y camina',
        'Siéntate un momento con las piernas elevadas, si puedes',
        'Al terminar, empieza un ciclo nuevo sin reiniciar el cronómetro',
      ],
      nota: 'La cuenta cierra a los 10 minutos. Si quieres, puedes quedarte hasta 15 minutos y volver cuando estés listo.',
      permitePosponer: false,
    },
  });

  const $ = (id) => document.getElementById(id);

  const modal = $('modalPausa');
  const tituloEl = $('pausaTitulo');
  const duracionEl = $('pausaDuracion');
  const cuentaEl = $('pausaCuenta');
  const barraEl = $('pausaBarra');
  const imagenEl = $('pausaImagen');
  const pieImagenEl = $('pausaImagenCaption');
  const descripcionEl = $('pausaDescripcion');
  const pasosEl = $('pausaPasos');
  const notaEl = $('pausaNota');
  const ayudaEl = $('pausaAyuda');
  const proximaEl = $('proximaPausa');
  const btnPosponer = $('btnPosponerPausa');
  const btnTerminar = $('btnTerminarPausa');
  const btnCerrarX = $('btnCerrarPausaX');

  /* ------------------------------------------------------------------
     Estado
     ------------------------------------------------------------------ */
  let siguienteRegularSeg = 0; // Próxima marca del ciclo regular.
  let pospuesta = null; // Pausa pospuesta pendiente de mostrarse.
  let pospuestaSeg = null; // Segundo de trabajo en que debe volver a mostrarse.
  let enPausa = false;
  let pausaActual = null;
  let haIniciado = false;
  let ultimoSeg = 0; // Último segundo de trabajo notificado por el cronómetro.
  let finCuentaMs = 0; // Valor de performance.now() en que termina la pausa.
  let cuentaId = null;

  /* ------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------ */
  function formatoCuenta(seg) {
    const s = Math.max(0, Math.floor(seg));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function segundosRestantes() {
    return Math.max(0, Math.ceil((finCuentaMs - performance.now()) / 1000));
  }

  function escribir(el, texto) {
    if (el.textContent !== texto) el.textContent = texto;
  }

  /** Devuelve la pausa que corresponde a una marca de tiempo del ciclo. */
  function pausaPara(marcaSeg) {
    if (marcaSeg === 0) return PAUSAS.postura;

    switch (marcaSeg % SEG_CICLO) {
      case MARCAS.larga: return PAUSAS.larga;
      case MARCAS.micro1: return PAUSAS.micro1;
      case MARCAS.micro2: return PAUSAS.micro2;
      case MARCAS.activa: return PAUSAS.activa;
      default: return PAUSAS.postura;
    }
  }

  const pospuestaEsLaSiguiente = () => pospuesta !== null && pospuestaSeg <= siguienteRegularSeg;

  function siguienteDisparoSeg() {
    return pospuesta !== null
      ? Math.min(pospuestaSeg, siguienteRegularSeg)
      : siguienteRegularSeg;
  }

  /* ------------------------------------------------------------------
     Presentación
     ------------------------------------------------------------------ */
  function actualizarProxima() {
    if (!haIniciado && !enPausa) {
      escribir(proximaEl, TEXTO_INICIAL);
      return;
    }

    if (enPausa && pausaActual) {
      escribir(proximaEl, `En pausa: ${pausaActual.titulo}. Quedan ${formatoCuenta(segundosRestantes())} para reanudar.`);
      return;
    }

    const disparo = siguienteDisparoSeg();
    const falta = Math.max(0, disparo - ultimoSeg);
    const nombre = pospuestaEsLaSiguiente() ? pospuesta.titulo : pausaPara(disparo).titulo;
    escribir(proximaEl, `Próxima pausa: ${nombre} en ${formatoCuenta(falta)}. Ciclo de 2 horas, sin reiniciar.`);
  }

  function pintarPausa(pausa) {
    tituloEl.textContent = pausa.titulo;
    duracionEl.textContent = `Duración: ${pausa.duracionTexto}`;
    imagenEl.src = pausa.imagen;
    imagenEl.alt = pausa.alt;
    pieImagenEl.textContent = pausa.pieImagen;
    descripcionEl.textContent = pausa.descripcion;

    pasosEl.replaceChildren(...pausa.pasos.map((paso) => {
      const li = document.createElement('li');
      li.textContent = paso;
      return li;
    }));

    notaEl.textContent = pausa.nota;
    notaEl.hidden = !pausa.nota;
    btnPosponer.hidden = !pausa.permitePosponer;
    ayudaEl.textContent = pausa.permitePosponer ? AYUDA_CON_POSPONER : AYUDA_SIN_POSPONER;
  }

  function pintarCuenta() {
    if (!pausaActual) return;

    const queda = segundosRestantes();
    const total = pausaActual.duracionSeg;
    cuentaEl.textContent = formatoCuenta(queda);
    barraEl.style.width = `${Math.min(100, ((total - queda) / total) * 100)}%`;
    actualizarProxima();

    if (queda === 0) terminarPausa({ realizada: true });
  }

  /* ------------------------------------------------------------------
     Ciclo de vida de una pausa
     ------------------------------------------------------------------ */
  function abrirPausa(pausa) {
    if (enPausa) return;

    enPausa = true;
    pausaActual = pausa;
    pintarPausa(pausa);
    finCuentaMs = performance.now() + pausa.duracionSeg * 1000;

    if (!modal.open) modal.showModal();
    pintarCuenta();
    cuentaId = setInterval(pintarCuenta, MS_REFRESCO);

    window.dispatchEvent(new CustomEvent('pausa:solicitar-pausa'));
  }

  function terminarPausa({ posponer = false, realizada = false } = {}) {
    if (!enPausa) return;

    const terminada = pausaActual;
    clearInterval(cuentaId);
    cuentaId = null;
    enPausa = false;
    pausaActual = null;

    if (modal.open) modal.close();

    if (posponer && terminada) {
      pospuesta = terminada;
      pospuestaSeg = ultimoSeg + SEG_POSPONER;
    }

    window.dispatchEvent(new CustomEvent('pausa:terminada', {
      detail: {
        resultado: posponer ? 'pospuesta' : realizada ? 'realizada' : 'saltada',
        titulo: terminada.titulo,
        duracionSeg: terminada.duracionSeg,
      },
    }));
    actualizarProxima();
    window.dispatchEvent(new CustomEvent('pausa:solicitar-reanudar'));
  }

  function reiniciar() {
    clearInterval(cuentaId);
    cuentaId = null;
    enPausa = false;
    pausaActual = null;
    haIniciado = false;
    pospuesta = null;
    pospuestaSeg = null;
    siguienteRegularSeg = 0;
    ultimoSeg = 0;

    if (modal.open) modal.close();
    actualizarProxima();
  }

  /**
   * Punto único de decisión: abre la pausa que corresponde cuando el tiempo de
   * trabajo alcanza la siguiente marca, tanto al iniciar (0) como durante el ciclo.
   */
  function revisarDisparo(segActual) {
    if (enPausa || segActual < siguienteDisparoSeg()) {
      actualizarProxima();
      return;
    }

    if (pospuestaEsLaSiguiente()) {
      const pausa = pospuesta;
      pospuesta = null;
      pospuestaSeg = null;
      abrirPausa(pausa);
      return;
    }

    const pausa = pausaPara(siguienteDisparoSeg());
    // Si se acumularon marcas vencidas (suspensión del equipo, por ejemplo),
    // se descartan para evitar pausas consecutivas.
    siguienteRegularSeg = (Math.floor(segActual / SEG_INTERVALO) + 1) * SEG_INTERVALO;
    abrirPausa(pausa);
  }

  /* ------------------------------------------------------------------
     Eventos
     ------------------------------------------------------------------ */
  window.addEventListener('cronometro:inicio', () => {
    if (enPausa) return;
    haIniciado = true;
    ultimoSeg = 0;
    revisarDisparo(0);
  });

  window.addEventListener('cronometro:segundo', (e) => {
    haIniciado = true;
    ultimoSeg = e.detail.elapsedSec;
    revisarDisparo(ultimoSeg);
  });

  window.addEventListener('cronometro:reset', reiniciar);

  btnTerminar.addEventListener('click', () => terminarPausa({ realizada: true }));
  btnCerrarX.addEventListener('click', () => terminarPausa());
  btnPosponer.addEventListener('click', () => terminarPausa({ posponer: true }));

  // Escape equivale a terminar la pausa; se evita el cierre nativo para reanudar el cronómetro.
  modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    terminarPausa();
  });

  // Respaldo: si el navegador cierra el diálogo por otra vía, se reanuda el cronómetro.
  modal.addEventListener('close', () => {
    if (enPausa) terminarPausa();
  });

  actualizarProxima();
})();
