import { gsap } from 'gsap';

const MOBILE_QUERY = '(max-width: 760px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function createPageAnimator({ viewport, track, pages }) {
  const mobileQuery = window.matchMedia(MOBILE_QUERY);
  const reducedMotionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  const step = 100 / pages.length;
  let activeIndex = 0;

  function sync(index = activeIndex) {
    activeIndex = index;
    gsap.killTweensOf([viewport, track]);
    if (!mobileQuery.matches) {
      gsap.set(track, { clearProps: 'transform' });
      viewport.style.removeProperty('height');
      return;
    }
    gsap.set(track, { xPercent: -(index * step) });
    gsap.set(viewport, { height: pages[index].offsetHeight });
  }

  function navigate(index) {
    activeIndex = index;
    if (!mobileQuery.matches) return;

    const duration = reducedMotionQuery.matches ? 0 : 0.28;
    gsap.to(track, {
      xPercent: -(index * step),
      duration,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(viewport, {
      height: pages[index].offsetHeight,
      duration,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  function drag(deltaX) {
    if (!mobileQuery.matches || gsap.isTweening(track) || viewport.clientWidth === 0) return;
    const minimum = -(pages.length - 1) * step;
    const proposed = -(activeIndex * step) + (deltaX / viewport.clientWidth) * step;
    const resisted = proposed > 0
      ? proposed * 0.25
      : proposed < minimum
        ? minimum + ((proposed - minimum) * 0.25)
        : proposed;
    gsap.set(track, { xPercent: resisted });
  }

  const syncToActive = () => sync(activeIndex);
  mobileQuery.addEventListener('change', syncToActive);
  window.addEventListener('resize', syncToActive);

  const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(() => {
    if (mobileQuery.matches && !gsap.isTweening(viewport)) {
      gsap.to(viewport, {
        height: pages[activeIndex].offsetHeight,
        duration: reducedMotionQuery.matches ? 0 : 0.2,
        ease: 'power1.out',
        overwrite: 'auto',
      });
    }
  }) : null;
  pages.forEach((page) => resizeObserver?.observe(page));

  viewport.classList.add('is-swipeable');
  return { drag, navigate, sync };
}
