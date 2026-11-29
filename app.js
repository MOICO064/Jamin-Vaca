/**
 * ============================================================================
 * INVITACIÓN DE GRADUACIÓN · EDICIÓN BARÇA VINTAGE DE LUJO
 * Lógica del Carrusel (Sin Scroll), Tapa 100% Pantalla & Viva La Vida
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initDeviceClock();
  initCoverSystem();
  initCarouselSystem();
  initVivaLaVidaMusic();
  initFontSwitcher();
  initPhotoUploader();
  initCountdownTimer();
  initPanelControls();
});

/* ==========================================================================
   1. RELOJ EN TIEMPO REAL DEL DISPOSITIVO
   ========================================================================== */
function initDeviceClock() {
  const clockEl = document.getElementById('deviceTime');
  if (!clockEl) return;

  function update() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    clockEl.textContent = `${h}:${m}`;
  }
  update();
  setInterval(update, 10000);
}

/* ==========================================================================
   2. SISTEMA DE LA TAPA (COVER) 100% PANTALLA
   ========================================================================== */
let isCoverOpened = false;
window.isCoverOpened = false;

function initCoverSystem() {
  const coverEl = document.getElementById('invitationCover');
  const btnOpen = document.getElementById('btnOpenCover');
  const btnReturn = document.getElementById('btnReturnCover');
  const btnToggleCover = document.getElementById('btnToggleCover');
  const lblCoverAction = document.getElementById('lblCoverAction');

  function openCover() {
    if (isCoverOpened) return;
    isCoverOpened = true;
    window.isCoverOpened = true;

    // Disparar apertura física en GPU inmediatamente
    coverEl.classList.add('cover-opened');
    if (lblCoverAction) lblCoverAction.textContent = 'Ver Tapa';

    // Iniciar temporizador de auto-avance por inactividad (10 seg)
    window.resetAutoAdvanceTimer?.();

    // Iniciar audio nativo tras un leve retardo para que el primer frame 3D no sufra tirones
    setTimeout(() => {
      if (window.isCoverOpened && window.vivaMusic && !window.vivaMusic.isPlaying) {
        window.vivaMusic.play();
      }
    }, 60);

    // Ocultar del árbol de renderizado al terminar la animación (800ms) para liberar memoria GPU
    setTimeout(() => {
      if (isCoverOpened) {
        coverEl.style.display = 'none';
      }
    }, 800);
  }

  function closeToCover() {
    if (!isCoverOpened) return;
    isCoverOpened = false;
    window.isCoverOpened = false;

    // Pausar música inmediatamente si no se está en la pantalla de la invitación
    if (window.vivaMusic && window.vivaMusic.isPlaying) {
      window.vivaMusic.stop();
    }

    // Detener temporizador de auto-avance al cerrar tapas
    window.stopAutoAdvanceTimer?.();

    coverEl.style.display = 'block';
    // Forzar reflow para reiniciar animación suave
    void coverEl.offsetHeight;

    coverEl.classList.remove('cover-opened');
    if (lblCoverAction) lblCoverAction.textContent = 'Ver Carrusel';
  }

  if (btnOpen) btnOpen.addEventListener('click', openCover);
  if (btnReturn) btnReturn.addEventListener('click', closeToCover);

  if (btnToggleCover) {
    btnToggleCover.addEventListener('click', () => {
      if (isCoverOpened) {
        closeToCover();
      } else {
        openCover();
      }
    });
  }

  window.openCover = openCover;
  window.closeToCover = closeToCover;
}

/* ==========================================================================
   3. SISTEMA DE CARRUSEL VERTICAL (SIN SCROLL / STORY SLIDES)
   ========================================================================== */
let currentSlideIndex = 0;
const totalSlides = 4;

function initCarouselSystem() {
  const track = document.getElementById('carouselTrack');
  const dots = document.querySelectorAll('#carouselDots .dot');
  const storyBars = document.querySelectorAll('#storyProgressBars .story-bar');
  const btnPrev = document.getElementById('btnPrevSlide');
  const btnNext = document.getElementById('btnNextSlide');
  const touchPrev = document.getElementById('touchPrev');
  const touchNext = document.getElementById('touchNext');
  const viewport = document.getElementById('invitationViewport');

  function goToSlide(index) {
    if (index < 0) index = 0;
    if (index >= totalSlides) index = totalSlides - 1;
    currentSlideIndex = index;

    // Desplazar pista VERTICALMENTE
    if (track) {
      track.style.transform = `translateY(-${currentSlideIndex * 100}%)`;
    }

    // Actualizar barras de progreso estilo Historias
    storyBars.forEach((bar, idx) => {
      const fill = bar.querySelector('.bar-fill');
      if (idx < currentSlideIndex) {
        bar.classList.add('active');
        if (fill) fill.style.width = '100%';
      } else if (idx === currentSlideIndex) {
        bar.classList.add('active');
        if (fill) fill.style.width = '100%';
      } else {
        bar.classList.remove('active');
        if (fill) fill.style.width = '0%';
      }
    });

    // Actualizar puntos inferiores
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlideIndex);
    });

    // Reiniciar temporizador de inactividad (si ya es la última pantalla se detiene automáticamente)
    resetAutoAdvanceTimer();
  }

  function nextSlide() {
    if (currentSlideIndex < totalSlides - 1) {
      goToSlide(currentSlideIndex + 1);
    }
  }

  function prevSlide() {
    if (currentSlideIndex > 0) {
      goToSlide(currentSlideIndex - 1);
    }
  }

  // Botones flecha vertical (Arriba = anterior, Abajo = siguiente)
  if (btnNext) btnNext.addEventListener('click', (e) => { e.stopPropagation(); nextSlide(); });
  if (btnPrev) btnPrev.addEventListener('click', (e) => { e.stopPropagation(); prevSlide(); });

  // Zonas táctiles verticales (Tap superior = anterior, Tap inferior = siguiente)
  if (touchNext) touchNext.addEventListener('click', nextSlide);
  if (touchPrev) touchPrev.addEventListener('click', prevSlide);

  // Click en dots
  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(dot.getAttribute('data-index'), 10);
      goToSlide(idx);
    });
  });

  // Gestos táctiles Swipe Vertical (deslizar hacia arriba / abajo)
  let touchStartY = 0;
  let touchEndY = 0;

  if (viewport) {
    viewport.addEventListener('touchstart', (e) => {
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      touchEndY = e.changedTouches[0].screenY;
      handleVerticalSwipe();
    }, { passive: true });
  }

  function handleVerticalSwipe() {
    const swipeThreshold = 35;
    const diff = touchEndY - touchStartY;
    if (Math.abs(diff) > swipeThreshold) {
      if (diff < 0) {
        // Deslizó hacia ARRIBA -> Siguiente pantalla
        nextSlide();
      } else {
        // Deslizó hacia ABAJO -> Pantalla anterior
        prevSlide();
      }
    }
  }

  // Soporte de rueda de ratón (Wheel Vertical para escritorio)
  let wheelBlocked = false;
  if (viewport) {
    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (wheelBlocked) return;
      wheelBlocked = true;
      setTimeout(() => { wheelBlocked = false; }, 320);

      if (e.deltaY > 15) {
        nextSlide();
      } else if (e.deltaY < -15) {
        prevSlide();
      }
    }, { passive: false });
  }

  // Navegación con teclado (Flechas Arriba/Abajo, Espacio, PageUp/Down)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' || e.key === 'ArrowRight') {
      nextSlide();
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'ArrowLeft') {
      prevSlide();
    } else if (e.key === 'Escape') {
      window.closeToCover?.();
    }
  });

  // ========================================================================
  // SISTEMA DE AUTO-AVANCE INTELIGENTE POR INACTIVIDAD (10 SEGUNDOS)
  // Pensado para personas mayores: si no mueven la pantalla durante 10s,
  // avanza automáticamente de diapositiva hasta llegar al final (sin repetir).
  // ========================================================================
  let autoAdvanceTimer = null;
  const IDLE_ADVANCE_MS = 10000; // 10 segundos de espera sin interacción

  function resetAutoAdvanceTimer() {
    stopAutoAdvanceTimer();

    // Solo corre si la tapa está abierta y NO estamos en la última pantalla (Confirmación)
    if (!window.isCoverOpened || currentSlideIndex >= totalSlides - 1) {
      return;
    }

    autoAdvanceTimer = setTimeout(() => {
      // Verificar de nuevo que siga abierta y no hayamos llegado al final
      if (window.isCoverOpened && currentSlideIndex < totalSlides - 1) {
        goToSlide(currentSlideIndex + 1);
      }
    }, IDLE_ADVANCE_MS);
  }

  function stopAutoAdvanceTimer() {
    if (autoAdvanceTimer) {
      clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
  }

  // Cualquier interacción del usuario reinicia la cuenta regresiva de 10 segundos
  const activityEvents = ['touchstart', 'touchmove', 'touchend', 'pointerdown', 'mousedown', 'wheel', 'keydown'];
  activityEvents.forEach(evtName => {
    window.addEventListener(evtName, () => {
      if (window.isCoverOpened && currentSlideIndex < totalSlides - 1) {
        resetAutoAdvanceTimer();
      }
    }, { passive: true });
  });

  window.resetAutoAdvanceTimer = resetAutoAdvanceTimer;
  window.stopAutoAdvanceTimer = stopAutoAdvanceTimer;

  window.goToSlide = goToSlide;
  window.nextSlide = nextSlide;
  window.prevSlide = prevSlide;
}

/* ==========================================================================
   4. MÚSICA OFICIAL: COLDPLAY - VIVA LA VIDA (AUDIO NATIVO POR HARDWARE)
   Decodificación nativa de ultra bajo consumo, sin sintetizadores ni calentamiento
   ========================================================================== */
function initVivaLaVidaMusic() {
  const nativeAudio = document.getElementById('vivaAudio');
  const floatingBtn = document.getElementById('floatingMusicBtn');
  const panelBtn = document.getElementById('btnMusicToggle');
  let isPlaying = false;

  function updateUI(active) {
    isPlaying = active;
    const playIcon = document.getElementById('musicPlayIcon');
    const lbl = document.getElementById('lblMusicAction');

    if (floatingBtn) floatingBtn.classList.toggle('playing', active);
    if (playIcon) {
      playIcon.className = active ? 'fa-solid fa-pause' : 'fa-solid fa-play';
    }
    if (panelBtn) {
      panelBtn.classList.toggle('playing', active);
      if (lbl) lbl.textContent = active ? 'Pausar Himno' : 'Reproducir Himno';
    }
  }

  function playMusic() {
    if (!nativeAudio) return;
    nativeAudio.play().then(() => {
      updateUI(true);
    }).catch(() => {
      updateUI(false);
    });
  }

  function stopMusic() {
    if (!nativeAudio) return;
    nativeAudio.pause();
    updateUI(false);
  }

  function toggleMusic() {
    if (!nativeAudio) return;
    if (nativeAudio.paused) {
      playMusic();
    } else {
      stopMusic();
    }
  }

  if (nativeAudio) {
    nativeAudio.addEventListener('play', () => updateUI(true));
    nativeAudio.addEventListener('pause', () => updateUI(false));
    nativeAudio.addEventListener('ended', () => updateUI(false));
  }

  if (floatingBtn) floatingBtn.addEventListener('click', toggleMusic);
  if (panelBtn) panelBtn.addEventListener('click', toggleMusic);

  // Control de visibilidad: Pausar inmediatamente si la pestaña o app pasa a segundo plano
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && nativeAudio && !nativeAudio.paused) {
      stopMusic();
    }
  });

  window.addEventListener('pagehide', () => {
    if (nativeAudio && !nativeAudio.paused) {
      stopMusic();
    }
  });

  window.playHymnChime = function() {};

  window.vivaMusic = {
    play: playMusic,
    stop: stopMusic,
    toggle: toggleMusic,
    get isPlaying() { return nativeAudio ? !nativeAudio.paused : false; }
  };
}

/* ==========================================================================
   5. CAMBIADOR DE FOTO DEL GRADUADO Y CHAPITA EN VIVO
   ========================================================================== */
function initPhotoUploader() {
  const photoInput = document.getElementById('photoUploader');
  const graduatePhoto = document.getElementById('graduatePhoto');

  if (photoInput && graduatePhoto) {
    photoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(evt) {
          graduatePhoto.src = evt.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Uploader de la imagen personalizada de la Chapita
  const chapitaInput = document.getElementById('chapitaUploader');
  const chapitaImg = document.getElementById('chapitaImg');

  if (chapitaInput && chapitaImg) {
    chapitaInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(evt) {
          chapitaImg.src = evt.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }
}

/* ==========================================================================
   6. SELECTOR DE FUENTES VINTAGE
   ========================================================================== */
function initFontSwitcher() {
  const buttons = document.querySelectorAll('.font-opt');
  const body = document.body;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const styleClass = btn.getAttribute('data-style');
      body.classList.remove('font-style-victorian', 'font-style-gatsby', 'font-style-calligraphy');
      body.classList.add(styleClass);

      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

/* ==========================================================================
   7. CUENTA REGRESIVA
   ========================================================================== */
function initCountdownTimer() {
  const dEl = document.getElementById('daysNum');
  const hEl = document.getElementById('hoursNum');
  const mEl = document.getElementById('minsNum');
  const sEl = document.getElementById('secsNum');

  if (!dEl) return;

  const targetDate = new Date('2026-12-20T15:30:00');

  function update() {
    const diff = targetDate.getTime() - new Date().getTime();
    if (diff <= 0) return;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    dEl.textContent = String(days).padStart(2, '0');
    hEl.textContent = String(hours).padStart(2, '0');
    mEl.textContent = String(mins).padStart(2, '0');
    sEl.textContent = String(secs).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

/* ==========================================================================
   8. CONFIRMACIÓN DIRECTA WHATSAPP
   ========================================================================== */
window.sendDirectWhatsAppRSVP = function() {
  const phone = '59174672239';
  const msg = 'Hola, confirmo mi asistencia a la graduación de Jamin Roy.';
  const url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
};

/* ==========================================================================
   9. CONTROLES DEL PANEL
   ========================================================================== */
function initPanelControls() {
  const panel = document.getElementById('mockupControlPanel');
  const toggleBtn = document.getElementById('togglePanelBtn');
  const header = document.getElementById('panelHeader');

  function toggle() {
    panel.classList.toggle('collapsed');
    const icon = toggleBtn.querySelector('i');
    if (panel.classList.contains('collapsed')) {
      icon.className = 'fa-solid fa-chevron-right';
    } else {
      icon.className = 'fa-solid fa-chevron-down';
    }
  }

  if (toggleBtn) toggleBtn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
  if (header) header.addEventListener('click', toggle);
}
