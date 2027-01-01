(() => {
  const VALID_MODES = new Set(['careful', 'casual']);

  const CASUAL_AUDIO_TITLE = 'Audio is currently available in Careful mode only';
  const CASUAL_AUDIO_NOTE = 'Casual mode audio still in development';

  function ensureCasualNote(block) {
    let casualNote = block.querySelector('.kgw-pron-casual-note');
    if (!casualNote) {
      const toolbar = block.querySelector('.kgw-pron-toolbar');
      if (toolbar) {
        casualNote = document.createElement('span');
        casualNote.className = 'kgw-pron-casual-note';
        toolbar.appendChild(casualNote);
      }
    }
    if (casualNote) {
      casualNote.hidden = false;
      casualNote.removeAttribute('hidden');
      casualNote.textContent = CASUAL_AUDIO_NOTE;
    }
    return casualNote;
  }

  function initCasualNotes() {
    document.querySelectorAll('.kgw-pron-block').forEach(ensureCasualNote);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCasualNotes);
  } else {
    initCasualNotes();
  }

  function applyMode(block, mode) {
    block.setAttribute('data-pron-mode', mode);
    const buttons = block.querySelectorAll('.kgw-pron-btn');
    buttons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-pron-value') === mode;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });

    const carefulAudioButtons = block.querySelectorAll('.audio-play-btn[data-careful-only="true"]');
    ensureCasualNote(block);

    if (mode === 'casual') {
      if (typeof window.kgwStopAudio === 'function') {
        window.kgwStopAudio(block);
      }
      carefulAudioButtons.forEach((btn) => {
        btn.disabled = true;
        btn.setAttribute('title', CASUAL_AUDIO_TITLE);
        btn.setAttribute('aria-label', CASUAL_AUDIO_TITLE);
      });
    } else {
      carefulAudioButtons.forEach((btn) => {
        btn.disabled = false;
        btn.removeAttribute('title');
        btn.setAttribute('aria-label', 'Play careful pronunciation');
      });
    }
  }

  function setExpanded(help, expanded) {
    const btn = help.querySelector('.kgw-pron-help__btn');
    if (btn) btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }

  function closeAllHelp(except, dismissHoverFocus = false) {
    document.querySelectorAll('.kgw-pron-help').forEach((el) => {
      if (el === except) return;
      const isOpen = el.getAttribute('data-open') === 'true';
      const isActive = dismissHoverFocus && (el.matches(':hover') || el.matches(':focus-within'));
      if (isOpen) {
        el.removeAttribute('data-open');
      }
      if (isActive) {
        el.setAttribute('data-dismissed', 'true');
      }
      if (isOpen || isActive) {
        setExpanded(el, false);
      }
    });
  }

  document.addEventListener('click', (event) => {
    const helpBtn = event.target.closest('.kgw-pron-help__btn');
    if (helpBtn) {
      const help = helpBtn.closest('.kgw-pron-help');
      if (!help) return;
      const isOpen = help.getAttribute('data-open') === 'true';
      closeAllHelp(help);
      help.removeAttribute('data-dismissed');
      if (isOpen) {
        help.removeAttribute('data-open');
        setExpanded(help, false);
      } else {
        help.setAttribute('data-open', 'true');
        setExpanded(help, true);
      }
      return;
    }

    if (!event.target.closest('.kgw-pron-help')) {
      closeAllHelp();
    }

    const button = event.target.closest('.kgw-pron-btn');
    if (!button) return;

    const block = button.closest('.kgw-pron-block');
    if (!block) return;

    const mode = button.getAttribute('data-pron-value');
    if (!mode || !VALID_MODES.has(mode)) return;

    applyMode(block, mode);
  });

  document.addEventListener('pointerover', (event) => {
    const help = event.target.closest('.kgw-pron-help');
    if (help && help.getAttribute('data-dismissed') !== 'true') {
      setExpanded(help, true);
    }
  });

  document.addEventListener('pointerout', (event) => {
    const help = event.target.closest('.kgw-pron-help');
    if (!help) return;
    if (event.relatedTarget && help.contains(event.relatedTarget)) return;
    help.removeAttribute('data-dismissed');
    if (help.getAttribute('data-open') !== 'true' && !help.matches(':focus-within')) {
      setExpanded(help, false);
    }
  });

  document.addEventListener('focusin', (event) => {
    const help = event.target.closest('.kgw-pron-help');
    if (help && help.getAttribute('data-dismissed') !== 'true') {
      setExpanded(help, true);
    }
  });

  document.addEventListener('focusout', (event) => {
    const help = event.target.closest('.kgw-pron-help');
    if (!help) return;
    if (event.relatedTarget && help.contains(event.relatedTarget)) return;
    help.removeAttribute('data-dismissed');
    if (help.getAttribute('data-open') !== 'true' && !help.matches(':hover')) {
      setExpanded(help, false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAllHelp(null, true);
    }
  });
})();
