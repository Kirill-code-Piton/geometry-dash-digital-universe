window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Animations = (function () {
  function init() { initScrollReveal(); initTiltCards(); initMagneticButtons(); }
  function initScrollReveal() {
    const targets = document.querySelectorAll('.section-block, .glass-card, .level-card, .timeline-item');
    if (!('IntersectionObserver' in window)) { targets.forEach((el) => el.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    targets.forEach((el) => { el.classList.add('reveal-on-scroll'); observer.observe(el); });
  }
  function initTiltCards() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('.glass-card').forEach((card) => {
      card.classList.add('tilt-card');
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }
  function initMagneticButtons() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('.btn-primary, .btn-hud').forEach((btn) => {
      btn.classList.add('magnetic-btn');
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }
  return { init, initScrollReveal };
})();
