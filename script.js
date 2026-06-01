/* ============================================================
   MANISH ADTANI â€” PORTFOLIO SCRIPTS
   Phase 1: Loader + Hero Animations + Custom Cursor
   ============================================================ */

(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. CUSTOM CURSOR
     --------------------------------------------------------- */
  const dot = document.getElementById('cursorDot');
  const outline = document.getElementById('cursorOutline');

  if (dot && outline && window.innerWidth > 768) {
    let mouseX = -100, mouseY = -100;
    let outX = -100, outY = -100;
    let rafId;

    // Dot: direct follow
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX - 3 + 'px';
      dot.style.top = mouseY - 3 + 'px';
    });

    // Outline: smooth follow
    function followCursor() {
      const speed = 0.12;
      outX += (mouseX - outX) * speed;
      outY += (mouseY - outY) * speed;
      outline.style.left = outX - 18 + 'px';
      outline.style.top = outY - 18 + 'px';
      rafId = requestAnimationFrame(followCursor);
    }
    followCursor();

    // Hover states
    function addCursorHover() {
      document.querySelectorAll('a, button, .btn, .nav__link, .nav__logo').forEach(el => {
        el.addEventListener('mouseenter', () => outline.classList.add('cursor--hover'));
        el.addEventListener('mouseleave', () => outline.classList.remove('cursor--hover'));
      });
    }

    // Click feedback
    document.addEventListener('mousedown', () => outline.classList.add('cursor--click'));
    document.addEventListener('mouseup', () => outline.classList.remove('cursor--click'));

    // Init after loader
    addCursorHover();
  }

  /* ---------------------------------------------------------
     2. TEXT SPLITTING UTILITY
     --------------------------------------------------------- */
  function splitTextToChars(element) {
    const text = element.textContent;
    element.textContent = '';
    element.setAttribute('aria-label', text);

    text.split('').forEach(char => {
      const span = document.createElement('span');
      span.classList.add('char');
      span.textContent = char === ' ' ? '\u00A0' : char;
      span.setAttribute('aria-hidden', 'true');
      element.appendChild(span);
    });

    return element.querySelectorAll('.char');
  }

  // Split all [data-split] elements
  const splitElements = document.querySelectorAll('[data-split]');
  splitElements.forEach(splitTextToChars);

  /* ---------------------------------------------------------
     3. TYPEWRITER EFFECT
     --------------------------------------------------------- */
  function typeWriter(element, words, opts = {}) {
    const speed = opts.speed || 70;
    const deleteSpeed = opts.deleteSpeed || 40;
    const pauseEnd = opts.pauseEnd || 1400;
    const pauseStart = opts.pauseStart || 300;

    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    function tick() {
      const word = words[wordIdx];

      if (isDeleting) {
        charIdx--;
        element.textContent = word.substring(0, charIdx);
      } else {
        charIdx++;
        element.textContent = word.substring(0, charIdx);
      }

      // Finished typing
      if (!isDeleting && charIdx === word.length) {
        isDeleting = true;
        setTimeout(tick, pauseEnd);
        return;
      }

      // Finished deleting
      if (isDeleting && charIdx === 0) {
        isDeleting = false;
        wordIdx = (wordIdx + 1) % words.length;
        setTimeout(tick, pauseStart);
        return;
      }

      setTimeout(tick, isDeleting ? deleteSpeed : speed);
    }

    tick();
  }

  /* ---------------------------------------------------------
     4. COUNTER ANIMATION
     --------------------------------------------------------- */
  function animateCounter(element, target, duration) {
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.floor(eased * target);

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = target;
      }
    }

    requestAnimationFrame(update);
  }

  /* ---------------------------------------------------------
     5. LOADER ANIMATION TIMELINE
     --------------------------------------------------------- */
  function initLoader() {
    // Lock scroll during loader
    document.body.style.overflow = 'hidden';

    const tl = gsap.timeline({
      onComplete: () => {
        // Unlock scroll
        document.body.style.overflow = '';
        // Show main content
        document.getElementById('main').style.visibility = 'visible';
        // Remove loader from DOM
        document.getElementById('loader').style.display = 'none';
        // Start hero animations
        initHero();
      }
    });

    const firstChars = document.querySelectorAll('.loader-name--first .char');
    const lastChars = document.querySelectorAll('.loader-name--last .char');

    // Step 1: Labels fade in
    tl.to('.loader-label', {
      opacity: 1,
      duration: 0.8,
      stagger: 0.25,
      ease: 'power3.out',
    })

    // Step 2: Counter & progress appear
    .to(['.loader-counter', '.loader-progress'], {
      opacity: 1,
      duration: 0.5,
      stagger: 0.1,
      ease: 'power2.out',
    }, '-=0.3')

    // Step 3: Start counter animation
    .call(() => {
      animateCounter(document.getElementById('counterNum'), 100, 3200);
    })

    // Step 4: Progress bar fills
    .to('#progressFill', {
      width: '100%',
      duration: 3.2,
      ease: 'power2.inOut',
    }, '<')

    // Step 5: MANISH characters fly in
    .to(firstChars, {
      y: '0%',
      opacity: 1,
      duration: 1.1,
      stagger: 0.07,
      ease: 'expo.out',
    }, '-=2.8')

    // Step 6: ADTANI characters slide in
    .to(lastChars, {
      y: '0%',
      opacity: 1,
      duration: 1,
      stagger: 0.06,
      ease: 'expo.out',
    }, '-=2.2')

    // Step 7: Role typewriter appears
    .to('.loader-role', {
      opacity: 1,
      duration: 0.5,
      ease: 'power2.out',
      onComplete: () => {
        typeWriter(
          document.getElementById('typewriterText'),
          [
            'AI Full Stack Developer',
            'AI Solutions Architect',
            'AI Full Stack Expert',
            'Automation Engineer'
          ],
          { speed: 65, deleteSpeed: 35, pauseEnd: 1200 }
        );
      }
    }, '-=1.8')

    // Step 8: Pause to read
    .to({}, { duration: 2.5 })

    // Step 9: Exit â€” content fades up
    .to('.loader-content', {
      y: -40,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.in',
    })

    // Step 10: Exit â€” panels split apart
    .to('.loader-panel--left', {
      xPercent: -100,
      duration: 1.2,
      ease: 'expo.inOut',
    }, '-=0.2')

    .to('.loader-panel--right', {
      xPercent: 100,
      duration: 1.2,
      ease: 'expo.inOut',
    }, '<');
  }

  /* ---------------------------------------------------------
     6. HERO ENTRANCE ANIMATIONS
     --------------------------------------------------------- */
  function initHero() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    tl
    // Nav logo
    .from('.nav__logo', {
      y: -25,
      opacity: 0,
      duration: 0.9,
    })

    // Nav links
    .from('.nav__link', {
      y: -20,
      opacity: 0,
      duration: 0.7,
      stagger: 0.08,
    }, '-=0.5')

    // Tag line
    .to('.hero__tag', {
      opacity: 1,
      duration: 0.7,
      ease: 'power2.out',
    }, '-=0.3')

    // Title lines slide up
    .to('.hero__line-inner', {
      y: '0%',
      duration: 1.2,
      stagger: 0.12,
    }, '-=0.4')

    // Subtitle
    .to('.hero__subtitle', {
      opacity: 1,
      duration: 0.9,
      ease: 'power2.out',
    }, '-=0.6')

    // CTA buttons
    .to('.hero__cta', {
      opacity: 1,
      duration: 0.7,
      ease: 'power2.out',
    }, '-=0.4')

    // Scroll indicator
    .to('.hero__scroll', {
      opacity: 1,
      duration: 0.6,
    }, '-=0.2')

    // Location
    .to('.hero__location', {
      opacity: 1,
      duration: 0.6,
    }, '<');

    // Initialize 3D Globe with bounce entrance
    const globeEl = document.getElementById('heroGlobe');
    if (globeEl && typeof GlobeScene !== 'undefined') {
      try {
        const globe = new GlobeScene(globeEl);

        // Bounce in like a ball landing
        gsap.fromTo(globeEl,
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 1.6,
            ease: 'elastic.out(1, 0.45)',
            delay: 0.3,
            onComplete: () => {
              // After bounce: pop markers one by one
              globe.revealMarkers();
            }
          }
        );
      } catch (e) {
        console.warn('[Globe] Init failed:', e);
      }
    }

    // Start clock
    updateClock();
    setInterval(updateClock, 30000);
  }

  /* ---------------------------------------------------------
     7. LIVE CLOCK (IST)
     --------------------------------------------------------- */
  function updateClock() {
    const el = document.getElementById('heroTime');
    if (!el) return;

    const now = new Date();
    const time = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata'
    });
    el.textContent = time + ' IST';
  }

  /* ---------------------------------------------------------
     8. SCROLL-TRIGGERED ANIMATIONS (Phase 2)
     --------------------------------------------------------- */
  function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    /* ---- Scroll Progress Bar ---- */
    const progressBar = document.getElementById('scrollProgress');
    if (progressBar) {
      window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        progressBar.style.width = progress + '%';
      }, { passive: true });
    }

    /* ---- Nav Glassmorphism on Scroll ---- */
    const nav = document.getElementById('nav');
    if (nav) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
          nav.classList.add('nav--scrolled');
        } else {
          nav.classList.remove('nav--scrolled');
        }
      }, { passive: true });
    }

    /* ---- Active Nav Link Highlighting ---- */
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav__link:not(.nav__link--cta)');

    if (sections.length && navLinks.length) {
      window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
          const top = section.offsetTop - 200;
          if (window.scrollY >= top) {
            current = section.getAttribute('id');
          }
        });

        navLinks.forEach(link => {
          link.classList.remove('nav__link--active');
          if (link.getAttribute('href') === '#' + current) {
            link.classList.add('nav__link--active');
          }
        });
      }, { passive: true });
    }

    /* ---- About Section — Cinematic Reveal ---- */
    // Label clip-path reveal
    gsap.fromTo('.about .section__label',
      { x: -40, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about',
          start: 'top 78%',
          once: true,
        }
      }
    );

    // Title — word by word reveal
    const aboutTitle = document.querySelector('.about__title');
    if (aboutTitle) {
      const words = aboutTitle.innerHTML.split(/(\s+|<[^>]+>)/);
      aboutTitle.innerHTML = words.map(w =>
        w.trim() && !w.startsWith('<') ? `<span class="word-reveal">${w}</span>` : w
      ).join(' ');

      gsap.fromTo('.about__title .word-reveal',
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.about__title',
            start: 'top 80%',
            once: true,
          }
        }
      );
    }

    // Descriptions — stagger with slide
    gsap.fromTo('.about__desc',
      { y: 35, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about__text',
          start: 'top 68%',
          once: true,
        }
      }
    );

    // Stats — individual bounce in
    gsap.fromTo('.stat',
      { y: 40, opacity: 0, scale: 0.9 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.7,
        stagger: 0.12,
        ease: 'back.out(1.5)',
        scrollTrigger: {
          trigger: '.about__stats',
          start: 'top 85%',
          once: true,
          onEnter: () => {
            document.querySelectorAll('.stat__number').forEach(el => {
              const target = parseInt(el.dataset.target, 10);
              animateCounter(el, target, 2000);
            });
          }
        }
      }
    );

    // Photo — scale in + parallax
    gsap.fromTo('.about__photo-wrap',
      { scale: 0.8, opacity: 0, y: 40 },
      {
        scale: 1,
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about__visual',
          start: 'top 78%',
          once: true,
        }
      }
    );

    // Photo parallax on scroll
    gsap.to('.about__photo-wrap', {
      y: -30,
      ease: 'none',
      scrollTrigger: {
        trigger: '.about',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.5,
      }
    });

    // Card slide in with bounce
    gsap.fromTo('.about__card',
      { x: -40, opacity: 0, scale: 0.85 },
      {
        x: 0,
        opacity: 1,
        scale: 1,
        duration: 0.8,
        delay: 0.3,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: '.about__visual',
          start: 'top 70%',
          once: true,
        }
      }
    );

    // Decorative ring
    gsap.fromTo('.about__ring',
      { scale: 0.5, opacity: 0, rotation: -90 },
      {
        scale: 1,
        opacity: 1,
        rotation: 0,
        duration: 1.5,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about__visual',
          start: 'top 75%',
          once: true,
        }
      }
    );

    /* ---- Experience Section ---- */
    gsap.from('.experience .section__label', {
      x: -30,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.experience',
        start: 'top 78%',
      }
    });

    gsap.from('.experience .section__title', {
      y: 40,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.experience',
        start: 'top 75%',
      }
    });

    // Timeline line draws in
    gsap.from('.timeline__line', {
      scaleY: 0,
      transformOrigin: 'top center',
      duration: 1.5,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.timeline-story',
        start: 'top 80%',
      }
    });

    // Story chapters slide in
    document.querySelectorAll('.story__chapter').forEach((chapter, i) => {
      gsap.to(chapter, {
        opacity: 1,
        x: 0,
        duration: 1,
        delay: i * 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: chapter,
          start: 'top 85%',
          once: true,
          onEnter: () => chapter.classList.add('is-visible'),
        }
      });
    });

    // Line fill on scroll
    ScrollTrigger.create({
      trigger: '.timeline-story',
      start: 'top 70%',
      end: 'bottom 40%',
      scrub: 1,
      onUpdate: (self) => {
        const fill = document.querySelector('.timeline-story__line-fill');
        if (fill) fill.style.height = (self.progress * 100) + '%';
      }
    });

    /* ---- Skills Section ---- */
    gsap.from('.skills .section__label', {
      x: -30,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.skills',
        start: 'top 78%',
      }
    });

    gsap.from('.skills .section__title', {
      y: 40,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.skills',
        start: 'top 75%',
      }
    });

    // Columns stagger in
    gsap.fromTo('.skills__col',
      { y: 50, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.skills__grid',
          start: 'top 85%',
          once: true,
        }
      }
    );

    // Ring fill animation
    ScrollTrigger.create({
      trigger: '.skills__grid',
      start: 'top 80%',
      onEnter: () => {
        const CIRCUMFERENCE = 326.73;
        document.querySelectorAll('.skill__ring-fill').forEach((ring, i) => {
          const pct = parseInt(ring.dataset.percent, 10) || 0;
          const offset = CIRCUMFERENCE * (1 - pct / 100);
          // Stagger each ring
          setTimeout(() => {
            ring.style.strokeDashoffset = offset;
          }, i * 80);
        });
      }
    });

    /* ---- Projects Section ---- */
    gsap.from('.projects .section__label', {
      x: -30,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.projects',
        start: 'top 78%',
      }
    });

    gsap.from('.projects .section__title', {
      y: 40,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.projects',
        start: 'top 75%',
      }
    });

    gsap.from('.project-tilt', {
      y: 60,
      opacity: 0,
      duration: 1,
      stagger: 0.2,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.projects__grid',
        start: 'top 80%',
      }
    });

    /* ---- Contact Section ---- */
    gsap.from('.contact__cta .section__label', {
      y: 20,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      immediateRender: false,
      scrollTrigger: {
        trigger: '.contact',
        start: 'top 78%',
      }
    });

    gsap.from('.contact__title', {
      y: 50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      immediateRender: false,
      scrollTrigger: {
        trigger: '.contact',
        start: 'top 75%',
      }
    });

    gsap.from('.contact__subtitle', {
      y: 30,
      opacity: 0,
      duration: 0.8,
      delay: 0.2,
      ease: 'power3.out',
      immediateRender: false,
      scrollTrigger: {
        trigger: '.contact',
        start: 'top 75%',
      }
    });

    gsap.from('.contact__btns', {
      y: 30,
      opacity: 0,
      duration: 0.8,
      delay: 0.3,
      ease: 'power3.out',
      immediateRender: false,
      scrollTrigger: {
        trigger: '.contact',
        start: 'top 70%',
      }
    });

    gsap.fromTo('.contact__card',
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.contact__grid',
          start: 'top 85%',
          once: true,
        }
      }
    );
  }

  /* ---------------------------------------------------------
     9. PROJECT 3D TILT + GLOW EFFECT
     --------------------------------------------------------- */
  function initProjectTilt() {
    document.querySelectorAll('.project-tilt').forEach(wrapper => {
      const card = wrapper.querySelector('.project');
      const glow = card.querySelector('.project__glow');

      wrapper.addEventListener('mousemove', (e) => {
        const rect = wrapper.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;

        // Tilt (max Â±8 degrees)
        const rotateY = ((x - cx) / cx) * 8;
        const rotateX = ((cy - y) / cy) * 8;

        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;

        // Move glow to cursor position
        if (glow) {
          glow.style.left = x + 'px';
          glow.style.top = y + 'px';
        }
      });

      wrapper.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateX(0) rotateY(0) translateZ(0)';
      });
    });
  }

  /* ---------------------------------------------------------
     10. MAGNETIC BUTTONS
     --------------------------------------------------------- */
  function initMagneticBtns() {
    document.querySelectorAll('.magnetic-btn').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
      });
    });
  }

  /* ---------------------------------------------------------
     11. SMOOTH SCROLL NAV
     --------------------------------------------------------- */
  function initSmoothNav() {
    document.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
  }

  /* ---------------------------------------------------------
     12. GALLERY LIGHTBOX
     --------------------------------------------------------- */
  function initGallery() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const track = document.getElementById('galleryTrack');
    const cards = document.querySelectorAll('.gallery__card');
    const prevBtn = document.getElementById('galPrev');
    const nextBtn = document.getElementById('galNext');

    if (!track || !cards.length) return;

    // Arrow navigation
    const scrollAmount = 280 * 3;
    if (prevBtn) prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
    if (nextBtn) nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });

    // Drag to scroll
    let isDown = false, startX, scrollLeft;
    track.addEventListener('mousedown', (e) => {
      isDown = true;
      track.style.scrollBehavior = 'auto';
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
    });
    track.addEventListener('mouseleave', () => { isDown = false; });
    track.addEventListener('mouseup', () => {
      isDown = false;
      track.style.scrollBehavior = 'smooth';
    });
    track.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 2;
      track.scrollLeft = scrollLeft - walk;
    });

    // Lightbox
    let currentIndex = 0;
    const images = Array.from(cards).map(c => c.querySelector('img').src);

    function openLightbox(index) {
      currentIndex = index;
      lightboxImg.src = images[currentIndex];
      lightbox.classList.add('lightbox--open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('lightbox--open');
      document.body.style.overflow = '';
    }

    function navigate(dir) {
      currentIndex = (currentIndex + dir + images.length) % images.length;
      lightboxImg.style.animation = 'none';
      lightboxImg.offsetHeight;
      lightboxImg.style.animation = '';
      lightboxImg.src = images[currentIndex];
    }

    cards.forEach((card, i) => {
      card.addEventListener('click', () => openLightbox(i));
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => navigate(-1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => navigate(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('lightbox--open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigate(-1);
      if (e.key === 'ArrowRight') navigate(1);
    });

    // Scroll animations
    gsap.from('.gallery .section__label', {
      x: -30, opacity: 0, duration: 0.8,
      ease: 'power3.out', immediateRender: false,
      scrollTrigger: { trigger: '.gallery', start: 'top 80%' }
    });

    gsap.from('.gallery .section__title', {
      y: 30, opacity: 0, duration: 1,
      ease: 'power3.out', immediateRender: false,
      scrollTrigger: { trigger: '.gallery', start: 'top 78%' }
    });

    gsap.fromTo('.gallery__card',
      { x: 60, opacity: 0, scale: 0.9 },
      {
        x: 0, opacity: 1, scale: 1,
        duration: 0.6, stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.gallery__track-wrap', start: 'top 85%', once: true }
      }
    );
  }

  /* ---------------------------------------------------------
     13. INIT ON LOAD
     --------------------------------------------------------- */
  window.addEventListener('load', () => {
    initLoader();
    setTimeout(() => {
      initScrollAnimations();
      initProjectTilt();
      initMagneticBtns();
      initSmoothNav();
      initGallery();
    }, 100);
  });

})();
