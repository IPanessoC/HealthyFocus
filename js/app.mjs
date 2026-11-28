import '../css/styles.css';
import './pausas.js';
import './main.js';
import { initDaily } from './daily/controller.mjs?v=3';
import { initNavigation } from './navigation.mjs';

initDaily();
initNavigation();
