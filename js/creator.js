/* Creator experience: landing, onboarding, discovery, detail, kits */
const INPUT = {};
const footer = () => `<footer class="foot" id="sec-about"><div class="wrap"><div class="grid g4" style="gap:36px"><div><div class="logo" style="color:#fff;margin-bottom:14px"><i></i>FRAMEFLOW</div><p class="sm">Rent the gear. Create the magic.<br>A demo prototype for the creator economy. All prices, partners and reviews are sample data.</p></div>
  <div><h4>For creators</h4><a href="#" data-act="go" data-to="explore">Explore gear</a><a href="#" data-act="go" data-to="kits">Shoot kits</a><a href="#" data-act="go" data-to="rentals">My rentals</a></div>
  <div><h4>For rental houses</h4><a href="#" data-act="role" data-r="partner">Partner dashboard</a><a href="#" data-act="role" data-r="partner">List your equipment</a></div>
  <div><h4>Trust</h4><a href="#" data-act="policy">Damage policy</a><a href="#" data-act="policy">Deposit rules</a><a href="#" data-act="reset">Reset demo data</a></div></div><p class="xs" style="margin-top:36px;opacity:.7">Equipment photos from Unsplash. © 2026 FRAMEFLOW demo. No real payments, SMS or logistics are connected. Cities: ${CITIES.join(', ')}.</p></div></footer>`;
ACT.policy = () => openModal('Damage and deposit policy', `<ul class="ul"><li>${ic('circle-check')}<span>Deposits are held by FRAMEFLOW (simulated) and released within 48 hours of inspection.</span></li><li>${ic('circle-check')}<span>Condition photos are recorded by the rental house before handover and by you on receipt.</span></li><li>${ic('circle-check')}<span>Only damage that is new since handover can be deducted, with photos and a line-item amount.</span></li><li>${ic('circle-check')}<span>You can accept or dispute any deduction with comments and photos.</span></li><li>${ic('triangle-alert')}<span>Late returns are charged at ${FEES.lateMultiplier}x the daily rate for each extra day after a ${FEES.graceHours} hour grace period.</span></li></ul>`);

/* ---------- Home ---------- */
VIEWS.home = () => {
  const feat = [2, 3, 6, 1].map(i => getProduct(i + cityOff()));
  const cats = [['lighting', 'panel', 'Lighting kits', 'Key lights, softboxes, bundles'], ['gimbal', 'gimbal', 'Gimbal kits', 'Smooth walking and event shots'], ['accessories', 'cstand', 'Production accessories', 'Stands, audio, power, backdrops']];
  const steps = [['search', 'Find your gear', 'Search by city, dates and category. See real availability, not a guess.'], ['calendar', 'Request your dates', 'See rent, delivery and deposit upfront. No payment until the partner approves.'], ['camera', 'Verify the condition', 'Review condition photos at handover and add your own before you start shooting.'], ['rotate-ccw', 'Return and get refunded', 'Inspection and any deduction are shown line by line. Dispute with photos if needed.']];
  const why = [['shield-check', 'Verified rental houses', 'Every partner is vetted for gear quality, response time and track record.'], ['wallet', 'Transparent deposits', 'See the deposit before you book and track where it is until it comes back.'], ['camera', 'Condition records', 'Before and after photos protect you from unfair damage claims.'], ['clock', 'Live availability', 'No more WhatsApp threads asking if a light is free on Friday.'], ['truck', 'Delivery or pickup', 'Get gear brought to you, or collect it from the shop on your way.'], ['zap', 'Built for brand deals', 'Short deadline? Filter for tomorrow and book a complete shoot kit in minutes.']];
  return `<section class="hero"><div class="wrap hero-in"><div><span class="eyebrow">${ic('map-pin', 14)} Live in 8 metro cities · demo data</span>
  <h1>Your Next Shoot Deserves <em>Better Gear.</em></h1><p class="lead">FRAMEFLOW connects content creators with trusted camera and production rental houses. Compare lighting kits and gimbals, check live availability and book with a deposit you can see and track.</p>
  <div class="hero-cta"><button class="btn btn-p btn-lg" data-act="go" data-to="explore">Explore Equipment ${ic('arrow-right', 18)}</button><button class="btn btn-w btn-lg" data-act="role" data-r="partner">List Your Equipment</button></div>
  <div class="hero-stats"><div><b>${cityPartners().length}</b><span>Verified partners in ${esc(S.city)}</span></div><div><b>${cityProducts().length}</b><span>Rental-ready items</span></div><div><b>₹0</b><span>Charged at request</span></div></div></div>
  <div class="stage" id="hero3d"></div></div></section>
  <div class="wrap"><div class="searchbar" role="search">
  <div class="sf"><label for="hs-city">Location</label><select id="hs-city" data-change="hcity">${CITIES.map(x => `<option ${x === S.city ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
  <div class="sf"><label for="hs-s">Pick-up date</label><input type="date" id="hs-s" min="${TODAY}" value="${S.search.start}"></div>
  <div class="sf"><label for="hs-e">Return date</label><input type="date" id="hs-e" min="${TODAY}" value="${S.search.end}"></div>
  <div class="sf"><label for="hs-c">Category</label><select id="hs-c"><option value="all">All equipment</option>${Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
  <button class="btn btn-p btn-lg" type="button" data-act="homeSearch">${ic('search', 18)} Search</button></div></div>
  <section class="sec"><div class="wrap"><div class="sec-h"><div><span class="k">Featured equipment</span><h2>Ready for your next brand shoot</h2></div><button class="btn btn-o" data-act="go" data-to="explore">View all gear ${ic('arrow-right', 16)}</button></div><div class="pgrid">${feat.map(productCard).join('')}</div></div></section>
  <section class="sec tight"><div class="wrap"><div class="sec-h"><div><span class="k">Popular categories</span><h2>Start with what you shoot</h2></div></div><div class="grid g3">${cats.map(([k, a, t, d]) => `<button class="cat-tile" data-act="catGo" data-k="${k}">${prodImg(getProduct({ lighting: 1, gimbal: 3, accessories: 9 }[k]), 0)}<div><h3>${t}</h3><span>${d} · ${cityProducts().filter(p => p.cat === k).length} items</span></div></button>`).join('')}</div></div></section>
  <section class="sec tight"><div class="wrap"><div class="sec-h"><div><span class="k">Shoot kits</span><h2>Tell us the content. We pick the kit.</h2><p>Curated bundles for the most common creator shoots. One tap adds everything.</p></div><button class="btn btn-o" data-act="go" data-to="kits">See all kits</button></div>
  <div class="scroll-x">${KITS.map(k => `<button class="chip" data-act="go" data-to="kits" style="height:auto;padding:14px 18px;flex-direction:column;align-items:flex-start;gap:2px;min-width:230px"><b>${k.name}</b><span class="xs mute" style="font-weight:500">${k.for}</span></button>`).join('')}</div></div></section>
  <section class="sec" id="sec-how"><div class="wrap"><div class="sec-h"><div><span class="k">How it works</span><h2>From brand deal to shoot day in four steps</h2></div></div><div class="grid g4 keep">${steps.map(([i, t, d], n) => `<div class="step"><div class="n">${ic(i, 22)}</div><h3>${n + 1}. ${t}</h3><p>${d}</p></div>`).join('')}</div></div></section>
  <section class="sec tight"><div class="wrap"><div class="sec-h"><div><span class="k">Why creators choose FRAMEFLOW</span><h2>Rent with confidence, not guesswork</h2></div></div><div class="grid g3">${why.map(([i, t, d]) => `<div class="feat"><div class="ib">${ic(i, 22)}</div><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div></div></section>
  <section class="sec" id="sec-partners"><div class="dark-sec"><div class="wrap" style="padding-top:70px;padding-bottom:70px"><div class="part-grid"><div><span class="k">For rental partners</span><h2>Put idle gear to work. Stop managing it in WhatsApp.</h2><p class="mute" style="margin:16px 0 24px;font-size:16px">Accept bookings, block double bookings automatically, record condition at every handover and settle deposits with a clear audit trail.</p>
  <ul class="ul" style="margin-bottom:28px">${['Live inventory and availability calendar', 'Approve or reject requests with reasons', 'Handover and return photos on every rental', 'Deposit tracking with itemised deductions'].map(t => `<li>${ic('circle-check')}<span>${t}</span></li>`).join('')}</ul>
  <div class="row wrapx"><button class="btn btn-p btn-lg" data-act="role" data-r="partner">Open partner dashboard</button><span class="sm mute">Instant demo, no sign-up</span></div></div>
  <div class="mock"><div class="rowb" style="margin-bottom:14px"><b>This month</b>${tone('green', '+18% vs last month')}</div><div class="grid2" style="margin-bottom:16px"><div class="kpi" style="box-shadow:none;border:1px solid var(--line)"><span class="l">Revenue</span><b>₹52,400</b></div><div class="kpi" style="box-shadow:none;border:1px solid var(--line)"><span class="l">Idle days saved</span><b>34</b></div></div>
  ${barChart([['Jul', 31], ['Aug', 37], ['Sep', 42], ['Oct', 40], ['Nov', 47], ['Dec', 52]], { h: 150, unit: 'k' })}<p class="xs mute" style="margin-top:8px">Sample numbers for illustration.</p></div></div></div></div></section>
  <section class="sec tight"><div class="wrap"><div class="sec-h"><div><span class="k">Testimonials</span><h2>Loved by creators and rental houses</h2><p>Illustrative demo testimonials for the prototype.</p></div></div><div class="grid g3">${TESTIMONIALS.map(t => `<div class="tcard">${ic('quote', 26, 'mute')}<p>${esc(t.text)}</p><div class="row"><span class="avatar">${initials(t.name)}</span><div><b>${esc(t.name)}</b><div class="xs mute">${esc(t.role)}</div></div></div></div>`).join('')}</div></div></section>${footer()}`;
};
INPUT.change_hcity = el => setCity(el.value);
ACT.homeSearch = () => {
  const s = $('#hs-s').value, e = $('#hs-e').value;
  if ((s && !e) || (!s && e) || (s && e && e < s)) return toast('Choose a pick-up date and a return date after it', 'err');
  S.search.start = s; S.search.end = e; S.filters.cat = $('#hs-c').value; if (s) { S.cart.start = s; S.cart.end = e; } save(); go('explore');
};
ACT.catGo = el => { S.filters.cat = el.dataset.k; save(); go('explore'); };

/* ---------- Onboarding ---------- */
VIEWS.onboarding = () => {
  const o = UI.onb, st = o.step, d = o.d || {};
  const left = `<div class="ob-l"><div class="logo"><i></i>FRAMEFLOW</div><h2 style="font-size:clamp(28px,3.4vw,42px)">Gear for the next brand deal, in minutes.</h2><ul class="ul" style="gap:16px">${['Browse everything without an account', 'Create a profile only when you book', 'Rental partners see who they are lending to'].map(t => `<li>${ic('circle-check')}<span>${t}</span></li>`).join('')}</ul></div>`;
  let box;
  if (st === 0) box = `<h1>Welcome, creator</h1><p class="mute">Start browsing now or set up your creator profile so partners can approve you faster.</p><button class="btn btn-p btn-lg btn-blk" data-act="obStep" data-s="1">${ic('user', 18)} Create creator profile</button><button class="btn btn-o btn-lg btn-blk" data-act="guest">Continue as guest</button><button class="btn btn-g btn-blk" data-act="login">I already have an account</button>`;
  else if (st === 1) box = `<div class="stp"><i class="on"></i><i></i><i></i></div><h1>Your creator profile</h1><div class="field"><label for="ob-n">Full name</label><input class="in" id="ob-n" value="${esc(d.name || '')}" autocomplete="name"></div>
  <div class="grid2"><div class="field"><label for="ob-m">Mobile number</label><input class="in" id="ob-m" inputmode="tel" placeholder="+91" value="${esc(d.phone || '')}"></div><div class="field"><label for="ob-l">Location</label><select class="in" id="ob-l">${CITIES.map(x => `<option ${(d.city || S.city) === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>
  <div class="grid2"><div class="field"><label for="ob-i">Instagram handle</label><input class="in" id="ob-i" placeholder="@yourhandle" value="${esc(d.handle || '')}"></div><div class="field"><label for="ob-y">YouTube link (optional)</label><input class="in" id="ob-y" placeholder="youtube.com/@you" value="${esc(d.yt || '')}"></div></div>
  <div class="field"><label for="ob-c">Creator category</label><select class="in" id="ob-c">${['Lifestyle', 'Food', 'Travel', 'Tech', 'Fashion and beauty', 'Filmmaker', 'Education'].map(c => `<option ${d.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
  <div class="field"><label for="ob-p">Portfolio links (optional)</label><textarea class="in" id="ob-p" placeholder="One link per line">${esc(d.port || '')}</textarea></div>
  <button class="btn btn-p btn-lg btn-blk" data-act="obStep" data-s="2">Send OTP ${ic('arrow-right', 18)}</button><button class="btn btn-g btn-blk" data-act="guest">Skip, continue as guest</button>`;
  else if (st === 2) box = `<div class="stp"><i class="on"></i><i class="on"></i><i></i></div><h1>Verify your number</h1><p class="mute">We sent a 4-digit code to ${esc(d.phone || 'your mobile')}. This is a simulated OTP for the prototype.</p>
  <div class="otp">${[0, 1, 2, 3].map(i => `<input inputmode="numeric" maxlength="1" id="otp${i}" aria-label="Digit ${i + 1}" data-input="otp" data-i="${i}">`).join('')}</div><div class="callout info">${ic('info', 18)}<span>Demo OTP is <b>1234</b>. Any 4 digits also work.</span></div>
  <button class="btn btn-p btn-lg btn-blk" data-act="obStep" data-s="3">Verify and continue</button><button class="btn btn-g btn-blk" data-act="fillOtp">Autofill demo code</button>`;
  else box = `<div class="stp"><i class="on"></i><i class="on"></i><i class="on"></i></div><div class="avatar" style="width:72px;height:72px;font-size:26px">${esc(initials(d.name || 'You'))}</div><h1>You are in, ${esc((d.name || '').split(' ')[0] || 'creator')}</h1><p class="mute">Your profile is ready. Partners will see your handle and follower range when you request gear.</p><button class="btn btn-p btn-lg btn-blk" data-act="obDone">Explore equipment</button>`;
  return `<div class="ob">${left}<div class="ob-r"><div class="ob-box">${box}</div></div></div>`;
};
ACT.guest = () => { closeModal(); S.role = 'creator'; S.user = { name: 'Guest', guest: true }; save(); go('explore'); toast('Browsing as guest. Add details when you book.'); };
ACT.obStep = el => {
  const o = UI.onb, n = +el.dataset.s; o.d = o.d || {};
  if (o.step === 1) {
    Object.assign(o.d, { city: $('#ob-l').value, name: $('#ob-n').value.trim(), phone: $('#ob-m').value.trim(), handle: $('#ob-i').value.trim(), yt: $('#ob-y').value.trim(), cat: $('#ob-c').value, port: $('#ob-p').value });
    if (n === 2 && (!o.d.name || o.d.phone.replace(/\D/g, '').length < 10)) return toast('Enter your name and a 10 digit mobile number', 'err');
  }
  if (o.step === 2 && n === 3) { const code = [0, 1, 2, 3].map(i => $('#otp' + i).value).join(''); if (code.length < 4) return toast('Enter the 4 digit code', 'err'); }
  o.step = n; render(true); if (n === 2) $('#otp0') && $('#otp0').focus();
};
ACT.fillOtp = () => { '1234'.split('').forEach((c, i) => $('#otp' + i).value = c); };
INPUT.otp = el => { if (el.value && +el.dataset.i < 3) $('#otp' + (+el.dataset.i + 1)).focus(); };
ACT.obDone = () => { const d = UI.onb.d; S.user = { name: d.name, handle: d.handle, phone: d.phone, city: d.city || S.city, cat: d.cat, yt: d.yt, followers: 'n/a' }; S.renters.u1 = { ...S.renters.u1, name: d.name, handle: d.handle || '@creator', phone: d.phone, cat: d.cat }; S.role = 'creator'; if (d.city && d.city !== S.city) { S.city = d.city; S.cart.items = []; } save(); go('explore'); toast('Profile created. Welcome to FRAMEFLOW'); };

/* ---------- Discovery ---------- */
function filteredProducts() {
  const f = S.filters, q = f.q.trim().toLowerCase();
  let l = cityProducts().filter(p => (f.cat === 'all' || p.cat === f.cat) && p.price <= f.max && (f.partner === 'all' || p.partner === f.partner) && (!f.delivery || p.delivery) && (!q || (p.name + ' ' + p.brand + ' ' + getPartner(p.partner).name).toLowerCase().includes(q)) && (!f.avail || availInfo(p).ok));
  const by = { rec: (a, b) => b.rating * Math.log(b.reviews + 2) - a.rating * Math.log(a.reviews + 2), pa: (a, b) => a.price - b.price, pd: (a, b) => b.price - a.price, rt: (a, b) => b.rating - a.rating };
  return l.sort(by[f.sort]);
}
function filterBody() {
  const f = S.filters;
  return `<div class="fgroup"><span class="lbl">Category</span><div class="scroll-x" style="flex-wrap:wrap">${[['all', 'All']].concat(Object.entries(CATS)).map(([k, v]) => `<button class="chip ${f.cat === k ? 'on' : ''}" data-act="setCat" data-k="${k}">${v}</button>`).join('')}</div></div>
  <div class="fgroup"><div class="rowb"><span class="lbl">Max price per day</span><b class="sm num" id="maxlbl">${inr(f.max)}</b></div><input type="range" min="100" max="2000" step="100" value="${f.max}" data-input="max" aria-label="Maximum daily price"></div>
  <div class="fgroup"><span class="lbl">Rental house</span><select class="in" data-change="partner" aria-label="Rental house"><option value="all">All verified partners</option>${cityPartners().map(p => `<option value="${p.id}" ${f.partner === p.id ? 'selected' : ''}>${esc(p.name)}, ${esc(p.area)}</option>`).join('')}</select></div>
  <button class="rowb" data-act="tgl" data-k="avail" style="text-align:left"><span><b class="sm">Available for my dates</b><br><span class="xs mute">Hide anything already booked</span></span><span class="sw ${f.avail ? 'on' : ''}"></span></button>
  <button class="rowb" data-act="tgl" data-k="delivery" style="text-align:left"><span><b class="sm">Delivery available</b><br><span class="xs mute">Brought to your door</span></span><span class="sw ${f.delivery ? 'on' : ''}"></span></button>
  <div class="fgroup"><span class="lbl">Sort by</span><select class="in" data-change="sort" aria-label="Sort"><option value="rec" ${f.sort === 'rec' ? 'selected' : ''}>Recommended</option><option value="pa" ${f.sort === 'pa' ? 'selected' : ''}>Price: low to high</option><option value="pd" ${f.sort === 'pd' ? 'selected' : ''}>Price: high to low</option><option value="rt" ${f.sort === 'rt' ? 'selected' : ''}>Top rated</option></select></div>
  <button class="btn btn-g" data-act="clearF">Clear all filters</button>`;
}
function resultsHTML() {
  const l = filteredProducts();
  return l.length ? `<div class="pgrid">${l.map(productCard).join('')}</div>` : `<div class="empty">${ic('search', 40)}<h3>No gear matches yet</h3><p>Try a higher price limit or turn off the availability filter.</p><button class="btn btn-o" style="margin-top:14px" data-act="clearF">Clear filters</button></div>`;
}
VIEWS.explore = () => {
  const f = S.filters, n = filteredProducts().length, s = S.search;
  return `<div class="wrap page"><div class="rowb wrapx" style="margin-bottom:18px"><div><h1>Explore gear in ${S.city}</h1><p class="mute" id="rcount">${n} items from verified rental houses. Prices are demo data.</p></div></div>
  <div class="card flat" style="padding:14px;margin-bottom:22px;display:flex;flex-direction:column;gap:12px"><div class="bar"><div class="row grow" style="min-width:220px;position:relative"><span style="position:absolute;left:14px;color:var(--mute)">${ic('search', 18)}</span><input class="in" style="padding-left:42px" id="q" placeholder="Search Godox, gimbal, softbox..." value="${esc(f.q)}" data-input="q" aria-label="Search equipment"></div>
  <div class="row"><input type="date" class="in" min="${TODAY}" value="${s.start}" data-change="sstart" aria-label="Pick-up date" style="width:150px"><span class="mute">to</span><input type="date" class="in" min="${TODAY}" value="${s.end}" data-change="send" aria-label="Return date" style="width:150px"></div>
  <button class="btn btn-o hide-d mfilter" data-act="mfilters">${ic('sliders-horizontal', 18)} Filters</button></div>
  <div class="scroll-x"><span class="lbl" style="align-self:center">Need it fast?</span><button class="chip" data-act="quick" data-k="tom">${ic('zap', 15)} Tomorrow</button><button class="chip" data-act="quick" data-k="wknd">${ic('calendar', 15)} This weekend</button><button class="chip ${f.delivery ? 'on' : ''}" data-act="tgl" data-k="delivery">${ic('truck', 15)} Delivery only</button>${s.start ? `<button class="chip on" data-act="quick" data-k="clear">${dshow(s.start)} to ${dshow(s.end)} ${ic('x', 14)}</button>` : ''}</div></div>
  <div class="disc"><aside class="filters side-f card" aria-label="Filters">${filterBody()}</aside><div id="results">${resultsHTML()}</div></div></div>${footer()}
  <style>.mfilter{display:none}@media(max-width:1100px){.mfilter{display:inline-flex}}</style>`;
};
function refreshResults() { const r = $('#results'); if (r) { r.innerHTML = resultsHTML(); $('#rcount').textContent = `${filteredProducts().length} items from verified rental houses. Prices are demo data.`; } }
INPUT.q = el => { S.filters.q = el.value; save(); refreshResults(); };
INPUT.max = el => { S.filters.max = +el.value; $$('#maxlbl').forEach(x => x.textContent = inr(+el.value)); save(); refreshResults(); };
INPUT.change_partner = el => { S.filters.partner = el.value; save(); render(true); };
INPUT.change_sort = el => { S.filters.sort = el.value; save(); render(true); };
function setDates(s, e) { S.search.start = s; S.search.end = e; if (s && e) { S.cart.start = s; S.cart.end = e; } save(); }
INPUT.change_sstart = el => { const s = el.value; let e = S.search.end; if (!e || e < s) e = s ? dadd(s, 1) : ''; setDates(s, e); render(true); };
INPUT.change_send = el => { const e = el.value, s = S.search.start || TODAY; if (e <= s) { toast('Return date must be after pick-up', 'err'); return render(true); } setDates(S.search.start || s, e); render(true); };
ACT.setCat = el => { S.filters.cat = el.dataset.k; save(); render(true); const m = $('#modal-root .modal-b'); if (m) m.innerHTML = filterBody(); };
ACT.tgl = el => { S.filters[el.dataset.k] = !S.filters[el.dataset.k]; save(); render(true); const m = $('#modal-root .modal-b'); if (m) m.innerHTML = filterBody(); };
ACT.clearF = () => { Object.assign(S.filters, { q: '', cat: 'all', max: 2000, avail: false, delivery: false, partner: 'all', sort: 'rec' }); save(); closeModal(); render(true); };
ACT.mfilters = () => openModal('Filters', filterBody() + `<button class="btn btn-p btn-lg btn-blk" data-act="closeModal">Show ${filteredProducts().length} items</button>`);
ACT.quick = el => {
  const k = el.dataset.k;
  if (k === 'tom') { setDates(dadd(TODAY, 1), dadd(TODAY, 2)); S.filters.delivery = true; S.filters.avail = true; toast('Showing gear free tomorrow with delivery'); }
  else if (k === 'wknd') { const d = dparse(TODAY).getDay(), toSat = (6 - d + 7) % 7 || 7; setDates(dadd(TODAY, toSat), dadd(TODAY, toSat + 1)); S.filters.avail = true; }
  else { setDates('', ''); S.filters.avail = false; }
  save(); render(true);
};

/* ---------- Product detail ---------- */
function calHTML(p) {
  const ym = UI.calMonth || (S.cart.start || TODAY).slice(0, 7), [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1), n = new Date(y, m, 0).getDate();
  const { start, end } = S.cart, pend = UI.pend;
  let cells = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<div class="wd">${d}</div>`).join('') + '<div></div>'.repeat(first.getDay());
  for (let i = 1; i <= n; i++) {
    const day = `${y}-${pad(m)}-${pad(i)}`, st = dayState(p.id, day); let c = 'cd ' + st;
    if (day === TODAY) c += ' today';
    if (pend) { if (day === pend) c += ' sel'; } else if (start && end && st === 'free' || (start && end && day >= start && day <= end && st !== 'booked' && st !== 'repair')) { if (day === start || day === end) c += ' sel'; else if (day > start && day < end) c += ' mid'; }
    cells += `<button class="${c}" ${st === 'free' ? `data-act="pickDay" data-d="${day}"` : 'disabled'} aria-label="${dshow(day, { day: 'numeric', month: 'long' })} ${st}">${i}</button>`;
  }
  return `<div class="cal"><div class="cal-h"><button class="icbtn" data-act="calGo" data-n="-1" aria-label="Previous month">${ic('chevron-left')}</button><b>${first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</b><button class="icbtn" data-act="calGo" data-n="1" aria-label="Next month">${ic('chevron-right')}</button></div><div class="cal-g">${cells}</div>
  <div class="legend"><span><i style="background:var(--violet)"></i>Your dates</span><span><i style="background:#eceef6"></i>Booked</span><span><i style="background:var(--warn-s)"></i>Under repair</span></div>${pend ? '<p class="xs mute" style="margin-top:8px">Now pick your return date.</p>' : ''}</div>`;
}
function bookCard(p) {
  const { start, end, fulfil, ret } = S.cart, q = quote([p.id], start, end, fulfil, ret), free = isFree(p.id, start, end), inCart = S.cart.items.includes(p.id);
  return `<div class="bk-card"><div class="rowb"><div class="price"><b class="num">${inr(p.price)}</b><span class="mute">/ day</span></div>${stars(p.rating)}</div>
  <div class="grid2"><div class="field"><label>Pick-up</label><div class="in row" style="font-weight:700">${ic('calendar', 16)} ${dshow(start, { day: 'numeric', month: 'short' })}</div></div><div class="field"><label>Return</label><div class="in row" style="font-weight:700">${ic('calendar', 16)} ${dshow(end, { day: 'numeric', month: 'short' })}</div></div></div>
  <div class="field"><label>Get it</label><div class="opt"><button class="${fulfil === 'pickup' ? 'on' : ''}" data-act="setFul" data-v="pickup">Warehouse pickup<small>Free</small></button><button class="${fulfil === 'delivery' ? 'on' : ''}" data-act="setFul" data-v="delivery">Delivery<small>${inr(FEES.delivery)}</small></button></div></div>
  <div class="field"><label>Return it</label><div class="opt"><button class="${ret === 'dropoff' ? 'on' : ''}" data-act="setRet" data-v="dropoff">Warehouse drop-off<small>Free</small></button><button class="${ret === 'collection' ? 'on' : ''}" data-act="setRet" data-v="collection">We collect it<small>${inr(FEES.collection)}</small></button></div></div>
  ${free ? '' : `<div class="callout bad">${ic('triangle-alert', 18)}<span>Not available for these dates. Pick free days on the calendar.</span></div>`}
  <div class="brk"><div><span>Rental ${inr(p.price)} × ${q.days} day${q.days > 1 ? 's' : ''}</span><b class="num">${inr(q.rent)}</b></div>${q.delivery ? `<div><span>Delivery</span><b class="num">${inr(q.delivery)}</b></div>` : ''}${q.collection ? `<div><span>Return collection</span><b class="num">${inr(q.collection)}</b></div>` : ''}<div><span>Security deposit <span class="xs mute">(refundable)</span></span><b class="num">${inr(q.deposit)}</b></div><div class="tot"><span>Total payable</span><span class="num">${inr(q.total)}</span></div></div>
  <button class="btn btn-p btn-lg btn-blk" data-act="bookNow" data-id="${p.id}" ${free ? '' : 'disabled'}>Book now</button><button class="btn btn-o btn-blk" data-act="${inCart ? 'toCart' : 'addCart'}" data-id="${p.id}" ${free || inCart ? '' : 'disabled'}>${ic(inCart ? 'check' : 'plus', 16)} ${inCart ? 'In cart, view cart' : 'Add to cart'}</button>
  <p class="xs mute" style="text-align:center">Nothing is charged now. The deposit is paid after the rental house approves.</p></div>`;
}
VIEWS.product = ({ id }) => {
  const p = getProduct(id); if (!p) return VIEWS.explore();
  const pt = getPartner(p.partner), views = [0, 1, 2, 3], g = UI.gal || 0;
  const off = CITIES.indexOf(pt.city) * 100, pairs = (COMPLEMENTS[p.cat] || []).map(i => getProduct(i + off)).filter(x => x && x.id !== p.id && x.status === 'available').slice(0, 3);
  const q = quote([p.id], S.cart.start, S.cart.end, S.cart.fulfil, S.cart.ret);
  return `<div class="wrap page"><button class="btn btn-g btn-sm" data-act="go" data-to="explore" style="margin-bottom:14px">${ic('arrow-left', 16)} Back to results</button>
  <div class="pd"><div><div class="gal"><div class="gal-main"><div class="gal-sl" id="gsl">${views.map(v => `<div>${prodImg(p, v)}</div>`).join('')}</div><button class="gal-nav" style="left:12px" data-act="galGo" data-n="-1" aria-label="Previous image">${ic('chevron-left')}</button><button class="gal-nav" style="right:12px" data-act="galGo" data-n="1" aria-label="Next image">${ic('chevron-right')}</button><div class="gal-dots">${views.map(v => `<i class="${v === g ? 'on' : ''}"></i>`).join('')}</div></div>
  <div class="thumbs">${views.map(v => `<button class="${v === g ? 'on' : ''}" data-act="galTo" data-i="${v}" aria-label="Image ${v + 1}">${prodImg(p, v)}</button>`).join('')}</div></div>
  <div style="margin-top:26px"><div class="row wrapx" style="margin-bottom:8px"><span class="vf">${ic('badge-check', 16)} ${esc(pt.name)}</span>${tone(availInfo(p).tone, availInfo(p).t)}</div><h1 style="font-size:clamp(26px,3vw,38px)">${esc(p.name)}</h1><div class="row" style="margin:10px 0 0"><span class="mute">${esc(p.brand)}</span>·${stars(p.rating)}<span class="mute sm">${p.reviews} reviews</span></div>
  <p style="margin-top:16px;font-size:16px;line-height:1.65;max-width:62ch">${esc(p.desc)}</p></div>
  <div class="pd-sec"><h2>What is included</h2><ul class="ul" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${p.included.map(i => `<li>${ic('check', 18)}<span>${esc(i)}</span></li>`).join('')}</ul></div>
  <div class="pd-sec"><h2>Specifications</h2><div class="specs">${p.specs.map(([k, v]) => `<div><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</div></div>
  <div class="pd-sec"><h2>Condition notes and known defects</h2><ul class="ul warn">${p.cond.map(i => `<li>${ic('triangle-alert', 18)}<span>${esc(i)}</span></li>`).join('')}</ul><p class="sm mute" style="margin-top:12px">Photos of this exact kit are recorded before every handover. You will see them in your booking.</p></div>
  <div class="pd-sec"><h2>Usage tips</h2><ul class="ul tip">${p.tips.map(i => `<li>${ic('sparkles', 18)}<span>${esc(i)}</span></li>`).join('')}</ul></div>
  <div class="pd-sec"><h2>Rental house</h2><div class="partner"><div class="logo-sq">${initials(pt.name)}</div><div class="grow"><b style="font-size:17px">${esc(pt.name)}</b><div class="sm mute">${esc(pt.area)}, ${esc(pt.city)} · since ${pt.since}</div><div class="sm" style="margin-top:4px">${esc(pt.about)}</div></div></div>
  <div class="trust" style="margin-top:16px"><div>${ic('badge-check', 18)} Verified partner</div><div>${ic('star', 18)} ${pt.rating} rating, ${pt.jobs} rentals</div><div>${ic('clock', 18)} Replies in ${pt.response}</div><div>${ic('camera', 18)} Condition photos on every rental</div></div></div>
  <div class="pd-sec" id="avail"><h2>Availability</h2>${calHTML(p)}</div>
  <div class="pd-sec"><h2>Delivery and pickup</h2><div class="grid2"><div class="card flat">${ic('store', 22)}<b style="display:block;margin-top:8px">Warehouse pickup</b><span class="sm mute">${esc(pt.area)}, free. Open 9 AM to 8 PM.</span></div><div class="card flat">${ic('truck', 22)}<b style="display:block;margin-top:8px">Delivery in ${esc(pt.city)}</b><span class="sm mute">${inr(FEES.delivery)} each way within 15 km, same-day on request.</span></div></div></div>
  <div class="pd-sec"><h2>Reviews</h2>${[0, 1, 2].map(i => REVIEW_POOL[(p.id + i) % 6]).map(r => `<div class="rev"><span class="avatar">${initials(r.name)}</span><div><div class="row"><b>${esc(r.name)}</b><span class="mute xs">${esc(r.handle)}</span>${stars(r.stars)}</div><p class="sm" style="margin-top:4px">${esc(r.text)}</p></div></div>`).join('')}<p class="xs mute">Demo reviews.</p></div>
  ${pairs.length ? `<div class="pd-sec"><h2>Pairs well with</h2><p class="mute sm" style="margin:-8px 0 16px">Creators usually add these to this kind of shoot.</p><div class="pgrid">${pairs.map(productCard).join('')}</div></div>` : ''}</div>
  <aside class="book">${bookCard(p)}</aside></div></div>
  <div class="sticky-cta"><div class="grow"><b class="num" style="font-size:20px;font-family:var(--f-d)">${inr(q.total)}</b><div class="xs mute">total incl. refundable ${inr(q.deposit)} deposit</div></div><button class="btn btn-p" data-act="bookNow" data-id="${p.id}">Book now</button></div>${footer()}`;
};
VIEWS['product:after'] = () => { const s = $('#gsl'); if (s) { s.scrollLeft = (UI.gal || 0) * s.clientWidth; s.onscroll = () => { const i = Math.round(s.scrollLeft / s.clientWidth); if (i !== UI.gal) { UI.gal = i; $$('.gal-dots i').forEach((d, k) => d.classList.toggle('on', k === i)); $$('.thumbs button').forEach((d, k) => d.classList.toggle('on', k === i)); } }; } };
ACT.open = el => {
  const id = +el.dataset.id, len = Math.max(1, ddiff(S.cart.start, S.cart.end));
  if (!isFree(id, S.cart.start, S.cart.end) && getProduct(id).status === 'available') { for (let i = 1; i < 60; i++) { const s = dadd(TODAY, i); if (isFree(id, s, dadd(s, len))) { S.cart.start = s; S.cart.end = dadd(s, len); save(); break; } } }
  UI.gal = 0; UI.pend = null; UI.calMonth = null; go('product', { id });
};
ACT.galGo = el => { const s = $('#gsl'); UI.gal = Math.max(0, Math.min(3, (UI.gal || 0) + +el.dataset.n)); s.scrollTo({ left: UI.gal * s.clientWidth, behavior: 'smooth' }); };
ACT.galTo = el => { const s = $('#gsl'); UI.gal = +el.dataset.i; s.scrollTo({ left: UI.gal * s.clientWidth, behavior: 'smooth' }); };
ACT.calGo = el => { const [y, m] = (UI.calMonth || (S.cart.start || TODAY).slice(0, 7)).split('-').map(Number), d = new Date(y, m - 1 + +el.dataset.n, 1); UI.calMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; render(true); };
ACT.pickDay = el => {
  const day = el.dataset.d, id = V.params.id;
  if (!UI.pend) { UI.pend = day; return render(true); }
  if (day <= UI.pend) { UI.pend = day; return render(true); }
  for (let i = 0; i <= ddiff(UI.pend, day); i++) if (dayState(id, dadd(UI.pend, i)) !== 'free') { UI.pend = null; toast('Some of those days are already booked', 'err'); return render(true); }
  setDates(UI.pend, day); UI.pend = null; render(true);
};
ACT.setFul = el => { S.cart.fulfil = el.dataset.v; save(); render(true); };
ACT.setRet = el => { S.cart.ret = el.dataset.v; save(); render(true); };
ACT.bookNow = el => { const id = +el.dataset.id; if (!S.cart.items.includes(id)) S.cart.items.push(id); save(); go('cart'); };

/* ---------- Kits ---------- */
VIEWS.kits = () => `<div class="wrap page"><div style="margin-bottom:26px"><span class="k">Shoot kits</span><h1>Pick the content. We pick the gear.</h1><p class="mute" style="margin-top:8px;max-width:60ch">Curated by content type. Add a whole kit to your cart in one tap, then adjust anything. Dates follow your cart: ${dshow(S.cart.start)} to ${dshow(S.cart.end)}.</p></div>
  <div class="grid g2">${KITS.map(k => { const items = k.ids.map(i => getProduct(i + cityOff())), perDay = items.reduce((a, p) => a + p.price, 0), dep = items.reduce((a, p) => a + p.deposit, 0), free = items.filter(p => isFree(p.id, S.cart.start, S.cart.end)); return `<div class="card"><div class="rowb" style="align-items:flex-start"><div><h2 style="font-size:22px">${k.name}</h2><p class="mute sm" style="margin-top:6px">${k.blurb}</p></div>${tone('violet', k.for)}</div>
  <div class="row" style="margin:18px 0;overflow:hidden">${items.map(p => `<div class="thumb" style="width:88px" title="${esc(p.name)}">${prodImg(p, 0)}</div>`).join('')}</div><ul class="ul" style="margin-bottom:16px">${items.map(p => `<li>${ic(isFree(p.id, S.cart.start, S.cart.end) ? 'check' : 'triangle-alert', 18)}<span class="grow">${esc(p.name)}</span><span class="num sm mute">${inr(p.price)}/day</span></li>`).join('')}</ul>
  <div class="rowb wrapx"><div><b class="num" style="font-family:var(--f-d);font-size:22px">${inr(perDay)}</b><span class="mute sm"> /day · deposits ${inr(dep)}</span></div><button class="btn btn-p" data-act="addKit" data-k="${k.id}">${ic('plus', 16)} Add ${free.length === items.length ? 'kit' : free.length + ' available'} to cart</button></div></div>`; }).join('')}</div></div>${footer()}`;
ACT.addKit = el => {
  const k = KITS.find(x => x.id === el.dataset.k); let n = 0;
  k.ids.map(i => i + cityOff()).forEach(id => { if (isFree(id, S.cart.start, S.cart.end) && !S.cart.items.includes(id)) { S.cart.items.push(id); n++; } });
  save(); toast(n ? `${n} items from ${k.name} added to cart` : 'Those items are already in your cart or unavailable', n ? 'ok' : 'err'); render(true);
};

/* ---------- add to cart with fly animation ---------- */
function flyTo(srcEl) {
  const card = srcEl.closest('.pc') || srcEl.closest('.bk-card'); const im = card && card.querySelector('.im, .art'); const tgt = $$('[data-to=cart]').find(e => e.getBoundingClientRect().width > 0); if (!im || !tgt) return;
  const a = im.getBoundingClientRect(), b = tgt.getBoundingClientRect(), f = document.createElement('div'); f.className = 'fly'; f.style.left = a.left + a.width / 2 - 27 + 'px'; f.style.top = a.top + a.height / 2 - 27 + 'px'; f.innerHTML = im.innerHTML;
  document.body.appendChild(f); requestAnimationFrame(() => { f.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.3)`; f.style.opacity = '.2'; }); setTimeout(() => f.remove(), 760);
}
ACT.addCart = el => {
  const id = +el.dataset.id, p = getProduct(id);
  if (S.search.start && S.search.end) { S.cart.start = S.search.start; S.cart.end = S.search.end; }
  flyTo(el); if (!S.cart.items.includes(id)) S.cart.items.push(id); save(); toast(`${p.name} added to cart`); setTimeout(() => render(true), 120);
};
ACT.toCart = () => go('cart');
