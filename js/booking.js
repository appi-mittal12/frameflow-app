/* Cart, checkout, My Rentals, booking tracking, handover, return, dispute + shared booking transitions */
const namesOf = b => b.items.map(id => getProduct(id).name);
const thumbOf = b => prodImg(getProduct(b.items[0]), 0);
const incl = b => b.items.flatMap(id => getProduct(id).included);
const snapPhotos = (b) => b.items.flatMap(id => { const p = getProduct(id); return [photo(p.art, 0, p.name + ', full kit'), photo(p.art, 1, 'Close-up, body and finish')]; });

/* ---- shared transitions (creator and partner) ---- */
function pApprove(b) {
  const bad = b.items.filter(id => !isFree(id, b.start, b.end));
  if (bad.length) { toast('Conflict: ' + getProduct(bad[0]).name + ' is already booked or under repair for these dates', 'err'); return false; }
  stamp(b, 'approved', 'Approved by ' + getPartner(b.partner).name); stamp(b, 'deposit_due', 'Pay the deposit to confirm your dates'); b.deposit = 'due';
  note('creator', `${b.id} approved. Pay the ${inr(b.pr.deposit)} deposit to lock your dates.`, ['booking', b.id]); save(); return true;
}
function pReject(b, reason) { b.reason = reason; stamp(b, 'rejected', reason); note('creator', `${b.id} was declined: ${reason}`, ['booking', b.id]); save(); }
function payDeposit(b) {
  b.deposit = 'held'; if (!b.cond.handover.length) b.cond.handover = snapPhotos(b);
  stamp(b, 'ready', b.fulfil === 'delivery' ? 'Deposit received. Gear is being prepared for dispatch' : 'Deposit received. Ready for pickup at the shop');
  note('partner', `${b.id}: deposit ${inr(b.pr.deposit)} received. Prepare handover.`, ['p-bookings', b.id], b.partner); save();
}
function pDispatch(b) { stamp(b, 'out_delivery', 'Rider on the way'); note('creator', `${b.id} is out for delivery.`, ['booking', b.id]); save(); }
function confirmReceive(b) { b.cond.confirmedAt = nowIso(); stamp(b, 'with_me', 'You confirmed the condition and received the gear'); note('partner', `${b.id}: renter confirmed condition and received the gear.`, ['p-bookings', b.id], b.partner); save(); }
function schedReturn(b, date, time, mode) { b.ret = mode; b.returnAt = { date, time }; b.pr = quote(b.items, b.start, b.end, b.fulfil, mode); stamp(b, 'return_scheduled', `Return on ${dshow(date)} at ${time} (${mode === 'collection' ? 'collection from you' : 'drop-off at the shop'})`); note('partner', `${b.id}: return scheduled for ${dshow(date)}, ${time}.`, ['p-bookings', b.id], b.partner); save(); }
function pReceive(b) { b.cond.returnPhotos = b.cond.returnPhotos.length ? b.cond.returnPhotos : snapPhotos(b); b.cond.inspection = { status: 'pending', missing: [], damage: [], repairCost: 0 }; stamp(b, 'inspection', 'Return received. Inspection in progress'); note('creator', `${b.id} was received. Inspection in progress.`, ['booking', b.id]); save(); }
function pPropose(b, deds) {
  b.cond.deductions = deds.filter(d => d.amt > 0); const i = b.cond.inspection || (b.cond.inspection = { status: 'done', missing: [], damage: [], repairCost: 0 }); i.status = 'done';
  if (!b.cond.deductions.length) { b.cond.settlement = 'accepted'; b.deposit = 'released'; stamp(b, 'settled', 'No issues found. Full deposit released'); note('creator', `${b.id} settled. Your full ${inr(b.pr.deposit)} deposit is on its way back.`, ['booking', b.id]); }
  else { b.cond.settlement = 'proposed'; note('creator', `${b.id}: inspection found issues. Review ${inr(deductionsOf(b))} in proposed deductions.`, ['booking', b.id]); b.tl.push({ s: 'inspection', at: nowIso(), note: 'Settlement proposed. Awaiting your response' }); }
  save();
}
function finalSettle(b, who) {
  b.cond.settlement = 'accepted'; b.deposit = deductionsOf(b) ? 'partial' : 'released';
  stamp(b, 'settled', `${deductionsOf(b) ? inr(deductionsOf(b)) + ' deducted, ' + inr(refundOf(b)) + ' refunded' : 'Full deposit released'}`);
  note(who === 'creator' ? 'partner' : 'creator', `${b.id} settled. Refund ${inr(refundOf(b))}.`, [who === 'creator' ? 'p-deposits' : 'booking', b.id], b.partner); save();
}

/* ---- cart ---- */
const PICKUP_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM'];
VIEWS.cart = () => {
  const ids = S.cart.items, c = S.cart;
  if (!ids.length) return `<div class="wrap page"><div class="empty">${ic('shopping-bag', 44)}<h3>Your cart is empty</h3><p>Add lighting, gimbals or a whole shoot kit to get started.</p><div class="row" style="justify-content:center;margin-top:16px"><button class="btn btn-p" data-act="go" data-to="explore">Explore gear</button><button class="btn btn-o" data-act="go" data-to="kits">Shoot kits</button></div></div></div>`;
  const q = quote(ids, c.start, c.end, c.fulfil, c.ret), bad = ids.filter(id => !isFree(id, c.start, c.end)), terms = !!UI.terms;
  const sug = [...new Set(ids.flatMap(id => (COMPLEMENTS[getProduct(id).cat] || []).map(i => i + cityOff())))].filter(id => !ids.includes(id) && getProduct(id).status === 'available').slice(0, 3).map(getProduct);
  return `<div class="wrap page"><h1 style="margin-bottom:22px">Review and book</h1><div class="lay"><div class="col" style="gap:20px">
  <div class="card"><div class="rowb" style="margin-bottom:6px"><h2 style="font-size:19px">Equipment (${ids.length})</h2><button class="btn btn-g btn-sm" data-act="go" data-to="explore">${ic('plus', 16)} Add more</button></div>
  ${ids.map(id => { const p = getProduct(id), ok = isFree(id, c.start, c.end); return `<div class="li"><div class="th">${prodImg(p, 0)}</div><div class="grow"><b>${esc(p.name)}</b><div class="sm mute">${esc(getPartner(p.partner).name)} · ${inr(p.price)}/day · deposit ${inr(p.deposit)}</div>${ok ? '' : `<div class="sm" style="color:var(--bad);font-weight:700;margin-top:4px">Not available on these dates</div>`}</div><button class="icbtn" data-act="rmCart" data-id="${id}" aria-label="Remove ${esc(p.name)}">${ic('trash-2', 19)}</button></div>`; }).join('')}</div>
  <div class="card"><h2 style="font-size:19px;margin-bottom:14px">Dates and delivery</h2><div class="grid2"><div class="field"><label for="c-s">Rental start</label><input type="date" class="in" id="c-s" min="${TODAY}" value="${c.start}" data-change="cstart"></div><div class="field"><label for="c-e">Return date</label><input type="date" class="in" id="c-e" min="${dadd(c.start, 1)}" value="${c.end}" data-change="cend"></div></div>
  <div class="field" style="margin-top:16px"><label for="c-t">${c.fulfil === 'delivery' ? 'Delivery time' : 'Pickup time'} on ${dshow(c.start)}</label><select class="in" id="c-t" data-change="cptime">${PICKUP_SLOTS.map(t => `<option ${t === (c.pickupTime || '10:00 AM') ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
  <div class="grid2" style="margin-top:16px"><div class="field"><label>Receive it</label><div class="opt" style="grid-template-columns:1fr"><button class="${c.fulfil === 'pickup' ? 'on' : ''}" data-act="cFul" data-v="pickup">Warehouse pickup<small>Free</small></button><button class="${c.fulfil === 'delivery' ? 'on' : ''}" data-act="cFul" data-v="delivery">Delivery to me<small>${inr(FEES.delivery)} per rental house</small></button></div></div>
  <div class="field"><label>Return it</label><div class="opt" style="grid-template-columns:1fr"><button class="${c.ret === 'dropoff' ? 'on' : ''}" data-act="cRet" data-v="dropoff">Warehouse drop-off<small>Free</small></button><button class="${c.ret === 'collection' ? 'on' : ''}" data-act="cRet" data-v="collection">Collect from me<small>${inr(FEES.collection)} per rental house</small></button></div></div></div></div>
  ${sug.length ? `<div class="card"><h2 style="font-size:19px;margin-bottom:4px">Smart gear suggestions</h2><p class="mute sm" style="margin-bottom:14px">Creators with similar kits also rented these.</p><div class="pgrid">${sug.map(productCard).join('')}</div></div>` : ''}</div>
  <aside class="book"><div class="bk-card"><h2 style="font-size:19px">Cost breakdown</h2><div class="brk">${q.items.map(i => `<div><span>${esc(i.name)}<br><span class="xs mute">${inr(i.price)}/day × ${q.days} day${q.days > 1 ? 's' : ''}</span></span><b class="num">${inr(i.amt)}</b></div>`).join('')}
  <div><span>Rental subtotal</span><b class="num">${inr(q.rent)}</b></div>${q.delivery ? `<div><span>Delivery</span><b class="num">${inr(q.delivery)}</b></div>` : ''}${q.collection ? `<div><span>Return collection</span><b class="num">${inr(q.collection)}</b></div>` : ''}<div><span>Security deposit <span class="xs mute">(refundable)</span></span><b class="num">${inr(q.deposit)}</b></div><div class="tot"><span>Total payable</span><span class="num">${inr(q.total)}</span></div></div>
  <div class="callout info">${ic('info', 18)}<span><b>Nothing is charged now.</b> ${q.partners > 1 ? `Your cart splits into ${q.partners} requests, one per rental house. ` : ''}After approval you pay the deposit through a simulated payment.</span></div>
  <div class="callout warn">${ic('clock', 18)}<span><b>Late return policy:</b> after a ${FEES.graceHours} hour grace period, each extra day is charged at ${FEES.lateMultiplier}x the daily rate, deducted from the deposit.</span></div>
  <label class="check"><input type="checkbox" ${terms ? 'checked' : ''} data-act="terms"><span>I accept the rental terms, damage policy and late-return charges.</span></label>
  ${bad.length ? `<div class="callout bad">${ic('triangle-alert', 18)}<span>Remove or change dates for unavailable items to continue.</span></div>` : ''}
  <button class="btn btn-p btn-lg btn-blk" data-act="submitBooking" ${bad.length || !terms ? 'disabled' : ''}>Submit booking request</button></div></aside></div></div>`;
};
ACT.rmCart = el => { S.cart.items = S.cart.items.filter(x => x !== +el.dataset.id); save(); toast('Removed from cart'); render(true); };
ACT.cFul = el => { S.cart.fulfil = el.dataset.v; save(); render(true); };
ACT.cRet = el => { S.cart.ret = el.dataset.v; save(); render(true); };
ACT.terms = () => { UI.terms = !UI.terms; render(true); };
INPUT.change_cstart = el => { if (!el.value) return; S.cart.start = el.value; if (S.cart.end <= el.value) S.cart.end = dadd(el.value, 1); save(); render(true); };
INPUT.change_cptime = el => { S.cart.pickupTime = el.value; save(); render(true); };
INPUT.change_cend = el => { if (!el.value || el.value <= S.cart.start) { toast('Return must be after the start date', 'err'); return render(true); } S.cart.end = el.value; save(); render(true); };
ACT.submitBooking = () => {
  if (!S.user || S.user.guest) return openModal('Quick details', `<p class="mute sm">Rental houses need to know who they are lending to. Add your details to send the request. You can complete your profile later.</p><div class="field"><label for="g-n">Full name</label><input class="in" id="g-n"></div><div class="field"><label for="g-m">Mobile number</label><input class="in" id="g-m" inputmode="tel" placeholder="+91"></div><div class="field"><label for="g-i">Instagram handle</label><input class="in" id="g-i" placeholder="@yourhandle"></div><button class="btn btn-p btn-lg btn-blk" data-act="guestSave">Continue</button>`);
  const c = S.cart, byP = {}; c.items.forEach(id => (byP[getProduct(id).partner] = byP[getProduct(id).partner] || []).push(id)); const made = [];
  Object.entries(byP).forEach(([pid, items]) => {
    const b = mkBooking('FF-' + (S.nextId++), { renter: 'u1', items, start: c.start, end: c.end, fulfil: c.fulfil, pickupTime: c.pickupTime || '10:00 AM', ret: c.ret, status: 'requested' });
    b.tl = [{ s: 'requested', at: nowIso(), note: 'Request sent to ' + getPartner(pid).name + (b.pickupTime ? ` (${c.fulfil === 'delivery' ? 'delivery' : 'pickup'} ${b.pickupTime})` : '') }]; S.bookings.push(b); made.push(b.id);
    note('partner', `New request: ${S.user.name} wants ${getProduct(items[0]).name}${items.length > 1 ? ' +' + (items.length - 1) : ''}.`, ['p-bookings', b.id], pid);
  });
  S.cart.items = []; UI.terms = false; save(); go('done', { ids: made });
};
ACT.guestSave = () => { const n = $('#g-n').value.trim(), m = $('#g-m').value.trim(); if (!n || m.replace(/\D/g, '').length < 10) return toast('Enter your name and a 10 digit mobile number', 'err'); S.user = { name: n, phone: m, handle: $('#g-i').value.trim(), city: S.city, cat: 'Creator', followers: 'n/a' }; S.renters.u1 = { ...S.renters.u1, name: n, phone: m, handle: S.user.handle || '@creator' }; save(); closeModal(); ACT.submitBooking(); };
VIEWS.done = ({ ids }) => `<div class="wrap page" style="max-width:640px;text-align:center"><div style="width:84px;height:84px;border-radius:50%;background:var(--ok-s);color:var(--ok);display:grid;place-items:center;margin:30px auto 20px" class="add-pop">${ic('circle-check', 44)}</div><h1>Request sent</h1><p class="mute" style="margin:10px 0 24px">${ids.length > 1 ? 'Your requests are' : 'Your request is'} with the rental ${ids.length > 1 ? 'houses' : 'house'}. Most partners reply within an hour. You will be notified here.</p>
  <div class="card" style="text-align:left;margin-bottom:22px"><div class="col">${ids.map(id => { const b = S.bookings.find(x => x.id === id); return `<div class="rowb"><div><b>${id}</b><div class="sm mute">${esc(namesOf(b).join(', '))}</div></div>${pill(b)}</div>`; }).join('')}<div class="callout info">${ic('info', 18)}<span>Next: the partner approves, then you pay the refundable deposit (simulated).</span></div></div></div>
  <div class="row" style="justify-content:center;flex-wrap:wrap"><button class="btn btn-p btn-lg" data-act="openB" data-id="${ids[0]}">Track booking</button><button class="btn btn-o btn-lg" data-act="go" data-to="explore">Keep browsing</button></div></div>`;
ACT.openB = el => go('booking', { id: el.dataset.id });

/* ---- My rentals ---- */
function progressOf(b) { const f = flowFor(b), i = f.indexOf(b.status); return b.status === 'rejected' ? 100 : Math.round((i + 1) / f.length * 100); }
VIEWS.rentals = () => {
  const all = myBookings(), cur = all.filter(b => !['settled', 'rejected'].includes(b.status)), past = all.filter(b => ['settled', 'rejected'].includes(b.status)), list = UI.bkTab === 'past' ? past : cur;
  return `<div class="wrap page"><div class="rowb wrapx" style="margin-bottom:20px"><div><h1>My Rentals</h1><p class="mute">Track every booking from request to refund.</p></div><div class="seg"><button class="${UI.bkTab !== 'past' ? 'on' : ''}" data-act="bkTab" data-t="current">Current (${cur.length})</button><button class="${UI.bkTab === 'past' ? 'on' : ''}" data-act="bkTab" data-t="past">Past (${past.length})</button></div></div>
  ${list.length ? `<div class="col">${list.map(b => `<button class="bk-row" data-act="openB" data-id="${b.id}"><div class="th">${thumbOf(b)}</div><div class="grow"><div class="row wrapx"><b>${esc(namesOf(b)[0])}${b.items.length > 1 ? ` +${b.items.length - 1}` : ''}</b>${pill(b)}</div><div class="sm mute" style="margin:4px 0 10px">${b.id} · ${dshow(b.start)} to ${dshow(b.end)} · ${esc(getPartner(b.partner).name)}</div><div class="prog"><i style="width:${progressOf(b)}%"></i></div></div><div style="text-align:right"><b class="num">${inr(b.pr.total)}</b><div class="xs mute">incl. deposit</div></div></button>`).join('')}</div>` : `<div class="empty">${ic('package', 44)}<h3>${UI.bkTab === 'past' ? 'No past rentals yet' : 'No active rentals'}</h3><p>Your bookings will show up here.</p><button class="btn btn-p" style="margin-top:14px" data-act="go" data-to="explore">Explore gear</button></div>`}</div>`;
};
ACT.bkTab = el => { UI.bkTab = el.dataset.t; render(true); };

/* ---- booking detail ---- */
function timelineHTML(b) {
  const steps = b.status === 'rejected' ? ['requested', 'rejected'] : flowFor(b), cur = steps.indexOf(b.status);
  return `<div class="tl">${steps.map((s, i) => { const e = [...b.tl].reverse().find(x => x.s === s), st = i < cur || (i === cur && ['settled', 'rejected'].includes(s)) ? 'done' : i === cur ? 'cur' : 'todo'; const label = s === 'ready' && b.fulfil === 'delivery' ? 'Ready to dispatch' : STATUS[s].label;
    return `<div class="tl-i ${st}"><div class="tl-d">${st === 'done' ? ic('check', 15) : ''}</div><div><h4>${label}</h4>${e ? `<div class="xs mute">${tshow(e.at)}${e.note ? ' · ' + esc(e.note) : ''}</div>` : '<div class="xs mute">Pending</div>'}</div></div>`; }).join('')}</div>`;
}
function verifyHTML(b) {
  const list = incl(b), acc = b.cond.accessories, locked = b.status === 'with_me', missing = list.filter(x => !acc[x]);
  return `<div class="card"><h2 style="font-size:19px;margin-bottom:4px">Condition at handover</h2><p class="mute sm" style="margin-bottom:16px">${locked ? 'You confirmed this on ' + tshow(b.cond.confirmedAt) + '.' : 'Compare the gear in your hands with the rental house photos before you accept it.'}</p>
  <h4 class="lbl" style="margin-bottom:8px">Photos from ${esc(getPartner(b.partner).name)}</h4><div class="cphotos">${b.cond.handover.map(photoHTML).join('') || '<p class="sm mute">No photos yet.</p>'}</div>
  <h4 class="lbl" style="margin:20px 0 8px">Included accessories</h4><div class="acc-list">${list.map((x, i) => `<label class="check"><input type="checkbox" ${acc[x] ? 'checked' : ''} ${locked ? 'disabled' : ''} data-act="acc" data-n="${i}"><span>${esc(x)}</span></label>`).join('')}</div>
  <h4 class="lbl" style="margin:20px 0 8px">Your photos</h4><div class="cphotos">${b.cond.renterPhotos.map(photoHTML).join('')}${locked ? '' : `<label class="up">${ic('camera', 24)}Add photo<input type="file" accept="image/*" multiple data-change="renterPhoto"></label>`}</div>
  ${b.cond.defects.length ? `<h4 class="lbl" style="margin:20px 0 8px">Reported defects</h4><ul class="ul warn">${b.cond.defects.map(d => `<li>${ic('triangle-alert', 18)}<span>${esc(d.text)} <span class="xs mute">(${d.by === 'renter' ? 'by you' : 'by partner'})</span></span></li>`).join('')}</ul>` : ''}
  <div class="row wrapx" style="margin-top:20px"><button class="btn btn-o" data-act="defect" data-id="${b.id}">${ic('triangle-alert', 16)} Report an existing defect</button>${locked ? '' : `<button class="btn btn-p grow" data-act="confirmCond" data-id="${b.id}" ${missing.length && !b.cond.defects.length ? 'disabled' : ''}>${ic('circle-check', 18)} Confirm condition and receive</button>`}</div>
  ${!locked && missing.length && !b.cond.defects.length ? `<p class="xs mute" style="margin-top:8px">Tick every accessory you received, or report what is missing.</p>` : ''}</div>`;
}
function inspectHTML(b) {
  const c = b.cond, ds = c.deductions, dd = deductionsOf(b), pend = c.inspection && c.inspection.status === 'pending';
  const ba = Math.max(c.handover.length, c.returnPhotos.length, 1);
  let h = `<div class="card"><h2 style="font-size:19px;margin-bottom:16px">Return inspection</h2><div class="ba"><div><h4>Before (handover)</h4><div class="cphotos" style="grid-template-columns:1fr 1fr">${c.handover.slice(0, 4).map(photoHTML).join('')}</div></div><div><h4>After (return)</h4><div class="cphotos" style="grid-template-columns:1fr 1fr">${c.returnPhotos.slice(0, 4).map(photoHTML).join('') || '<p class="sm mute">Photos arrive after the partner receives your return.</p>'}</div></div></div>`;
  if (pend) h += `<div class="callout info" style="margin-top:18px">${ic('clock', 18)}<span>${esc(getPartner(b.partner).name)} is inspecting your return. You will see any deductions here before they are final.</span></div>`;
  else if (c.inspection) {
    const i = c.inspection;
    h += `<div class="row wrapx" style="margin:18px 0 6px"><span class="lbl">Inspection</span>${tone(i.missing.length || i.damage.length ? 'amber' : 'green', i.missing.length || i.damage.length ? 'Issues found' : 'No issues')}</div>`;
    if (i.missing.length) h += `<ul class="ul warn">${i.missing.map(x => `<li>${ic('triangle-alert', 18)}<span>Missing: ${esc(x)}</span></li>`).join('')}</ul>`;
    if (i.damage.length) h += `<ul class="ul warn" style="margin-top:8px">${i.damage.map(x => `<li>${ic('triangle-alert', 18)}<span>Damage: ${esc(x)}</span></li>`).join('')}</ul>`;
    h += `<div class="brk" style="margin-top:18px;padding:16px;background:var(--bg);border-radius:14px"><div><span>Security deposit held</span><b class="num">${inr(b.pr.deposit)}</b></div>${ds.map(d => `<div><span>${esc(d.label)}</span><b class="num" style="color:var(--bad)">− ${inr(d.amt)}</b></div>`).join('')}<div class="tot"><span>Refund to you</span><span class="num" style="color:var(--ok)">${inr(refundOf(b))}</span></div></div>`;
  }
  if (c.settlement === 'proposed' && !c.dispute) h += `<div class="grid2" style="margin-top:18px"><button class="btn btn-p" data-act="acceptSet" data-id="${b.id}">Accept deductions</button><button class="btn btn-o" data-act="disputeM" data-id="${b.id}">Dispute</button></div>`;
  if (c.dispute) h += `<div class="callout ${c.dispute.status === 'open' ? 'warn' : 'ok'}" style="margin-top:18px">${ic('message-square', 18)}<span><b>Dispute ${c.dispute.status === 'open' ? 'under review' : 'resolved'}.</b> Your comment: "${esc(c.dispute.comment)}"${c.dispute.reply ? `<br><b>Partner reply:</b> ${esc(c.dispute.reply)}` : ''}</span></div>${c.dispute.photos.length ? `<div class="cphotos" style="margin-top:12px">${c.dispute.photos.map(photoHTML).join('')}</div>` : ''}`;
  return h + '</div>';
}
VIEWS.booking = ({ id }) => {
  const b = S.bookings.find(x => x.id === id); if (!b) return VIEWS.rentals();
  const pt = getPartner(b.partner), s = b.status; let action = '';
  const late = s === 'with_me' && b.end < TODAY, left = ddiff(TODAY, b.end);
  if (s === 'requested') action = `<div class="callout info">${ic('clock', 18)}<span><b>Waiting for ${esc(pt.name)}.</b> They usually reply in ${pt.response}. You will not be charged until they approve.</span></div><button class="btn btn-o" data-act="cancelB" data-id="${b.id}">Cancel request</button>`;
  else if (s === 'deposit_due') action = `<div class="callout warn">${ic('wallet', 18)}<span><b>Approved. Pay the ${inr(b.pr.deposit)} deposit to lock your dates.</b> It is fully refundable if the gear comes back as it left.</span></div><button class="btn btn-p btn-lg" data-act="payM" data-id="${b.id}">Pay ${inr(b.pr.deposit)} deposit (simulated)</button>`;
  else if (s === 'ready') action = `<div class="callout ok">${ic('circle-check', 18)}<span><b>${b.fulfil === 'delivery' ? 'Your gear is being prepared for dispatch.' : 'Ready for pickup.'}</b> ${b.fulfil === 'pickup' ? `Collect from ${esc(pt.name)}, ${esc(pt.area)} on ${dshow(b.start)}. Carry a photo ID.` : `Delivery on ${dshow(b.start)}.`}</span></div>`;
  else if (s === 'out_delivery') action = `<div class="callout ok">${ic('truck', 18)}<span><b>Out for delivery.</b> Check the condition below when the rider arrives.</span></div>`;
  else if (s === 'with_me') action = `<div class="callout ${late ? 'bad' : 'info'}">${ic(late ? 'triangle-alert' : 'clock', 18)}<span><b>${late ? `Overdue by ${-left} day${-left > 1 ? 's' : ''}.` : left === 0 ? 'Due back today.' : `Due back in ${left} day${left > 1 ? 's' : ''} (${dshow(b.end)}).`}</b> ${late ? `Late fees apply at ${FEES.lateMultiplier}x the daily rate.` : 'Schedule your return so the shop is ready for you.'}</span></div><button class="btn btn-p btn-lg" data-act="retM" data-id="${b.id}">Schedule return</button>`;
  else if (s === 'return_scheduled') action = `<div class="callout info">${ic('calendar', 18)}<span><b>Return scheduled.</b> ${b.returnAt ? `${dshow(b.returnAt.date)} at ${esc(b.returnAt.time)}` : 'Today'}. Pack every accessory from the checklist.</span></div>`;
  else if (s === 'inspection') action = `<div class="callout warn">${ic('eye', 18)}<span><b>Under inspection.</b> ${b.cond.settlement === 'proposed' ? 'Review the proposed deductions below.' : 'The partner is checking your return.'}</span></div>`;
  else if (s === 'settled') action = `<div class="callout ok">${ic('circle-check', 18)}<span><b>Settled.</b> ${deductionsOf(b) ? `${inr(deductionsOf(b))} deducted, ${inr(refundOf(b))} refunded.` : `Your full ${inr(b.pr.deposit)} deposit was refunded.`}</span></div><button class="btn btn-o" data-act="rebook" data-id="${b.id}">${ic('repeat', 16)} Rent this gear again</button>`;
  else if (s === 'rejected') action = `<div class="callout bad">${ic('triangle-alert', 18)}<span><b>Request declined.</b> ${esc(b.reason || 'The partner could not fulfil these dates.')}</span></div><button class="btn btn-p" data-act="go" data-to="explore">Find alternative gear</button>`;
  const showVerify = ['ready', 'out_delivery', 'with_me'].includes(s) || (['return_scheduled', 'settled', 'inspection'].includes(s) && false);
  const demo = demoControls(b);
  return `<div class="wrap page"><button class="btn btn-g btn-sm" data-act="go" data-to="rentals" style="margin-bottom:14px">${ic('arrow-left', 16)} My Rentals</button>
  <div class="rowb wrapx" style="margin-bottom:22px"><div><div class="row wrapx"><h1>${b.id}</h1>${pill(b)}</div><p class="mute" style="margin-top:6px">${esc(namesOf(b).join(' + '))}</p></div></div>
  <div class="lay"><div class="col" style="gap:20px"><div class="card col">${action}</div>${showVerify ? verifyHTML(b) : ''}${['inspection', 'settled'].includes(s) || b.cond.returnPhotos.length ? inspectHTML(b) : ''}<div class="card"><h2 style="font-size:19px;margin-bottom:18px">Booking timeline</h2>${timelineHTML(b)}</div></div>
  <aside class="book"><div class="bk-card"><h2 style="font-size:19px">Summary</h2>${b.items.map(id => { const p = getProduct(id); return `<div class="row"><div class="thumb">${prodImg(p, 0)}</div><div class="grow"><b class="sm">${esc(p.name)}</b><div class="xs mute">${inr(p.price)}/day</div></div></div>`; }).join('')}
  <div class="brk"><div><span>Dates</span><b>${dshow(b.start)} to ${dshow(b.end)}</b></div><div><span>Receive</span><b>${b.fulfil === 'delivery' ? 'Delivery' : 'Pickup'}${b.pickupTime ? ', ' + esc(b.pickupTime) : ''}</b></div><div><span>Return</span><b>${b.ret === 'collection' ? 'Collection' : 'Drop-off'}</b></div></div>
  <div class="brk" style="border-top:1px solid var(--line);padding-top:14px"><div><span>Rental × ${b.pr.days} days</span><b class="num">${inr(b.pr.rent)}</b></div>${b.pr.delivery ? `<div><span>Delivery</span><b class="num">${inr(b.pr.delivery)}</b></div>` : ''}${b.pr.collection ? `<div><span>Collection</span><b class="num">${inr(b.pr.collection)}</b></div>` : ''}<div><span>Deposit</span><b class="num">${inr(b.pr.deposit)}</b></div><div class="tot"><span>Total</span><span class="num">${inr(b.pr.total)}</span></div></div>
  <div class="row">${tone(b.deposit === 'held' ? 'violet' : b.deposit === 'due' ? 'amber' : b.deposit === 'none' ? 'grey' : 'green', 'Deposit: ' + ({ none: 'not due', due: 'due', held: 'held', released: 'released', partial: 'partly released' })[b.deposit])}</div>
  <div class="partner" style="border-top:1px solid var(--line);padding-top:14px"><div class="logo-sq" style="width:44px;height:44px;border-radius:13px;font-size:14px">${initials(pt.name)}</div><div class="grow"><b class="sm">${esc(pt.name)}</b><div class="xs mute">${esc(pt.area)} · ${pt.phone}</div></div></div></div>${demo}</aside></div></div>`;
};
function demoControls(b) {
  const s = b.status, c = [];
  if (s === 'requested') c.push(['simApprove', 'Partner approves'], ['simReject', 'Partner declines']);
  if (s === 'ready' && b.fulfil === 'delivery') c.push(['simDispatch', 'Partner dispatches']);
  if (s === 'return_scheduled') c.push(['simReceive', 'Partner receives return']);
  if (s === 'inspection' && b.cond.settlement === 'none') c.push(['simClean', 'Inspection: no issues'], ['simDamage', 'Inspection: with deductions']);
  if (s === 'inspection' && b.cond.dispute && b.cond.dispute.status === 'open') c.push(['simResolve', 'Partner reduces deductions']);
  if (!c.length) return '';
  return `<div class="demo-box"><div class="lbl" style="margin-bottom:4px">DEMO CONTROLS</div><p class="xs mute" style="margin-bottom:10px">Act as the rental partner to move this booking forward during a walkthrough.</p><div class="col" style="gap:8px">${c.map(([a, l]) => `<button class="btn btn-o btn-sm" data-act="${a}" data-id="${b.id}">${l}</button>`).join('')}</div></div>`;
}
const BK = el => S.bookings.find(x => x.id === el.dataset.id);
const rr = (m) => { render(true); if (m) toast(m); };
ACT.simApprove = el => { if (pApprove(BK(el))) rr('Partner approved. Deposit is now due.'); };
ACT.simReject = el => { pReject(BK(el), 'Unit is reserved for another shoot'); rr('Partner declined the request'); };
ACT.simDispatch = el => { pDispatch(BK(el)); rr('Gear is out for delivery'); };
ACT.simReceive = el => { pReceive(BK(el)); rr('Return received. Inspection started'); };
ACT.simClean = el => { pPropose(BK(el), []); rr('No issues. Deposit released'); };
ACT.simDamage = el => { const b = BK(el); b.cond.inspection = { status: 'done', missing: [], damage: ['Scratch on housing'], repairCost: 900 }; b.cond.returnPhotos = b.cond.returnPhotos.concat([photo(getProduct(b.items[0]).art, 1, 'New scratch on housing')]); pPropose(b, [{ label: 'Scratch on housing (repair)', amt: 900 }]); rr('Partner proposed a deduction'); };
ACT.simResolve = el => { const b = BK(el); b.cond.deductions = b.cond.deductions.map(d => ({ ...d, amt: Math.round(d.amt / 2 / 50) * 50 })); b.cond.dispute.status = 'resolved'; b.cond.dispute.reply = 'We reviewed your photos and halved the deduction.'; finalSettle(b, 'partner'); rr('Dispute resolved and booking settled'); };
ACT.cancelB = el => { const b = BK(el); b.reason = 'Cancelled by you'; stamp(b, 'rejected', 'Cancelled by you'); rr('Request cancelled'); };
ACT.payM = el => { const b = BK(el); openModal('Pay security deposit', `<div class="callout info">${ic('lock', 18)}<span>Simulated payment. No real money moves.</span></div><div class="brk"><div><span>Deposit for ${b.id}</span><b class="num">${inr(b.pr.deposit)}</b></div><div><span>Refundable after inspection</span><b>Yes</b></div></div><div class="opt"><button class="on" data-act="payPick">UPI<small>Demo: riya@upi</small></button><button data-act="payPick">Card<small>Demo: •••• 4242</small></button></div><button class="btn btn-p btn-lg btn-blk" data-act="payGo" data-id="${b.id}">Pay ${inr(b.pr.deposit)}</button>`); };
ACT.payPick = el => { $$('.modal .opt button').forEach(x => x.classList.remove('on')); el.classList.add('on'); };
ACT.payGo = el => { const b = BK(el); el.disabled = true; el.textContent = 'Processing...'; setTimeout(() => { payDeposit(b); closeModal(); rr('Deposit paid. Your gear is reserved'); }, 900); };
ACT.acc = el => { const b = BK({ dataset: { id: V.params.id } }), n = incl(b)[+el.dataset.n]; b.cond.accessories[n] = el.checked; save(); render(true); };
INPUT.change_renterPhoto = async el => { const b = BK({ dataset: { id: V.params.id } }); for (const f of el.files) { try { b.cond.renterPhotos.push({ k: 'img', src: await readImage(f), note: 'Added by you' }); } catch (e) { toast('Could not read that image', 'err'); } } save(); render(true); };
ACT.defect = el => openModal('Report an existing defect', `<p class="mute sm">Record anything that was already wrong when you received the gear. It protects you from deductions later.</p><div class="field"><label for="d-t">What is wrong?</label><textarea class="in" id="d-t" placeholder="e.g. Scratch on the left grip, battery door loose"></textarea></div><label class="up" style="aspect-ratio:auto;padding:14px">${ic('camera', 22)}Attach a photo (optional)<input type="file" accept="image/*" id="d-f"></label><button class="btn btn-p btn-lg btn-blk" data-act="defectGo" data-id="${el.dataset.id}">Submit report</button>`);
ACT.defectGo = async el => { const t = $('#d-t').value.trim(); if (!t) return toast('Describe the defect first', 'err'); const b = BK(el), f = $('#d-f').files[0]; b.cond.defects.push({ text: t, by: 'renter', sev: 'reported' }); if (f) b.cond.renterPhotos.push({ k: 'img', src: await readImage(f), note: 'Defect: ' + t.slice(0, 40) }); note('partner', `${b.id}: renter reported a defect: ${t}`, ['p-condition', b.id], b.partner); save(); closeModal(); rr('Defect recorded'); };
ACT.confirmCond = el => { confirmReceive(BK(el)); rr('Condition confirmed. Enjoy the shoot'); };
ACT.retM = el => { const b = BK(el); openModal('Schedule return', `<div class="grid2"><div class="field"><label for="r-d">Return date</label><input type="date" class="in" id="r-d" min="${TODAY}" value="${b.end < TODAY ? TODAY : b.end}"></div><div class="field"><label for="r-t">Time</label><select class="in" id="r-t">${['10:00 AM', '1:00 PM', '4:00 PM', '6:00 PM'].map(t => `<option>${t}</option>`).join('')}</select></div></div><div class="opt"><button class="${b.ret === 'dropoff' ? 'on' : ''}" data-act="retPick" data-v="dropoff">Warehouse drop-off<small>Free</small></button><button class="${b.ret === 'collection' ? 'on' : ''}" data-act="retPick" data-v="collection">Collect from me<small>${inr(FEES.collection)}</small></button></div><button class="btn btn-p btn-lg btn-blk" data-act="retGo" data-id="${b.id}">Confirm return</button>`); UI.retMode = b.ret; };
ACT.retPick = el => { UI.retMode = el.dataset.v; $$('.modal .opt button').forEach(x => x.classList.toggle('on', x === el)); };
ACT.retGo = el => { schedReturn(BK(el), $('#r-d').value, $('#r-t').value, UI.retMode || 'dropoff'); closeModal(); rr('Return scheduled'); };
ACT.acceptSet = el => { finalSettle(BK(el), 'creator'); rr('Deductions accepted. Booking settled'); };
ACT.disputeM = el => { UI.dPhotos = []; openModal('Dispute deductions', `<p class="mute sm">Tell ${esc(getPartner(BK(el).partner).name)} why you disagree. Photos help.</p><div class="field"><label for="x-c">Your comment</label><textarea class="in" id="x-c" placeholder="e.g. The scratch is visible in the handover photos. It was there before."></textarea></div><label class="up" style="aspect-ratio:auto;padding:14px">${ic('camera', 22)}Attach photos<input type="file" accept="image/*" multiple data-change="dPhoto"></label><div class="cphotos" id="dprev"></div><button class="btn btn-p btn-lg btn-blk" data-act="disputeGo" data-id="${el.dataset.id}">Submit dispute</button>`); };
INPUT.change_dPhoto = async el => { for (const f of el.files) UI.dPhotos.push({ k: 'img', src: await readImage(f), note: 'Dispute photo' }); $('#dprev').innerHTML = UI.dPhotos.map(photoHTML).join(''); };
ACT.disputeGo = el => { const t = $('#x-c').value.trim(); if (t.length < 8) return toast('Add a short comment explaining the dispute', 'err'); const b = BK(el); b.cond.dispute = { status: 'open', comment: t, photos: UI.dPhotos || [], at: nowIso() }; b.tl.push({ s: 'inspection', at: nowIso(), note: 'You disputed the deductions' }); note('partner', `${b.id}: renter disputed the deductions.`, ['p-condition', b.id], b.partner); save(); closeModal(); rr('Dispute submitted'); };
ACT.rebook = el => { const b = BK(el); S.cart.items = [...new Set([...S.cart.items, ...b.items])]; save(); go('cart'); toast('Gear added to your cart'); };
