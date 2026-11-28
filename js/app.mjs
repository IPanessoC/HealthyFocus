import './pausas.js';
import './main.js';
import { initDaily } from './daily/controller.mjs?v=3';
import { initMobileNavigation } from './navigation.mjs';

initDaily();
initMobileNavigation();
