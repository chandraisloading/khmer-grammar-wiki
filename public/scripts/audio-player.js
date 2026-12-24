(() => {
  let currentAudio = null;
  let activeButton = null;

  function resetButton(btn) {
    if (!btn) return;
    btn.setAttribute('aria-pressed', 'false');
    if (!btn.hasAttribute('data-icon-style')) {
      const icon = btn.querySelector('.audio-play-btn__icon');
      if (icon) icon.textContent = '▶';
    }
  }

  function stopCurrent(container) {
    if (container && activeButton && !container.contains(activeButton)) {
      return;
    }
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
    resetButton(activeButton);
    activeButton = null;
  }

  window.kgwStopAudio = stopCurrent;

  document.addEventListener('click', (event) => {
    const button = event.target.closest('.audio-play-btn');
    if (!button || button.disabled) return;

    const selection = window.getSelection?.();
    if (
      selection &&
      selection.toString().trim().length > 0 &&
      selection.anchorNode &&
      button.contains(selection.anchorNode)
    ) {
      return;
    }

    const src = button.getAttribute('data-audio-src');
    if (!src) return;

    if (activeButton === button && currentAudio && !currentAudio.paused) {
      stopCurrent();
      return;
    }

    stopCurrent();

    const audio = new Audio(src);
    currentAudio = audio;
    activeButton = button;

    button.setAttribute('aria-pressed', 'true');
    if (!button.hasAttribute('data-icon-style')) {
      const icon = button.querySelector('.audio-play-btn__icon');
      if (icon) icon.textContent = '■';
    }

    audio.addEventListener('ended', () => {
      if (activeButton === button) stopCurrent();
    });

    audio.addEventListener('error', () => {
      if (activeButton === button) stopCurrent();
    });

    audio.play().catch(() => {
      if (activeButton === button) stopCurrent();
    });
  });
})();
