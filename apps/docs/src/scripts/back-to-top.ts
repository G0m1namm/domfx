const button = document.querySelector<HTMLAnchorElement>('[data-back-to-top]');
const title = document.querySelector<HTMLElement>('#_top');
if (button && title) {
  button.dataset.enhanced = '';
  title.tabIndex = -1;
  // A preview's Dock and its open panel can scroll under the fixed button on narrow pages.
  const docks = document.querySelectorAll<HTMLElement>('.control-box-dock, [data-box-panel]');
  const overlaps = (a: DOMRect, b: DOMRect) =>
    b.width > 0 &&
    b.height > 0 &&
    a.left < b.right &&
    b.left < a.right &&
    a.top < b.bottom &&
    b.top < a.bottom;
  const coversDock = () => {
    const box = button.getBoundingClientRect();
    return [...docks].some((dock) => overlaps(box, dock.getBoundingClientRect()));
  };
  let frame = 0;
  const update = () => {
    frame = 0;
    button.toggleAttribute('data-visible', scrollY > innerHeight && !coversDock());
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(update);
  };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  if (docks.length) {
    // Opening a panel or changing its view resizes it without scrolling.
    for (const type of ['click', 'keyup', 'transitionend']) {
      addEventListener(type, schedule);
    }
  }
  button.addEventListener('click', (event) => {
    event.preventDefault();
    scrollTo({
      top: 0,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
    title.focus({ preventScroll: true });
  });
  update();
}
