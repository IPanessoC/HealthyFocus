const illustration = new URL('../assets/trazo-cambio-de-posicion.jpg', import.meta.url).href;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function createPostureDemo(container) {
  const start = new Image(887, 887);
  start.src = illustration;
  start.alt = 'Trazo se inclina levemente hacia el teclado, con los pies apoyados.';

  const end = new Image(887, 887);
  end.src = illustration;
  end.alt = 'Trazo se apoya en el respaldo, descansa las manos sobre los muslos y baja los hombros.';
  end.hidden = true;
  container.replaceChildren(start, end);

  let animation;

  function reset() {
    animation?.cancel();
    end.hidden = true;
    start.removeAttribute('aria-hidden');
  }

  function play({ delay = 0 } = {}) {
    reset();
    end.hidden = false;
    start.setAttribute('aria-hidden', 'true');
    if (!reducedMotion.matches) {
      animation = end.animate([{ opacity: 0 }, { opacity: 1 }], {
        delay,
        duration: 450,
        easing: 'step-end',
        fill: 'backwards',
      });
    }
  }

  return { play, reset };
}
