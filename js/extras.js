/* Additions from the creator-economy case study: ID verification, creator profile, notification
   preferences, pickup pass, delivery OTP, transit responsibility, extensions, cancellation policy,
   receipts and statements, community tips, alternatives, and admin-side today board, insurance,
   GST, rate sheet, incidents and pilot economics. */

/* ---------- state ---------- */
const XDEF_TIPS = {};
function xEnsure() {
  if (!S) return;
  const x = S.x || (S.x = { cfg: {}, tips: {}, prefs: null });
  Object.keys(PARTNERS_ALL()).forEach(pid => {
    if (!x.cfg[pid]) x.cfg[pid] = { gst: 18, minInsure: 100000, freeHours: 48, lateFee: 20, policies: [{ id: 'POL-' + pid.toUpperCase(), insurer: 'Bajaj Allianz', cover: 500000, expiry: dadd(TODAY, 220), excl: 'Cosmetic wear, loss without a police report, intentional damage' }] };
  });
  S.products.forEach(p => {
    if (!p.serial) p.serial = 'FF-' + String(p.id).padStart(4, '0');
    if (!p.value) p.value = p.deposit * 10;
    if (p.policy === undefined) p.policy = x.cfg[p.partner] ? x.cfg[p.partner].policies[0].id : '';
    if (!p.ctips) p.ctips = [];
  });
  if (!x.prefs) x.prefs = {};
  if (S.user && !S.user.kyc) S.user.kyc = { status: S.user.demo ? 'verified' : 'none' };
}
function PARTNERS_ALL() { const o = {}; (typeof PARTNERS !== 'undefined' ? PARTNERS : []).forEach(p => o[p.id] = p); S.bookings.forEach(b => { if (b.partner && !o[b.partner]) o[b.partner] = {}; }); S.products.forEach(p => { if (p.partner && !o[p.partner]) o[p.partner] = {}; }); return o; }
const _render = render; render = function (k) { try { xEnsure(); } catch (e) { } _render(k); };
HASHES.account = 'account';
const XCFG = () => { xEnsure(); return S.x.cfg[S.partnerId]; };
const lateFeeOf = b => { const d = Math.max(0, ddiff(b.end, TODAY)); return d * b.items.reduce((a, id) => a + getProduct(id).price, 0) * FEES.lateMultiplier; };
const otpOf = (b, k) => String((parseInt(b.id.replace(/\D/g, ''), 10) * (k === 'c' ? 7919 : 4973) + 1357) % 10000).padStart(4, '0');
const KYC_LABEL = { none: ['grey', 'Not verified'], pending: ['amber', 'Verification pending'], verified: ['green', 'Verified'], rejected: ['red', 'Rejected'] };
const urlOK = (u, host) => { try { const x = new URL(u.startsWith('http') ? u : 'https://' + u); return host.test(x.hostname) && x.pathname.length > 1; } catch (e) { return false; } };

/* ---------- sign-up mode (R1.1) and ID verification (R1.4, R1.5) ---------- */
const _join = ACT.join;
ACT.join = () => { closeModal(); UI.menu = false; openModal('How would you like to start?', `<div class="col"><button class="card opt-card" data-act="xGuest" style="text-align:left;cursor:pointer"><b>Continue as guest</b><div class="sm mute">Needs only your name, mobile number and location. Upgrade to a creator profile any time.</div></button><button class="card opt-card" data-act="xCreator" style="text-align:left;cursor:pointer"><b>Create a creator profile</b><div class="sm mute">Add Instagram, YouTube and past work so rental houses know you. Same phone OTP either way.</div></button></div>`); };
ACT.xGuest = () => { closeModal(); ACT.guest(); };
ACT.xCreator = () => { closeModal(); _join(); };
function kycModal() {
  openModal('Verify your ID before your first booking', `<p class="mute sm">Rental houses lend high-value gear, so they need to know who is renting. You only do this once. Your cart is kept. (Demo: files are checked on screen and are not uploaded anywhere.)</p>
  <div class="field"><label for="k-t">ID type</label><select id="k-t"><option>Aadhaar</option><option>Driving licence</option><option>Passport</option><option>Voter ID</option></select></div>
  <div class="field"><label for="k-f">ID photo, front</label><input id="k-f" type="file" accept="image/*"></div>
  <div class="field"><label for="k-b">ID photo, back</label><input id="k-b" type="file" accept="image/*"></div>
  <div class="field"><label for="k-s">Selfie</label><input id="k-s" type="file" accept="image/*"></div>
  <div class="field"><label for="k-a">Address</label><textarea id="k-a" rows="2" placeholder="Flat, street, area, city, pincode"></textarea></div>
  <div class="row wrapx"><button class="btn btn-p" data-act="xKycGo">Submit for verification</button><button class="btn btn-g" data-act="xKycDraft">Save draft and finish later</button></div>`);
  const d = S.user.kycDraft; if (d && d.a) $('#k-a').value = d.a;
}
ACT.xKycDraft = () => { S.user.kycDraft = { a: $('#k-a').value }; save(); closeModal(); toast('Draft saved. Your cart is kept.'); };
ACT.xKycGo = () => {
  const ok = ['k-f', 'k-b', 'k-s'].every(i => $('#' + i).files.length), a = $('#k-a').value.trim();
  if (!ok) return toast('Add the ID front, back and a selfie', 'err'); if (a.length < 10) return toast('Enter your full address', 'err');
  S.user.kyc = { status: 'pending', at: nowIso(), type: $('#k-t').value }; save(); closeModal(); render(true);
  toast('ID submitted. Checking now. You can submit your request.');
  setTimeout(() => { if (S.user && S.user.kyc && S.user.kyc.status === 'pending') { S.user.kyc.status = 'verified'; note('creator', 'Your ID is verified. You are good to book.', ['account']); save(); render(true); toast('ID verified'); } }, 6000);
};
const _sub = ACT.submitBooking;
ACT.submitBooking = (el, e) => {
  if (S.user && !S.user.guest) { const k = (S.user.kyc || { status: 'none' }).status; if (k === 'none' || k === 'rejected') { if (!UI.terms) { return _sub(el, e); } return kycModal(); } }
  return _sub(el, e);
};

/* ---------- account: verification, creator profile, notification prefs ---------- */
const PREF_ROWS = [['Request and approval updates', 'req'], ['Deposit and payment', 'dep'], ['Delivery and pickup', 'dlv'], ['Return reminders', 'rem'], ['Inspection and settlement', 'set']];
VIEWS.account = () => {
  xEnsure(); const u = S.user; if (!u) return `<div class="wrap page"><h1>Account</h1><p class="mute">Log in or sign up to see your profile.</p><button class="btn btn-p" data-act="join">Sign up</button></div>`;
  const k = KYC_LABEL[(u.kyc || { status: 'none' }).status], cp = u.cp || {}, pr = S.x.prefs;
  const ch = (key, c) => { const v = pr[key + c]; return `<input type="checkbox" ${v === false ? '' : 'checked'} data-act="xPref" data-k="${key}${c}" aria-label="${key} ${c}">`; };
  return `<div class="wrap page" style="max-width:860px"><button class="btn btn-g btn-sm" data-act="go" data-to="rentals" style="margin-bottom:14px">${ic('arrow-left', 16)} My Rentals</button>
  <div class="row wrapx"><h1>Account</h1>${u.cp && u.cp.saved ? tone('violet', 'Creator') : ''}</div>
  <div class="card col" style="margin-top:18px"><div class="rowb wrapx"><h2 style="font-size:19px">ID verification</h2>${tone(k[0], k[1])}</div><p class="sm mute">${u.kyc && u.kyc.status === 'verified' ? 'You are verified and can book any item.' : u.kyc && u.kyc.status === 'pending' ? 'We are checking your documents. You can still submit booking requests.' : u.kyc && u.kyc.status === 'rejected' ? 'Rejected: ' + esc(u.kyc.reason || 'The photo was unclear') + '. Please resubmit.' : 'Asked once, before your first booking. You can browse and fill a cart without it.'}</p>
  ${!u.kyc || ['none', 'rejected'].includes(u.kyc.status) ? `<button class="btn btn-p btn-sm" data-act="xKycOpen" style="align-self:flex-start">${u.kyc && u.kyc.status === 'rejected' ? 'Resubmit ID' : 'Verify my ID'}</button>` : ''}
  ${u.kyc && u.kyc.status === 'pending' ? `<div class="demo-box"><div class="lbl">DEMO</div><button class="btn btn-o btn-sm" data-act="xKycReject">Simulate rejection</button></div>` : ''}</div>
  <div class="card col" style="margin-top:18px"><h2 style="font-size:19px">Creator profile</h2><p class="sm mute">Optional. Needs at least one social link. Rental houses can see this when you request gear.</p>
  <div class="grid2"><div class="field"><label for="cp-i">Instagram</label><input id="cp-i" value="${esc(cp.ig || u.handle || '')}" placeholder="instagram.com/yourhandle"></div><div class="field"><label for="cp-y">YouTube channel</label><input id="cp-y" value="${esc(cp.yt || '')}" placeholder="youtube.com/@channel"></div></div>
  <div class="field"><label for="cp-l">Up to 5 links to shorts or reels (one per line)</label><textarea id="cp-l" rows="3">${esc((cp.links || []).join('\n'))}</textarea></div>
  <div class="grid2"><div class="field"><label for="cp-c">Collaborators (creators or brands, comma separated)</label><input id="cp-c" value="${esc((cp.collab || []).join(', '))}"></div><div class="field"><label for="cp-r">Primary role</label><select id="cp-r">${['Creator', 'DOP', 'Producer', 'Editor', 'Photographer'].map(r => `<option ${cp.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div></div>
  <div class="field"><label for="cp-p">Portfolio link</label><input id="cp-p" value="${esc(cp.port || '')}" placeholder="https://"></div>
  <label class="row sm"><input type="checkbox" id="cp-k" ${cp.consent ? 'checked' : ''}> Rental houses may use my profile details in future listings (optional)</label>
  <div class="row wrapx"><button class="btn btn-p" data-act="xCpSave">Save profile</button>${cp.saved ? `<button class="btn btn-o" data-act="xCpDel">Remove profile</button>` : ''}</div></div>
  <div class="card col" style="margin-top:18px"><h2 style="font-size:19px">How should we reach you?</h2><div class="tw"><table class="tbl"><thead><tr><th>Update</th><th>In-app</th><th>WhatsApp</th><th>Email</th></tr></thead><tbody>${PREF_ROWS.map(([l, key]) => `<tr><td>${l}</td><td>${ch(key, 'a')}</td><td>${ch(key, 'w')}</td><td>${ch(key, 'e')}</td></tr>`).join('')}<tr><td>OTPs and overdue alerts ${ic('lock', 14)}</td><td colspan="3" class="mute sm">Always on, cannot be turned off</td></tr></tbody></table></div></div></div>`;
};
ACT.account = () => go('account');
ACT.xKycOpen = () => kycModal();
ACT.xKycReject = () => { S.user.kyc = { status: 'rejected', reason: 'The ID photo was blurry', at: nowIso() }; note('creator', 'ID verification was rejected: the ID photo was blurry. Please resubmit.', ['account']); save(); render(true); };
ACT.xPref = el => { S.x.prefs[el.dataset.k] = el.checked; save(); toast('Preference saved'); };
ACT.xCpSave = () => {
  const ig = $('#cp-i').value.trim(), yt = $('#cp-y').value.trim(), links = $('#cp-l').value.split('\n').map(x => x.trim()).filter(Boolean), port = $('#cp-p').value.trim();
  if (!ig && !yt) return toast('Add at least one social link to save', 'err');
  if (ig && !urlOK(ig.includes('/') ? ig : 'instagram.com/' + ig.replace('@', ''), /(^|\.)instagram\.com$/)) return toast('Instagram link looks wrong', 'err');
  if (yt && !urlOK(yt, /(^|\.)(youtube\.com|youtu\.be)$/)) return toast('YouTube link looks wrong', 'err');
  if (links.length > 5) return toast('Add up to 5 links', 'err');
  if (links.some(l => !urlOK(l, /(^|\.)(instagram\.com|youtube\.com|youtu\.be)$/))) return toast('Each reel or short must be an Instagram or YouTube link', 'err');
  S.user.cp = { ig, yt, links, collab: $('#cp-c').value.split(',').map(x => x.trim()).filter(Boolean), role: $('#cp-r').value, port, consent: $('#cp-k').checked, saved: true };
  S.user.guest = false; save(); render(true); toast('Creator profile saved');
};
ACT.xCpDel = () => { S.user.cp = {}; save(); render(true); toast('Profile removed'); };
const _prof = ACT.profile;
ACT.profile = (el, e) => { _prof(el, e); const b = $('.modal-b'); if (b) b.insertAdjacentHTML('beforeend', `<button class="btn btn-o" style="margin-top:12px;width:100%" data-act="account">ID verification, creator profile and notifications</button>`); };

/* ---------- booking page panels ---------- */
function qrSvg(seed, size = 150) {
  let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const n = 21, cells = []; let s = h >>> 0;
  const fin = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let on; if (fin(x, y)) { const [a, b] = [[0, 0], [n - 7, 0], [0, n - 7]].find(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7); const dx = x - a, dy = y - b; on = dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4); }
    else { s = (Math.imul(s, 1103515245) + 12345) >>> 0; on = (s >>> 16) & 1; } if (on) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
  }
  return `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" width="${size}" height="${size}" role="img" aria-label="Booking pass code" style="background:#fff;border-radius:10px;padding:6px"><g fill="#101827">${cells.join('')}</g></svg>`;
}
function respHTML(b) {
  const s = b.status, st = [['Partner', ['ready', 'out_delivery'].includes(s) && b.fulfil === 'delivery'], ['You', ['with_me', 'return_scheduled'].includes(s)], ['Partner', s === 'return_scheduled' && b.ret === 'collection' && b.collected], ['Rental house', ['inspection', 'settled'].includes(s)]];
  const who = ['with_me', 'return_scheduled'].includes(s) ? 'you' : ['inspection', 'settled'].includes(s) ? 'the rental house' : b.fulfil === 'delivery' ? 'the logistics partner' : 'the rental house';
  return `<div class="card col"><h2 style="font-size:19px">Who is responsible right now</h2><p class="sm"><b>${who[0].toUpperCase() + who.slice(1)}</b> is responsible for this gear. ${b.fulfil === 'delivery' ? 'The logistics partner is responsible from dispatch to the delivery OTP, you from the delivery OTP to the collection OTP, then the partner again until warehouse check-in.' : 'You are responsible from pickup to drop-off.'}</p>${b.fulfil === 'delivery' ? `<p class="xs mute">${ic('shield-check', 14)} Damage in transit is covered by the logistics partner's insurance and is never deducted from your deposit. Flag it within 2 hours of the OTP handover and it is tagged "Transit".</p>` : ''}</div>`;
}
function panelsFor(b) {
  const s = b.status, pt = getPartner(b.partner), out = [];
  if (s === 'ready' && b.fulfil === 'pickup') out.push(`<div class="card"><div class="row wrapx" style="gap:22px;align-items:center">${qrSvg(b.id + b.start)}<div class="col" style="gap:6px"><h2 style="font-size:19px">Pickup pass</h2><p class="sm">Show this at the counter. Works only for ${b.id}.</p><div class="brk"><div><span>Where</span><b>${esc(pt.name)}, ${esc(pt.area)}</b></div><div><span>Slot</span><b>${dshow(b.start)}, 10:00 to 12:00</b></div><div><span>Bring</span><b>Original photo ID</b></div></div></div></div></div>`);
  if (s === 'ready' && b.fulfil === 'delivery' || s === 'out_delivery') {
    const step = s === 'ready' ? 0 : 2, L = ['Packed', 'Handed to partner', 'Out for delivery', 'Delivered'];
    out.push(`<div class="card col"><h2 style="font-size:19px">Track your delivery</h2><div class="row wrapx" style="gap:8px">${L.map((l, i) => tone(i <= step ? 'green' : 'grey', (i <= step ? '✓ ' : '') + l)).join('')}</div>${s === 'out_delivery' ? `<div class="grid2"><div class="card flat"><div class="xs mute">Rider</div><b>Imran S.</b><div class="xs mute">Masked call: 080 4710 ${otpOf(b, 'd')}</div><div class="xs mute">ETA about 35 minutes</div></div><div class="card flat"><div class="xs mute">Delivery OTP (share only with the rider)</div><b class="num" style="font-size:30px;letter-spacing:.2em">${otpOf(b, 'd')}</b><div class="xs mute">Rider gets 3 tries, then must call the rental house.</div></div></div>` : '<p class="sm mute">We will notify you when the gear leaves the warehouse and when it is near.</p>'}</div>`);
  }
  if (s === 'with_me') {
    const hrs = Math.max(0, (dparse(b.end).getTime() + 86399000 - Date.now()) / 36e5), late = lateFeeOf(b);
    out.push(`<div class="card col"><h2 style="font-size:19px">With me</h2>${namesOf(b).map(n => `<div class="rowb sm"><span>${esc(n)}</span><b>Due ${dshow(b.end)}</b></div>`).join('')}<div class="callout ${late ? 'bad' : 'info'}">${ic('clock', 18)}<span>${late ? `<b>Overdue.</b> Late fee so far: <b>${inr(late)}</b> (${FEES.lateMultiplier}x daily rate per day). It grows each day.` : `<b>${Math.floor(hrs)} hours left.</b> Reminders go out 24 hours and 2 hours before return, with your return method (${b.ret === 'collection' ? 'collection: keep gear packed and OTP ready' : 'drop at the shop'}).`}</span></div>
    ${b.ext ? `<div class="callout ${b.ext.status === 'approved' ? 'ok' : b.ext.status === 'declined' ? 'bad' : 'warn'}">${ic('calendar', 18)}<span>Extension to ${dshow(b.ext.to)} (+${inr(b.ext.add)}): <b>${b.ext.status}</b>.</span></div>` : ''}
    <button class="btn btn-o btn-sm" data-act="xExtOpen" data-id="${b.id}" style="align-self:flex-start">Request an extension</button></div>`);
  }
  if (s === 'return_scheduled' && b.ret === 'collection') out.push(`<div class="card col"><h2 style="font-size:19px">Collection OTP</h2><p class="sm">Give this code to the collection person when they scan every item. Responsibility moves to the partner the moment it is accepted. If the rider misses the slot you pay no late fee.</p><b class="num" style="font-size:30px;letter-spacing:.2em">${otpOf(b, 'c')}</b></div>`);
  if (['ready', 'out_delivery', 'with_me', 'return_scheduled', 'inspection'].includes(s)) out.push(respHTML(b));
  if (['requested', 'deposit_due', 'ready'].includes(s)) out.push(`<div class="card col"><h2 style="font-size:19px">Change or cancel</h2><p class="sm mute">${cancelPolicy(b)}</p><div class="row wrapx"><button class="btn btn-o btn-sm" data-act="xChange" data-id="${b.id}">Change dates</button><button class="btn btn-o btn-sm" data-act="xCancel" data-id="${b.id}">Cancel booking</button></div></div>`);
  if (['held', 'released', 'partial'].includes(b.deposit)) out.push(`<div class="card row wrapx"><div class="grow"><b>Receipts</b><div class="sm mute">Proof of what the rental house holds and what was returned.</div></div><button class="btn btn-o btn-sm" data-act="xReceipt" data-id="${b.id}">Deposit receipt</button>${s === 'settled' ? `<button class="btn btn-o btn-sm" data-act="xStmt" data-id="${b.id}">Settlement statement</button>` : ''}</div>`);
  return out.join('');
}
const MARK = '<div class="card"><h2 style="font-size:19px;margin-bottom:18px">Booking timeline';
const _vb = VIEWS.booking;
VIEWS.booking = p => { const h = _vb(p), b = S.bookings.find(x => x.id === p.id); if (!b) return h; try { return h.replace(MARK, panelsFor(b) + MARK); } catch (e) { return h; } };

/* cancellation policy and changes (R3.8) */
const cancelPolicy = b => { const c = (S.x.cfg[b.partner] || { freeHours: 48, lateFee: 20 }); return `Free cancellation until ${c.freeHours} hours before the start. After that, ${c.lateFee}% of the rental fee is kept. Once gear is out for delivery, cancelling is disabled: contact the rental house.`; };
const cancelFee = b => { const c = S.x.cfg[b.partner] || { freeHours: 48, lateFee: 20 }, hrs = (dparse(b.start).getTime() - Date.now()) / 36e5; return b.deposit === 'none' && b.status === 'requested' ? 0 : hrs >= c.freeHours ? 0 : Math.round(b.pr.rent * c.lateFee / 100); };
ACT.xCancel = el => { const b = BK(el), f = cancelFee(b); openModal('Cancel ' + b.id, `<p class="sm">${cancelPolicy(b)}</p><div class="callout ${f ? 'warn' : 'ok'}">${ic('info', 18)}<span>${f ? `Cancelling now costs <b>${inr(f)}</b>. Your deposit of ${inr(b.pr.deposit)} is refunded in full.` : 'No charge for cancelling now. Any deposit is refunded in full.'}</span></div><div class="row wrapx"><button class="btn btn-bad" data-act="xCancelGo" data-id="${b.id}">Confirm cancellation</button><button class="btn btn-g" data-act="closeModal">Keep booking</button></div>`); };
ACT.xCancelGo = el => { const b = BK(el), f = cancelFee(b); b.reason = 'Cancelled by you' + (f ? ` (fee ${inr(f)})` : ''); if (b.deposit === 'held') b.deposit = 'released'; stamp(b, 'rejected', b.reason); note('partner', `${b.id} was cancelled by the renter.`, ['p-bookings', b.id], b.partner); save(); closeModal(); render(true); toast('Booking cancelled'); };
ACT.xChange = el => { const b = BK(el); openModal('Change dates', `<p class="sm mute">Changes go back to the rental house for approval. Current: ${dshow(b.start)} to ${dshow(b.end)}.</p><div class="grid2"><div class="field"><label for="c-s">Start</label><input id="c-s" type="date" value="${b.start}" min="${TODAY}"></div><div class="field"><label for="c-e">End</label><input id="c-e" type="date" value="${b.end}" min="${TODAY}"></div></div><button class="btn btn-p" data-act="xChangeGo" data-id="${b.id}">Send change request</button>`); };
ACT.xChangeGo = el => { const b = BK(el), s = $('#c-s').value, e = $('#c-e').value; if (!s || !e || e < s) return toast('Pick a valid date range', 'err'); if (!b.items.every(id => { const p = getProduct(id); for (let i = 0; i <= Math.max(1, ddiff(s, e)); i++) { const d = dadd(s, i), self = (b.start <= d && d <= b.end) ? 1 : 0; if (loadOn(id, d) - self >= p.units) return false; } return p.status === 'available'; })) return toast('Some items are not free on those dates', 'err'); b.start = s; b.end = e; b.pr = quote(b.items, s, e, b.fulfil, b.ret); if (b.status !== 'requested') { b.tl.push({ s: b.status, at: nowIso(), note: `Dates changed to ${dshow(s)} to ${dshow(e)}. Sent to the rental house for approval` }); } note('partner', `${b.id}: renter changed dates to ${dshow(s)} to ${dshow(e)}.`, ['p-bookings', b.id], b.partner); save(); closeModal(); render(true); toast('Change sent for approval'); };

/* extension (R6.3) */
ACT.xExtOpen = el => { const b = BK(el); openModal('Request an extension', `<p class="sm mute">Currently due ${dshow(b.end)}. Pick a new end date and we will check every item.</p><div class="field"><label for="x-d">New end date</label><input id="x-d" type="date" min="${dadd(b.end, 1)}" value="${dadd(b.end, 1)}" data-input="xext" data-id="${b.id}"></div><div id="x-i" class="callout info"></div><button class="btn btn-p" data-act="xExtGo" data-id="${b.id}">Send to rental house</button>`); INPUT.xext($('#x-d')); };
INPUT.xext = el => { const b = BK({ dataset: { id: el.dataset.id || (el.getAttribute('data-id')) } }), to = el.value, box = $('#x-i'); if (!b || !to || to <= b.end) { if (box) box.innerHTML = 'Pick a date after the current end.'; return; } const bad = b.items.filter(id => { const p = getProduct(id); for (let i = 1; i <= ddiff(b.end, to); i++) if (loadOn(id, dadd(b.end, i)) >= p.units) return true; return false; }), add = b.items.reduce((a, id) => a + getProduct(id).price, 0) * ddiff(b.end, to); box.className = 'callout ' + (bad.length ? 'bad' : 'ok'); box.innerHTML = bad.length ? `Not free for the extra days: ${esc(bad.map(id => getProduct(id).name).join(', '))}.` : `All items are free. Added rent: <b>${inr(add)}</b>.`; };
ACT.xExtGo = el => { const b = BK(el), to = $('#x-d').value; if (!to || to <= b.end) return toast('Pick a later date', 'err'); const bad = b.items.some(id => { const p = getProduct(id); for (let i = 1; i <= ddiff(b.end, to); i++) if (loadOn(id, dadd(b.end, i)) >= p.units) return true; return false; }); if (bad) return toast('An item is booked on those days', 'err'); const add = b.items.reduce((a, id) => a + getProduct(id).price, 0) * ddiff(b.end, to); b.ext = { to, add, status: 'pending' }; note('partner', `${b.id}: renter asks to extend to ${dshow(to)} (+${inr(add)}).`, ['p-today'], b.partner); save(); closeModal(); render(true); toast('Extension requested'); };
function extDecide(b, ok) { if (!b.ext) return; if (ok) { b.end = b.ext.to; b.pr = quote(b.items, b.start, b.end, b.fulfil, b.ret); b.ext.status = 'approved'; b.tl.push({ s: b.status, at: nowIso(), note: `Extension approved. Now due ${dshow(b.end)}` }); } else { b.ext.status = 'declined'; b.tl.push({ s: b.status, at: nowIso(), note: 'Extension declined' }); } note('creator', `${b.id}: extension ${b.ext.status}.`, ['booking', b.id]); save(); }

/* receipts and statements (R4.2, R9.5) */
const rcpt = (b, title, rows) => { const pt = getPartner(b.partner); openModal(title, `<div id="print-area"><div class="rowb"><b style="font-size:18px">FRAMEFLOW</b><span class="sm mute">${esc(title)}</span></div><div class="brk" style="margin-top:12px"><div><span>Booking</span><b>${b.id}</b></div><div><span>Rental house</span><b>${esc(pt.name)}</b></div><div><span>Renter</span><b>${esc((S.renters[b.renter] || S.user || {}).name || '')}</b></div><div><span>Dates</span><b>${dshow(b.start)} to ${dshow(b.end)}</b></div></div><div class="brk" style="border-top:1px solid var(--line);padding-top:12px">${rows}</div></div><div class="row wrapx" style="margin-top:14px"><button class="btn btn-p" data-act="xPrint">Print or save as PDF</button></div>`); };
ACT.xReceipt = el => { const b = BK(el); rcpt(b, 'Deposit receipt', `<div><span>Amount held</span><b class="num">${inr(b.pr.deposit)}</b></div><div><span>Payment mode</span><b>UPI (simulated)</b></div><div><span>Recorded by</span><b>${esc(getPartner(b.partner).name)}</b></div><div><span>Status</span><b>${b.deposit}</b></div>`); };
ACT.xStmt = el => { const b = BK(el), dd = b.cond.deductions, tot = deductionsOf(b), short = Math.max(0, tot - b.pr.deposit); rcpt(b, 'Settlement statement', `<div><span>Deposit paid</span><b class="num">${inr(b.pr.deposit)}</b></div>${dd.map(d => `<div><span>${esc(d.label)}</span><b class="num">- ${inr(d.amt)}</b></div>`).join('') || '<div><span>Deductions</span><b>None</b></div>'}<div class="tot"><span>Refund</span><span class="num">${inr(refundOf(b))}</span></div>${short ? `<div><span>Balance still owed by renter</span><b class="num">${inr(short)}</b></div>` : ''}<div><span>Rental fee GST included (${(S.x.cfg[b.partner] || { gst: 18 }).gst}%)</span><b class="num">${inr(Math.round(b.pr.rent * (S.x.cfg[b.partner] || { gst: 18 }).gst / (100 + (S.x.cfg[b.partner] || { gst: 18 }).gst)))}</b></div><div class="xs mute">Deposits are refundable and are not taxed.</div>`); };
ACT.xPrint = () => window.print();

/* ---------- product page: alternatives (R2.5) and community tips (R6.5) ---------- */
const _vp = VIEWS.product;
VIEWS.product = p => {
  let h = _vp(p); const pr = getProduct(p.id); if (!pr) return h; xEnsure();
  const tips = (pr.ctips || []).filter(t => t.status === 'approved'), mine = (pr.ctips || []).filter(t => t.status === 'pending' && t.by === (S.user && S.user.name));
  const tipHTML = `<div class="pd-sec"><h2>Tips from renters</h2><ul class="ul tip">${[...tips, ...mine].map(t => `<li>${ic('sparkles', 18)}<span>${esc(t.t)} <i class="xs mute">${t.status === 'pending' ? '(pending review)' : 'by ' + esc(t.by)}</i></span></li>`).join('') || '<li><span class="mute">No renter tips yet.</span></li>'}</ul><div class="row wrapx"><input id="tip-t" placeholder="Add a tip for the next renter" style="flex:1;min-width:200px"><button class="btn btn-o btn-sm" data-act="xTip" data-id="${pr.id}">Share tip</button></div></div>`;
  const alts = S.products.filter(o => o.id !== pr.id && o.cat === pr.cat && o.status === 'available' && inCity(o) && isFree(o.id, UI.from || S.cart.start || TODAY, UI.to || S.cart.end || dadd(TODAY, 1))).slice(0, 3);
  const unavail = pr.status !== 'available' || (S.cart.start && !isFree(pr.id, S.cart.start, S.cart.end));
  const altHTML = unavail && alts.length ? `<div class="pd-sec"><h2>Free for your dates instead</h2><div class="col">${alts.map(a => `<div class="row"><div class="thumb">${prodImg(a, 0)}</div><div class="grow"><b class="sm">${esc(a.name)}</b><div class="xs mute">${inr(a.price)}/day</div></div><button class="btn btn-o btn-sm" data-act="open" data-id="${a.id}">View</button></div>`).join('')}</div></div>` : '';
  return h.replace('<div class="pd-sec"><h2>Rental house</h2>', altHTML + tipHTML + '<div class="pd-sec"><h2>Rental house</h2>');
};
ACT.xTip = el => { const t = $('#tip-t').value.trim(); if (t.length < 8) return toast('Write a tip of at least a few words', 'err'); const p = getProduct(+el.dataset.id); p.ctips.push({ t, by: (S.user && S.user.name) || 'Guest', status: 'pending' }); note('partner', `New renter tip on ${p.name} to review.`, ['p-today'], p.partner); save(); render(true); toast('Thanks. Your tip shows after the rental house approves it.'); };

/* ---------- partner: Today board, tips, extensions, incidents (P1) ---------- */
const dueSoon = b => ['with_me', 'return_scheduled'].includes(b.status);
VIEWS['p-today'] = () => {
  xEnsure(); const bs = partnerBookings(), pk = bs.filter(b => b.start === TODAY && ['ready'].includes(b.status) && b.fulfil === 'pickup'), dl = bs.filter(b => b.start === TODAY && ['ready', 'out_delivery'].includes(b.status) && b.fulfil === 'delivery'), rt = bs.filter(b => dueSoon(b) && b.end === TODAY), od = bs.filter(b => dueSoon(b) && b.end < TODAY), out = bs.filter(b => ['out_delivery', 'with_me', 'return_scheduled'].includes(b.status)), exts = bs.filter(b => b.ext && b.ext.status === 'pending'), tips = partnerProducts().flatMap(p => (p.ctips || []).map((t, i) => ({ p, t, i }))).filter(x => x.t.status === 'pending');
  const list = (a, f) => a.length ? a.map(b => `<div class="rowb sm" style="padding:8px 0;border-bottom:1px solid var(--line)"><span><b>${b.id}</b> ${esc(namesOf(b).join(', '))}<div class="xs mute">${esc(who(b).name)}</div></span>${f ? f(b) : ''}</div>`).join('') : '<p class="sm mute">Nothing here.</p>';
  const tile = (l, v, t) => `<div class="kpi"><span class="l">${l}</span><b class="num">${v}</b></div>`;
  return `${pHead('Today', 'What is leaving, coming back and overdue. Dates use today in this demo.')}
  <div class="kpis k4">${tile('Pickups today', pk.length) + tile('Deliveries today', dl.length) + tile('Returns due today', rt.length) + tile('Overdue', od.length)}</div>
  <div class="grid g2"><div class="card"><h2 style="font-size:18px;margin-bottom:8px">Pickups and deliveries today</h2>${list([...pk, ...dl], b => `<button class="btn btn-o btn-sm" data-act="pOpen" data-id="${b.id}">Open</button>`)}</div>
  <div class="card"><h2 style="font-size:18px;margin-bottom:8px">Due back today or overdue</h2>${list([...od, ...rt], b => `${tone(b.end < TODAY ? 'red' : 'amber', b.end < TODAY ? 'Late ' + inr(lateFeeOf(b)) : 'Today')}`)}</div></div>
  <div class="card"><h2 style="font-size:18px;margin-bottom:8px">Live view: what is out right now (${out.length})</h2>${list(out, b => `${tone('violet', statusLabel(b))} <span class="xs mute">due ${dshow(b.end)}</span>`)}</div>
  <div class="grid g2"><div class="card"><h2 style="font-size:18px;margin-bottom:8px">Extension requests</h2>${list(exts, b => `<span class="row"><span class="xs">to ${dshow(b.ext.to)} (+${inr(b.ext.add)})</span><button class="btn btn-ok btn-sm" data-act="xExtOk" data-id="${b.id}">Approve</button><button class="btn btn-bad btn-sm" data-act="xExtNo" data-id="${b.id}">Decline</button></span>`)}</div>
  <div class="card"><h2 style="font-size:18px;margin-bottom:8px">Renter tips to review</h2>${tips.length ? tips.map(x => `<div class="rowb sm" style="padding:8px 0;border-bottom:1px solid var(--line)"><span><b>${esc(x.p.name)}</b><div class="xs">${esc(x.t.t)}</div></span><span class="row"><button class="btn btn-ok btn-sm" data-act="xTipOk" data-id="${x.p.id}" data-i="${x.i}">Approve</button><button class="btn btn-bad btn-sm" data-act="xTipNo" data-id="${x.p.id}" data-i="${x.i}">Reject</button></span></div>`).join('') : '<p class="sm mute">Nothing to review.</p>'}</div></div>`;
};
ACT.xExtOk = el => { extDecide(BK(el), true); render(true); toast('Extension approved'); };
ACT.xExtNo = el => { extDecide(BK(el), false); render(true); toast('Extension declined'); };
ACT.xTipOk = el => { getProduct(+el.dataset.id).ctips[+el.dataset.i].status = 'approved'; save(); render(true); toast('Tip published'); };
ACT.xTipNo = el => { getProduct(+el.dataset.id).ctips.splice(+el.dataset.i, 1); save(); render(true); toast('Tip removed'); };

/* ---------- partner: setup (serials, insurance, GST, rate sheet, cancellation) ---------- */
const polOf = (c, id) => c.policies.find(x => x.id === id);
const insStatus = (p, c) => { const pol = polOf(c, p.policy); return !p.policy || !pol ? ['red', 'Not insured'] : pol.expiry < TODAY ? ['red', 'Policy lapsed'] : ['green', 'Insured']; };
VIEWS['p-setup'] = () => {
  xEnsure(); const c = XCFG(), pr = partnerProducts();
  return `${pHead('Setup and compliance', 'Serial labels, insurance cover, GST and cancellation rules for your rental house.')}
  <div class="card"><div class="rowb wrapx"><h2 style="font-size:18px">Master rate sheet and asset labels</h2><span class="xs mute">One row per item. Edit and tap away to save.</span></div><div class="tw"><table class="tbl"><thead><tr><th>Item</th><th>Serial label</th><th>Day rate</th><th>Deposit</th><th>Value</th><th>Insurance</th></tr></thead><tbody>${pr.map(p => { const st = insStatus(p, c); return `<tr><td><b>${esc(p.name)}</b></td><td><input value="${esc(p.serial)}" data-change="xfld" data-id="${p.id}" data-f="serial" style="width:110px"></td><td><input type="number" value="${p.price}" data-change="xfld" data-id="${p.id}" data-f="price" style="width:84px"></td><td><input type="number" value="${p.deposit}" data-change="xfld" data-id="${p.id}" data-f="deposit" style="width:90px"></td><td><input type="number" value="${p.value}" data-change="xfld" data-id="${p.id}" data-f="value" style="width:100px"></td><td><select data-change="xpol" data-id="${p.id}"><option value="">None</option>${c.policies.map(o => `<option value="${o.id}" ${p.policy === o.id ? 'selected' : ''}>${o.id}</option>`).join('')}</select> ${tone(st[0], st[1])}${!p.policy && p.value >= c.minInsure ? '<div class="xs" style="color:#c0392b">Blocked from booking until insured</div>' : ''}</td></tr>`; }).join('')}</tbody></table></div></div>
  <div class="grid g2"><div class="card col"><h2 style="font-size:18px">Insurance policies</h2>${c.policies.map(o => `<div class="card flat"><div class="rowb"><b>${o.id}</b>${tone(o.expiry < TODAY ? 'red' : 'green', o.expiry < TODAY ? 'Lapsed' : 'Active')}</div><div class="sm">${esc(o.insurer)}, cover ${inr(o.cover)}</div><div class="xs mute">Expires ${dshow(o.expiry)}. Excludes: ${esc(o.excl)}</div><div class="row wrapx" style="margin-top:8px"><button class="btn btn-o btn-sm" data-act="xRenew" data-id="${o.id}">Renew 1 year</button><button class="btn btn-o btn-sm" data-act="xLapse" data-id="${o.id}">Cancel policy</button></div></div>`).join('')}<button class="btn btn-o btn-sm" data-act="xPolNew" style="align-self:flex-start">Add a policy</button><p class="xs mute">Items at or above ${inr(c.minInsure)} need an active policy before they can be booked.</p></div>
  <div class="card col"><h2 style="font-size:18px">Tax and cancellation rules</h2><div class="field"><label for="s-g">GST on rental charges (%)</label><input id="s-g" type="number" value="${c.gst}" data-change="xcfg" data-f="gst"></div><p class="xs mute">Rental prices include GST. Refundable security deposits are kept out of taxable income.</p><div class="field"><label for="s-h">Free cancellation until (hours before start)</label><input id="s-h" type="number" value="${c.freeHours}" data-change="xcfg" data-f="freeHours"></div><div class="field"><label for="s-l">Late cancellation fee (% of rental)</label><input id="s-l" type="number" value="${c.lateFee}" data-change="xcfg" data-f="lateFee"></div><div class="field"><label for="s-m">Insurance required above item value</label><input id="s-m" type="number" value="${c.minInsure}" data-change="xcfg" data-f="minInsure"></div></div></div>
  ${incidentsHTML()}`;
};
INPUT.change_xfld = el => { const p = getProduct(+el.dataset.id), f = el.dataset.f, v = f === 'serial' ? el.value.trim() : Math.max(0, +el.value || 0); if (f === 'serial' && S.products.some(o => o.id !== p.id && o.serial === v)) { toast('That serial label is already used', 'err'); return render(true); } p[f] = v; save(); toast('Saved'); render(true); };
INPUT.change_xpol = el => { getProduct(+el.dataset.id).policy = el.value; save(); render(true); };
INPUT.change_xcfg = el => { XCFG()[el.dataset.f] = Math.max(0, +el.value || 0); save(); toast('Saved'); };
ACT.xRenew = el => { const o = polOf(XCFG(), el.dataset.id); o.expiry = dadd(o.expiry < TODAY ? TODAY : o.expiry, 365); save(); render(true); toast('Policy renewed'); };
ACT.xLapse = el => { const o = polOf(XCFG(), el.dataset.id); o.expiry = dadd(TODAY, -1); save(); render(true); toast('Policy cancelled. Linked items show as lapsed.'); };
ACT.xPolNew = () => openModal('Add insurance policy', `<div class="field"><label for="n-i">Insurer</label><input id="n-i" value="ICICI Lombard"></div><div class="field"><label for="n-c">Cover amount</label><input id="n-c" type="number" value="500000"></div><div class="field"><label for="n-e">Expiry</label><input id="n-e" type="date" value="${dadd(TODAY, 365)}"></div><div class="field"><label for="n-x">Exclusions</label><textarea id="n-x" rows="2">Cosmetic wear, intentional damage</textarea></div><button class="btn btn-p" data-act="xPolGo">Save policy</button>`);
ACT.xPolGo = () => { const c = XCFG(); c.policies.push({ id: 'POL-' + S.partnerId.toUpperCase() + '-' + (c.policies.length + 1), insurer: $('#n-i').value.trim() || 'Insurer', cover: +$('#n-c').value || 0, expiry: $('#n-e').value || dadd(TODAY, 365), excl: $('#n-x').value.trim() }); save(); closeModal(); render(true); toast('Policy added'); };
function incidentsHTML() {
  const rows = partnerBookings().filter(b => b.cond.inspection && ((b.cond.inspection.missing || []).length || (b.cond.inspection.damage || []).length || b.cond.deductions.length));
  const missing = rows.reduce((a, b) => a + (b.cond.inspection.missing || []).length, 0), lost = rows.reduce((a, b) => a + deductionsOf(b), 0);
  return `<div class="card"><div class="rowb wrapx"><h2 style="font-size:18px">Incidents: missing and damaged gear</h2><span class="xs mute">${missing} missing item${missing === 1 ? '' : 's'}, ${inr(lost)} recovered from deposits</span></div>${rows.length ? `<div class="tw"><table class="tbl"><thead><tr><th>Booking</th><th>Renter</th><th>Issue</th><th>Recovered</th><th>Deposit shortfall</th></tr></thead><tbody>${rows.map(b => { const i = b.cond.inspection, d = deductionsOf(b); return `<tr><td><b>${b.id}</b></td><td>${esc(who(b).name)}</td><td class="sm">${esc([...(i.missing || []).map(m => 'Missing: ' + m), ...(i.damage || []).map(m => 'Damage: ' + (m.note || m))].join('; ') || b.cond.deductions.map(x => x.label).join('; '))}</td><td class="num">${inr(Math.min(d, b.pr.deposit))}</td><td class="num">${d > b.pr.deposit ? inr(d - b.pr.deposit) : '-'}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="sm mute">No incidents yet. Missing or damaged items found at inspection are logged here automatically.</p>'}</div>`;
}
/* block uninsured high-value items from being booked (new P1 story) */
const _addCart = ACT.addCart;
ACT.addCart = (el, e) => { const p = getProduct(+el.dataset.id); if (p) { xEnsure(); const c = S.x.cfg[p.partner]; if (c) { const st = insStatus(p, c); if (st[0] === 'red' && p.value >= c.minInsure) return toast('This item is waiting for insurance cover and cannot be booked yet', 'err'); } } return _addCart(el, e); };
/* alert partner overview about lapsed policies */
const _po = VIEWS['p-overview'];
VIEWS['p-overview'] = () => { let h = _po(); xEnsure(); const c = XCFG(), bad = partnerProducts().filter(p => insStatus(p, c)[0] === 'red'), act = partnerBookings().filter(b => ACTIVE.includes(b.status) && b.items.some(id => insStatus(getProduct(id), c)[0] === 'red'));
  return h.replace('</div>', '</div>') + (bad.length ? `<div class="callout bad" style="margin-top:18px">${ic('triangle-alert', 18)}<span><b>${bad.length} item${bad.length > 1 ? 's have' : ' has'} no active insurance.</b> ${act.length ? `${act.length} active booking${act.length > 1 ? 's use' : ' uses'} them (${esc(act.map(b => b.id).join(', '))}). ` : ''}<a href="#" data-act="go" data-to="p-setup">Fix in Setup</a></span></div>` : ''); };

/* ---------- analytics: pilot economics and market sizing ---------- */
const _pa = VIEWS['p-analytics'];
VIEWS['p-analytics'] = () => {
  const bs = S.bookings.filter(b => !['requested', 'rejected'].includes(b.status)), gmv = bs.reduce((a, b) => a + b.pr.rent, 0), c = XCFG(), gst = Math.round(gmv * c.gst / (100 + c.gst));
  const rows = [['TAM', 'Every creator with 10k to 100k followers rents', '10.4 lakh creators', '₹1,250 cr', '₹237 cr'], ['SAM', 'Paid-deal creators in 8 launch metros who rent', 'about 30,000', '₹36 cr', '₹6.8 cr'], ['SOM', '10% of SAM renters in one pilot city', 'about 3,000', '₹3.6 cr', '₹68 lakh']];
  return _pa() + `<div class="card" style="margin-top:20px"><h2 style="font-size:18px;margin-bottom:6px">Tax on this demo data</h2><p class="sm mute">Rent collected across all bookings: <b>${inr(gmv)}</b>. GST included at ${c.gst}%: <b>${inr(gst)}</b>. Security deposits are excluded from taxable income.</p></div>
  <div class="card" style="margin-top:20px"><h2 style="font-size:18px;margin-bottom:6px">Pilot business case</h2><p class="sm mute">From the case study. Assumptions, not sourced data. Platform revenue is 15% rental house commission plus 4% creator fee, 19% in all.</p><div class="kpis k4"><div class="kpi"><span class="l">Per booking GMV</span><b class="num">₹3,000</b></div><div class="kpi"><span class="l">Platform revenue</span><b class="num">₹570</b></div><div class="kpi"><span class="l">Contribution after ₹210 costs</span><b class="num">₹360</b></div><div class="kpi"><span class="l">Pilot revenue per year</span><b class="num">₹68 lakh</b></div></div><div class="tw"><table class="tbl"><thead><tr><th>Layer</th><th>Definition</th><th>Creators</th><th>Annual GMV</th><th>Revenue at 19%</th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td class="sm">${r[1]}</td><td>${r[2]}</td><td class="num">${r[3]}</td><td class="num">${r[4]}</td></tr>`).join('')}</tbody></table></div><p class="xs mute">Weakest assumption: 4 bookings per renter per year. Validate it first in the pilot. Conservative case ₹7.7 cr SAM GMV, optimistic ₹135 cr.</p></div>`;
};

/* nav, print styles */
if (!PNAV.some(x => x[0] === 'p-today')) { PNAV.splice(1, 0, ['p-today', 'Today', 'calendar']); PNAV.push(['p-setup', 'Setup', 'shield-check']); }
(function () { const s = document.createElement('style'); s.textContent = '@media print{body *{visibility:hidden}#print-area,#print-area *{visibility:visible}#print-area{position:absolute;left:0;top:0;width:100%}}.opt-card:hover{border-color:var(--violet,#7457F5)}'; document.head.appendChild(s); })();
