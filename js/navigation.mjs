import { createPageAnimator } from './navigation/animations.mjs';
import { bindHorizontalSwipe } from './navigation/gestures.mjs';

const PAGES = [
  { id: 'focusPage', label: 'Cronómetro', icon: '◷' },
  { id: 'balancePage', label: 'Balance', icon: '▥' },
  { id: 'calendarPage', label: 'Calendario', icon: '▦' },
  { id: 'aboutPage', label: 'Info', icon: 'ⓘ' },
];

export function initNavigation() {
  const nav = document.createElement('nav');
  nav.className = 'app-navigation';
  nav.setAttribute('aria-label', 'Navegación principal');
  nav.setAttribute('role', 'tablist');
  nav.setAttribute('aria-orientation', 'horizontal');

  const tabs = PAGES.map(({ id, label, icon }, index) => {
    const tab = document.createElement('button');
    tab.className = 'app-navigation__tab';
    tab.type = 'button';
    tab.id = `tab-${id}`;
    tab.dataset.index = String(index);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', id);
    tab.setAttribute('aria-label', label);

    const iconElement = document.createElement('span');
    iconElement.className = 'app-navigation__icon';
    iconElement.setAttribute('aria-hidden', 'true');
    iconElement.textContent = icon;
    const labelElement = document.createElement('span');
    labelElement.className = 'app-navigation__label';
    labelElement.textContent = label;
    tab.append(iconElement, labelElement);
    return tab;
  });
  nav.replaceChildren(...tabs);
  document.querySelector('.nav').after(nav);

  const viewport = document.getElementById('screenViewport');
  const track = document.getElementById('screenTrack');
  const pages = PAGES.map(({ id }) => document.getElementById(id));
  const animator = createPageAnimator({ viewport, track, pages });
  let activeIndex = 0;

  function activate(index, { updateHash = true, focusTab = false } = {}) {
    const nextIndex = Math.max(0, Math.min(PAGES.length - 1, index));
    const nextPage = pages[nextIndex];
    if (!nextPage) return;
    if (nextIndex === activeIndex) {
      animator.navigate(activeIndex);
      return;
    }

    activeIndex = nextIndex;
    tabs.forEach((tab, tabIndex) => {
      const active = tabIndex === activeIndex;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    pages.forEach((page, pageIndex) => {
      const active = pageIndex === activeIndex;
      page.inert = !active;
      page.setAttribute('aria-hidden', String(!active));
    });

    if (updateHash) history.replaceState(null, '', `#${nextPage.id}`);
    if (focusTab) tabs[activeIndex].focus({ preventScroll: true });
    window.scrollTo(0, 0);
    animator.navigate(activeIndex);
  }

  const initialPage = PAGES.findIndex(({ id }) => id === location.hash.slice(1));
  activeIndex = initialPage >= 0 ? initialPage : 0;
  tabs.forEach((tab, tabIndex) => {
    const active = tabIndex === activeIndex;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  pages.forEach((page, pageIndex) => {
    const active = pageIndex === activeIndex;
    page.inert = !active;
    page.setAttribute('aria-hidden', String(!active));
  });
  animator.sync(activeIndex);

  nav.addEventListener('click', (event) => {
    const tab = event.target.closest('button[data-index]');
    if (tab) activate(Number(tab.dataset.index), { focusTab: true });
  });
  nav.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? PAGES.length - 1
        : (activeIndex + (event.key === 'ArrowRight' ? 1 : -1) + PAGES.length) % PAGES.length;
    activate(next, { focusTab: true });
  });

  bindHorizontalSwipe(viewport, {
    drag: animator.drag,
    end: (direction) => {
      if (direction === 0) animator.navigate(activeIndex);
      else activate(activeIndex + direction);
    },
  });
  window.addEventListener('hashchange', () => {
    const index = PAGES.findIndex(({ id }) => id === location.hash.slice(1));
    if (index >= 0) activate(index, { updateHash: false });
  });
}
