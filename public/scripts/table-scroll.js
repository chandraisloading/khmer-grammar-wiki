(() => {
  const MIN_THUMB_PX = 32;
  const OVERFLOW_EPSILON = 2;
  const updaters = new WeakMap();

  function initTableScroll(container) {
    const existingUpdate = updaters.get(container);
    if (existingUpdate) {
      existingUpdate();
      return;
    }

    const wrap = container.querySelector('.kgw-table-wrap');
    const table = wrap ? wrap.querySelector(':scope > table') : null;
    const scrollbar = container.querySelector('.kgw-table-scrollbar');
    const track = container.querySelector('.kgw-table-scrollbar__track');
    const thumb = container.querySelector('.kgw-table-scrollbar__thumb');

    if (!wrap || !table || !scrollbar || !track || !thumb) return;

    container.setAttribute('data-scroll-ready', 'true');

    let rafId = 0;

    function update() {
      rafId = 0;
      const clientWidth = wrap.clientWidth;
      const scrollWidth = wrap.scrollWidth;
      const maxScroll = scrollWidth - clientWidth;
      const isScrollable = maxScroll > OVERFLOW_EPSILON;

      container.setAttribute('data-scrollable', isScrollable ? 'true' : 'false');

      if (!isScrollable) {
        container.setAttribute('data-can-scroll-left', 'false');
        container.setAttribute('data-can-scroll-right', 'false');
        wrap.removeAttribute('tabindex');
        return;
      }

      if (!wrap.hasAttribute('tabindex')) {
        wrap.setAttribute('tabindex', '0');
      }

      const scrollLeft = wrap.scrollLeft;
      container.setAttribute(
        'data-can-scroll-left',
        scrollLeft > OVERFLOW_EPSILON ? 'true' : 'false'
      );
      container.setAttribute(
        'data-can-scroll-right',
        scrollLeft < maxScroll - OVERFLOW_EPSILON ? 'true' : 'false'
      );

      const trackWidth = track.clientWidth;
      if (trackWidth <= 0) return;

      const ratio = clientWidth / scrollWidth;
      const thumbWidth = Math.min(
        trackWidth,
        Math.max(MIN_THUMB_PX, Math.round(trackWidth * ratio))
      );
      const maxThumbOffset = trackWidth - thumbWidth;
      const scrollProgress = maxScroll > 0 ? scrollLeft / maxScroll : 0;
      const thumbOffset = Math.max(
        0,
        Math.min(maxThumbOffset, scrollProgress * maxThumbOffset)
      );

      thumb.style.width = `${thumbWidth}px`;
      thumb.style.transform = `translateX(${thumbOffset}px)`;
    }

    function scheduleUpdate() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    }

    wrap.addEventListener('scroll', scheduleUpdate, { passive: true });

    // Interactive scrollbar: click track or drag thumb
    let dragging = false;
    let dragStartX = 0;
    let dragStartScrollLeft = 0;

    function scrollToTrackClientX(clientX) {
      const rect = track.getBoundingClientRect();
      const trackWidth = rect.width;
      const thumbWidth = thumb.offsetWidth;
      const maxThumbOffset = trackWidth - thumbWidth;
      const maxScroll = wrap.scrollWidth - wrap.clientWidth;
      if (maxThumbOffset <= 0 || maxScroll <= 0) return;

      const targetThumbLeft = clientX - rect.left - thumbWidth / 2;
      const progress = Math.max(0, Math.min(1, targetThumbLeft / maxThumbOffset));
      wrap.scrollLeft = progress * maxScroll;
    }

    scrollbar.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      if (container.getAttribute('data-scrollable') !== 'true') return;

      event.preventDefault();
      dragging = true;
      container.setAttribute('data-dragging', 'true');

      if (event.target !== thumb) {
        scrollToTrackClientX(event.clientX);
      }

      dragStartX = event.clientX;
      dragStartScrollLeft = wrap.scrollLeft;

      if (typeof scrollbar.setPointerCapture === 'function') {
        scrollbar.setPointerCapture(event.pointerId);
      }
    });

    scrollbar.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const trackWidth = track.clientWidth;
      const thumbWidth = thumb.offsetWidth;
      const maxThumbOffset = trackWidth - thumbWidth;
      const maxScroll = wrap.scrollWidth - wrap.clientWidth;
      if (maxThumbOffset <= 0 || maxScroll <= 0) return;

      const deltaX = event.clientX - dragStartX;
      const scrollDelta = (deltaX / maxThumbOffset) * maxScroll;
      wrap.scrollLeft = Math.max(0, Math.min(maxScroll, dragStartScrollLeft + scrollDelta));
    });

    function endDrag(event) {
      if (!dragging) return;
      dragging = false;
      container.removeAttribute('data-dragging');
      if (
        event &&
        typeof scrollbar.hasPointerCapture === 'function' &&
        scrollbar.hasPointerCapture(event.pointerId)
      ) {
        scrollbar.releasePointerCapture(event.pointerId);
      }
    }

    scrollbar.addEventListener('pointerup', endDrag);
    scrollbar.addEventListener('pointercancel', endDrag);

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(scheduleUpdate);
      ro.observe(wrap);
      ro.observe(table);
    } else {
      window.addEventListener('resize', scheduleUpdate, { passive: true });
    }

    updaters.set(container, scheduleUpdate);
    update();
  }

  function initAll() {
    document.querySelectorAll('.kgw-table-scroll').forEach(initTableScroll);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll, { once: true });
  } else {
    initAll();
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(initAll);
  }

  document.addEventListener('astro:page-load', initAll);
})();
