window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Navigation = (function () {
  function init() {
    const hudHeader = document.getElementById('hudHeader');
    const hudNav = document.getElementById('hudNav');
    const btnBurger = document.getElementById('btnBurger');
    const btnImmersion = document.getElementById('btnImmersion');
    const btnExitImmersion = document.getElementById('btnExitImmersion');

    const dropdowns = document.querySelectorAll('.nav-dropdown');
    dropdowns.forEach((dd) => {
      const toggle = dd.querySelector('.dropdown-toggle');
      if (!toggle) return;
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dd.classList.contains('open');
        dropdowns.forEach((other) => other.classList.remove('open'));
        dd.classList.toggle('open', !isOpen);
        toggle.setAttribute('aria-expanded', String(!isOpen));
      });
    });

    document.addEventListener('click', () => dropdowns.forEach((dd) => dd.classList.remove('open')));

    if (btnBurger && hudNav) {
      btnBurger.addEventListener('click', () => {
        const opened = hudNav.classList.toggle('mobile-open');
        btnBurger.setAttribute('aria-expanded', String(opened));
      });
    }

    function setImmersion(active) {
      if (hudHeader) hudHeader.classList.toggle('immersion-hidden', active);
      if (btnExitImmersion) btnExitImmersion.classList.toggle('hidden', !active);
    }

    if (btnImmersion) btnImmersion.addEventListener('click', () => setImmersion(true));
    if (btnExitImmersion) btnExitImmersion.addEventListener('click', () => setImmersion(false));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setImmersion(false);
        closeModal();
      }
    });

    const modal = document.getElementById('gdModal');
    const modalClose = document.getElementById('modalClose');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    }
  }

  function openModal(tag, title, htmlBody) {
    const modal = document.getElementById('gdModal');
    if (!modal) return;
    document.getElementById('modalTag').textContent = tag;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = htmlBody;
    modal.classList.remove('hidden');
  }

  function closeModal() {
    const modal = document.getElementById('gdModal');
    if (modal) modal.classList.add('hidden');
  }

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

  return { init, openModal, closeModal, showToast };
})();
