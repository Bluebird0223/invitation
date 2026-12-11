(() => {
  'use strict';

  const config = window.INVITATION_CONFIG || {};
  const H = document.documentElement;
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null) el.textContent = value;
  };
  const clamp = v => Math.max(0, Math.min(1, v));
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buzz(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch {}
  }

  /* 0 · Toast */
  const toast = $('#toast');
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3000);
  }

  /* 1 · Apply User Data from config.js */
  const bride = config.brideName || 'Gautami';
  const groom = config.groomName || 'Naitik';
  const coupleNames = `${bride} & ${groom}`;
  const monogram = `${bride.charAt(0).toUpperCase()} & ${groom.charAt(0).toUpperCase()}`;

  const allEvents = Array.isArray(config.events) ? config.events : [];
  const mainEvent = allEvents[allEvents.length - 1] || {};
  const targetISO = config.eventDateISO || '2027-02-01T17:00:00+05:30';
  const targetDate = new Date(targetISO);
  const validDate = Number.isFinite(targetDate.getTime()) ? targetDate : new Date('2027-02-01T17:00:00+05:30');

  function formatNumericDate(d) {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd} ${mm} ${yyyy}`;
  }

  function applyConfig() {
    document.title = `${coupleNames} · ${config.weddingDateDisplay || 'Wedding Invitation'}`;

    setText('blessingHeader', config.blessingHeader || '|| Namo Buddhaya ||');
    setText('introMono', monogram);
    setText('deskMono', monogram);
    setText('brideName', bride);
    setText('groomName', groom);
    setText('closingBride', bride);
    setText('closingGroom', groom);
    setText('letterSig', coupleNames);

    setText('heroKicker', config.heroKicker || 'invite you to celebrate their wedding');
    setText('heroDateNumeric', formatNumericDate(validDate));

    const venueText = mainEvent.venue || config.venueName || '';
    const shortPlace = venueText.split(',').slice(0, 2).join(',').trim() || venueText;
    setText('heroPlace', shortPlace);

    setText('invitationMessage', config.invitationMessage);
    const parentsSummary = [config.brideParentsLabel, config.groomParentsLabel].filter(Boolean).join(' · ');
    setText('parentsSummary', parentsSummary);

    setText('calDateTitle', mainEvent.dateLabel || config.weddingDateDisplay || '');
    setText('calTimeSub', mainEvent.time ? `Ceremony at ${mainEvent.time}` : '');
    setText('eventDesc', mainEvent.description || '');
    setText(
      'venueDateLine',
      [mainEvent.dateLabel || config.weddingDateDisplay, mainEvent.time].filter(Boolean).join(' · ')
    );
    setText('venueAddress', venueText);
    setText('venueDress', mainEvent.dressCode || '');

    const venueImg = $('#venueImage');
    if (venueImg && mainEvent.image) {
      venueImg.src = mainEvent.image;
    }

    const route = $('#route');
    if (route) {
      if (mainEvent.directionsUrl) {
        route.href = mainEvent.directionsUrl;
      } else if (venueText) {
        route.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueText)}`;
      }
    }

    setText('quoteText', config.quoteText);
    setText('quoteAttribution', config.quoteAttribution);
    setText('footerHashtag', config.hashtag);
    setText('footerMessage', config.footerMessage);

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

  /* 2 · Background Audio (Looping MP3 on Open) */
  const audio = $('#backgroundAudio');
  const musicToggle = $('#musicToggle');
  const musicIcon = $('#musicIcon');
  let isPlaying = false;

  if (audio && config.musicFile) {
    audio.src = config.musicFile;
    audio.loop = true;
  }

  function updateMusicUI() {
    if (!musicToggle) return;
    musicToggle.classList.toggle('is-playing', isPlaying);
    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    musicToggle.setAttribute('aria-label', isPlaying ? 'Mute background music' : 'Play background music');
    if (musicIcon) musicIcon.textContent = isPlaying ? '♫' : '♪';
  }

  function startMusic() {
    if (!audio || !audio.src || isPlaying) return;
    audio.loop = true;
    audio.volume = 0.45;
    if (musicToggle) musicToggle.hidden = false;
    audio.play().then(() => {
      isPlaying = true;
      updateMusicUI();
      document.removeEventListener('click', onFirstInteraction, true);
      document.removeEventListener('touchend', onFirstInteraction, true);
    }).catch(() => {
      isPlaying = false;
      updateMusicUI();
    });
  }

  function onFirstInteraction(e) {
    if (e.target && e.target.closest && e.target.closest('#musicToggle')) return;
    startMusic();
  }

  document.addEventListener('click', onFirstInteraction, true);
  document.addEventListener('touchend', onFirstInteraction, true);

  if (musicToggle) {
    musicToggle.addEventListener('click', async () => {
      if (!audio || !audio.src) {
        showToast('Add an MP3 file in assets/audio to play music.');
        return;
      }
      if (isPlaying) {
        audio.pause();
        isPlaying = false;
      } else {
        try {
          audio.loop = true;
          audio.volume = 0.45;
          await audio.play();
          isPlaying = true;
        } catch {
          showToast('Unable to play audio.');
          isPlaying = false;
        }
      }
      updateMusicUI();
    });
  }

  /* 3 · 3D Glitter & Velvet Curtain Video Opening (with Blow Sensor + Tap) */
  function initOpeningVideo() {
    const intro = $('#intro');
    const film = $('#film');
    const meter = $('#meter');
    const cv = $('#anim');
    const micBtn = $('#mic');
    const micT = $('#micT');
    if (!intro || !film) return;

    const VID = 'assets/ruby-hour/media/film-ruby2.mp4';
    const META = 'assets/ruby-hour/media/film-ruby2.json';
    const NAMES_AT = 2.2;

    let opened = false;
    let named = false;
    let blow = 0;
    let vidReady = false;
    let mode = '';
    let autoOK = null;
    let DEC = null;

    film.muted = true;
    film.defaultMuted = true;
    film.setAttribute('muted', '');
    film.src = VID;
    try {
      film.load();
    } catch {}

    film.addEventListener('canplaythrough', () => {
      if (!vidReady) {
        vidReady = true;
        plan();
      }
    });

    try {
      const wp = film.play();
      if (wp && wp.then) {
        wp.then(
          () => {
            autoOK = true;
            if (!opened) {
              film.pause();
              try {
                film.currentTime = 0;
              } catch {}
            }
            vidReady = true;
            plan();
          },
          e => {
            if (e && e.name === 'NotAllowedError') {
              autoOK = false;
              prepDecode();
              vidReady = true;
              plan();
            }
          }
        );
      }
    } catch {}

    function prepDecode() {
      if (DEC || !window.VideoDecoder || !window.fetch) return DEC;
      DEC = Promise.all([
        fetch(VID).then(r => r.arrayBuffer()),
        fetch(META).then(r => r.json())
      ]).then(([buf, m]) => {
        const d = atob(m.desc);
        const desc = new Uint8Array(d.length);
        for (let i = 0; i < d.length; i += 1) desc[i] = d.charCodeAt(i);
        const cfg = { codec: m.codec, codedWidth: m.w, codedHeight: m.h, description: desc };
        return VideoDecoder.isConfigSupported(cfg).then(r => {
          if (!r.supported) throw new Error('Unsupported');
          return { buf: new Uint8Array(buf), m, cfg };
        });
      });
      DEC.catch(() => {});
      return DEC;
    }

    function playDecoded() {
      if (mode === 'dec' || named) return;
      mode = 'dec';
      try {
        film.pause();
      } catch {}
      const p = prepDecode();
      if (!p) {
        stillEnd();
        return;
      }
      p.then(D => {
        if (named) return;
        const r = cv.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const W = (cv.width = Math.round(r.width * dpr));
        const Hc = (cv.height = Math.round(r.height * dpr));
        const g = cv.getContext('2d');
        const sc = Math.max(W / D.m.w, Hc / D.m.h);
        const dw = D.m.w * sc;
        const dh = D.m.h * sc;
        const dx = (W - dw) / 2;
        const dy = (Hc - dh) / 2;
        const F = D.m.f;
        const q = [];
        let i = 0;
        let t0 = 0;
        const last = F[F.length - 1][2];
        let done = false;

        const dec = new VideoDecoder({
          output: fr => q.push(fr),
          error: () => {
            if (!done) {
              done = true;
              stillEnd();
            }
          }
        });
        dec.configure(D.cfg);

        function feed() {
          while (i < F.length && q.length + dec.decodeQueueSize < 12) {
            const f = F[i++];
            dec.decode(
              new EncodedVideoChunk({
                type: f[3] ? 'key' : 'delta',
                timestamp: f[2],
                data: D.buf.subarray(f[0], f[0] + f[1])
              })
            );
          }
          if (i >= F.length) dec.flush().catch(() => {});
        }
        feed();

        (function step(now) {
          if (done) return;
          if (!t0 && q.length) {
            t0 = now;
            intro.classList.add('is-seq', 'is-playing');
          }
          if (t0) {
            const t = (now - t0) * 1000;
            let fr = null;
            while (q.length && q[0].timestamp <= t) {
              if (fr) fr.close();
              fr = q.shift();
            }
            if (fr) {
              g.drawImage(fr, dx, dy, dw, dh);
              fr.close();
            }
            if (t >= NAMES_AT * 1e6) showNames();
            if (t > last + 40000 && i >= F.length && !q.length) {
              done = true;
              intro.classList.add('is-still');
              showNames();
              try {
                dec.close();
              } catch {}
              return;
            }
          }
          feed();
          window.requestAnimationFrame(step);
        })(performance.now());
      }, () => stillEnd());

      window.setTimeout(() => {
        if (!named && !intro.classList.contains('is-seq')) stillEnd();
      }, 9000);
    }

    function setBlow(v) {
      blow = v;
      if (meter) meter.style.setProperty('--blow', v.toFixed(3));
    }

    function showNames() {
      if (named) return;
      named = true;
      intro.classList.add('is-names');
      H.classList.remove('is-intro');
      if (musicToggle) musicToggle.hidden = false;
    }

    function stillEnd() {
      if (named) return;
      try {
        film.pause();
      } catch {}
      intro.classList.add('is-still', 'is-playing');
      showNames();
    }

    function open(byTap) {
      if (opened) return;
      opened = true;
      window.clearTimeout(autoT);
      buzz([20, 30, 40]);
      stopMic();
      setBlow(0);
      intro.classList.add('is-go');
      intro.removeAttribute('role');
      intro.removeAttribute('tabindex');
      intro.setAttribute('aria-label', coupleNames);

      if (byTap) startMusic();

      if (!byTap && autoOK === false) {
        playDecoded();
        return;
      }
      mode = 'video';
      try {
        film.currentTime = 0;
      } catch {}

      const fail = () => {
        if (byTap) stillEnd();
        else playDecoded();
      };
      try {
        const p = film.play();
        if (p && p.then) p.then(() => {}, fail);
      } catch {
        fail();
      }

      window.setTimeout(() => {
        if (mode === 'video' && !named && film.currentTime < 0.05) {
          if (byTap) return;
          try {
            film.pause();
          } catch {}
          playDecoded();
        }
      }, 4000);

      window.setTimeout(() => {
        if (mode === 'video' && !named && film.currentTime < 0.3) stillEnd();
      }, 10000);
    }

    film.addEventListener('playing', () => {
      if (mode === 'video') intro.classList.add('is-playing');
    });
    film.addEventListener('timeupdate', () => {
      if (mode === 'video' && film.currentTime >= NAMES_AT) showNames();
    });
    film.addEventListener('ended', () => {
      if (mode === 'video') showNames();
    });
    film.addEventListener('error', () => {
      if (opened && mode === 'video') playDecoded();
    });

    function tapOpen(e) {
      if (e.target.closest('.mic')) return;
      if (opened) {
        startMusic();
        return;
      }
      open(true);
    }
    intro.addEventListener('click', tapOpen);
    intro.addEventListener('touchend', tapOpen);
    intro.addEventListener('keydown', e => {
      if (!opened && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        open(true);
      }
    });

    /* Microphone blow detection (optional, with automatic fallback) */
    const AC = window.AudioContext || window.webkitAudioContext;
    const canMic = !!(AC && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !still;
    let actx = null;
    let an = null;
    let stream = null;
    let buf = null;
    let micOn = false;
    let micWait = false;
    let needTap = false;
    const calib = [];
    let floor = 0.01;
    let last = 0;
    let autoT = 0;
    let fb = null;
    let base = null;
    let nb = 0;

    function plan() {
      if (opened || micWait || !vidReady) return;
      window.clearTimeout(autoT);
      autoT = window.setTimeout(() => open(false), micOn ? 8000 : needTap ? 6000 : 3000);
    }

    function stopMic() {
      micOn = false;
      try {
        if (stream) stream.getTracks().forEach(t => t.stop());
      } catch {}
      try {
        if (actx) actx.close();
      } catch {}
      stream = null;
      actx = null;
    }

    function noMic() {
      micWait = false;
      if (opened) return;
      if (micBtn) micBtn.hidden = true;
      setText('introBlow', 'Touch the glitter');
      setText('introOr', 'and watch it fall away');
      plan();
    }

    function begin() {
      if (micOn || opened) return;
      micOn = true;
      micWait = false;
      needTap = false;
      intro.classList.add('is-mic');
      setText('introOr', 'one gentle breath is enough');
      last = performance.now();
      window.requestAnimationFrame(sense);
      plan();
    }

    function startMic() {
      if (!canMic) {
        noMic();
        return;
      }
      if (!actx) {
        try {
          actx = new AC();
        } catch {
          noMic();
          return;
        }
      }
      if (actx.state !== 'running') {
        try {
          actx.resume();
        } catch {}
      }

      const ready = () => {
        if (!actx) return;
        if (actx.state === 'running') {
          begin();
          return;
        }
        actx.resume().then(() => {
          if (actx && actx.state === 'running') begin();
        }, () => {});
        window.setTimeout(() => {
          if (!micOn && !opened) {
            micWait = false;
            needTap = true;
            if (micBtn) micBtn.hidden = false;
            if (micT) micT.textContent = 'Tap here, then blow';
            plan();
          }
        }, 700);
      };

      if (stream) {
        ready();
        return;
      }
      micWait = true;
      navigator.mediaDevices
        .getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
        .then(s => {
          if (opened || !actx) {
            s.getTracks().forEach(t => t.stop());
            return;
          }
          stream = s;
          const src = actx.createMediaStreamSource(s);
          an = actx.createAnalyser();
          an.fftSize = 1024;
          an.smoothingTimeConstant = 0.3;
          src.connect(an);
          buf = new Uint8Array(an.fftSize);
          ready();
        })
        .catch(() => noMic());
    }

    if (micBtn) {
      micBtn.hidden = true;
      micBtn.addEventListener('click', e => {
        e.stopPropagation();
        window.clearTimeout(autoT);
        startMic();
      });
    }

    function sense(now) {
      if (!micOn || opened || !an) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      an.getByteTimeDomainData(buf);
      let s = 0;
      for (let i = 0; i < buf.length; i += 1) {
        const v = (buf[i] - 128) / 128;
        s += v * v;
      }
      const rms = Math.sqrt(s / buf.length);
      if (!fb) {
        fb = new Float32Array(an.frequencyBinCount);
        base = new Float32Array(fb.length);
      }
      an.getFloatFrequencyData(fb);
      const B = Math.min(fb.length, Math.round((4500 / (actx.sampleRate / 2)) * fb.length));
      let sc = 0;
      for (let k = 1; k < B; k += 1) {
        const db = Math.max(-140, Number.isFinite(fb[k]) ? fb[k] : -140);
        if (nb < 12) base[k] = (base[k] * nb + db) / (nb + 1);
        else sc += Math.max(0, db - base[k]);
      }
      if (nb < 12) {
        nb += 1;
        calib.push(rms);
        floor = calib.slice().sort((a, b) => a - b)[calib.length >> 1];
        window.requestAnimationFrame(sense);
        return;
      }
      sc /= Math.max(1, B - 1);
      const thr = Math.max(0.012, floor * 2.2);
      const on = sc > 7 || rms > thr;
      if (sc < 3) {
        for (let k = 1; k < B; k += 1) {
          const d2 = Math.max(-140, Number.isFinite(fb[k]) ? fb[k] : -140);
          base[k] = base[k] * 0.97 + d2 * 0.03;
        }
      }
      setBlow(clamp(blow + (on ? dt / 0.15 : -dt * 0.8)));
      if (blow >= 1) open(false);
      else window.requestAnimationFrame(sense);
    }

    startMic();
    window.setTimeout(() => {
      if (!vidReady) {
        vidReady = true;
        plan();
      }
    }, 6000);
  }

  /* 4 · Continuous Falling Real Metallic Ruby & Gold Glitter */
  function createGlitter(count = 85) {
    const container = $('#glitterLayer');
    if (!container) return;

    container.innerHTML = '';
    for (let i = 0; i < count; i += 1) {
      const speck = document.createElement('span');
      const isGold = i % 4 === 0;
      const isFlare = i % 3 === 0;
      speck.className = [
        'glitter-speck',
        isGold ? 'glitter-speck--gold' : 'glitter-speck--ruby',
        isFlare ? 'glitter-speck--flare' : ''
      ]
        .filter(Boolean)
        .join(' ');

      const size = isFlare ? 8 + Math.random() * 8 : 4 + Math.random() * 5;
      const opacity = (0.75 + Math.random() * 0.25).toFixed(2);
      speck.style.left = `${Math.random() * 100}%`;
      speck.style.width = `${size}px`;
      speck.style.height = `${size}px`;
      speck.style.setProperty('--glitter-opacity', opacity);
      speck.style.animationDuration = `${7 + Math.random() * 9}s`;
      speck.style.animationDelay = `${Math.random() * -18}s`;
      speck.style.setProperty('--drift', `${Math.round(Math.random() * 110 - 55)}px`);
      container.append(speck);
    }
  }

  /* 5 · Rising Letter from Bordeaux Lace Envelope */
  function initEnvelopeLetter() {
    const env = $('#env');
    const note = $('#note');
    if (!env || !note) return;
    let risen = false;

    const envLayout = () => {
      const eh = env.offsetHeight;
      const nh = note.offsetHeight;
      const top = eh * 0.12;
      const lift = Math.max(0, top + nh - eh * 0.56);
      env.style.marginTop = `${Math.max(0, lift - top + 40)}px`;
      note.style.setProperty('--rise', `${risen ? -lift : 0}px`);
      if (!risen) note.style.setProperty('--cut', `${Math.max(0, top + nh - eh + 16)}px`);
    };

    const rise = () => {
      if (risen) return;
      risen = true;
      envLayout();
      const t0 = performance.now();
      const loop = n => {
        const er = env.getBoundingClientRect();
        const nr = note.getBoundingClientRect();
        note.style.setProperty('--cut', `${Math.max(0, nr.bottom - er.bottom + 16)}px`);
        if (n - t0 < 2800) window.requestAnimationFrame(loop);
      };
      window.requestAnimationFrame(loop);
    };

    envLayout();
    window.addEventListener('resize', envLayout);
    if (document.fonts) document.fonts.ready.then(envLayout);

    if (still || !('IntersectionObserver' in window)) {
      rise();
    } else {
      new IntersectionObserver(
        (entries, observer) => {
          if (entries[0].isIntersecting) {
            rise();
            observer.disconnect();
          }
        },
        { threshold: 0.5 }
      ).observe(env);
    }
  }

  /* 6 · 3D Flipping Desk Calendar + Add to Calendar */
  function initDeskCalendar() {
    const pagesEl = $('#pages');
    const dsec = $('#date');
    const dstage = $('#dstage');
    const desk = $('#desk');
    const calAdd = $('#calAdd');
    if (!pagesEl || !dsec || !dstage || !desk) return;

    const MONTHS = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const wy = validDate.getFullYear();
    const wm = validDate.getMonth();
    const wd = validDate.getDate();

    const list = [];
    for (let k = 4; k >= 0; k -= 1) {
      const dd = new Date(wy, wm - k, 1);
      list.push([dd.getFullYear(), dd.getMonth()]);
    }

    function grid(y, m) {
      let h = '<b>M</b><b>T</b><b>W</b><b>T</b><b>F</b><b>S</b><b>S</b>';
      const lead = (new Date(y, m, 1).getDay() + 6) % 7;
      const n = new Date(y, m + 1, 0).getDate();
      for (let i = 0; i < lead; i += 1) h += '<span></span>';
      for (let d = 1; d <= n; d += 1) {
        const wkd = (lead + d - 1) % 7;
        const me = y === wy && m === wm && d === wd;
        const cls = me ? 'day' : wkd > 4 ? 'is-we' : '';
        const ring = me
          ? '<svg class="ring" viewBox="0 0 100 80"><path pathLength="1" d="M60 10C38 4 12 14 10 38s22 36 46 34 38-16 34-36S66 2 40 12"/></svg>'
          : '';
        h += `<span class="${cls}">${d}${ring}</span>`;
      }
      return h;
    }

    const N = list.length;
    pagesEl.innerHTML = list
      .map(
        (it, i) =>
          `<div class="pg" style="z-index:${50 - i}">` +
          `<div class="pg__f"><p class="pg__m">${MONTHS[it[1]]}</p><p class="pg__y">${it[0]}</p><div class="pg__g">${grid(it[0], it[1])}</div></div>` +
          `<div class="pg__b"></div></div>`
      )
      .join('');

    const pgs = [...pagesEl.children];
    let landed = false;
    dsec.style.setProperty('--n', String(N - 1));

    const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

    const calTick = () => {
      const r = dsec.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = still ? 1 : clamp(-r.top / Math.max(1, span));
      const flips = N - 1;
      const f = clamp(p / 0.8) * flips;

      pgs.forEach((pg, i) => {
        if (i >= flips) return;
        const l = ease(clamp(f - i));
        pg.style.setProperty('--a', (-l * 178).toFixed(2));
        pg.style.setProperty('--o', l > 0.42 ? Math.max(0, 1 - (l - 0.42) / 0.2).toFixed(3) : '1');
        pg.style.visibility = l > 0.62 ? 'hidden' : '';
        const nx = pgs[i + 1];
        if (nx) nx.firstChild.style.setProperty('--sh', (Math.sin(l * Math.PI) * 0.3).toFixed(3));
      });

      const L = p > 0.84;
      if (L !== landed) {
        landed = L;
        desk.classList.toggle('is-landed', L);
        dstage.classList.toggle('is-landed', L);
        if (L) buzz(20);
      }
    };

    window.addEventListener('scroll', () => window.requestAnimationFrame(calTick), { passive: true });
    window.addEventListener('resize', calTick);
    calTick();

    if (calAdd) {
      const startUTC = validDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
      const endDate = new Date(validDate.getTime() + 4 * 3600 * 1000);
      const endUTC = endDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
      const venue = mainEvent.venue || config.venueName || '';
      const gUrl =
        `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${coupleNames} Wedding`)}` +
        `&dates=${startUTC}/${endUTC}&location=${encodeURIComponent(venue)}` +
        `&details=${encodeURIComponent(config.invitationMessage || '')}`;

      calAdd.addEventListener('click', () => {
        const isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
        if (isApple) {
          const ics = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'BEGIN:VEVENT',
            `DTSTART:${startUTC}`,
            `DTEND:${endUTC}`,
            `SUMMARY:${coupleNames} Wedding`,
            `LOCATION:${venue}`,
            'END:VEVENT',
            'END:VCALENDAR'
          ].join('\r\n');
          const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'wedding-invitation.ics';
          a.click();
          URL.revokeObjectURL(url);
        } else {
          window.open(gUrl, '_blank', 'noopener');
        }
      });
    }
  }

  /* 7 · 3D Coverflow Photo Carousel */
  let activeSlide = 0;
  function initCarousel() {
    const track = $('#coverflowTrack');
    const dots = $('#coverflowDots');
    const stage = $('#coverflowStage');
    const items = Array.isArray(config.galleryImages) ? config.galleryImages : [];
    if (!track || !dots || !stage || !items.length) return;

    track.innerHTML = '';
    dots.innerHTML = '';

    items.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'coverflow-card';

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
          startAutoplay();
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
        startAutoplay();
      });
      dots.append(dot);
    });

    function updateCarousel() {
      const cards = $$('.coverflow-card', track);
      const dotEls = $$('.coverflow-dot', dots);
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

      dotEls.forEach((dot, idx) => dot.classList.toggle('is-active', idx === activeSlide));
    }

    let autoplayTimer;
    function startAutoplay() {
      window.clearInterval(autoplayTimer);
      if (items.length <= 1) return;
      autoplayTimer = window.setInterval(() => {
        activeSlide = (activeSlide + 1) % items.length;
        updateCarousel();
      }, 3400);
    }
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

  /* 8 · Device-Perfect Countdown */
  function initCountdown() {
    const target = validDate.getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setText('cdDays', String(Math.floor(diff / 86400000)).padStart(2, '0'));
      setText('cdHours', String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0'));
      setText('cdMinutes', String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'));
      setText('cdSeconds', String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'));
    };
    tick();
    window.setInterval(tick, 1000);
  }

  /* 9 · Scroll Reveal & Share */
  function initScrollReveals() {
    const els = $$('.rv');
    if (still || !('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    els.forEach(el => io.observe(el));
  }

  const shareBtn = $('#shareButton');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: document.title,
        text: `You are cordially invited to the wedding of ${coupleNames} (${config.weddingDateDisplay || ''})`.trim(),
        url: window.location.href
      };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(window.location.href);
          showToast('Invitation link copied!');
        } else {
          showToast('Copy the website link from your browser to share.');
        }
      } catch (err) {
        if (err.name !== 'AbortError') showToast('Unable to share from this browser.');
      }
    });
  }

  /* Initialize Everything */
  applyConfig();
  initOpeningVideo();
  createGlitter(85);
  initEnvelopeLetter();
  initDeskCalendar();
  initCarousel();
  initCountdown();
  initScrollReveals();
})();
