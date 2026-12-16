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
/* Video loops: play while visible, pause off-screen, and respect reduced-motion preferences. */
(() => {
  const videos = document.querySelectorAll('.hero-banner-video, .axis-everywhere-video');
  if (!videos.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visibility = new Map();
  const syncVideo = (video) => {
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    if (reduceMotion.matches || visibility.get(video) === false) {
      video.pause();
      return;
    }
    const attempt = video.play();
    if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
  };

  videos.forEach((video) => {
    visibility.set(video, false);
    video.loop = true;
    video.muted = true;
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        visibility.set(entry.target, entry.isIntersecting && entry.intersectionRatio >= 0.12);
        syncVideo(entry.target);
      });
    }, { threshold: [0, 0.12, 0.5], rootMargin: '80px 0px' });
    videos.forEach((video) => observer.observe(video));
  } else {
    videos.forEach((video) => {
      visibility.set(video, true);
      syncVideo(video);
    });
  }

  const onMotionChange = () => videos.forEach(syncVideo);
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', onMotionChange);
  else reduceMotion.addListener(onMotionChange);
})();
