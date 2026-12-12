/* FRAMEFLOW demo data, store and business rules. All names, prices and reviews are illustrative demo data. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const pad = n => String(n).padStart(2, '0');
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dparse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dadd = (s, n) => { const d = dparse(s); d.setDate(d.getDate() + n); return dstr(d); };
const ddiff = (a, b) => Math.round((dparse(b) - dparse(a)) / 864e5);
const TODAY = dstr(new Date());
const dshow = (s, o = { day: 'numeric', month: 'short' }) => dparse(s).toLocaleDateString('en-IN', o);
const nowIso = () => new Date().toISOString();
const tshow = iso => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

const CITY = 'Bengaluru';
const CITIES = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad'];
const CATS = { lighting: 'Lighting kits', gimbal: 'Gimbal kits', accessories: 'Production accessories' };

const STATUS = {
  requested: { label: 'Requested', tone: 'amber' }, approved: { label: 'Approved', tone: 'violet' },
  rejected: { label: 'Rejected', tone: 'red' }, deposit_due: { label: 'Deposit due', tone: 'amber' },
  ready: { label: 'Ready for pickup', tone: 'violet' }, out_delivery: { label: 'Out for delivery', tone: 'violet' },
  with_me: { label: 'With me', tone: 'green' }, return_scheduled: { label: 'Return scheduled', tone: 'blue' },
  inspection: { label: 'Under inspection', tone: 'amber' }, settled: { label: 'Settled', tone: 'green' }
};
const FLOW = ['requested', 'approved', 'deposit_due', 'ready', 'out_delivery', 'with_me', 'return_scheduled', 'inspection', 'settled'];
const ACTIVE = ['approved', 'deposit_due', 'ready', 'out_delivery', 'with_me', 'return_scheduled', 'inspection'];
const statusLabel = b => (b.status === 'ready' && b.fulfil === 'delivery') ? 'Ready to dispatch' : STATUS[b.status].label;
const flowFor = b => FLOW.filter(s => !(s === 'out_delivery' && b.fulfil === 'pickup'));

const PARTNERS = [
  { id: 'p1', name: 'Lens & Light Rentals', area: 'Indiranagar', rating: 4.8, jobs: 412, response: '~20 min', since: 2019, phone: '+91 98450 00001', about: 'Lighting-first rental house serving Bengaluru creators and ad shoots.' },
  { id: 'p2', name: 'ReelHouse Gear Co.', area: 'Koramangala', rating: 4.7, jobs: 286, response: '~35 min', since: 2020, phone: '+91 98450 00002', about: 'Gimbals, audio and creator bundles with same-day delivery across south Bengaluru.' },
  { id: 'p3', name: 'Cinegear Hub', area: 'HSR Layout', rating: 4.6, jobs: 198, response: '~45 min', since: 2021, phone: '+91 98450 00003', about: 'Compact production accessories and stabilisers for short-notice shoots.' }
];

PARTNERS.forEach(p => p.city = 'Bengaluru');
const CITY_PARTNERS = { Mumbai: [['Frame Lab Rentals', 'Andheri West'], ['Bandra Gear House', 'Bandra West']], 'Delhi NCR': [['Capital Cine Rentals', 'Lajpat Nagar'], ['Gurugram Gear Hub', 'Sector 29, Gurugram']], Hyderabad: [['Charminar Cine Gear', 'Banjara Hills'], ['Hitech Lens Rentals', 'Madhapur']], Chennai: [['Marina Gear Rentals', 'T. Nagar'], ['Southern Cine Hub', 'Adyar']], Kolkata: [['Salt Lake Lens House', 'Salt Lake'], ['Park Street Rentals', 'Park Street']], Pune: [['Deccan Gear Co.', 'Koregaon Park'], ['Kothrud Cine Rentals', 'Kothrud']], Ahmedabad: [['Sabarmati Gear Rentals', 'Navrangpura'], ['SG Highway Lens Hub', 'Bodakdev']] };
const CITY_PRICE = { Mumbai: 1.1, 'Delhi NCR': 1.05, Hyderabad: .95, Chennai: .95, Kolkata: .9, Pune: .95, Ahmedabad: .9 };
CITIES.slice(1).forEach((c, i) => CITY_PARTNERS[c].forEach(([n, a], k) => PARTNERS.push({ id: `c${i + 1}${'ab'[k]}`, name: n, area: a, city: c, rating: +(4.5 + ((i + k) % 4) / 10).toFixed(1), jobs: 120 + (i * 37 + k * 53) % 200, response: ['~25 min', '~40 min'][k], since: 2018 + (i + k) % 5, phone: `+91 98450 1${i}00${k}`, about: `Verified rental house for creators and ad shoots in ${c}. Lighting, gimbals and production accessories.` })));
const cityOff = () => CITIES.indexOf(S.city) * 100;
const inCity = p => getPartner(p.partner).city === S.city;
const cityProducts = () => S.products.filter(inCity);
const cityPartners = () => PARTNERS.filter(p => p.city === S.city);
const P = (o) => Object.assign({ status: 'available', units: 1, delivery: true, imgs: [], photo: '' }, o);
const PRODUCTS = [
  P({ id: 1, name: 'Godox SL60W Lighting Kit', brand: 'Godox', cat: 'lighting', art: 'panel', price: 900, deposit: 5000, partner: 'p1', rating: 4.8, reviews: 64,
    desc: 'A dependable 60W daylight-balanced LED monolight with a 90cm umbrella softbox. Quiet, cool-running and easy to set up alone, so it suits talking-head videos, product shots and reels.',
    included: ['Godox SL60W LED head', 'Bowens-mount reflector dish', '90cm quick-open softbox', 'Heavy-duty light stand (2.1m)', 'AC power cable', 'Padded carry bag'],
    specs: [['Power', '60W COB LED'], ['Colour temp', '5600K ± 300K'], ['CRI / TLCI', '95 / 96'], ['Mount', 'Bowens'], ['Control', 'Manual dial + 2.4G'], ['Weight', '1.3 kg head']],
    cond: ['Minor scuff on the reflector rim, cosmetic only', 'Stand collar was replaced in Oct, locks firmly'], tips: ['Place the softbox at 45 degrees above eye level for flattering skin tones.', 'Keep it 1 to 1.5 m from the subject at 60% power to avoid overexposed highlights.', 'Carry the stand folded and the head in the bag.'] }),
  P({ id: 2, name: 'Aputure Amaran 200d Lighting Kit', brand: 'Aputure', cat: 'lighting', art: 'cob', price: 1800, deposit: 8000, partner: 'p1', rating: 4.9, reviews: 51,
    desc: 'A bright 200W daylight COB light with a lantern-style control box. Strong enough to overpower window light for interviews, brand films and music videos.',
    included: ['Amaran 200d LED head', 'Control box with Bluetooth', 'Standard reflector', 'Barn doors', 'Heavy-duty stand', 'AC cable and hard case'],
    specs: [['Power', '200W'], ['Output', '34,000 lux at 1 m'], ['Colour temp', '5600K'], ['CRI / TLCI', '96 / 97'], ['Mount', 'Bowens'], ['Control', 'App + dial']],
    cond: ['Hard case latch is stiff but secure', 'Barn door hinges tested before every rental'], tips: ['Run on AC power for long interview days.', 'Add a softbox for people, use bare reflector for backgrounds.', 'Let the fan cool for 2 minutes before packing.'] }),
  P({ id: 3, name: 'DJI RS 3 Gimbal', brand: 'DJI', cat: 'gimbal', art: 'gimbal', price: 1500, deposit: 10000, partner: 'p2', rating: 4.9, reviews: 88,
    desc: 'A 3-axis handheld gimbal for mirrorless cameras with automatic axis locks and a colour touchscreen. A favourite for walking shots, travel reels and event coverage.',
    included: ['DJI RS 3 gimbal', 'Quick-release plate', 'Extended grip / tripod', 'Camera control cable (USB-C)', 'Two spare batteries', 'Carry case'],
    specs: [['Payload', '3.0 kg'], ['Battery', 'Up to 12 hours'], ['Axes', '3-axis stabilised'], ['Modes', 'Pan follow, tilt lock, FPV'], ['Screen', '1.8 inch OLED'], ['Weight', '1.0 kg']],
    cond: ['Tiny paint chip near the roll motor', 'Firmware v1.5, balanced and calibrated'], tips: ['Balance the camera with the power off first, then enable the motors.', 'Use pan-follow for walking shots and FPV for creative moves.', 'Charge both batteries the night before.'] }),
  P({ id: 4, name: 'Zhiyun Crane Gimbal', brand: 'Zhiyun', cat: 'gimbal', art: 'gimbal2', price: 1100, deposit: 7000, partner: 'p3', rating: 4.6, reviews: 37,
    desc: 'A sturdy handheld stabiliser with a handle crossbar for low and high angle moves. Good value for creators who shoot on lighter mirrorless setups.',
    included: ['Zhiyun Crane gimbal', 'Quick-release plate', 'Sling handle grip', 'USB-C control cable', 'Charger and 2 batteries', 'Soft carry bag'],
    specs: [['Payload', '2.5 kg'], ['Battery', 'Up to 18 hours'], ['Axes', '3-axis stabilised'], ['Modes', 'Pan, lock, follow, vortex'], ['Control', 'Joystick + app'], ['Weight', '1.2 kg']],
    cond: ['Handle foam slightly worn', 'Pitch motor recalibrated last week'], tips: ['Use the sling handle for low angle shots.', 'Run the auto-tune once after mounting a new lens.'] }),
  P({ id: 5, name: 'Professional LED Softbox Kit', brand: 'Neewer', cat: 'lighting', art: 'softbox', price: 700, deposit: 3500, partner: 'p1', rating: 4.5, reviews: 29,
    desc: 'Twin 65cm softboxes with daylight bulbs and stands. Even, flattering light for tabletop product work, cooking videos and desk setups.',
    included: ['2 x 65cm softboxes', '2 x 135W daylight bulbs', '2 x light stands', 'Diffusion front panels', 'Carry bag'],
    specs: [['Softbox size', '65 x 65 cm'], ['Bulb', '135W daylight, 5500K'], ['Stand height', 'Up to 2.0 m'], ['Mount', 'E27 screw'], ['Weight', '4.8 kg total']],
    cond: ['One diffusion panel has a small stitched repair', 'Bulbs replaced in November'], tips: ['Place both softboxes at 45 degrees for even product light.', 'Keep bulbs away from fabric. They run hot.'] }),
  P({ id: 6, name: 'Creator Lighting Bundle', brand: 'FRAMEFLOW', cat: 'lighting', art: 'bundle', price: 1200, deposit: 5000, partner: 'p2', rating: 4.8, reviews: 72,
    desc: 'The all-in-one starter for reels and YouTube: an 18 inch ring light, two bi-colour LED panels and stands. One bag, ten minutes to set up.',
    included: ['18 inch bi-colour ring light', '2 x bi-colour LED panels', '3 x light stands', 'Phone and camera mount', 'Power adapters', 'Rolling carry bag'],
    specs: [['Ring light', '18 inch, 3200 to 5600K'], ['Panels', '2 x 45W bi-colour'], ['CRI', '95+'], ['Control', 'Dial + remote'], ['Weight', '7.5 kg total']],
    cond: ['Ring light stand has a replaced foot cap', 'All adapters labelled and counted'], tips: ['Ring light as key, panels as hair and background accents.', 'Go to 3800K for warm indoor tones.'] }),
  P({ id: 7, name: 'C-Stand with Grip Arm', brand: 'Manfrotto', cat: 'accessories', art: 'cstand', price: 300, deposit: 2000, partner: 'p1', rating: 4.7, reviews: 23, units: 2,
    desc: 'The workhorse of every set. Turtle-base C-stand with a 40 inch grip arm and head for flags, diffusion and overhead lights.',
    included: ['C-stand with turtle base', '40 inch grip arm', 'Grip head'], specs: [['Height', 'Up to 3.3 m'], ['Load', '25 kg'], ['Weight', '7.2 kg']],
    cond: ['Paint wear on the base, structurally sound'], tips: ['Point the longest leg under the heaviest load.', 'Always add a sandbag on the high leg.'] }),
  P({ id: 8, name: '5-in-1 Reflector 120cm', brand: 'Godox', cat: 'accessories', art: 'reflector', price: 150, deposit: 800, partner: 'p1', rating: 4.6, reviews: 41, units: 2,
    desc: 'Collapsible 120cm reflector with translucent, silver, gold, white and black surfaces for shaping natural and artificial light.',
    included: ['Reflector with 5 surfaces', 'Carry pouch'], specs: [['Diameter', '120 cm'], ['Surfaces', 'Translucent, silver, gold, white, black'], ['Weight', '0.5 kg']],
    cond: ['Gold surface has light creases'], tips: ['Use the white side for soft fill and silver for punchier highlights.'] }),
  P({ id: 9, name: 'Boom Pole and Shotgun Mic Kit', brand: 'Rode', cat: 'accessories', art: 'boom', price: 450, deposit: 2500, partner: 'p2', rating: 4.7, reviews: 33,
    desc: 'A Rode shotgun mic with a lightweight carbon boom pole, shock mount and windshield for clean dialogue on location.',
    included: ['Rode shotgun microphone', 'Carbon boom pole (2.7 m)', 'Shock mount', 'Furry windshield', 'XLR cable (5 m)'], specs: [['Pattern', 'Super-cardioid'], ['Pole', '2.7 m carbon'], ['Output', 'XLR']],
    cond: ['Windshield cleaned after every rental'], tips: ['Keep the mic just out of frame and aimed at the speaker\'s mouth.'] }),
  P({ id: 10, name: 'Sandbag Set (4 pcs)', brand: 'Kupo', cat: 'accessories', art: 'sandbag', price: 100, deposit: 400, partner: 'p3', rating: 4.5, reviews: 18, units: 3,
    desc: 'Four 7 kg saddle sandbags to keep stands and lights safe on windy rooftops and busy sets.', included: ['4 x 7 kg sandbags'], specs: [['Weight', '4 x 7 kg'], ['Fill', 'Pre-filled']],
    cond: ['Two bags have faded stitching'], tips: ['Hang the bag low on the stand leg, never on the head.'] }),
  P({ id: 11, name: 'V-Mount Battery Pack Duo', brand: 'Hedbox', cat: 'accessories', art: 'battery', price: 350, deposit: 3000, partner: 'p2', rating: 4.6, reviews: 26, units: 2,
    desc: 'Two 98Wh V-mount batteries with a dual charger. Keeps cinema cameras and LED panels running through a full shoot day.',
    included: ['2 x 98Wh V-mount batteries', 'Dual charger', 'D-Tap cable'], specs: [['Capacity', '2 x 98Wh'], ['Output', '12 to 16.8V'], ['Ports', 'D-Tap, USB']],
    cond: ['Both packs tested at 94% health'], tips: ['Check airline limits before flying with 98Wh packs.'] }),
  P({ id: 12, name: 'Backdrop Stand and Muslin Set', brand: 'Neewer', cat: 'accessories', art: 'backdrop', price: 350, deposit: 1500, partner: 'p3', status: 'repair', rating: 4.4, reviews: 14,
    desc: 'A 2.6 x 3 m adjustable backdrop stand with three muslin cloths for portrait and product sessions.', included: ['Adjustable backdrop stand', '3 muslin backdrops (white, grey, black)', 'Clamps'],
    specs: [['Width', 'Up to 3 m'], ['Height', 'Up to 2.6 m']], cond: ['Crossbar clamp being replaced (under repair)'], tips: ['Steam muslin before shooting.'] })
];

function buildProducts() {
  const out = JSON.parse(JSON.stringify(PRODUCTS));
  CITIES.slice(1).forEach((c, ci) => PRODUCTS.forEach(b => {
    const p = JSON.parse(JSON.stringify(b)), f = CITY_PRICE[c];
    Object.assign(p, { id: b.id + (ci + 1) * 100, partner: `c${ci + 1}${'ab'[b.id % 2]}`, price: Math.max(50, Math.round(b.price * f / 50) * 50), deposit: Math.round(b.deposit * f / 100) * 100, reviews: Math.max(3, Math.floor(b.reviews / 3)), rating: Math.max(4.3, Math.round((b.rating - ((b.id + ci) % 3) * 0.1) * 10) / 10) });
    if (b.status === 'repair') { p.status = 'available'; p.cond = ['Inspected before every rental']; }
    out.push(p);
  }));
  return out;
}
/* Real photos (Unsplash, free to use) shipped in /images. Closest-match shots for accessories. */
const PHOTO_SET = { 1: ['softbox-pair', 'studio-backdrop', 'softbox-blue'], 2: ['rig-light', 'led-panels', 'led-small'], 3: ['gimbal-man', 'gimbal-red', 'gimbal-ronin'], 4: ['gimbal-ronin', 'gimbal-red', 'gimbal-man'], 5: ['softbox-blue', 'softbox-pair', 'studio-purple'], 6: ['studio-purple', 'led-panels', 'led-small'], 7: ['led-panels', 'softbox-pair', 'studio-backdrop'], 8: ['studio-backdrop', 'softbox-blue', 'softbox-pair'], 9: ['boom-mic', 'rig-light', 'studio-purple'], 10: ['softbox-pair', 'led-panels', 'studio-backdrop'], 11: ['case-batteries', 'cinema-red', 'rig-light'], 12: ['studio-backdrop', 'studio-purple', 'softbox-blue'] };
PRODUCTS.forEach(p => { p.imgs = (PHOTO_SET[p.id] || []).map(f => 'images/' + f + '.jpg'); });
const KITS = [
  { id: 'reels', name: 'Instagram Reels Kit', blurb: 'Smooth walking shots and flattering light for vertical video.', for: 'Reels, travel, GRWM', ids: [3, 6, 8] },
  { id: 'yt', name: 'YouTube Creator Kit', blurb: 'Clean sound, soft key light and a stable talking-head frame.', for: 'Talking head, reviews', ids: [6, 5, 9] },
  { id: 'product', name: 'Product Photography Kit', blurb: 'Even tabletop light with fill control and a clean backdrop.', for: 'Brand deals, unboxing', ids: [1, 5, 8, 12] },
  { id: 'interview', name: 'Interview Setup Kit', blurb: 'Strong key light, stands and dialogue audio for two-camera sit-downs.', for: 'Podcasts, interviews', ids: [2, 5, 9, 7] },
  { id: 'prolight', name: 'Professional Lighting Kit', blurb: 'Cinema-grade output with the stands and weights to run it safely.', for: 'Brand films, ads', ids: [2, 1, 7, 10] }
];
const COMPLEMENTS = { lighting: [7, 8, 10, 11], gimbal: [11, 9, 10], accessories: [2, 3, 5] };

const REVIEW_POOL = [
  { name: 'Aarav S.', handle: '@aarav.shoots', stars: 5, text: 'Everything was exactly as listed. The condition photos made pickup stress-free.' },
  { name: 'Sneha R.', handle: '@snehareels', stars: 5, text: 'Got it delivered the evening before my brand shoot. Deposit came back in a day.' },
  { name: 'Imran K.', handle: '@imran.films', stars: 4, text: 'Great quality gear. Pickup queue was a little slow but the kit was spotless.' },
  { name: 'Meera P.', handle: '@meeraplates', stars: 5, text: 'Transparent pricing. No surprise charges and the partner was very responsive.' },
  { name: 'Karthik V.', handle: '@karthik.vlogs', stars: 5, text: 'Tested everything at the shop before I left. Would rent again.' },
  { name: 'Divya N.', handle: '@divyainframe', stars: 4, text: 'Solid kit for the price. A spare cable would have been nice.' }
];
const TESTIMONIALS = [
  { name: 'Riya Menon', role: 'Lifestyle creator, 48K followers', text: 'I got a brand deal on a Tuesday and shot on Thursday. Renting used to be a day of calls. Here it took ten minutes.' },
  { name: 'Karthik V.', role: 'Freelance videographer', text: 'The condition photos at handover are the thing I wanted for years. No more arguments about old scratches.' },
  { name: 'Anita Rao', role: 'Owner, Lens & Light Rentals (demo)', text: 'My gear used to sit idle midweek. Now I see requests, approve them and track every deposit in one place.' }
];

/* ---------- pricing ---------- */
const FEES = { delivery: 200, collection: 150, lateMultiplier: 1.5, graceHours: 2 };
const getProduct = id => S.products.find(p => p.id === id);
const getPartner = id => PARTNERS.find(p => p.id === id);
function quote(pids, start, end, fulfil, ret) {
  const days = Math.max(1, ddiff(start, end));
  const items = pids.map(id => { const p = getProduct(id); return { id, name: p.name, price: p.price, amt: p.price * days }; });
  const partners = new Set(pids.map(id => getProduct(id).partner)).size;
  const rent = items.reduce((a, i) => a + i.amt, 0);
  const delivery = fulfil === 'delivery' ? FEES.delivery * partners : 0;
  const collection = ret === 'collection' ? FEES.collection * partners : 0;
  const deposit = pids.reduce((a, id) => a + getProduct(id).deposit, 0);
  return { days, items, rent, delivery, collection, deposit, partners, total: rent + delivery + collection + deposit };
}

/* ---------- availability ---------- */
function bookingsFor(pid) { return S.bookings.filter(b => ACTIVE.includes(b.status) && b.items.includes(pid)); }
function loadOn(pid, day) { return bookingsFor(pid).filter(b => day >= b.start && day <= b.end).length; }
function isFree(pid, start, end) {
  const p = getProduct(pid); if (!p || p.status !== 'available') return false;
  const n = Math.max(1, ddiff(start, end));
  for (let i = 0; i <= n; i++) if (loadOn(pid, dadd(start, i)) >= p.units) return false;
  return true;
}
function dayState(pid, day) {
  const p = getProduct(pid);
  if (p.status !== 'available') return 'repair';
  if (day < TODAY) return 'past';
  return loadOn(pid, day) >= p.units ? 'booked' : 'free';
}

/* ---------- seed ---------- */
function photo(type, v, note) { return { k: 'art', type, v, note }; }
function mkBooking(id, o) {
  const b = Object.assign({ id, renter: 'u1', items: [], fulfil: 'pickup', ret: 'dropoff', status: 'requested', tl: [], deposit: 'none',
    cond: { handover: [], accessories: {}, renterPhotos: [], defects: [], confirmedAt: null, returnPhotos: [], inspection: null, deductions: [], settlement: 'none', dispute: null }, reason: '' }, o);
  b.pr = quote(b.items, b.start, b.end, b.fulfil, b.ret);
  b.partner = getProduct(b.items[0]).partner;
  return b;
}
function seedState() {
  const t = TODAY, d = n => dadd(t, n), at = n => new Date(Date.now() + n * 36e5).toISOString();
  const S0 = {
    v: 5, role: null, user: null, partnerId: 'p1', products: buildProducts(), city: 'Bengaluru', bookings: [], notes: [],
    cart: { items: [], start: dadd(t, 1), end: dadd(t, 3), fulfil: 'pickup', ret: 'dropoff', pickupTime: '10:00 AM' },
    search: { start: '', end: '' }, filters: { q: '', cat: 'all', max: 2000, avail: false, delivery: false, partner: 'all', sort: 'rec' }, nextId: 1070,
    history: [['Jul', 31200], ['Aug', 36800], ['Sep', 42100], ['Oct', 39500], ['Nov', 47300]],
    renters: {
      u1: { name: 'Riya Menon', handle: '@riya.frames', followers: '48K', phone: '+91 98765 43210', city: CITY, cat: 'Lifestyle', jobs: 6 },
      u2: { name: 'Karthik V.', handle: '@karthik.vlogs', followers: '62K', phone: '+91 98765 11122', city: CITY, cat: 'Videographer', jobs: 11 },
      u3: { name: 'Sneha R.', handle: '@snehareels', followers: '27K', phone: '+91 98765 33344', city: CITY, cat: 'Food', jobs: 4 },
      u4: { name: 'Imran K.', handle: '@imran.films', followers: '85K', phone: '+91 98765 55566', city: CITY, cat: 'Filmmaker', jobs: 17 },
      u5: { name: 'Meera P.', handle: '@meeraplates', followers: '14K', phone: '+91 98765 77788', city: CITY, cat: 'Food', jobs: 3 }
    }
  };
  const prev = S; S = S0; // quote() reads S.products
  const L = [];
  const add = (id, o, tl) => { const b = mkBooking(id, o); b.tl = tl.map(([s, h, note]) => ({ s, at: at(h), note: note || '' })); L.push(b); S0.bookings.push(b); return b; };
  const hand = pid => { const p = getProduct(pid); return [photo(p.art, 0, 'Full kit, front'), photo(p.art, 1, 'Close-up of head / body'), photo(p.art, 3, 'Accessories laid out')]; };
  const acc = pid => Object.fromEntries(getProduct(pid).included.map(x => [x, true]));

  let b = add('FF-1042', { renter: 'u1', items: [3], start: d(-20), end: d(-17), status: 'settled', deposit: 'released' }, [['requested', -500], ['approved', -498], ['deposit_due', -498], ['ready', -480], ['with_me', -474], ['return_scheduled', -420], ['inspection', -410], ['settled', -400, 'Full deposit released']]);
  b.cond.handover = hand(3); b.cond.accessories = acc(3); b.cond.returnPhotos = hand(3); b.cond.inspection = { status: 'done', missing: [], damage: [], repairCost: 0 }; b.cond.settlement = 'accepted'; b.cond.confirmedAt = at(-474);

  b = add('FF-1051', { renter: 'u1', items: [2], start: d(-5), end: d(-2), status: 'inspection', deposit: 'held' }, [['requested', -170], ['approved', -168], ['deposit_due', -168], ['ready', -150], ['with_me', -126], ['return_scheduled', -72], ['inspection', -20, 'Return received, inspection in progress']]);
  b.cond.handover = hand(2); b.cond.accessories = acc(2); b.cond.confirmedAt = at(-126);
  b.cond.returnPhotos = [photo('cob', 0, 'Full kit on return'), photo('cob', 1, 'Reflector rim, new scratch'), photo('cob', 3, 'Barn doors not in case')];
  b.cond.inspection = { status: 'done', missing: ['Barn doors'], damage: ['Scratch on reflector rim'], repairCost: 800 };
  b.cond.deductions = [{ label: 'Missing barn doors', amt: 1500 }, { label: 'Reflector scratch (repair)', amt: 800 }]; b.cond.settlement = 'proposed';

  b = add('FF-1057', { renter: 'u1', items: [1, 5], start: d(-1), end: d(2), status: 'with_me', deposit: 'held' }, [['requested', -80], ['approved', -78], ['deposit_due', -78], ['ready', -60], ['with_me', -26]]);
  b.cond.handover = hand(1); b.cond.accessories = Object.fromEntries([...getProduct(1).included, ...getProduct(5).included].map(x => [x, true])); b.cond.confirmedAt = at(-26);
  b.cond.defects = [{ text: 'Small scuff on softbox rim noted at pickup', by: 'renter', sev: 'minor' }];

  add('FF-1060', { renter: 'u1', items: [6], start: d(3), end: d(5), fulfil: 'delivery', status: 'deposit_due', deposit: 'due' }, [['requested', -5], ['approved', -3], ['deposit_due', -3, 'Pay the deposit to confirm your dates']]);
  add('FF-1061', { renter: 'u1', items: [4], start: d(6), end: d(7), status: 'requested' }, [['requested', -1]]);

  add('FF-1062', { renter: 'u2', items: [2], start: d(1), end: d(3), fulfil: 'delivery', status: 'requested' }, [['requested', -3]]);
  add('FF-1063', { renter: 'u3', items: [1], start: d(4), end: d(5), status: 'requested' }, [['requested', -2]]);
  b = add('FF-1064', { renter: 'u4', items: [7, 8], start: d(0), end: d(2), status: 'ready', deposit: 'held' }, [['requested', -40], ['approved', -38], ['deposit_due', -38], ['ready', -6, 'Handover photos uploaded']]);
  b.cond.handover = [photo('cstand', 0, 'C-stand, full'), photo('reflector', 0, 'Reflector, front')];
  b = add('FF-1065', { renter: 'u5', items: [5], start: d(-3), end: d(0), status: 'return_scheduled', deposit: 'held' }, [['requested', -100], ['approved', -98], ['deposit_due', -98], ['ready', -80], ['with_me', -74], ['return_scheduled', -3, 'Return today by 6 PM']]);
  b.cond.handover = hand(5); b.cond.accessories = acc(5); b.cond.confirmedAt = at(-74);
  add('FF-1066', { renter: 'u2', items: [2], start: d(-8), end: d(-6), status: 'rejected', reason: 'Unit was booked for a corporate shoot' }, [['requested', -230], ['rejected', -225, 'Unit was booked for a corporate shoot']]);
  b = add('FF-1067', { renter: 'u4', items: [2], start: d(-30), end: d(-27), status: 'settled', deposit: 'partial' }, [['requested', -740], ['approved', -738], ['deposit_due', -738], ['ready', -720], ['with_me', -716], ['return_scheduled', -670], ['inspection', -660], ['settled', -650, 'Partial deduction applied']]);
  b.cond.handover = hand(2); b.cond.returnPhotos = hand(2); b.cond.deductions = [{ label: 'Replacement power cable', amt: 1200 }]; b.cond.settlement = 'accepted'; b.cond.inspection = { status: 'done', missing: ['AC cable'], damage: [], repairCost: 0 };
  b = add('FF-1068', { renter: 'u3', items: [1, 5], start: d(-15), end: d(-13), status: 'settled', deposit: 'released' }, [['requested', -380], ['approved', -378], ['deposit_due', -378], ['ready', -360], ['with_me', -356], ['return_scheduled', -330], ['inspection', -320], ['settled', -310, 'Full deposit released']]);
  b.cond.handover = hand(1); b.cond.returnPhotos = hand(1); b.cond.settlement = 'accepted'; b.cond.inspection = { status: 'done', missing: [], damage: [], repairCost: 0 };
  add('FF-1069', { renter: 'u4', items: [3], start: d(0), end: d(2), fulfil: 'delivery', status: 'out_delivery', deposit: 'held' }, [['requested', -30], ['approved', -28], ['deposit_due', -28], ['ready', -10], ['out_delivery', -1, 'Rider on the way']]);

  S0.notes = [
    { id: 1, role: 'creator', text: 'FF-1060 approved. Pay the deposit to lock your dates.', at: at(-3), read: false, to: ['booking', 'FF-1060'] },
    { id: 2, role: 'creator', text: 'FF-1051 is under inspection. Review the proposed deductions.', at: at(-20), read: false, to: ['booking', 'FF-1051'] },
    { id: 3, role: 'partner', p: 'p1', text: 'New request: Karthik V. wants the Aputure Amaran 200d.', at: at(-3), read: false, to: ['p-bookings', 'FF-1062'] },
    { id: 4, role: 'partner', p: 'p1', text: 'FF-1065 return is due today by 6 PM.', at: at(-3), read: false, to: ['p-bookings', 'FF-1065'] }
  ];
  S = prev; return S0;
}

/* ---------- store ---------- */
const KEY = 'frameflow.demo.v5';
let S = null;
function load() { try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && r.v === 5) return r; } catch (e) { } return null; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
function initStore() { S = load() || seedState(); save(); }
function resetDemo() { try { localStorage.removeItem(KEY); } catch (e) { } S = seedState(); save(); }

function note(role, text, to, p) { S.notes.unshift({ id: Date.now() + Math.random(), role, p, text, at: nowIso(), read: false, to }); }
function stamp(b, s, text) { b.status = s; b.tl.push({ s, at: nowIso(), note: text || '' }); save(); }
const renterOf = b => S.renters[b.renter] || S.renters.u1;
const myBookings = () => S.bookings.filter(b => b.renter === 'u1').sort((a, b) => b.start.localeCompare(a.start));
const partnerBookings = () => S.bookings.filter(b => b.partner === S.partnerId).sort((a, b) => b.start.localeCompare(a.start));
const partnerProducts = () => S.products.filter(p => p.partner === S.partnerId);
const refundOf = b => Math.max(0, b.pr.deposit - b.cond.deductions.reduce((a, d) => a + d.amt, 0));
const deductionsOf = b => b.cond.deductions.reduce((a, d) => a + d.amt, 0);

/* ---------- image helper: resize uploads to keep localStorage small ---------- */
function readImage(file, max = 560) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.72));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
