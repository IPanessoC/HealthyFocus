import '../css/styles.css';
import './pausas.js';
import './main.js';
import { initDaily } from './daily/controller.mjs?v=3';
import { initNavigation } from './navigation.mjs';

initDaily();
initNavigation();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // El funcionamiento normal continúa si el navegador no permite el registro.
    });
  });
}
