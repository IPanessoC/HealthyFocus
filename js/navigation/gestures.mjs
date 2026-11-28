const SWIPE_THRESHOLD = 48;
const EXCLUDED_TARGETS = 'button, a, input, select, textarea, summary, dialog, .calendar-scroll';

export function bindHorizontalSwipe(viewport, onSwipe) {
  let start = null;

  viewport.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.pointerType === 'mouse') return;
    if (event.target instanceof Element && event.target.closest(EXCLUDED_TARGETS)) return;
    start = { x: event.clientX, y: event.clientY, pointerId: event.pointerId, dragging: false };
    viewport.setPointerCapture(event.pointerId);
  });

  viewport.addEventListener('pointermove', (event) => {
    if (!start || event.pointerId !== start.pointerId) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (!start.dragging && Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 8) return;
    if (!start.dragging && Math.abs(deltaY) >= Math.abs(deltaX)) {
      start = null;
      return;
    }
    start.dragging = true;
    onSwipe.drag(deltaX);
  });

  viewport.addEventListener('pointerup', (event) => {
    if (!start || event.pointerId !== start.pointerId) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (start.dragging) {
      const direction = Math.abs(deltaX) >= SWIPE_THRESHOLD && Math.abs(deltaX) > Math.abs(deltaY) * 1.25
        ? (deltaX < 0 ? 1 : -1)
        : 0;
      onSwipe.end(direction);
    }
    start = null;
  });

  viewport.addEventListener('pointercancel', () => {
    if (start?.dragging) onSwipe.end(0);
    start = null;
  });
}
