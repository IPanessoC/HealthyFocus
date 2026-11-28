import { gsap } from 'gsap';

const MOBILE_QUERY = '(max-width: 760px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function createPageAnimator({ viewport, track, pages }) {
  const mobileQuery = window.matchMedia(MOBILE_QUERY);
  const reducedMotionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  let activeIndex = 0;

  function setCubeDepth() {
    track.style.setProperty('--cube-depth', `${viewport.clientWidth / 2}px`);
  }

  function sync(index = activeIndex) {
    activeIndex = index;
    gsap.killTweensOf([viewport, track]);
    if (mobileQuery.matches) {
      gsap.set(track, {
        xPercent: -(index * (100 / pages.length)),
        rotationY: 0,
        force3D: true,
      });
    } else {
      setCubeDepth();
      gsap.set(track, {
        xPercent: 0,
        rotationY: -index * 90,
        force3D: true,
      });
    }
    gsap.set(viewport, { height: pages[index].scrollHeight });
  }

  function navigate(index) {
    activeIndex = index;
    const duration = reducedMotionQuery.matches ? 0 : (mobileQuery.matches ? 0.52 : 0.82);
    if (!mobileQuery.matches) setCubeDepth();

    gsap.to(track, {
      xPercent: mobileQuery.matches ? -(index * (100 / pages.length)) : 0,
      rotationY: mobileQuery.matches ? 0 : -index * 90,
      duration,
      ease: mobileQuery.matches ? 'power3.inOut' : 'power2.inOut',
      overwrite: 'auto',
    });
    gsap.to(viewport, {
      height: pages[index].scrollHeight,
      duration,
      ease: 'power2.inOut',
      overwrite: 'auto',
    });
  }

  function drag(deltaX) {
    if (!mobileQuery.matches || gsap.isTweening(track) || viewport.clientWidth === 0) return;
    const step = 100 / pages.length;
    const minimum = -(pages.length - 1) * step;
    const proposed = -(activeIndex * step) + (deltaX / viewport.clientWidth) * step;
    const resisted = proposed > 0
      ? proposed * 0.25
      : proposed < minimum
        ? minimum + ((proposed - minimum) * 0.25)
        : proposed;
    gsap.set(track, { xPercent: resisted, force3D: true });
  }

  const syncToActive = () => sync(activeIndex);
  mobileQuery.addEventListener('change', syncToActive);
  window.addEventListener('resize', syncToActive);

  const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(() => {
    if (!gsap.isTweening(viewport)) {
      gsap.to(viewport, {
        height: pages[activeIndex].scrollHeight,
        duration: reducedMotionQuery.matches ? 0 : 0.2,
        ease: 'power1.out',
        overwrite: 'auto',
      });
    }
  }) : null;
  resizeObserver?.observe(viewport);
  pages.forEach((page) => resizeObserver?.observe(page));

  sync(0);
  return { drag, navigate, sync };
}
