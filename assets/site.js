(() => {
  document.documentElement.classList.add('js-enabled');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#primary-navigation');

  if (menuButton && navigation) {
    const links = navigation.querySelectorAll('a');
    const mobileQuery = window.matchMedia('(max-width: 860px)');
    navigation.setAttribute('aria-hidden', mobileQuery.matches ? 'true' : 'false');

    const closeMenu = (returnFocus = false) => {
      navigation.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Abrir menú');
      navigation.setAttribute('aria-hidden', mobileQuery.matches ? 'true' : 'false');
      if (returnFocus) menuButton.focus();
    };

    const openMenu = () => {
      navigation.classList.add('is-open');
      menuButton.setAttribute('aria-expanded', 'true');
      menuButton.setAttribute('aria-label', 'Cerrar menú');
      navigation.setAttribute('aria-hidden', 'false');
      const firstLink = navigation.querySelector('a');
      if (firstLink) firstLink.focus();
    };

    menuButton.addEventListener('click', () => {
      const expanded = menuButton.getAttribute('aria-expanded') === 'true';
      expanded ? closeMenu() : openMenu();
    });

    links.forEach((link) => link.addEventListener('click', () => closeMenu()));

    document.addEventListener('keydown', (event) => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      if (event.key === 'Escape' && isOpen) {
        closeMenu(true);
        return;
      }
      if (event.key === 'Tab' && isOpen && links.length) {
        const lastLink = links[links.length - 1];
        if (event.shiftKey && document.activeElement === menuButton) {
          event.preventDefault();
          lastLink.focus();
        } else if (event.shiftKey && document.activeElement === links[0]) {
          event.preventDefault();
          menuButton.focus();
        } else if (!event.shiftKey && document.activeElement === menuButton) {
          event.preventDefault();
          links[0].focus();
        } else if (!event.shiftKey && document.activeElement === lastLink) {
          event.preventDefault();
          menuButton.focus();
        }
      }
    });

    const syncNavigationOnResize = () => closeMenu();
    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', syncNavigationOnResize);
    else mobileQuery.addListener(syncNavigationOnResize);
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduceMotion.matches && typeof window.IntersectionObserver === 'function') {
    const targets = document.querySelectorAll('[data-reveal]');
    if (targets.length) {
      document.documentElement.classList.add('reveal-ready');
      const observer = new window.IntersectionObserver((entries, instance) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            instance.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
      targets.forEach((target) => observer.observe(target));

      const revealAllIfReduced = (event) => {
        if (event.matches) {
          document.documentElement.classList.remove('reveal-ready');
          targets.forEach((target) => target.classList.add('is-visible'));
          observer.disconnect();
        }
      };
      if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', revealAllIfReduced);
      else reduceMotion.addListener(revealAllIfReduced);
    }
  }
})();


/* Scroll-linked AXIS Everywhere showcase. Seeking follows scroll in both directions. */
(() => {
  const section = document.querySelector('[data-axis-scrub]');
  if (!section) return;
  const video = section.querySelector('video');
  if (!video) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduceMotion.matches) {
    video.controls = true;
    video.muted = false;
    return;
  }

  let duration = 0;
  let frame = 0;
  let lastTime = -1;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const update = () => {
    frame = 0;
    if (!duration || !Number.isFinite(duration)) return;
    const rect = section.getBoundingClientRect();
    const travel = Math.max(1, section.offsetHeight - window.innerHeight);
    const progress = clamp(-rect.top / travel, 0, 1);
    const target = progress * duration;
    if (Math.abs(target - lastTime) > 0.035) {
      try {
        video.currentTime = target;
        lastTime = target;
      } catch (_) {
        /* Metadata/seekable range may not be ready yet; next scroll retries. */
      }
    }
  };

  const requestUpdate = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };

  video.addEventListener('loadedmetadata', () => {
    duration = video.duration;
    requestUpdate();
  }, { once: true });
  video.addEventListener('durationchange', () => {
    if (Number.isFinite(video.duration)) duration = video.duration;
  });
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  reduceMotion.addEventListener?.('change', event => {
    if (event.matches) window.location.reload();
  });
  requestUpdate();
})();
