import assert from 'node:assert/strict';
import test from 'node:test';
import { crearPausa, entornos } from './pause-plans.mjs';

test('cada rutina y variante llena el tiempo anunciado por su aviso', () => {
  const duracionActiva = { oficina: 300, remoto: 420, exterior: 600, campo: 300 };
  for (const entorno of Object.keys(entornos)) {
    const duraciones = { postura: 30, micro1: 60, micro2: 120, activa: duracionActiva[entorno], larga: 600 };
    for (const sentado of [false, true]) {
      for (const [tipo, segundos] of Object.entries(duraciones)) {
        const base = crearPausa(tipo, entorno, sentado);
        for (const plan of [base, ...Object.values(base.variantes ?? {})]) {
          assert.equal(plan.duracionSeg, segundos, `${entorno}/${tipo}/${sentado}`);
          assert.equal(plan.bloques.reduce((total, bloque) => total + bloque.segundos, 0), segundos);
          assert.ok(plan.bloques.every(({ segundos, titulo, instruccion }) => segundos > 0 && titulo && instruccion));
        }
      }
    }
  }
});

test('las variantes sentadas y de descarga evitan indicar caminata o ejercicios de pie', () => {
  const ejerciciosDePie = /caminata|sentarse y levantarse|en pared|pasos laterales|elevación de talones/i;
  for (const entorno of Object.keys(entornos)) {
    for (const tipo of ['micro1', 'micro2', 'activa', 'larga']) {
      const plan = crearPausa(tipo, entorno, entorno !== 'campo');
      for (const opcion of [plan, ...Object.values(plan.variantes ?? {})]) {
        assert.ok(opcion.bloques.every(({ titulo }) => !ejerciciosDePie.test(titulo)));
      }
    }
  }
});
