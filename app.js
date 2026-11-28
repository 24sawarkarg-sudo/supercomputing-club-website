(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Fullscreen Native HTML5 Intro Video ───────────────────────────────────
  // Plays intro.mp4 from 0:00 with zero YouTube UI or center pause button.
  const bootEl = $('#gpu-boot');
  const skipBtn = $('#gpu-boot-skip');
  const soundBtn = $('#gpu-boot-sound');
  const videoEl = $('#intro-video');

  if (bootEl && videoEl && !prefersReduced) {
    let finished = false;

    const finishBoot = () => {
      if (finished) return;
      finished = true;
      try { videoEl.pause(); } catch { }
      bootEl.classList.add('done');
      videoEl.dispatchEvent(new CustomEvent('_bootdone'));
      setTimeout(() => {
        try { videoEl.removeAttribute('src'); videoEl.load(); } catch { }
      }, 950);
    };

    const enableSound = () => {
      try {
        videoEl.muted = false;
        videoEl.volume = 1;
        if (soundBtn) soundBtn.hidden = true;
      } catch { }
    };

    skipBtn?.addEventListener('click', e => { e.stopPropagation(); finishBoot(); });
    soundBtn?.addEventListener('click', e => { e.stopPropagation(); enableSound(); });
    bootEl.addEventListener('click', enableSound);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') finishBoot(); });

    // Try unmuted autoplay first; if Chrome blocks unmuted autoplay, fall back to muted
    videoEl.muted = false;
    videoEl.play().then(() => {
      if (soundBtn) soundBtn.hidden = true;
    }).catch(() => {
      videoEl.muted = true;
      videoEl.play().catch(finishBoot);
      if (soundBtn) soundBtn.hidden = false;
    });

    // Cut off 6s before the end with smooth blur/zoom exit
    videoEl.addEventListener('timeupdate', () => {
      if (!finished && videoEl.duration > 7 && videoEl.currentTime >= videoEl.duration - 6.0) {
        finishBoot();
      }
    });
    videoEl.addEventListener('ended', finishBoot);
    videoEl.addEventListener('error', finishBoot);
  } else if (bootEl) {
    bootEl.classList.add('done');
  }

  // ── Event Popup Modal ─────────────────────────────────────────────────────
  // Shows automatically 2.8s after the intro finishes (or on page load).
  const eventModal = $('#event-modal');
  const modalClose = $('#event-modal-close');
  const modalRemind = $('#event-modal-remind');

  let modalShownOnce = false;
  let fallbackTimer = null;

  const openModal = () => {
    if (!eventModal || modalShownOnce) return;
    modalShownOnce = true;
    clearTimeout(fallbackTimer);
    eventModal.classList.add('show');
  };

  const closeModal = () => {
    if (!eventModal) return;
    eventModal.classList.remove('show');
  };

  // Close on X button
  modalClose?.addEventListener('click', closeModal);
  // Close on "Later"
  modalRemind?.addEventListener('click', closeModal);
  // Close on Escape key
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  // Auto-open: wait for intro to finish, then show 2.8s later
  const triggerModal = () => setTimeout(openModal, 2800);
  if (bootEl && videoEl && !prefersReduced) {
    videoEl.addEventListener('_bootdone', triggerModal, { once: true });
    fallbackTimer = setTimeout(openModal, 12000);
  } else {
    triggerModal();
  }

  // Mobile menu & single-page anchor navigation.
  const menu = $('.menu-toggle');
  const nav = $('.main-nav');
  const navLinks = $$('.main-nav a');

  menu?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      nav?.classList.remove('open');
      menu?.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll-spy for active nav link.
  const sectionIds = ['home', 'about', 'events', 'team', 'projects'];
  const updateActiveNav = () => {
    let current = 'home';
    const offset = window.scrollY + 140;
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= offset) current = id;
    }
    navLinks.forEach(link => {
      if (link.getAttribute('href') === `#${current}`) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  $$('.year').forEach(el => el.textContent = new Date().getFullYear());

  // Scroll reveals, with a no-animation fallback.
  const revealTargets = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: .08 });
    revealTargets.forEach(el => observer.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('visible'));
  }

  // Terminal code presets on the home hero.
  const codePresets = {
    vector: [
      ['01', '<span class="kw">__global__</span> void <span class="fn">vectorAdd</span>(float *a, float *b, float *c) {'],
      ['02', '  int i = blockIdx.x * blockDim.x + threadIdx.x;'],
      ['03', '  if (i &lt; N) c[i] = a[i] + b[i];'],
      ['04', '}'],
      ['05', '<span class="comment">// Thousands of threads. One parallel workload.</span>']
    ],
    matrix: [
      ['01', '<span class="kw">__global__</span> void <span class="fn">matmul</span>(half *A, half *B, half *C) {'],
      ['02', '  int row = blockIdx.y * blockDim.y + threadIdx.y;'],
      ['03', '  int col = blockIdx.x * blockDim.x + threadIdx.x;'],
      ['04', '  <span class="comment">// Accumulate a tile of matrix products.</span>'],
      ['05', '}']
    ],
    torch: [
      ['01', 'model = <span class="fn">ResNet18</span>().to(<span class="kw">device</span>)'],
      ['02', 'optimizer = AdamW(model.parameters())'],
      ['03', '<span class="kw">for</span> images, labels <span class="kw">in</span> train_loader:'],
      ['04', '  loss = criterion(model(images), labels)'],
      ['05', '  loss.backward(); optimizer.step()']
    ]
  };
  const codeOutput = $('#code-output');
  const codeTabs = $$('.code-tab');
  function setCode(key) {
    if (!codeOutput || !codePresets[key]) return;
    codeOutput.innerHTML = codePresets[key].map(([n, line]) => `<div><span class="ln">${n}</span>${line}</div>`).join('') + '<div><span class="ln">06</span><span class="code-cursor"></span></div>';
    codeTabs.forEach(tab => tab.classList.toggle('active', tab.dataset.code === key));
  }
  codeTabs.forEach(tab => tab.addEventListener('click', () => setCode(tab.dataset.code)));
  if (codeOutput) setCode('vector');

  // Events category filter.
  const eventButtons = $$('.event-filters [data-filter]');
  const eventCards = $$('.event-card[data-category]');
  eventButtons.forEach(btn => btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    eventButtons.forEach(b => b.classList.toggle('active', b === btn));
    eventCards.forEach(card => card.hidden = !(filter === 'all' || card.dataset.category === filter));
  }));

  // Team flashcards: click/tap/keyboard flip support (in addition to hover).
  $$('.flashcard').forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('flipped');
      }
    });
  });
})();
