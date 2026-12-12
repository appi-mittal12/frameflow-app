/* Shell, router, shared components */
const V = { name: 'home', params: {} };
const UI = { notif: false, menu: false, gal: 0, calMonth: null, onb: { step: 0 }, bkTab: 'current', pTab: 'all', sel: null };
const ACT = {};
const VIEWS = {};
const HASHES = { home: 'home', explore: 'explore', kits: 'kits', rentals: 'rentals', cart: 'cart', onboarding: 'join', product: 'gear', booking: 'booking', done: 'done' };
const CREATOR_NAV = [['explore', 'Explore Gear'], ['how', 'How It Works'], ['partners', 'Rental Partners'], ['about', 'About']];
const PNAV = [['p-overview', 'Overview', 'layout-dashboard'], ['p-inventory', 'Inventory', 'boxes'], ['p-bookings', 'Bookings', 'clipboard-list'], ['p-condition', 'Condition', 'camera'], ['p-deposits', 'Deposits', 'wallet'], ['p-analytics', 'Analytics', 'chart-column']];

function go(name, params = {}, opts = {}) {
  V.name = name; V.params = params; UI.notif = false; UI.menu = false; closeModal();
  try { history.replaceState(null, '', '#' + (HASHES[name] || name)); } catch (e) { }
  render(opts.keep);
}
function render(keep) {
  const app = $('#app'), isP = S.role === 'partner';
  if (isP && !V.name.startsWith('p-')) { V.name = 'p-overview'; }
  if (!isP && V.name.startsWith('p-')) { V.name = 'home'; }
  const view = VIEWS[V.name] || VIEWS.home;
  const body = view(V.params);
  app.innerHTML = isP ? partnerShell(body) : creatorShell(body);
  document.body.classList.toggle('has-bn', !isP);
  if (!keep) window.scrollTo(0, 0);
  if (V.name === 'home' && $('#hero3d')) mountHero($('#hero3d'));
  onScroll();
  if (VIEWS[V.name + ':after']) VIEWS[V.name + ':after']();
}
function onScroll() {
  const h = $('.hdr'); if (!h) return; const y = window.scrollY > 24, home = V.name === 'home';
  h.classList.toggle('scrolled', y); h.classList.toggle('dark', home && !y);
}

/* toasts and modals */
function toast(msg, type = 'ok') {
  const t = document.createElement('div'); t.className = 'toast ' + (type === 'err' ? 'err' : '');
  t.innerHTML = `${ic(type === 'err' ? 'triangle-alert' : 'circle-check', 20)}<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(t); setTimeout(() => { t.style.opacity = 0; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, 3200);
}
function openModal(title, body, wide) {
  $('#modal-root').innerHTML = `<div class="ovl" data-act="closeOvl"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-h"><h3>${esc(title)}</h3><button class="icbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div><div class="modal-b">${body}</div></div></div>`;
  const f = $('#modal-root .in'); if (f && window.innerWidth > 760) f.focus();
}
function closeModal() { $('#modal-root').innerHTML = ''; }
ACT.closeModal = closeModal;
ACT.closeOvl = (el, e) => { if (e.target === el) closeModal(); };

/* shared bits */
const pill = (b) => `<span class="pill t-${STATUS[b.status].tone}">${esc(statusLabel(b))}</span>`;
const tone = (t, txt) => `<span class="pill t-${t}">${txt}</span>`;
const stars = n => `<span class="stars">${ic('star', 14)}<span class="num">${n.toFixed(1)}</span></span>`;
const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const cartCount = () => S.cart.items.length;
const unread = () => S.notes.filter(n => !n.read && (S.role === 'partner' ? n.role === 'partner' && n.p === S.partnerId : n.role === 'creator')).length;
function availInfo(p) {
  const { start, end } = S.search;
  if (p.status !== 'available') return { t: 'Under repair', tone: 'amber', ok: false };
  if (start && end) return isFree(p.id, start, end) ? { t: `Free ${dshow(start)} to ${dshow(end)}`, tone: 'green', ok: true } : { t: 'Booked for your dates', tone: 'red', ok: false };
  return isFree(p.id, dadd(TODAY, 1), dadd(TODAY, 2)) ? { t: 'Available', tone: 'green', ok: true } : { t: 'Limited dates', tone: 'amber', ok: true };
}
function productCard(p) {
  const pt = getPartner(p.partner), a = availInfo(p), inCart = S.cart.items.includes(p.id);
  return `<article class="pc" data-pid="${p.id}"><div class="im" data-act="open" data-id="${p.id}">${prodImg(p, 0)}<span class="badge">${tone(a.tone, esc(a.t))}</span></div>
  <div class="bd"><div class="meta"><span class="b">${esc(p.brand.replace(' curated', ''))}</span><span class="vf" title="Verified partner">${ic('badge-check', 14)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px">${esc(pt.name)}</span></span></div>
  <h3 data-act="open" data-id="${p.id}">${esc(p.name)}</h3>
  <div class="meta">${stars(p.rating)}<span>(${p.reviews})</span><span class="hide-m">· ${esc(pt.area)}</span></div>
  <div class="pr"><b class="num">${inr(p.price)}</b><span class="mute sm">/day</span></div><div class="xs mute">Deposit ${inr(p.deposit)} (refundable)</div>
  <div class="acts"><button class="btn btn-o btn-sm" data-act="open" data-id="${p.id}">View details</button>
  <button class="btn ${inCart ? 'btn-o' : 'btn-p'} btn-sm" data-act="${inCart ? 'toCart' : 'addCart'}" data-id="${p.id}" ${!a.ok && !inCart ? 'disabled' : ''}>${ic(inCart ? 'check' : 'plus', 16)} ${inCart ? 'In cart' : 'Add to cart'}</button></div></div></article>`;
}

/* shells */
function creatorShell(body) {
  const u = S.user, nav = CREATOR_NAV.map(([k, l]) => `<a href="#" data-act="nav" data-k="${k}" class="${(k === 'explore' && ['explore', 'product'].includes(V.name)) ? 'on' : ''}">${l}</a>`).join('');
  const bell = `<div style="position:relative"><button class="icbtn" data-act="bell" aria-label="Notifications">${ic('bell')}${unread() ? `<span class="dot">${unread()}</span>` : ''}</button>${UI.notif ? notifPanel() : ''}</div>`;
  const auth = u && !u.guest ? `<button class="avatar" data-act="profile" aria-label="Profile">${esc(initials(u.name))}</button>` : `<button class="btn btn-g btn-sm hide-m" data-act="login">Log in</button><button class="btn btn-p btn-sm hide-m" data-act="join">Sign up</button>`;
  const bn = [['home', 'Home', 'house'], ['explore', 'Explore', 'compass'], ['kits', 'Kits', 'layers'], ['rentals', 'Rentals', 'package'], ['cart', 'Cart', 'shopping-bag']].map(([k, l, i]) => `<button class="${(V.name === k || (k === 'explore' && V.name === 'product') || (k === 'rentals' && V.name === 'booking')) ? 'on' : ''}" data-act="go" data-to="${k}">${ic(i, 22)}<span>${l}</span>${k === 'cart' && cartCount() ? `<span class="dot">${cartCount()}</span>` : ''}</button>`).join('');
  return `<header class="hdr ${V.name === 'home' ? 'dark' : ''}"><div class="wrap"><a href="#" class="logo" data-act="go" data-to="home"><i></i>FRAMEFLOW</a><nav class="nav">${nav}</nav>
  <div class="hdr-r"><div class="seg hide-m" role="group" aria-label="Switch demo role"><button class="on" data-act="role" data-r="creator">Creator</button><button data-act="role" data-r="partner">Partner</button></div>
  <button class="chip city" data-act="cityM" aria-label="Change city">${ic('map-pin', 15)}<span>${esc(S.city)}</span></button><button class="icbtn" data-act="go" data-to="cart" aria-label="Cart">${ic('shopping-bag')}${cartCount() ? `<span class="dot">${cartCount()}</span>` : ''}</button>${bell}${auth}
  <button class="icbtn burger" data-act="menu" aria-label="Menu">${ic(UI.menu ? 'x' : 'menu')}</button></div></div>${UI.menu ? mobileMenu() : ''}</header>
  <main id="main">${body}</main><nav class="bnav" aria-label="Primary">${bn}</nav>`;
}
function mobileMenu() {
  return `<div style="position:absolute;left:0;right:0;top:var(--nav);background:#fff;color:var(--ink);box-shadow:var(--sh2);padding:12px 16px 18px;display:flex;flex-direction:column;gap:4px">${CREATOR_NAV.map(([k, l]) => `<a href="#" class="btn btn-g" style="justify-content:flex-start" data-act="nav" data-k="${k}">${l}</a>`).join('')}
  <div class="seg" style="align-self:flex-start;margin:8px 0"><button class="on" data-act="role" data-r="creator">Creator</button><button data-act="role" data-r="partner">Partner view</button></div>
  ${S.user && !S.user.guest ? '' : `<div class="grid2"><button class="btn btn-o" data-act="login">Log in</button><button class="btn btn-p" data-act="join">Sign up</button></div>`}</div>`;
}
function notifPanel() {
  const list = S.notes.filter(n => S.role === 'partner' ? (n.role === 'partner' && n.p === S.partnerId) : n.role === 'creator').slice(0, 8);
  return `<div class="drop"><div class="rowb" style="padding:10px 12px"><b>Notifications</b><button class="btn btn-g btn-sm" data-act="readAll">Mark all read</button></div>${list.length ? list.map(n => `<button class="ni ${n.read ? '' : 'un'}" data-act="noteGo" data-id="${n.id}"><span class="grow"><span style="display:block;font-weight:600">${esc(n.text)}</span><span class="xs mute">${tshow(n.at)}</span></span></button>`).join('') : '<div class="empty sm">You are all caught up.</div>'}</div>`;
}
function partnerShell(body) {
  const pt = getPartner(S.partnerId), pend = partnerBookings().filter(b => b.status === 'requested').length;
  const link = ([k, l, i]) => `<button class="nv ${V.name === k ? 'on' : ''}" data-act="go" data-to="${k}">${ic(i, 20)}${l}${k === 'p-bookings' && pend ? `<span class="cnt">${pend}</span>` : ''}</button>`;
  const bell = `<div style="position:relative"><button class="icbtn" data-act="bell" aria-label="Notifications">${ic('bell')}${unread() ? `<span class="dot">${unread()}</span>` : ''}</button>${UI.notif ? notifPanel() : ''}</div>`;
  return `<div class="pshell"><aside class="side"><div class="logo"><i></i>FRAMEFLOW</div><div class="xs" style="padding:0 14px 8px;color:#98a0bf;letter-spacing:.1em;font-weight:800">PARTNER DASHBOARD</div>${PNAV.map(link).join('')}
  <div style="margin-top:auto;padding:14px;border-radius:16px;background:rgba(255,255,255,.07);font-size:13px"><div class="b">${esc(pt.name)}</div><div style="color:#98a0bf">${esc(pt.area)}, ${esc(pt.city)}</div></div></aside>
  <div class="pmain"><div class="ptop"><div class="logo bm" style="font-size:15px"><i></i></div><select class="in" style="max-width:260px;min-height:42px" id="pswitch" data-change="pswitch" aria-label="Switch rental partner">${CITIES.map(c => `<optgroup label="${c}">${PARTNERS.filter(p => p.city === c).map(p => `<option value="${p.id}" ${p.id === S.partnerId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</optgroup>`).join('')}</select>
  <span class="pill t-violet hide-m">${ic('badge-check', 14)} Verified partner</span><div class="hdr-r"><div class="seg"><button data-act="role" data-r="creator">Creator</button><button class="on" data-act="role" data-r="partner">Partner</button></div>${bell}</div></div>
  <main class="pbody" id="main">${body}</main></div>
  <nav class="pbn" aria-label="Partner">${PNAV.map(([k, l, i]) => `<button class="${V.name === k ? 'on' : ''}" data-act="go" data-to="${k}">${ic(i, 21)}<span>${l}</span></button>`).join('')}</nav></div>`;
}

/* global actions */
ACT.go = el => go(el.dataset.to);
ACT.nav = (el) => {
  const k = el.dataset.k; UI.menu = false;
  if (k === 'explore') return go('explore');
  const scroll = () => { const t = $('#sec-' + k); if (t) t.scrollIntoView({ behavior: 'smooth' }); };
  if (V.name !== 'home') { go('home'); setTimeout(scroll, 60); } else { render(true); setTimeout(scroll, 30); }
};
ACT.cityM = () => openModal('Choose your city', `<p class="mute sm">FRAMEFLOW is live in India's eight largest metros (demo data). Gear, prices and rental houses change with your city.</p><div class="grid2">${CITIES.map(c => `<button class="bk-row" style="padding:14px" data-act="setCity" data-c="${c}"><span class="avatar" style="${c === S.city ? '' : 'background:var(--lav-s);color:var(--violet)'}">${ic('map-pin', 18)}</span><span class="grow"><b>${c}</b><br><span class="xs mute">${PARTNERS.filter(p => p.city === c).length} verified partners</span></span>${c === S.city ? ic('check') : ''}</button>`).join('')}</div>`);
function setCity(c) {
  const had = S.cart.items.length; S.city = c; S.filters.partner = 'all'; S.cart.items = S.cart.items.filter(id => getPartner(getProduct(id).partner).city === c);
  save(); closeModal(); if (V.name === 'product' && !inCity(getProduct(V.params.id))) go('explore'); else render(true);
  toast(`Showing gear in ${c}` + (had > S.cart.items.length ? '. Cart items from other cities were removed' : ''));
}
ACT.setCity = el => setCity(el.dataset.c);
ACT.menu = () => { UI.menu = !UI.menu; render(true); };
ACT.bell = () => { UI.notif = !UI.notif; render(true); };
ACT.readAll = () => { S.notes.forEach(n => { if (S.role === 'partner' ? n.role === 'partner' : n.role === 'creator') n.read = true; }); save(); render(true); };
ACT.noteGo = el => { const n = S.notes.find(x => String(x.id) === el.dataset.id); if (n) { n.read = true; save(); const [to, id] = n.to || []; if (to === 'booking') go('booking', { id }); else if (to) { UI.sel = id; go(to); } else render(true); } };
ACT.role = el => { const r = el.dataset.r; if (r === 'partner') { S.role = 'partner'; save(); go('p-overview'); toast('Switched to rental partner view'); } else { S.role = 'creator'; if (!S.user) S.user = { ...S.renters.u1, demo: true }; save(); go('home'); toast('Switched to creator view'); } };
ACT.login = () => openModal('Log in to FRAMEFLOW', `<p class="mute sm">This is a demo. Choose a sample account. No password or real OTP is needed.</p>
  <button class="bk-row" data-act="demoLogin" data-r="creator"><span class="avatar">RM</span><span class="grow"><b>Riya Menon</b><br><span class="sm mute">Creator, 48K followers, 6 past rentals</span></span>${ic('chevron-right')}</button>
  <button class="bk-row" data-act="demoLogin" data-r="partner"><span class="avatar" style="background:var(--navy)">LL</span><span class="grow"><b>Lens & Light Rentals</b><br><span class="sm mute">Rental partner, Indiranagar</span></span>${ic('chevron-right')}</button>
  <button class="btn btn-o btn-blk" data-act="join">Create a new creator profile</button>`);
ACT.demoLogin = el => { closeModal(); if (el.dataset.r === 'partner') { S.role = 'partner'; S.partnerId = 'p1'; save(); go('p-overview'); } else { S.role = 'creator'; S.user = { ...S.renters.u1, demo: true }; save(); go('home'); } toast('Logged in with demo account'); };
ACT.join = () => { closeModal(); UI.menu = false; UI.onb = { step: 0, d: {} }; go('onboarding'); };
ACT.profile = () => { const u = S.user; openModal('Your profile', `<div class="row"><span class="avatar" style="width:54px;height:54px;font-size:18px">${esc(initials(u.name))}</span><div><b>${esc(u.name)}</b><div class="sm mute">${esc(u.handle || '')} · ${esc(u.city || CITY)}</div></div></div>
  <div class="grid2"><button class="btn btn-o" data-act="go" data-to="rentals">My Rentals</button><button class="btn btn-o" data-act="logout">Log out</button></div>
  <button class="btn btn-g btn-blk" data-act="reset">${ic('rotate-ccw', 16)} Reset all demo data</button>`); };
ACT.logout = () => { closeModal(); S.user = null; save(); go('home'); toast('Logged out'); };
ACT.reset = () => { closeModal(); resetDemo(); go('home'); toast('Demo data reset'); };
