(() => {
  'use strict';

  const config = window.INVITATION_CONFIG || {};
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null) el.textContent = value;
  };

  const intro = $('#intro');
  const site = $('#site');
  const openButton = $('#openInvitation');
  const audio = $('#backgroundAudio');
  const musicToggle = $('#musicToggle');
  const musicIcon = $('#musicIcon');
  const toast = $('#toast');

  let toastTimer;
  let countdownTimer;
  let isPlaying = false;
  let scratchRevealed = false;
  let activeSlide = 0;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }

  function getInviteMode() {
    const params = new URLSearchParams(window.location.search);
    const invite = (params.get('invite') || 'all').toLowerCase();
    return ['wed', 'sangeet', 'all'].includes(invite) ? invite : 'all';
  }

  function getFilteredEvents() {
    const mode = getInviteMode();
    const allEvents = Array.isArray(config.events) ? config.events : [];
    const filtered = allEvents.filter(ev => !Array.isArray(ev.group) || ev.group.includes(mode));
    return filtered.length ? filtered : allEvents;
  }

  /* 1. Apply Configuration */
  function applyConfig() {
    const coupleNames = `${config.brideName || 'Bride'} & ${config.groomName || 'Groom'}`;
    document.title = `${coupleNames} — Wedding Invitation`;

    const textMap = {
      brandName: 'brandName',
      introTitle: 'introTitle',
      introSubtitle: 'introSubtitle',
      blessingHeader: 'blessingHeader',
      heroKicker: 'heroKicker',
      brideName: 'brideName',
      brideParentsLabel: 'brideParentsLabel',
      groomName: 'groomName',
      groomParentsLabel: 'groomParentsLabel',
      invitationMessage: 'invitationMessage',
      saveTheDateLabel: 'saveTheDateLabel',
      quoteText: 'quoteText',
      quoteAttribution: 'quoteAttribution',
      footerMessage: 'footerMessage',
      footerDate: 'weddingDateDisplay',
      footerHashtag: 'hashtag'
    };
    Object.entries(textMap).forEach(([id, key]) => setText(id, config[key]));
    setText('introCouple', coupleNames);
    setText('footerNames', coupleNames);

    if (config.rsvpDeadline) {
      setText('rsvpSubtitle', `Please confirm your presence by ${config.rsvpDeadline}`);
    }
    if (config.heroImage) {
      $('.hero').style.setProperty('--hero-image', `url("${config.heroImage}")`);
    }
    if (config.musicFile) {
      audio.src = config.musicFile;
    }

    renderEvents();
    renderFamilies();
    renderCarousel();
    renderRsvpEvents();
    startCountdown();
  }

  /* 2. Falling Rose / Lotus Petals & Snow */
  function createPetals(count = 36) {
    const container = $('#petalsLayer');
    if (!container) return;

    const gradients = [
      'linear-gradient(135deg, #d90429, #8d0801)',
      'linear-gradient(135deg, #ef233c, #b7094c)',
      'linear-gradient(135deg, #ff4d6d, #c9184a)',
      'linear-gradient(135deg, #ff758f, #d81b60)',
      'linear-gradient(135deg, #ff9ebb, #e91e63)'
    ];
    const shapes = ['150% 0 150% 50%', '50% 150% 50% 150%', '120% 20% 120% 40%'];

    container.innerHTML = '';
    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      const width = 10 + Math.random() * 10;
      const height = width * (1.2 + Math.random() * 0.4);
      const opacity = (0.72 + Math.random() * 0.25).toFixed(2);
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.width = `${width}px`;
      petal.style.height = `${height}px`;
      petal.style.setProperty('--petal-opacity', opacity);
      petal.style.background = gradients[i % gradients.length];
      petal.style.borderRadius = shapes[i % shapes.length];
      petal.style.animationDuration = `${10 + Math.random() * 12}s`;
      petal.style.animationDelay = `${Math.random() * -18}s`;
      petal.style.setProperty('--drift', `${Math.round(Math.random() * 150 - 75)}px`);
      container.append(petal);
    }
  }

  function createSnow(count = 50) {
    const container = $('#snowLayer');
    if (!container) return;

    container.innerHTML = '';
    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement('span');
      const isCrystal = i % 3 === 0;
      flake.className = isCrystal ? 'snowflake snowflake--crystal' : 'snowflake';
      const opacity = (0.65 + Math.random() * 0.3).toFixed(2);
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.setProperty('--snow-opacity', opacity);
      flake.style.animationDuration = `${8 + Math.random() * 10}s`;
      flake.style.animationDelay = `${Math.random() * -16}s`;
      flake.style.setProperty('--snow-drift', `${Math.round(Math.random() * 90 - 45)}px`);

      if (isCrystal) {
        flake.textContent = i % 6 === 0 ? '❄' : '❅';
        flake.style.fontSize = `${11 + Math.random() * 7}px`;
      } else {
        const size = 5 + Math.random() * 7;
        flake.style.width = `${size}px`;
        flake.style.height = `${size}px`;
      }
      container.append(flake);
    }
  }

  /* 3. Opening Envelope & Music */
  function openInvitation() {
    if (intro.classList.contains('is-opening')) return;
    intro.classList.add('is-opening');
    openButton.disabled = true;

    // Attempt to start music on user gesture
    if (audio.src) {
      audio.volume = 0.45;
      audio.play().then(() => {
        isPlaying = true;
        updateMusicUI();
      }).catch(() => {
        isPlaying = false;
        updateMusicUI();
      });
    }

    window.setTimeout(() => {
      intro.hidden = true;
      site.classList.add('is-visible');
      site.setAttribute('aria-hidden', 'false');
      window.scrollTo({ top: 0, behavior: 'instant' });
      initScratchCard();
      observeReveals();
    }, 900);
  }

  function updateMusicUI() {
    musicToggle.classList.toggle('is-playing', isPlaying);
    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    musicToggle.setAttribute('aria-label', isPlaying ? 'Mute background music' : 'Play background music');
    musicIcon.textContent = isPlaying ? '♫' : '♪';
  }

  async function toggleMusic() {
    if (!audio.src) {
      showToast('Add your MP3 file in assets/audio and set musicFile in config.js.');
      return;
    }
    if (isPlaying) {
      audio.pause();
      isPlaying = false;
    } else {
      try {
        audio.volume = 0.45;
        await audio.play();
        isPlaying = true;
      } catch {
        showToast('Music file not found. Add an MP3 in assets/audio.');
        isPlaying = false;
      }
    }
    updateMusicUI();
  }

  /* 4. Confetti Burst (Zero-dependency Canvas) */
  function launchConfetti() {
    const canvas = $('#confettiCanvas');
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#d4a574', '#f5d199', '#c75a6b', '#7a8a6a', '#ffffff', '#e0578a'];
    const particles = Array.from({ length: 140 }, (_, i) => {
      const originX = i % 3 === 0 ? 0.2 : i % 3 === 1 ? 0.5 : 0.8;
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 6 + Math.random() * 10;
      return {
        x: canvas.width * originX,
        y: canvas.height * 0.42,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        life: 1
      };
    });

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24; // gravity
        p.vx *= 0.99;
        p.rotation += p.vRot;
        p.life -= 0.011;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.6);
        ctx.restore();
      }
      if (alive) {
        window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    window.requestAnimationFrame(tick);
  }

  /* 5. Gold-Foil Scratch Card & Popper Flower Cannons */
  function launchPoppingFlowers() {
    let layer = $('#flowerBurstLayer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'flowerBurstLayer';
      layer.className = 'flower-burst-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.append(layer);
    }

    const countdownEl = $('#countdownGrid') || $('#countdownSection') || $('#scratchCard');
    const rect = countdownEl ? countdownEl.getBoundingClientRect() : null;
    const centerX = rect && rect.width ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const centerY = rect && rect.height ? rect.top + rect.height / 2 : window.innerHeight * 0.55;

    const petalGradients = [
      'linear-gradient(135deg, #d90429, #8d0801)',
      'linear-gradient(135deg, #ef233c, #b7094c)',
      'linear-gradient(135deg, #ff4d6d, #c9184a)',
      'linear-gradient(135deg, #ff758f, #d81b60)',
      'linear-gradient(135deg, #ffb3c1, #ff758f)'
    ];
    const shineGradients = [
      'linear-gradient(135deg, #fff6cc, #e5b34b, #fff0a6)',
      'linear-gradient(135deg, #ffffff, #ffd6e0, #ff8fa3)',
      'linear-gradient(135deg, #fcf6ba, #d4a554, #fff8dc)'
    ];
    const shapes = ['150% 0 150% 50%', '50% 150% 50% 150%', '120% 20% 120% 40%'];
    const particles = [];
    const startTime = performance.now();

    const spawnRing = (x, y) => {
      const ring = document.createElement('span');
      ring.className = 'popper-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      layer.append(ring);
      ring.addEventListener('animationend', () => ring.remove(), { once: true });
    };

    const fireCannon = (originX, originY, baseAngle, spread, count, speedMin, speedMax) => {
      spawnRing(originX, originY);
      for (let i = 0; i < count; i += 1) {
        const el = document.createElement('span');
        const isShine = i % 3 === 0;
        el.className = isShine ? 'pop-petal pop-petal--shine' : 'pop-petal';

        const width = 6 + Math.random() * 7;
        const height = width * (1.2 + Math.random() * 0.45);
        el.style.left = '0px';
        el.style.top = '0px';
        el.style.width = `${width}px`;
        el.style.height = `${height}px`;
        el.style.borderRadius = shapes[i % shapes.length];
        el.style.background = isShine
          ? shineGradients[i % shineGradients.length]
          : petalGradients[i % petalGradients.length];
        layer.append(el);

        const angle = baseAngle + (Math.random() - 0.5) * spread;
        const speed = speedMin + Math.random() * (speedMax - speedMin);
        particles.push({
          el,
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.22 + Math.random() * 0.1,
          drag: 0.984,
          rot: Math.random() * 360,
          vRot: (Math.random() - 0.5) * 16,
          scale: 0.25,
          targetScale: 0.9 + Math.random() * 0.5,
          life: 1,
          decay: 0.0058 + Math.random() * 0.0035
        });
      }
    };

    // Continuous gap-free popping for 3.2 seconds
    const popDurationMs = 3200;
    let lastEmit = -100;
    let lastRing = -500;
    let step = 0;

    // Initial opening burst
    fireCannon(window.innerWidth * 0.08, window.innerHeight * 0.86, -Math.PI / 3, 0.75, 22, 12, 20);
    fireCannon(window.innerWidth * 0.92, window.innerHeight * 0.86, -2 * Math.PI / 3, 0.75, 22, 12, 20);
    fireCannon(centerX, centerY, -Math.PI / 2, 2.0, 20, 8, 16);

    const animate = (now) => {
      const elapsed = now - startTime;

      // Continuously emit small & shining petals every 75ms with zero gap
      if (elapsed < popDurationMs && elapsed - lastEmit >= 75) {
        lastEmit = elapsed;
        step += 1;
        const mode = step % 3;
        const emitWithRing = elapsed - lastRing >= 420;
        if (emitWithRing) lastRing = elapsed;

        const spawnContinuous = (ox, oy, baseAngle, spread, count, sMin, sMax) => {
          if (emitWithRing) spawnRing(ox, oy);
          for (let i = 0; i < count; i += 1) {
            const el = document.createElement('span');
            const isShine = (i + step) % 3 === 0;
            el.className = isShine ? 'pop-petal pop-petal--shine' : 'pop-petal';
            const width = 6 + Math.random() * 7;
            const height = width * (1.2 + Math.random() * 0.45);
            el.style.left = '0px';
            el.style.top = '0px';
            el.style.width = `${width}px`;
            el.style.height = `${height}px`;
            el.style.borderRadius = shapes[(i + step) % shapes.length];
            el.style.background = isShine
              ? shineGradients[(i + step) % shineGradients.length]
              : petalGradients[(i + step) % petalGradients.length];
            layer.append(el);

            const angle = baseAngle + (Math.random() - 0.5) * spread;
            const speed = sMin + Math.random() * (sMax - sMin);
            particles.push({
              el,
              x: ox,
              y: oy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              gravity: 0.22 + Math.random() * 0.1,
              drag: 0.984,
              rot: Math.random() * 360,
              vRot: (Math.random() - 0.5) * 16,
              scale: 0.25,
              targetScale: 0.9 + Math.random() * 0.5,
              life: 1,
              decay: 0.006 + Math.random() * 0.0035
            });
          }
        };

        if (mode === 0) {
          spawnContinuous(window.innerWidth * 0.08, window.innerHeight * 0.85, -Math.PI / 3, 0.8, 9, 12, 19);
        } else if (mode === 1) {
          spawnContinuous(window.innerWidth * 0.92, window.innerHeight * 0.85, -2 * Math.PI / 3, 0.8, 9, 12, 19);
        } else {
          spawnContinuous(centerX + (Math.random() - 0.5) * 140, centerY, -Math.PI / 2, 2.2, 10, 8, 16);
        }
      }

      let alive = 0;
      for (const p of particles) {
        if (p.life <= 0) {
          if (p.el.parentNode) p.el.remove();
          continue;
        }
        alive += 1;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        p.scale += (p.targetScale - p.scale) * 0.22;
        p.life -= p.decay;

        p.el.style.opacity = String(Math.max(0, Math.min(1, p.life * 1.45)));
        p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) scale(${p.scale.toFixed(2)}) rotate(${p.rot.toFixed(1)}deg)`;
      }
      if (alive > 0 || elapsed < popDurationMs) {
        window.requestAnimationFrame(animate);
      }
    };
    window.requestAnimationFrame(animate);
  }

  function revealScratchCard() {
    if (scratchRevealed) return;
    scratchRevealed = true;
    const card = $('#scratchCard');
    const countdown = $('#countdownSection');
    const fallback = $('#scratchRevealBtn');

    card.classList.add('is-revealed');
    if (fallback) fallback.classList.add('is-hidden');
    if (countdown) {
      countdown.classList.add('is-revealed');
      countdown.setAttribute('aria-hidden', 'false');
    }
    launchConfetti();
    window.setTimeout(launchPoppingFlowers, 180);
  }

  function initScratchCard() {
    const card = $('#scratchCard');
    const canvas = $('#scratchCanvas');
    if (!card || !canvas || scratchRevealed) return;

    const dpr = window.devicePixelRatio || 1;
    let isDrawing = false;

    const drawFoil = () => {
      if (scratchRevealed) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      grad.addColorStop(0, '#bf953f');
      grad.addColorStop(0.25, '#fcf6ba');
      grad.addColorStop(0.5, '#b38728');
      grad.addColorStop(0.75, '#fbf5b7');
      grad.addColorStop(1, '#aa771c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, rect.width, rect.height);

      ctx.fillStyle = '#4a2f0f';
      ctx.font = '600 14px "Cinzel", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦  SCRATCH TO REVEAL  ✦', rect.width / 2, rect.height / 2);
    };

    const scratchAt = (clientX, clientY) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const checkScratchProgress = () => {
      if (scratchRevealed) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const step = 160;
      for (let i = 3; i < pixels.length; i += step) {
        if (pixels[i] < 60) cleared += 1;
      }
      const ratio = cleared / (pixels.length / step);
      if (ratio > 0.45) {
        revealScratchCard();
      }
    };

    drawFoil();
    window.addEventListener('resize', drawFoil);

    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      isDrawing = true;
      scratchAt(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointermove', e => {
      if (!isDrawing) return;
      e.preventDefault();
      scratchAt(e.clientX, e.clientY);
    });
    const endDraw = () => {
      if (!isDrawing) return;
      isDrawing = false;
      checkScratchProgress();
    };
    canvas.addEventListener('pointerup', endDraw);
    canvas.addEventListener('pointerleave', endDraw);
  }

  /* 6. Countdown Timer */
  function startCountdown() {
    const target = config.eventDateISO ? new Date(config.eventDateISO).getTime() : NaN;
    if (!Number.isFinite(target)) return;

    const update = () => {
      const diff = Math.max(0, target - Date.now());
      if (diff <= 0) {
        $('.countdown__label').textContent = 'THE CELEBRATION DAY IS HERE';
        ['days', 'hours', 'minutes', 'seconds'].forEach(id => setText(id, '00'));
        window.clearInterval(countdownTimer);
        return;
      }
      setText('days', String(Math.floor(diff / 86400000)).padStart(2, '0'));
      setText('hours', String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0'));
      setText('minutes', String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'));
      setText('seconds', String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'));
    };

    update();
    countdownTimer = window.setInterval(update, 1000);
  }

  /* 7. Events Schedule */
  function renderEvents() {
    const container = $('#eventsList');
    if (!container) return;
    const events = getFilteredEvents();
    container.innerHTML = '';

    events.forEach(ev => {
      const article = document.createElement('article');
      article.className = 'event-card reveal';

      const banner = document.createElement('div');
      banner.className = 'event-card__banner';
      if (ev.image) {
        const img = document.createElement('img');
        img.src = ev.image;
        img.alt = ev.title;
        img.loading = 'lazy';
        banner.append(img);
      }
      const overlay = document.createElement('div');
      overlay.className = 'event-card__banner-overlay';
      overlay.innerHTML = `
        <p class="event-card__subtitle">${ev.subtitle || ''}</p>
        <h3 class="event-card__title">${ev.title}</h3>
      `;
      banner.append(overlay);

      const body = document.createElement('div');
      body.className = 'event-card__body';

      const desc = document.createElement('p');
      desc.className = 'event-card__desc';
      desc.textContent = ev.description || '';

      const meta = document.createElement('div');
      meta.className = 'event-card__meta';
      meta.innerHTML = `
        <div><strong>Date</strong>${ev.dateLabel || ''}</div>
        <div><strong>Time</strong>${ev.time || ''}</div>
        <div><strong>Venue</strong>${ev.venue || ''}</div>
      `;

      const footer = document.createElement('div');
      footer.className = 'event-card__footer';
      if (ev.dressCode) {
        const pill = document.createElement('span');
        pill.className = 'event-theme-pill';
        pill.style.background = ev.themeColor || '#8f1d42';
        pill.textContent = ev.dressCode;
        footer.append(pill);
      }
      if (ev.directionsUrl) {
        const link = document.createElement('a');
        link.className = 'directions-link';
        link.href = ev.directionsUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Get Directions ↗';
        footer.append(link);
      }

      body.append(desc, meta, footer);
      article.append(banner, body);
      container.append(article);
    });
  }

  /* 8. 3D Coverflow Photo Carousel */
  function renderCarousel() {
    const track = $('#coverflowTrack');
    const dots = $('#coverflowDots');
    const stage = $('#coverflowStage');
    const items = Array.isArray(config.galleryImages) ? config.galleryImages : [];
    if (!track || !dots || !items.length) return;

    track.innerHTML = '';
    dots.innerHTML = '';

    items.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'coverflow-card';
      card.dataset.index = String(idx);

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt || 'Wedding memory';
      img.loading = 'lazy';

      const cap = document.createElement('div');
      cap.className = 'coverflow-card__caption';
      cap.textContent = item.caption || '';

      card.append(img, cap);
      card.addEventListener('click', () => {
        if (idx !== activeSlide) {
          activeSlide = idx;
          updateCarousel();
        }
      });
      track.append(card);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'coverflow-dot';
      dot.setAttribute('aria-label', `Go to slide ${idx + 1}`);
      dot.addEventListener('click', () => {
        activeSlide = idx;
        updateCarousel();
      });
      dots.append(dot);
    });

    let autoplayTimer;
    const startAutoplay = () => {
      window.clearInterval(autoplayTimer);
      if (items.length <= 1) return;
      autoplayTimer = window.setInterval(() => {
        activeSlide = (activeSlide + 1) % items.length;
        updateCarousel();
      }, 3400);
    };
    const stopAutoplay = () => window.clearInterval(autoplayTimer);

    const prev = () => {
      activeSlide = (activeSlide - 1 + items.length) % items.length;
      updateCarousel();
      startAutoplay();
    };
    const next = () => {
      activeSlide = (activeSlide + 1) % items.length;
      updateCarousel();
      startAutoplay();
    };

    $('#prevSlide').addEventListener('click', prev);
    $('#nextSlide').addEventListener('click', next);
    stage.addEventListener('mouseenter', stopAutoplay);
    stage.addEventListener('mouseleave', startAutoplay);

    // Touch & mouse drag swipe
    let startX = 0;
    let dragging = false;
    stage.addEventListener('pointerdown', e => {
      startX = e.clientX;
      dragging = true;
      stopAutoplay();
    });
    stage.addEventListener('pointerup', e => {
      if (!dragging) return;
      dragging = false;
      const diff = startX - e.clientX;
      if (diff > 45) next();
      else if (diff < -45) prev();
      else startAutoplay();
    });
    stage.addEventListener('pointercancel', () => {
      dragging = false;
      startAutoplay();
    });

    updateCarousel();
    startAutoplay();
  }

  function updateCarousel() {
    const cards = $$('.coverflow-card');
    const dots = $$('.coverflow-dot');
    const total = cards.length;
    if (!total) return;

    cards.forEach((card, idx) => {
      let offset = idx - activeSlide;
      if (offset < -1 && offset + total === 1) offset = 1;
      if (offset > 1 && offset - total === -1) offset = -1;
      if (total > 2) {
        if (offset < -Math.floor(total / 2)) offset += total;
        if (offset > Math.floor(total / 2)) offset -= total;
      }

      card.classList.remove(
        'coverflow-card--center',
        'coverflow-card--left',
        'coverflow-card--right',
        'coverflow-card--hidden'
      );

      if (offset === 0) card.classList.add('coverflow-card--center');
      else if (offset === -1) card.classList.add('coverflow-card--left');
      else if (offset === 1) card.classList.add('coverflow-card--right');
      else card.classList.add('coverflow-card--hidden');
    });

    dots.forEach((dot, idx) => dot.classList.toggle('is-active', idx === activeSlide));
  }

  /* 9. Families & RSVP */
  function renderFamilies() {
    const renderList = (id, list) => {
      const el = document.getElementById(id);
      if (!el || !Array.isArray(list)) return;
      el.innerHTML = '';
      list.forEach(name => {
        const p = document.createElement('p');
        p.className = 'family-member';
        p.textContent = name;
        el.append(p);
      });
    };
    renderList('brideParentsList', config.brideParents);
    renderList('groomParentsList', config.groomParents);
  }

  function renderRsvpEvents() {
    const grid = $('#rsvpEventsGrid');
    if (!grid) return;
    const events = getFilteredEvents();
    grid.innerHTML = '';

    events.forEach((ev, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rsvp-event-option is-selected';
      btn.dataset.eventId = ev.id;
      btn.innerHTML = `
        <div>
          <span class="rsvp-event-option__title">Day ${idx + 1}: ${ev.title}</span>
          <span class="rsvp-event-option__date">${ev.dateLabel || ''}</span>
        </div>
        <span class="rsvp-event-option__check" aria-hidden="true">✓</span>
      `;
      btn.addEventListener('click', () => btn.classList.toggle('is-selected'));
      grid.append(btn);
    });
  }

  function initRsvpForm() {
    const form = $('#rsvpForm');
    const attendingSelect = $('#attendingSelect');
    const guestCountGroup = $('#guestCountGroup');
    const rsvpEventsGroup = $('#rsvpEventsGroup');
    const rsvpSuccess = $('#rsvpSuccess');
    const resetBtn = $('#rsvpResetBtn');

    if (!form) return;

    attendingSelect.addEventListener('change', () => {
      const isYes = attendingSelect.value === 'yes';
      guestCountGroup.hidden = !isYes;
      rsvpEventsGroup.hidden = !isYes;
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#guestName').value.trim();
      if (!name) {
        showToast('Please enter your full name.');
        return;
      }
      const phone = $('#guestPhone').value.trim();
      const attending = attendingSelect.value === 'yes';
      const guests = $('#guestCount').value;
      const message = $('#guestMessage').value.trim();
      const selectedEvents = $$('.rsvp-event-option.is-selected', form).map(el => el.dataset.eventId);

      const waPhone = String(config.rsvpPhone || '').replace(/\D/g, '');
      if (waPhone) {
        const summary = [
          `Hello! RSVP from ${name}`,
          `Status: ${attending ? `Joyfully Accepts (${guests} guest/s)` : 'Regretfully Declines'}`,
          attending && selectedEvents.length ? `Events: ${selectedEvents.join(', ')}` : '',
          phone ? `Phone: ${phone}` : '',
          message ? `Message: ${message}` : ''
        ].filter(Boolean).join('\n');
        window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(summary)}`, '_blank', 'noopener');
      }

      form.hidden = true;
      rsvpSuccess.hidden = false;
      showToast('Thank you! Your RSVP has been recorded.');
    });

    resetBtn.addEventListener('click', () => {
      rsvpSuccess.hidden = true;
      form.hidden = false;
    });
  }

  async function shareInvitation() {
    const coupleNames = `${config.brideName || ''} & ${config.groomName || ''}`.trim();
    const shareData = {
      title: document.title,
      text: `You are cordially invited to the wedding of ${coupleNames} (${config.saveTheDateLabel || ''})`.trim(),
      url: window.location.href
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Invitation link copied to clipboard!');
      } else {
        showToast('Copy the website URL from your browser to share.');
      }
    } catch (err) {
      if (err.name !== 'AbortError') showToast('Unable to share from this browser.');
    }
  }

  /* 10. Scroll Reveal */
  let revealObserver;
  function observeReveals() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-in-view'));
      return;
    }
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    els.forEach(el => {
      if (!el.classList.contains('is-in-view')) revealObserver.observe(el);
    });
  }

  /* Wire Up Events & Initialize */
  openButton.addEventListener('click', openInvitation);
  musicToggle.addEventListener('click', toggleMusic);
  $('#scratchRevealBtn').addEventListener('click', revealScratchCard);
  $('#shareButton').addEventListener('click', shareInvitation);
  audio.addEventListener('ended', () => {
    isPlaying = false;
    updateMusicUI();
  });

  applyConfig();
  createPetals(36);
  createSnow(50);
  initRsvpForm();
  observeReveals();
})();
