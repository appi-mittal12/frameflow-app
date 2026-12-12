/* Boot and global event delegation */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) { if (UI.notif && !e.target.closest('.drop')) { UI.notif = false; render(true); } return; }
  const f = ACT[el.dataset.act]; if (!f) return;
  if (el.tagName === 'A') e.preventDefault();
  if (el.matches('input[type=checkbox]') || el.matches('.up input')) { return f(el, e); }
  f(el, e);
});
document.addEventListener('input', e => { const el = e.target, n = el.dataset && el.dataset.input; if (n && INPUT[n]) INPUT[n](el, e); });
document.addEventListener('change', e => { const el = e.target, n = el.dataset && el.dataset.change; if (n && INPUT['change_' + n]) INPUT['change_' + n](el, e); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); if (UI.notif) { UI.notif = false; render(true); } } });
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('hashchange', () => {
  const h = location.hash.slice(1), name = Object.keys(HASHES).find(k => HASHES[k] === h) || (VIEWS[h] ? h : null);
  if (name && name !== V.name && !['product', 'booking', 'done'].includes(name)) go(name);
});
function boot() {
  initStore();
  const h = location.hash.slice(1), name = Object.keys(HASHES).find(k => HASHES[k] === h) || (VIEWS[h] ? h : 'home');
  V.name = ['product', 'booking', 'done'].includes(name) ? 'explore' : name;
  if (S.role === 'partner' && !V.name.startsWith('p-')) V.name = 'p-overview';
  render(true);
}
boot();
