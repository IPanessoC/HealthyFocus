const ITEMS = [
  { id: 'timer-card', label: 'Cronómetro', icon: '◷' },
  { id: 'summary', label: 'Balance', icon: '▥' },
  { id: 'calendar', label: 'Calendario', icon: '▦' },
  { id: 'about', label: 'Info', icon: 'ⓘ' },
];

export function initMobileNavigation() {
  const nav = document.createElement('nav');
  nav.className = 'mobile-nav';
  nav.setAttribute('aria-label', 'Navegación principal');

  const links = ITEMS.map(({ id, label, icon }) => {
    const link = document.createElement('a');
    link.className = 'mobile-nav__link';
    link.href = `#${id}`;
    link.dataset.target = id;
    const iconElement = document.createElement('span');
    iconElement.className = 'mobile-nav__icon';
    iconElement.setAttribute('aria-hidden', 'true');
    iconElement.textContent = icon;
    const labelElement = document.createElement('span');
    labelElement.textContent = label;
    link.append(iconElement, labelElement);
    return link;
  });
  nav.replaceChildren(...links);
  document.getElementById('appShell').append(nav);

  const setActive = (id) => {
    for (const link of links) {
      if (link.dataset.target === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };

  nav.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-target]');
    if (link) setActive(link.dataset.target);
  });

  if ('IntersectionObserver' in window) {
    const visible = new Map();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
        else visible.delete(entry.target.id);
      }
      const current = [...visible].sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0];
      if (current) setActive(current[0]);
    }, { rootMargin: '-15% 0px -68% 0px', threshold: 0 });

    for (const { id } of ITEMS) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
  }

  setActive(ITEMS[0].id);
}
