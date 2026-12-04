// Local interactive helpers for Super Fit static rebuild
document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.remove('no-js', 'lock');
  document.documentElement.classList.add('js');

  // Ensure all carousel prev/next buttons scroll their target smoothly
  document.querySelectorAll('button[is="prev-button"], button[is="next-button"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const el = targetId ? document.getElementById(targetId) : btn.closest('section')?.querySelector('scroll-carousel, .product-list');
      if (!el) return;
      const dir = btn.getAttribute('is') === 'prev-button' ? -1 : 1;
      el.scrollBy({ left: dir * Math.max(300, el.clientWidth * 0.7), behavior: 'smooth' });
    });
  });
});
