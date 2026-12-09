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
 *   0, 15, 45, 75, 105  Cambio de posición de 30 segundos.
 *   30                  Micropausa de 1 minuto.
 *   60                  Micropausa de 2 minutos.
 *   90                  Pausa guiada según el entorno.
 *   120                 Pausa larga de 10 minutos.
 *
 * Cada aviso puede posponerse 5 minutos de trabajo.
 */
import { familyNames } from './exercise-families.mjs';
import { crearPausa, entornos } from './pause-plans.mjs';
import { createPostureDemo } from './posture-demo.mjs';

(() => {
  'use strict';

  const SEG_CICLO = 7200;
  const SEG_INTERVALO = 900;
  const SEG_POSPONER = 300;
  const MS_REFRESCO = 250;

  const MARCAS = { micro1: 1800, micro2: 3600, activa: 5400, larga: 0 };

  const CLAVE_FAMILIAS = 'healthyfocus-familias-v1';
  const CLAVE_ENTORNO = 'healthyfocus-entorno-pausas-v1';
  const TEXTO_INICIAL = 'Al iniciar, cambio de posición. Después, avisos cada 15 minutos de enfoque.';

  const $ = (id) => document.getElementById(id);

  const modal = $('modalPausa');
  const tituloEl = $('pausaTitulo');
  const duracionEl = $('pausaDuracion');
  const cuentaEl = $('pausaCuenta');
  const barraEl = $('pausaBarra');
  const descripcionEl = $('pausaDescripcion');
  const pasosEl = $('pausaPasos');
  const pasoActualEl = $('pausaPasoActual');
  const instruccionActualEl = $('pausaInstruccionActual');
  const entornoActualEl = $('pausaEntornoActual');
  const notaEl = $('pausaNota');
  const ayudaEl = $('pausaAyuda');
  const proximaEl = $('proximaPausa');
  const btnPosponer = $('btnPosponerPausa');
  const btnTerminar = $('btnTerminarPausa');
  const btnCerrarX = $('btnCerrarPausaX');
  const btnCambiar = $('btnCambiarEjercicio');
  const elegirEjercicio = $('pausaEjercicio');
  const opcionesEl = $('pausaOpciones');
  const posturaDemoEl = $('pausaPosturaDemo');
  const posturaDemo = createPostureDemo(posturaDemoEl);
  const modalFamilias = $('modalFamilias');
  const familiasForm = $('familiasForm');
  const camposFamilia = [...familiasForm.querySelectorAll('[name="familia"]')];
  const btnGuardarFamilias = $('btnGuardarFamilias');

  const campoEntorno = $('entornoPausas');
  const campoSentado = $('pausasSentadas');
  const estadoPreferencias = $('preferenciasPausas');

  const familiasIniciales = ['movement', 'desk'];
  let familias = familiasIniciales;
  let entorno = 'oficina';
  let sentado = false;
  try {
    const guardadas = JSON.parse(localStorage.getItem(CLAVE_FAMILIAS));
    const validas = Array.isArray(guardadas) ? guardadas.filter((key) => Object.hasOwn(familyNames, key)) : [];
    if (validas.length) familias = familiasIniciales.filter((key) => validas.includes(key));
    const preferencias = JSON.parse(localStorage.getItem(CLAVE_ENTORNO));
    if (preferencias && Object.hasOwn(entornos, preferencias.entorno)) {
      entorno = preferencias.entorno;
      sentado = preferencias.sentado === true;
    }
  } catch { /* Se pueden utilizar las familias predeterminadas. */ }

  function nombreEntorno() {
    return entornos[entorno] + (sentado && entorno !== 'campo' ? ' · rutinas sentadas' : '');
  }

  /* ------------------------------------------------------------------
     Estado
     ------------------------------------------------------------------ */
  let siguienteRegularSeg = 0; // Próxima marca del ciclo regular.
  const pospuestas = [];
  let enPausa = false;
  let pausaActual = null;
  let haIniciado = false;
  let ultimoSeg = 0; // Último segundo de trabajo notificado por el cronómetro.
  let finCuentaMs = 0; // Valor de performance.now() en que termina la pausa.
  let cuentaId = null;
  let enCurso = false;
  let pausaVencida = false;
  let focoAnterior = null;
  let proximoEjercicio = 0;
  let pasoActivo = -1;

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
    if (marcaSeg === 0) return 'postura';

    switch (marcaSeg % SEG_CICLO) {
      case MARCAS.larga: return 'larga';
      case MARCAS.micro1: return 'micro1';
      case MARCAS.micro2: return 'micro2';
      case MARCAS.activa: return 'activa';
      default: return 'postura';
    }
  }

  const pospuestaEsLaSiguiente = () => (pospuestas[0]?.segundo ?? Infinity) <= siguienteRegularSeg;

  function siguienteDisparoSeg() {
    return Math.min(pospuestas[0]?.segundo ?? Infinity, siguienteRegularSeg);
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
      escribir(proximaEl, pausaVencida ? 'Pausa terminada. Confirma o vuelve al enfoque.' : enCurso
        ? `En pausa: ${pausaActual.plan.titulo}. Quedan ${formatoCuenta(segundosRestantes())} de la rutina.`
        : `Aviso de pausa: ${pausaActual.plan.titulo}.`);
      return;
    }

    const disparo = siguienteDisparoSeg();
    const falta = Math.max(0, disparo - ultimoSeg);
    const tipo = pospuestaEsLaSiguiente() ? pospuestas[0].tipo : pausaPara(disparo);
    const { titulo } = crearPausa(tipo, entorno, sentado);
    escribir(proximaEl, `Próxima pausa: ${titulo} en ${formatoCuenta(falta)}.`);
  }

  function pintarPausa() {
    const { tipo, plan } = pausaActual;
    const postura = tipo === 'postura';
    const conPantalla = entorno === 'oficina' || entorno === 'remoto';
    tituloEl.textContent = plan.titulo;
    entornoActualEl.textContent = nombreEntorno();
    duracionEl.textContent = `Duración: ${formatoCuenta(plan.duracionSeg)}`;
    posturaDemoEl.hidden = !postura || !conPantalla;
    $('pausaReloj').hidden = !enCurso;
    $('pausaSeguridad').hidden = postura;
    descripcionEl.textContent = postura ? plan.bloques[0].instruccion : entorno === 'campo'
      ? 'Descansa en un lugar seguro. Haz la movilidad suave solo si te resulta cómoda.'
      : 'Muévete con suavidad. Si terminas las repeticiones antes, descansa hasta el siguiente paso.';
    pasoActivo = -1;
    pasoActualEl.textContent = '';
    instruccionActualEl.textContent = '';
    pasosEl.hidden = postura || enCurso;
    let inicio = 0;
    pasosEl.replaceChildren(...(pasosEl.hidden ? [] : plan.bloques.map(({ segundos, titulo, instruccion }) => {
      const li = document.createElement('li');
      const encabezado = document.createElement('strong');
      encabezado.textContent = `${formatoCuenta(inicio)}–${formatoCuenta(inicio + segundos)} · ${titulo}`;
      inicio += segundos;
      li.append(encabezado, document.createTextNode(instruccion));
      return li;
    })));

    notaEl.textContent = plan.nota;
    notaEl.hidden = !plan.nota;
    btnPosponer.hidden = enCurso;
    btnCambiar.hidden = !pausaActual.variantes || enCurso;
    ayudaEl.textContent = 'Si necesitas parar, puedes volver al enfoque en cualquier momento.';
    ayudaEl.hidden = !enCurso;
    $('pausaAccionesAviso').hidden = enCurso;
    $('pausaAccionesEnCurso').hidden = !enCurso;
  }

  function marcarPaso(transcurrido) {
    if (pausaActual.tipo === 'postura') return;
    let hasta = 0;
    const indice = pausaActual.plan.bloques.findIndex(({ segundos }) => {
      hasta += segundos;
      return transcurrido < hasta;
    });
    if (indice === pasoActivo) return;
    pasoActivo = indice;
    if (indice < 0) return;
    const { titulo, instruccion } = pausaActual.plan.bloques[indice];
    pasoActualEl.textContent = titulo;
    instruccionActualEl.textContent = instruccion;
  }

  function pintarCuenta() {
    if (!pausaActual) return;

    const queda = segundosRestantes();
    const total = pausaActual.plan.duracionSeg;
    marcarPaso(total - queda);
    cuentaEl.textContent = formatoCuenta(queda);
    barraEl.style.width = `${Math.min(100, ((total - queda) / total) * 100)}%`;
    if (queda === 0) {
      clearInterval(cuentaId);
      cuentaId = null;
      pausaVencida = true;
      tituloEl.textContent = '¿Hiciste la pausa?';
      descripcionEl.textContent = 'Confírmala para incluirla en tu balance.';
      $('pausaReloj').hidden = true;
      posturaDemoEl.hidden = true;
      $('pausaSeguridad').hidden = true;
      pasosEl.hidden = true;
      notaEl.hidden = true;
      ayudaEl.hidden = true;
      modal.scrollTop = 0;
      tituloEl.focus({ preventScroll: true });
    }
    actualizarProxima();
  }

  /* ------------------------------------------------------------------
     Ciclo de vida de una pausa
     ------------------------------------------------------------------ */
  function abrirPausa(tipo) {
    if (enPausa) return;

    enPausa = true;
    enCurso = false;
    pausaVencida = false;
    focoAnterior = document.activeElement;
    const base = crearPausa(tipo, entorno, sentado);
    const { variantes } = base;
    pausaActual = { tipo, plan: base, variantes };
    posturaDemo.reset();
    opcionesEl.hidden = true;
    btnCambiar.setAttribute('aria-expanded', 'false');
    if (variantes) {
      const sugerida = familias[proximoEjercicio++ % familias.length];
      pausaActual.plan = variantes[sugerida];
      elegirEjercicio.replaceChildren(...Object.keys(variantes).map((key) => new Option(familyNames[key], key)));
      elegirEjercicio.value = sugerida;
    }
    pintarPausa();
    window.dispatchEvent(new CustomEvent('pausa:solicitar-pausa'));
    modal.showModal();
    modal.scrollTop = 0;
    actualizarProxima();
  }

  function empezarPausa() {
    if (!enPausa || enCurso) return;
    enCurso = true;
    finCuentaMs = performance.now() + pausaActual.plan.duracionSeg * 1000;
    opcionesEl.hidden = true;
    btnCambiar.setAttribute('aria-expanded', 'false');
    pintarPausa();
    modal.scrollTop = 0;
    tituloEl.focus({ preventScroll: true });
    if (!posturaDemoEl.hidden) posturaDemo.play();
    pintarCuenta();
    cuentaId = setInterval(pintarCuenta, MS_REFRESCO);
  }

  function terminarPausa(resultado) {
    if (!enPausa) return;

    const terminada = pausaActual;
    clearInterval(cuentaId);
    cuentaId = null;
    enPausa = false;
    enCurso = false;
    pausaVencida = false;
    pausaActual = null;
    posturaDemo.reset();

    if (modal.open) modal.close();

    if (resultado === 'pospuesta') {
      pospuestas.push({ tipo: terminada.tipo, segundo: ultimoSeg + SEG_POSPONER });
      pospuestas.sort((a, b) => a.segundo - b.segundo);
    }

    window.dispatchEvent(new CustomEvent('pausa:terminada', {
      detail: {
        resultado,
        titulo: terminada.plan.titulo,
        duracionSeg: terminada.plan.duracionSeg,
      },
    }));
    actualizarProxima();
    window.dispatchEvent(new CustomEvent('pausa:solicitar-reanudar'));
    if (focoAnterior instanceof HTMLElement && !focoAnterior.closest('[inert]')) {
      focoAnterior.focus({ preventScroll: true });
    }
    focoAnterior = null;
  }

  function reiniciar() {
    clearInterval(cuentaId);
    cuentaId = null;
    enPausa = false;
    enCurso = false;
    pausaVencida = false;
    focoAnterior = null;
    pausaActual = null;
    haIniciado = false;
    pospuestas.length = 0;
    siguienteRegularSeg = 0;
    ultimoSeg = 0;
    proximoEjercicio = 0;
    posturaDemo.reset();

    if (modal.open) modal.close();
    actualizarProxima();
  }

  /**
   * Punto único de decisión: abre la pausa que corresponde cuando el tiempo de
   * trabajo alcanza la siguiente marca, tanto al iniciar (0) como durante el ciclo.
   */
  function revisarDisparo(segActual) {
    if (enPausa || segActual < siguienteDisparoSeg() || document.querySelector('dialog[open]')) {
      actualizarProxima();
      return;
    }

    if (pospuestaEsLaSiguiente()) {
      abrirPausa(pospuestas.shift().tipo);
      return;
    }

    // Descarta marcas vencidas acumuladas para evitar avisos consecutivos.
    const marca = Math.floor(segActual / SEG_INTERVALO) * SEG_INTERVALO;
    siguienteRegularSeg = marca + SEG_INTERVALO;
    abrirPausa(pausaPara(marca));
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

  const descartar = () => terminarPausa(enCurso ? 'sinConfirmar' : 'saltada');
  $('btnHacerPausa').addEventListener('click', empezarPausa);
  btnTerminar.addEventListener('click', () => { if (enCurso) terminarPausa('realizada'); });
  btnCerrarX.addEventListener('click', descartar);
  $('btnSaltarPausa').addEventListener('click', descartar);
  $('btnVolverEnfoque').addEventListener('click', descartar);
  btnPosponer.addEventListener('click', () => terminarPausa('pospuesta'));
  btnCambiar.addEventListener('click', () => {
    opcionesEl.hidden = !opcionesEl.hidden;
    btnCambiar.setAttribute('aria-expanded', String(!opcionesEl.hidden));
    if (!opcionesEl.hidden) elegirEjercicio.focus();
  });
  elegirEjercicio.addEventListener('change', () => {
    pausaActual.plan = pausaActual.variantes[elegirEjercicio.value];
    pintarPausa();
  });
  function pintarPreferencias() {
    const conPantalla = campoEntorno.value === 'oficina' || campoEntorno.value === 'remoto';
    $('familiasOpciones').hidden = !conPantalla;
    $('preferenciaSentada').hidden = campoEntorno.value === 'campo';
    btnGuardarFamilias.disabled = conPantalla && !camposFamilia.some(({ checked }) => checked);
    $('familiasEstado').textContent = btnGuardarFamilias.disabled ? 'Elige al menos un tipo de micropausa.' : '';
  }

  $('btnFamilias').addEventListener('click', () => {
    campoEntorno.value = entorno;
    campoSentado.checked = sentado;
    for (const campo of camposFamilia) campo.checked = familias.includes(campo.value);
    pintarPreferencias();
    modalFamilias.showModal();
  });
  familiasForm.addEventListener('change', pintarPreferencias);
  familiasForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const elegidas = camposFamilia.filter(({ checked }) => checked).map(({ value }) => value);
    if (btnGuardarFamilias.disabled || !Object.hasOwn(entornos, campoEntorno.value)) return;
    if (elegidas.length) familias = familiasIniciales.filter((key) => elegidas.includes(key));
    entorno = campoEntorno.value;
    sentado = campoSentado.checked;
    proximoEjercicio = 0;
    try {
      localStorage.setItem(CLAVE_FAMILIAS, JSON.stringify(familias));
      localStorage.setItem(CLAVE_ENTORNO, JSON.stringify({ entorno, sentado }));
    } catch { /* Preferencias disponibles durante esta visita. */ }
    estadoPreferencias.textContent = nombreEntorno();
    actualizarProxima();
    modalFamilias.close();
  });
  $('btnCancelarFamilias').addEventListener('click', () => modalFamilias.close());

  // Escape equivale a terminar la pausa; se evita el cierre nativo para reanudar el cronómetro.
  modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    descartar();
  });

  // Respaldo: si el navegador cierra el diálogo por otra vía, se reanuda el cronómetro.
  modal.addEventListener('close', () => {
    if (!modal.open && enPausa) descartar();
  });

  estadoPreferencias.textContent = nombreEntorno();
  actualizarProxima();
})();
