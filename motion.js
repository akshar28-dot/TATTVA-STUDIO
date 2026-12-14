(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.querySelector('.motion-progress span');
  const hero = document.querySelector('.hero');
  const heroImage = document.querySelector('.hero-image');
  const quoteImage = document.querySelector('.quote-section > img');
  const footerImage = document.querySelector('.footer-photo > img');

  if (reduceMotion) return;
  root.classList.add('motion-ready');

  // Scroll progress and image parallax are updated in one animation frame.
  let scheduled = false;
  const updateScrollMotion = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
    if (progressBar) progressBar.style.transform = `scaleX(${progress})`;

    if (hero && heroImage) {
      const rect = hero.getBoundingClientRect();
      const amount = Math.max(-24, Math.min(24, -rect.top * .075));
      heroImage.style.translate = `0 ${amount}px`;
    }
    if (quoteImage) {
      const rect = quoteImage.parentElement.getBoundingClientRect();
      quoteImage.style.translate = `0 ${Math.max(-20, Math.min(20, (innerHeight * .5 - rect.top) * -.035))}px`;
    }
    if (footerImage) {
      const rect = footerImage.parentElement.getBoundingClientRect();
      footerImage.style.translate = `0 ${Math.max(-14, Math.min(14, (innerHeight * .5 - rect.top) * -.025))}px`;
    }
    scheduled = false;
  };
  const requestScrollMotion = () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateScrollMotion);
    }
  };
  addEventListener('scroll', requestScrollMotion, { passive: true });
  addEventListener('resize', requestScrollMotion);
  updateScrollMotion();

  // Reveal existing page elements in a deliberate, staggered sequence.
  const revealGroups = [
    ['.bio-photo-wrap', 'motion-from-left'],
    ['.bio-copy', 'motion-from-right'],
    ['.featured-copy', 'motion-from-left'],
    ['.featured-gallery', 'motion-from-right'],
    ['.quote-section blockquote', ''],
    ['.quote-credit', ''],
    ['.award-main', 'motion-from-left'],
    ['.award-card', 'motion-from-right'],
    ['.contact > div', 'motion-from-left'],
    ['.email-button', 'motion-from-right'],
    ['.footer-brand', '']
  ];
  revealGroups.forEach(([selector, direction], index) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.classList.add('motion-reveal');
      if (direction) element.classList.add(direction);
      element.style.setProperty('--motion-delay', `${(index % 3) * 110}ms`);
    });
  });

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -45px 0px' });

  document.querySelectorAll('.motion-reveal').forEach((element) => observer.observe(element));

  // Images use a soft shutter reveal as they enter the viewport.
  const imageObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll(
    '.bio-photo-wrap img, .bio-art, .featured-gallery img, .quote-section > img, .award-main > img, .footer-photo > img'
  ).forEach((img, index) => {
    img.classList.add('motion-image', 'motion-image-pending');
    img.style.transitionDelay = `${(index % 2) * 90}ms`;
    imageObserver.observe(img);
  });

  // Fine-pointer devices get a restrained 3D tilt on the portfolio images.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.featured-gallery img, .bio-art').forEach((img) => {
      img.addEventListener('pointermove', (event) => {
        const rect = img.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        img.style.transform = `perspective(900px) rotateX(${(-y * 2.2).toFixed(2)}deg) rotateY(${(x * 2.2).toFixed(2)}deg) scale(1.012)`;
      });
      img.addEventListener('pointerleave', () => { img.style.transform = ''; });
    });
  }

  // Smooth anchor travel with native browser behaviour preserved as fallback.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();
