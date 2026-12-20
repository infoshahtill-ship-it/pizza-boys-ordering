// Pizza Boys Worcester – online ordering backend (Cloudflare Worker)
// Serves the ordering page (public/index.html) and the order API.
// Bindings (see wrangler.toml): ORDERS (KV), ASSETS (static files)
// Secrets: SHOP_KEY (first manager PIN), STAFF_KEY (first staff PIN, optional), STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
// After the first login the manager changes PINs in Settings; they are then stored hashed in KV.
// Vars: CURRENCY. Delivery fees, hours, prices etc. are set by the manager in Settings.

const MENU = {"cats":[{"id":"pizzas","name":"Pizzas"},{"id":"sides","name":"Starters & Sides"},{"id":"dips","name":"Dips"},{"id":"burgers","name":"Burgers"},{"id":"kebabs","name":"Kebabs"},{"id":"peri","name":"Peri Peri Chicken"},{"id":"wraps","name":"Pitta & Wraps"},{"id":"platters","name":"Peri Peri Platters"},{"id":"desserts","name":"Desserts"},{"id":"salads","name":"Salads"},{"id":"drinks","name":"Drinks"}],"items":[{"id":"i1","cat":"pizzas","name":"4 in 1 Pizza (16\")","desc":"Choose any 4 different pizzas from the list","price":null,"groups":[]},{"id":"i2","cat":"pizzas","name":"Cheese & Tomato","desc":"Chef's special pizza sauce & cheese","price":null,"groups":[]},{"id":"i3","cat":"pizzas","name":"Hawaiian","desc":"Ham & juicy pineapple","price":null,"groups":[]},{"id":"i4","cat":"pizzas","name":"Perfect Pepperoni","desc":"Full-flavour pepperoni & extra cheese","price":null,"groups":[]},{"id":"i5","cat":"pizzas","name":"American Hot","desc":"Pepperoni, jalape\u00f1o peppers & red onion","price":null,"groups":[]},{"id":"i6","cat":"pizzas","name":"Farmhouse","desc":"Classic ham & mushroom","price":null,"groups":[]},{"id":"i7","cat":"pizzas","name":"Special House","desc":"Ham, pepperoni, salami, succulent chicken, mushroom & green peppers","price":null,"groups":[]},{"id":"i8","cat":"pizzas","name":"The Greek","desc":"Feta cheese, pepperoni, red onion, green peppers, black olives & sliced tomatoes","price":null,"groups":[]},{"id":"i9","cat":"pizzas","name":"Coriander Chilli Chicken","desc":"Cajun chicken, green chillies, garlic sauce, fresh coriander & red onion","price":null,"groups":[]},{"id":"i10","cat":"pizzas","name":"Texas BBQ","desc":"BBQ sauce, smoky BBQ chicken, ham & green peppers","price":null,"groups":[]},{"id":"i11","cat":"pizzas","name":"Seafood","desc":"Tuna, prawns & anchovies","price":null,"groups":[]},{"id":"i12","cat":"pizzas","name":"Hot & Spicy","desc":"Spicy beef, pepperoni, red onion, green peppers & jalape\u00f1o","price":null,"groups":[]},{"id":"i13","cat":"pizzas","name":"The Meaty One","desc":"Pepperoni, salami, spicy beef & ham","price":null,"groups":[]},{"id":"i14","cat":"pizzas","name":"Mexican","desc":"Cajun chicken, green peppers, red onion & jalape\u00f1o peppers","price":null,"groups":[]},{"id":"i15","cat":"pizzas","name":"All Chicken","desc":"Smoky BBQ chicken, succulent chicken & peri peri chicken","price":null,"groups":[]},{"id":"i16","cat":"pizzas","name":"Vegetarian","desc":"Red onion, green peppers, mushrooms & sweetcorn","price":null,"groups":[]},{"id":"i17","cat":"pizzas","name":"Vegetarian Volcano","desc":"Red onion, green peppers, mushrooms & jalape\u00f1o peppers","price":null,"groups":[]},{"id":"i18","cat":"pizzas","name":"Calzone","desc":"Three toppings of your choice plus cheese & tomato","price":null,"groups":[]},{"id":"i19","cat":"pizzas","name":"BBQ Meat Feast","desc":"Ham, pepperoni, spicy beef & BBQ sauce","price":null,"groups":[]},{"id":"i20","cat":"pizzas","name":"California Chicken","desc":"Cajun chicken, double cream, mushroom & green pepper","price":null,"groups":[]},{"id":"i21","cat":"pizzas","name":"Tasty Chicken","desc":"Tandoori chicken & sweetcorn","price":null,"groups":[]},{"id":"i22","cat":"pizzas","name":"Tandoori Chicken","desc":"Tandoori chicken, sweetcorn & red onion","price":null,"groups":[]},{"id":"i23","cat":"pizzas","name":"BBQ Chicken","desc":"BBQ sauce, BBQ chicken, mushroom & green pepper","price":null,"groups":[]},{"id":"i24","cat":"pizzas","name":"Create Your Own Pizza","desc":"Three toppings of your choice plus cheese & tomato","price":null,"groups":[]},{"id":"i25","cat":"pizzas","name":"Crispy Chicken Delight","desc":"Red onion, mixed peppers, crispy chicken & sweetcorn","price":null,"groups":[]},{"id":"i26","cat":"pizzas","name":"Donner Kebab Pizza","desc":"Red onion, mixed peppers & donner kebab","price":null,"groups":[]},{"id":"i27","cat":"sides","name":"Regular Fries","desc":null,"price":3.49,"groups":[]},{"id":"i28","cat":"sides","name":"Large Fries","desc":null,"price":4.49,"groups":[]},{"id":"i29","cat":"sides","name":"Garlic Bread","desc":null,"price":3.49,"groups":[]},{"id":"i30","cat":"sides","name":"Cheesy Garlic Bread","desc":null,"price":4.99,"groups":[]},{"id":"i31","cat":"sides","name":"Regular Cheesy Chips","desc":null,"price":4.0,"groups":[]},{"id":"i32","cat":"sides","name":"Large Cheesy Chips","desc":null,"price":5.49,"groups":[]},{"id":"i33","cat":"sides","name":"Potato Wedges","desc":null,"price":4.99,"groups":["dip"]},{"id":"i34","cat":"sides","name":"Onion Rings (10pc)","desc":null,"price":4.49,"groups":["dip"]},{"id":"i35","cat":"sides","name":"Crispy Coated Garlic Mushrooms","desc":null,"price":null,"groups":[]},{"id":"i36","cat":"sides","name":"Chicken Strippers","desc":null,"price":null,"groups":[]},{"id":"i37","cat":"sides","name":"Popcorn Chicken (6pc)","desc":null,"price":6.49,"groups":["dip"]},{"id":"i38","cat":"sides","name":"Chicken Nuggets (15pc)","desc":null,"price":4.99,"groups":["dip"]},{"id":"i39","cat":"sides","name":"Chicken Fillet Bites (8pc)","desc":null,"price":5.49,"groups":["dip"]},{"id":"i40","cat":"sides","name":"Mozzarella Sticks (6pc)","desc":null,"price":5.49,"groups":["dip"]},{"id":"i41","cat":"sides","name":"Fish Fingers (4pc)","desc":null,"price":3.99,"groups":["dip"]},{"id":"i42","cat":"sides","name":"Wings of Fire (6pc)","desc":null,"price":3.99,"groups":["dip"]},{"id":"i43","cat":"sides","name":"BBQ Chicken Wings (6pc)","desc":null,"price":5.99,"groups":[]},{"id":"i44","cat":"sides","name":"Chilli Cheesy Bites (6pc)","desc":null,"price":5.49,"groups":[]},{"id":"i45","cat":"sides","name":"Hash Browns (6pc)","desc":null,"price":5.89,"groups":["dip"]},{"id":"i46","cat":"dips","name":"Extra Dip","desc":"1 pot","price":1.29,"groups":["flavour"]},{"id":"i47","cat":"burgers","name":"Cheese Burger","desc":"A grilled burger plus cheese","price":4.99,"groups":[]},{"id":"i48","cat":"burgers","name":"Double Cheese Burger","desc":"Two grilled burgers plus cheese","price":5.99,"groups":[]},{"id":"i49","cat":"burgers","name":"BBQ Sizzler Burger","desc":"Beef patty, 3 onion rings plus cheese","price":5.99,"groups":[]},{"id":"i50","cat":"burgers","name":"Hamburger","desc":"A grilled burger","price":4.99,"groups":[]},{"id":"i51","cat":"burgers","name":"Double Hamburger","desc":"Two grilled burgers","price":5.99,"groups":[]},{"id":"i52","cat":"burgers","name":"Chicken Fillet Burger","desc":"A chicken fillet burger","price":4.99,"groups":[]},{"id":"i53","cat":"burgers","name":"Double Chicken Fillet Burger","desc":"Two chicken fillet burgers","price":null,"groups":[]},{"id":"i54","cat":"burgers","name":"Chef's Special Burger","desc":"A grilled burger plus a chicken fillet burger & a slice of cheese","price":5.99,"groups":[]},{"id":"i55","cat":"burgers","name":"Veggie Burger","desc":"A delicious veggie burger","price":4.99,"groups":[]},{"id":"i56","cat":"burgers","name":"Peri Peri Chicken Fillet Burger","desc":"A grilled peri peri chicken fillet burger","price":4.99,"groups":[]},{"id":"i57","cat":"burgers","name":"Double Peri Peri Chicken Fillet Burger","desc":"Two grilled peri peri chicken fillet burgers","price":5.99,"groups":[]},{"id":"i58","cat":"kebabs","name":"Donner Kebab in Pitta","desc":null,"price":5.99,"groups":["sauce"]},{"id":"i59","cat":"kebabs","name":"Donner Kebab in Wrap","desc":null,"price":5.99,"groups":["sauce"]},{"id":"i60","cat":"kebabs","name":"Donner Kebab with Chips","desc":null,"price":5.99,"groups":["sauce"]},{"id":"i61","cat":"kebabs","name":"Kebab Box","desc":"Donner kebab, chicken kebab, chips, salad, choice of sauce & can of drink","price":14.99,"groups":["sauce","can"]},{"id":"i62","cat":"peri","name":"1/4 Peri Peri Chicken","desc":null,"price":3.99,"groups":[]},{"id":"i63","cat":"peri","name":"1/4 Peri Peri Chicken + Chips or Spicy Rice","desc":"With chips or spicy rice","price":4.99,"groups":["side"]},{"id":"i64","cat":"peri","name":"1/2 Peri Peri Chicken","desc":null,"price":5.99,"groups":[]},{"id":"i65","cat":"peri","name":"1/2 Peri Peri Chicken + Chips or Spicy Rice","desc":"With chips or spicy rice","price":6.99,"groups":["side"]},{"id":"i66","cat":"peri","name":"Whole Peri Peri Chicken","desc":null,"price":9.99,"groups":[]},{"id":"i67","cat":"peri","name":"Whole Peri Peri Chicken + Chips or Spicy Rice","desc":"With chips or spicy rice","price":null,"groups":["side"]},{"id":"i68","cat":"peri","name":"5 Peri Peri Chicken Wings","desc":null,"price":3.99,"groups":[]},{"id":"i69","cat":"peri","name":"5 Peri Peri Chicken Wings + Chips or Spicy Rice","desc":"With chips or spicy rice","price":4.99,"groups":["side"]},{"id":"i70","cat":"peri","name":"10 Peri Peri Chicken Wings","desc":null,"price":6.99,"groups":[]},{"id":"i71","cat":"peri","name":"10 Peri Peri Chicken Wings + Chips or Spicy Rice","desc":"With chips or spicy rice","price":7.99,"groups":["side"]},{"id":"i72","cat":"wraps","name":"Peri Peri Chicken Fillet in Pitta","desc":"Served with fresh salad & choice of sauce","price":3.99,"groups":["sauce","meal"]},{"id":"i73","cat":"wraps","name":"Peri Peri Chicken Fillet in Pitta with Cheese","desc":"Served with fresh salad & choice of sauce","price":4.49,"groups":["sauce","meal"]},{"id":"i74","cat":"wraps","name":"Peri Peri Chicken Fillet in Wrap","desc":"Served with fresh salad & choice of sauce","price":3.99,"groups":["sauce","meal"]},{"id":"i75","cat":"wraps","name":"Peri Peri Chicken Fillet in Wrap with Cheese","desc":"Served with fresh salad & choice of sauce","price":4.49,"groups":["sauce","meal"]},{"id":"i76","cat":"platters","name":"Half Platter","desc":"Half peri peri chicken, 5 peri peri wings, portion of chips, spicy rice, 1.5L bottle of drink","price":14.99,"groups":["bottle"]},{"id":"i77","cat":"platters","name":"Full Platter","desc":"Whole peri peri chicken, 10 peri peri wings, 2 portions of chips, spicy rice, 1.5L bottle of drink","price":21.99,"groups":["bottle"]},{"id":"i78","cat":"desserts","name":"Tennessee Toffee Pie","desc":null,"price":3.5,"groups":[]},{"id":"i79","cat":"desserts","name":"Chocolate Fudge Cake","desc":null,"price":3.5,"groups":[]},{"id":"i80","cat":"desserts","name":"Cheesecake","desc":null,"price":3.5,"groups":[]},{"id":"i81","cat":"desserts","name":"Strawberry Cheesecake","desc":null,"price":3.5,"groups":[]},{"id":"i82","cat":"desserts","name":"Apple Pie","desc":null,"price":1.99,"groups":[]},{"id":"i83","cat":"salads","name":"Mixed Salad","desc":null,"price":3.49,"groups":[]},{"id":"i84","cat":"salads","name":"Greek Salad","desc":null,"price":3.49,"groups":[]},{"id":"i85","cat":"salads","name":"Prawn Salad","desc":null,"price":3.49,"groups":[]},{"id":"i86","cat":"salads","name":"Tuna Salad","desc":null,"price":3.49,"groups":[]},{"id":"i87","cat":"drinks","name":"Can 330ml","desc":null,"price":1.2,"groups":["can"]},{"id":"i88","cat":"drinks","name":"Bottle of Water 500ml","desc":null,"price":0.99,"groups":[]},{"id":"i89","cat":"drinks","name":"Bottle 1.5L / 1.25L","desc":null,"price":2.99,"groups":["bottle"]},{"id":"i90","cat":"drinks","name":"Fruit Shoot 275ml","desc":null,"price":0.99,"groups":["shoot"]}],"groups":{"dip":{"label":"Choose your dip","required":true,"choices":[{"n":"BBQ","p":0},{"n":"Mayo","p":0},{"n":"Garlic Mayo","p":0},{"n":"Sweet Chilli","p":0},{"n":"Hot Chilli","p":0},{"n":"Tomato Ketchup","p":0},{"n":"Yoghurt & Mint","p":0},{"n":"Chilli Mayo Mix","p":0}]},"flavour":{"label":"Choose your dip","required":true,"choices":[{"n":"BBQ","p":0},{"n":"Mayo","p":0},{"n":"Garlic Mayo","p":0},{"n":"Sweet Chilli","p":0},{"n":"Hot Chilli","p":0},{"n":"Tomato Ketchup","p":0},{"n":"Yoghurt & Mint","p":0},{"n":"Chilli Mayo Mix","p":0}]},"sauce":{"label":"Choose your sauce","required":true,"choices":[{"n":"BBQ","p":0},{"n":"Mayo","p":0},{"n":"Garlic Mayo","p":0},{"n":"Sweet Chilli","p":0},{"n":"Hot Chilli","p":0},{"n":"Tomato Ketchup","p":0},{"n":"Yoghurt & Mint","p":0},{"n":"Chilli Mayo Mix","p":0}]},"side":{"label":"Chips or spicy rice","required":true,"choices":[{"n":"Chips","p":0},{"n":"Spicy Rice","p":0}]},"can":{"label":"Choose your drink","required":true,"choices":[{"n":"Coke","p":0},{"n":"Diet Coke","p":0},{"n":"Pepsi","p":0},{"n":"7Up","p":0},{"n":"Dr Pepper","p":0},{"n":"Fanta","p":0},{"n":"Fanta Fruit Twist","p":0},{"n":"Cherry Coke","p":0},{"n":"Orange Fanta","p":0}]},"bottle":{"label":"Choose your drink","required":true,"choices":[{"n":"Coke","p":0},{"n":"Diet Coke","p":0},{"n":"7Up","p":0},{"n":"Dr Pepper","p":0},{"n":"Orange Tango","p":0},{"n":"Pepsi","p":0}]},"shoot":{"label":"Choose your flavour","required":true,"choices":[{"n":"Blackcurrant","p":0},{"n":"Orange","p":0}]},"meal":{"label":"Make it a meal (chips + 330ml can)","required":false,"choices":[{"n":"No thanks","p":0},{"n":"Meal with Coke","p":1.99},{"n":"Meal with Diet Coke","p":1.99},{"n":"Meal with Pepsi","p":1.99},{"n":"Meal with 7Up","p":1.99},{"n":"Meal with Dr Pepper","p":1.99},{"n":"Meal with Fanta","p":1.99},{"n":"Meal with Fanta Fruit Twist","p":1.99},{"n":"Meal with Cherry Coke","p":1.99},{"n":"Meal with Orange Fanta","p":1.99}]}}};
/* ---- shared rules: used by the page and by the server ---- */
const DEFAULT_SETTINGS = {
  open: true,
  shop: {name: "Pizza Boys Worcester", address: "Unit 6C, Gregory's Mill St, Worcester WR3 8BA", phone: "", postcode: "WR3 8BA", collectionTime: "15–20 min"},
  hours: {enabled: false, days: {
    mon: {closed: false, open: "16:00", close: "23:00"}, tue: {closed: false, open: "16:00", close: "23:00"}, wed: {closed: false, open: "16:00", close: "23:00"},
    thu: {closed: false, open: "16:00", close: "23:00"}, fri: {closed: false, open: "16:00", close: "00:00"}, sat: {closed: false, open: "16:00", close: "00:00"},
    sun: {closed: false, open: "16:00", close: "23:00"}}},
  delivery: {enabled: true, factor: 1.3, freeOver: null, bands: [
    {to: 2, fee: 1.5, min: null, eta: "30–40 min"}, {to: 4, fee: 2.5, min: null, eta: "35–45 min"}, {to: 6, fee: 4, min: null, eta: "45–60 min"}], exceptions: []},
  menu: {},
  payments: {card: true, cashDelivery: true, cashCollection: true, payAtCounter: true},
  till: {autoPrint: true, receiptFooter: "Thank you for your order!"}
};
const DAYS = [["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"], ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"]];
const clone = o => JSON.parse(JSON.stringify(o));
function mergeSettings(s) {
  const d = clone(DEFAULT_SETTINGS); s = s || {};
  for (const k of Object.keys(d)) {
    if (s[k] === undefined) continue;
    if (typeof d[k] === "object" && d[k] && !Array.isArray(d[k]) && k !== "menu") d[k] = {...d[k], ...s[k]};
    else d[k] = s[k];
  }
  if (s.hours && s.hours.days) d.hours.days = {...clone(DEFAULT_SETTINGS.hours.days), ...s.hours.days};
  return d;
}
// item with the manager's price / sold out / hidden applied
function effItem(item, S) {
  const o = (S.menu || {})[item.id] || {};
  return {...item, price: o.price !== undefined ? o.price : item.price, soldOut: !!o.soldOut, hidden: !!o.hidden};
}
function londonNow(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {timeZone: "Europe/London", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false})
    .formatToParts(d).map(x => [x.type, x.value]));
  return {day: p.weekday.toLowerCase().slice(0, 3), hm: (p.hour === "24" ? "00" : p.hour) + ":" + p.minute};
}
function hoursStatus(S, d = new Date()) {
  if (S.open === false) return {open: false, text: "Closed · not taking online orders right now"};
  if (!S.hours || !S.hours.enabled) return {open: true, text: "Open now · taking orders"};
  const {day, hm} = londonNow(d);
  const keys = DAYS.map(x => x[0]); const i = keys.indexOf(day); const prev = keys[(i + 6) % 7];
  const H = S.hours.days, t = H[day], y = H[prev];
  const within = (w, now, isPrev) => { if (!w || w.closed) return false; const over = w.close <= w.open;
    if (isPrev) return over && now < w.close; return over ? now >= w.open : (now >= w.open && now < w.close); };
  if (within(y, hm, true)) return {open: true, text: `Open now · until ${y.close}`};
  if (within(t, hm, false)) return {open: true, text: `Open now · until ${t.close}`};
  if (t && !t.closed && hm < t.open) return {open: false, text: `Closed · opens today at ${t.open}`};
  for (let k = 1; k <= 7; k++) { const dk = keys[(i + k) % 7], w = H[dk];
    if (w && !w.closed) return {open: false, text: `Closed · opens ${k === 1 ? "tomorrow" : DAYS[(i + k) % 7][1]} at ${w.open}`}; }
  return {open: false, text: "Closed"};
}
const normPc = p => String(p || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
function milesBetween(a, b) {
  const R = 3958.8, rad = x => x * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function quoteFrom(S, pc, cust, shop, subtotal) {
  const D = S.delivery;
  if (!D.enabled) return {ok: false, code: "off", message: "Sorry, we're not delivering right now. You can choose Collection instead."};
  const miles = Math.round(milesBetween(shop, cust) * (Number(D.factor) || 1) * 10) / 10;
  const n = normPc(pc);
  const ex = (D.exceptions || []).filter(e => e.code && n.startsWith(normPc(e.code))).sort((a, b) => normPc(b.code).length - normPc(a.code).length)[0];
  if (ex && ex.rule === "none") return {ok: false, code: "area", miles, message: "Sorry, we don't deliver to this postcode. You can choose Collection instead."};
  const bands = [...(D.bands || [])].sort((a, b) => a.to - b.to);
  const bi = bands.findIndex(b => miles <= b.to);
  const band = bi >= 0 ? bands[bi] : null;
  if (!ex && !band) return {ok: false, code: "far", miles, message: `Sorry, we don't deliver this far (${miles} miles). You can choose Collection instead.`};
  const baseFee = ex ? Number(ex.fee) || 0 : band.fee;
  const free = D.freeOver != null && D.freeOver > 0 && subtotal >= D.freeOver;
  const min = band && band.min ? band.min : null;
  return {ok: true, miles, fee: free ? 0 : baseFee, baseFee, free, eta: (band || bands[bands.length - 1] || {}).eta || "",
    min, belowMin: !!(min && subtotal < min), freeOver: D.freeOver || null, exception: ex ? ex.code : null};
}
// what the customer is told at each step (page, push notification)
function statusText(o, shopName) {
  const n = shopName || "The shop";
  return {awaiting_payment: "Waiting for your payment…",
    new: `Your order has been sent to ${n}. Waiting for them to confirm it…`,
    accepted: `${n} has received your order and is preparing it.` + (o.prep && (!o.when || o.when === "asap") ? ` Ready in about ${o.prep} minutes.` : ""),
    ready: o.type === "delivery" ? "Your order is ready and will leave the shop shortly." : o.type === "dinein" ? "Your order is ready — it's coming to your table." : "Your order is ready to collect!",
    out: "Your order is on its way!",
    completed: o.type === "delivery" ? "Your order has been delivered. Enjoy your meal!" : "Enjoy your meal — thank you for ordering!",
    rejected: `Sorry — ${n} couldn't accept this order.${o.reason ? " " + o.reason : ""} Please call the shop.`}[o.status] || "";
}
const ACTIVE = ["awaiting_payment", "new", "accepted", "ready", "out"];
const phoneKey = p => { let d = String(p || "").replace(/\D/g, ""); if (d.startsWith("44")) d = "0" + d.slice(2); return d; };
const normOrderId = v => { let t = String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); if (t.startsWith("PB")) t = t.slice(2); return t ? "PB-" + t : ""; };

const BASE_ITEMS = Object.fromEntries(MENU.items.map(i => [i.id, i]));
let ITEMS = BASE_ITEMS; // replaced per request with the manager's prices / sold out / hidden
const useMenu = S => { ITEMS = Object.fromEntries(MENU.items.map(i => [i.id, effItem(i, S)])); };
const TYPES = ["delivery", "collection", "dinein"];
const SHOP_STATUSES = ["accepted", "ready", "out", "completed", "rejected"];
const r2 = n => Math.round(n * 100) / 100;

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: {"content-type": "application/json", "cache-control": "no-store"}
});
const bad = (msg, status = 400) => json({error: msg}, status);
const str = (v, max) => String(v ?? "").trim().slice(0, max);

async function getRaw(env) { return (await env.ORDERS.get("settings", "json")) || {}; }
async function getSettings(env) { const raw = await getRaw(env); const S = mergeSettings(raw); return S; }
const publicSettings = (S, env) => ({open: S.open, shop: S.shop, hours: S.hours, delivery: S.delivery, menu: S.menu, payments: S.payments, till: S.till, cardPayments: !!env.STRIPE_SECRET_KEY});
async function sha(t) { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("pb:" + t)); return Array.from(new Uint8Array(h), b => b.toString(16).padStart(2, "0")).join(""); }
// role for a PIN: "manager" | "staff" | null
async function roleFor(pin, env) {
  if (!pin) return null;
  const raw = await getRaw(env), P = raw.pins || {}, h = await sha(pin);
  if (P.manager ? await timingSafeEq(h, P.manager) : (env.SHOP_KEY && await timingSafeEq(pin, env.SHOP_KEY))) return "manager";
  if (P.staff ? await timingSafeEq(h, P.staff) : (env.STAFF_KEY && await timingSafeEq(pin, env.STAFF_KEY))) return "staff";
  return null;
}
async function geocode(env, pc) {
  const k = normPc(pc); if (!k) throw new Error("Please enter a valid postcode.");
  const c = await env.ORDERS.get("geo:" + k, "json"); if (c) return c;
  const r = await fetch("https://api.postcodes.io/postcodes/" + encodeURIComponent(k));
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.result || j.result.latitude == null) throw new Error("We couldn't find this postcode. Please check it.");
  const g = {lat: j.result.latitude, lng: j.result.longitude};
  await env.ORDERS.put("geo:" + k, JSON.stringify(g), {expirationTtl: 60 * 60 * 24 * 60});
  return g;
}
async function quote(env, S, pc, sub) {
  const [c, sh] = await Promise.all([geocode(env, pc), geocode(env, S.shop.postcode)]);
  return quoteFrom(S, pc, c, sh, sub);
}
async function getOrder(env, id) {
  return env.ORDERS.get("order:" + id, "json");
}
async function putOrder(env, o) {
  await env.ORDERS.put("order:" + o.id, JSON.stringify(o), {expirationTtl: 60 * 60 * 24 * 90});
}
async function addToIndex(env, id) {
  const idx = (await env.ORDERS.get("index", "json")) || [];
  idx.unshift(id);
  await env.ORDERS.put("index", JSON.stringify(idx.slice(0, 300)));
}
function newId() {
  const a = new Uint8Array(4); crypto.getRandomValues(a);
  return "PB-" + Array.from(a, b => "ACDEFGHJKLMNPQRTUVWXY3456789"[b % 28]).join("") + String(Date.now()).slice(-2);
}
async function timingSafeEq(a, b) {
  const e = new TextEncoder();
  const [ha, hb] = await Promise.all([crypto.subtle.digest("SHA-256", e.encode(a)), crypto.subtle.digest("SHA-256", e.encode(b))]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]; return d === 0;
}
async function shopRole(req, env) { return roleFor(req.headers.get("x-shop-key") || "", env); }

// Prices are always worked out here from the menu, never taken from the browser.
function buildLines(items) {
  if (!Array.isArray(items) || !items.length || items.length > 50) throw new Error("Your basket is empty.");
  return items.map(l => {
    const it = ITEMS[l.id];
    if (!it || it.hidden) throw new Error("An item in your basket is no longer available.");
    if (it.soldOut) throw new Error(it.name + " is sold out.");
    if (it.price == null) throw new Error(it.name + " can't be ordered online yet.");
    const qty = Math.floor(Number(l.qty));
    if (!(qty >= 1 && qty <= 20)) throw new Error("Invalid quantity.");
    const sel = l.sel || {}; let unit = it.price; const opts = [];
    for (const g of it.groups) {
      const G = MENU.groups[g]; const i = sel[g];
      if (i == null) { if (G.required) throw new Error("Please choose an option for " + it.name + "."); continue; }
      const c = G.choices[Number(i)]; if (!c) throw new Error("Invalid option for " + it.name + ".");
      unit += c.p; if (c.n !== "No thanks") opts.push(c.n);
    }
    return {id: it.id, name: it.name, qty, unit: r2(unit), opts: opts.join(", "), note: str(l.note, 200)};
  });
}

async function createOrder(req, env) {
  const S = await getSettings(env); useMenu(S);
  if (!hoursStatus(S).open) return bad("Sorry, the shop isn't taking orders right now.");
  const b = await req.json().catch(() => null); if (!b) return bad("Invalid request.");
  const type = TYPES.includes(b.type) ? b.type : null; if (!type) return bad("Choose delivery, collection or eat in.");
  const c = b.customer || {};
  const customer = {name: str(c.name, 60), phone: str(c.phone, 20)};
  if (customer.name.length < 2) return bad("Please enter your name.");
  if (!/^(\+44|0)\d{9,10}$/.test(customer.phone.replace(/[\s()-]/g, ""))) return bad("Please enter a valid UK phone number.");
  if (type === "delivery") {
    customer.address = str(c.address, 220); customer.postcode = str(c.postcode, 10).toUpperCase(); customer.instructions = str(c.instructions, 140);
    if (customer.address.length < 4) return bad("Please enter your address.");
    if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(customer.postcode)) return bad("Please enter a valid postcode.");
  }
  if (type === "dinein") { customer.table = str(c.table, 6); if (!customer.table) return bad("Please enter your table number."); }
  let lines; try { lines = buildLines(b.items); } catch (e) { return bad(e.message); }
  const subtotal = r2(lines.reduce((s, l) => s + l.unit * l.qty, 0));
  let fee = 0, miles = null;
  if (type === "delivery") {
    let q; try { q = await quote(env, S, customer.postcode, subtotal); } catch (e) { return bad(e.message); }
    if (!q.ok) return bad(q.message);
    if (q.belowMin) return bad(`The minimum order for your area is £${q.min.toFixed(2)}.`);
    fee = q.fee; miles = q.miles;
  }
  const payment = b.payment === "card" ? "card" : "cash";
  const P = S.payments;
  if (payment === "card" && (!P.card || !env.STRIPE_SECRET_KEY)) return bad("Card payment isn't available. Please choose another way to pay.");
  if (payment === "cash" && !(type === "delivery" ? P.cashDelivery : type === "collection" ? P.cashCollection : P.payAtCounter)) return bad("This payment method isn't available. Please choose another.");
  const now = Date.now();
  const o = {id: newId(), created: now, status: payment === "card" ? "awaiting_payment" : "new", paid: false, type, customer,
    when: type === "dinein" ? "asap" : (/^\d\d:\d\d$/.test(b.when) ? b.when : "asap"), payment, notes: str(b.notes, 300),
    lines, subtotal, fee: r2(fee), miles, total: r2(subtotal + fee), prep: null, history: [{s: "placed", t: now}]};
  await putOrder(env, o); await addToIndex(env, o.id);
  return json({order: o}, 201);
}

// Orders taken by the shop at the till (phone / walk-in). Trusted: the shop may set a price for items not priced on the menu.
async function createTillOrder(req, env) {
  const b = await req.json().catch(() => null); if (!b) return bad("Invalid request.");
  const S = await getSettings(env); useMenu(S);
  const type = TYPES.includes(b.type) ? b.type : null; if (!type) return bad("Choose the order type.");
  if (!Array.isArray(b.lines) || !b.lines.length || b.lines.length > 80) return bad("The ticket is empty.");
  const lines = [];
  for (const l of b.lines) {
    const qty = Math.floor(Number(l.qty)); if (!(qty >= 1 && qty <= 99)) return bad("Invalid quantity.");
    const it = l.id && ITEMS[l.id];
    if (it && it.price != null && !l.custom) {
      try { lines.push(...buildLines([{id: l.id, qty, sel: l.sel, note: l.note}])); } catch (e) { return bad(e.message); }
    } else {
      const unit = r2(Number(l.unit)); if (!(unit >= 0 && unit < 500)) return bad("Invalid price.");
      let opts = "";
      if (it) { let extra = 0; const o = []; for (const g of it.groups) { const i = l.sel?.[g]; if (i == null) continue; const c = MENU.groups[g].choices[Number(i)]; if (!c) return bad("Invalid option."); extra += c.p; if (c.n !== "No thanks") o.push(c.n); } opts = o.join(", "); }
      lines.push({id: it ? it.id : null, name: it ? it.name : str(l.name, 60) || "Item", qty, unit, opts, note: str(l.note, 200)});
    }
  }
  const c = b.customer || {};
  const customer = {name: str(c.name, 60), phone: str(c.phone, 20)};
  if (type === "delivery") { customer.address = str(c.address, 220); customer.postcode = str(c.postcode, 10).toUpperCase();
    if (customer.address.length < 4 || !customer.postcode) return bad("Enter the delivery address and postcode."); }
  if (type === "dinein" && c.table) customer.table = str(c.table, 6);
  const payment = ["cash", "terminal", "unpaid"].includes(b.payment) ? b.payment : "cash";
  const subtotal = r2(lines.reduce((s, l) => s + l.unit * l.qty, 0));
  const fee = type === "delivery" ? Math.min(100, Math.max(0, Number(b.fee) || 0)) : 0;
  const now = Date.now();
  const o = {id: newId(), created: now, status: "accepted", paid: payment !== "unpaid", type, source: "till", channel: b.source === "walkin" ? "walkin" : "phone",
    customer, when: type === "dinein" ? "asap" : (/^\d\d:\d\d$/.test(b.when) ? b.when : "asap"), payment,
    tendered: payment === "cash" && Number(b.tendered) > 0 ? r2(Number(b.tendered)) : null, notes: str(b.notes, 300),
    lines, subtotal, fee: r2(fee), total: r2(subtotal + fee), prep: 20, history: [{s: "till", t: now}]};
  await putOrder(env, o); await addToIndex(env, o.id);
  return json({order: o}, 201);
}

async function createCheckout(req, env) {
  const b = await req.json().catch(() => ({}));
  const o = await getOrder(env, str(b.orderId, 20)); if (!o) return bad("Order not found.", 404);
  if (o.paid) return bad("This order is already paid.");
  let ret; try { ret = new URL(b.returnUrl); } catch { return bad("Invalid return URL."); }
  if (ret.origin !== new URL(req.url).origin) return bad("Invalid return URL.");
  const base = ret.origin + ret.pathname;
  const f = new URLSearchParams();
  f.set("mode", "payment");
  f.set("success_url", `${base}?order=${o.id}&paid=1`);
  f.set("cancel_url", `${base}?order=${o.id}`);
  f.set("client_reference_id", o.id);
  f.set("metadata[order_id]", o.id);
  f.set("phone_number_collection[enabled]", "false");
  const cur = (env.CURRENCY || "gbp").toLowerCase();
  const all = o.fee ? [...o.lines, {name: "Delivery fee", unit: o.fee, qty: 1, opts: ""}] : o.lines;
  all.forEach((l, i) => {
    f.set(`line_items[${i}][quantity]`, String(l.qty));
    f.set(`line_items[${i}][price_data][currency]`, cur);
    f.set(`line_items[${i}][price_data][unit_amount]`, String(Math.round(l.unit * 100)));
    f.set(`line_items[${i}][price_data][product_data][name]`, l.name);
    if (l.opts) f.set(`line_items[${i}][price_data][product_data][description]`, l.opts);
  });
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST", body: f,
    headers: {authorization: "Bearer " + env.STRIPE_SECRET_KEY, "content-type": "application/x-www-form-urlencoded"}
  });
  const s = await r.json();
  if (!r.ok) return bad(s.error?.message || "Payment could not be started.", 502);
  o.stripeSession = s.id; await putOrder(env, o);
  return json({url: s.url});
}

async function stripeWebhook(req, env) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature") || "";
  const parts = Object.fromEntries(sig.split(",").map(p => p.split("=")));
  const t = parts.t, v1 = sig.split(",").filter(p => p.startsWith("v1=")).map(p => p.slice(3));
  if (!t || !v1.length || !env.STRIPE_WEBHOOK_SECRET) return bad("Bad signature", 400);
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return bad("Old event", 400);
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.STRIPE_WEBHOOK_SECRET), {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${body}`));
  const hex = Array.from(new Uint8Array(mac), b => b.toString(16).padStart(2, "0")).join("");
  let ok = false; for (const s of v1) if (await timingSafeEq(s, hex)) ok = true;
  if (!ok) return bad("Bad signature", 400);
  const ev = JSON.parse(body);
  if (ev.type === "checkout.session.completed" && ev.data.object.payment_status === "paid") {
    const id = ev.data.object.metadata?.order_id || ev.data.object.client_reference_id;
    const o = id && await getOrder(env, id);
    if (o && !o.paid) {
      o.paid = true; if (o.status === "awaiting_payment") o.status = "new";
      o.history.push({s: "paid", t: Date.now()}); await putOrder(env, o);
    }
  }
  return json({received: true});
}

/* ---- Web Push (RFC 8291 / 8292): notifications that reach the customer even when the page is closed ---- */
const PUSH_HOSTS = ["fcm.googleapis.com", "updates.push.services.mozilla.com", "push.services.mozilla.com", "push.apple.com", "notify.windows.com"];
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const te = new TextEncoder();
async function vapidKeys(env) {
  let v = await env.ORDERS.get("vapid", "json");
  if (!v) {
    const k = await crypto.subtle.generateKey({name: "ECDSA", namedCurve: "P-256"}, true, ["sign", "verify"]);
    v = {pub: b64u(await crypto.subtle.exportKey("raw", k.publicKey)), jwk: await crypto.subtle.exportKey("jwk", k.privateKey)};
    await env.ORDERS.put("vapid", JSON.stringify(v));
  }
  return v;
}
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({name: "HKDF", hash: "SHA-256", salt, info}, k, len * 8));
}
// encrypts the message so only the customer's browser can read it (aes128gcm)
async function encryptPush(sub, payload) {
  const ua = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const as = await crypto.subtle.generateKey({name: "ECDH", namedCurve: "P-256"}, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", ua, {name: "ECDH", namedCurve: "P-256"}, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({name: "ECDH", public: uaKey}, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(te.encode("WebPush: info\0"), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({name: "AES-GCM", iv: nonce}, key, cat(te.encode(payload), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}
async function vapidAuth(env, endpoint) {
  const v = await vapidKeys(env);
  const key = await crypto.subtle.importKey("jwk", v.jwk, {name: "ECDSA", namedCurve: "P-256"}, false, ["sign"]);
  const h = b64u(te.encode(JSON.stringify({typ: "JWT", alg: "ES256"})));
  const c = b64u(te.encode(JSON.stringify({aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.PUSH_CONTACT || "mailto:info@shahtill.co.uk"})));
  const sig = await crypto.subtle.sign({name: "ECDSA", hash: "SHA-256"}, key, te.encode(h + "." + c));
  return `vapid t=${h}.${c}.${b64u(sig)}, k=${v.pub}`;
}
async function sendPush(env, o, origin) {
  if (!o.push || !o.push.length) return;
  const S = await getSettings(env);
  const payload = JSON.stringify({title: `${S.shop.name} · ${o.id}`, body: statusText(o, S.shop.name), tag: o.id, url: `${origin}/#order/${o.id}`});
  const keep = [];
  for (const sub of o.push) {
    try {
      const body = await encryptPush(sub, payload);
      const r = await fetch(sub.endpoint, {method: "POST", body, headers: {"content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: "86400", urgency: "high", authorization: await vapidAuth(env, sub.endpoint)}});
      if (r.status !== 404 && r.status !== 410) keep.push(sub);
    } catch { keep.push(sub); }
  }
  if (keep.length !== o.push.length) { const cur = await getOrder(env, o.id); if (cur) { cur.push = keep; await putOrder(env, cur); } }
}
const pushHostOk = u => { try { const h = new URL(u); return h.protocol === "https:" && PUSH_HOSTS.some(x => h.hostname === x || h.hostname.endsWith("." + x)); } catch { return false; } };

// checks and tidies every settings section before it is stored
const money2 = v => v == null || v === "" ? null : (Number.isFinite(+v) && +v >= 0 && +v < 1000 ? r2(+v) : (() => { throw new Error("Invalid amount."); })());
const hm = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : (() => { throw new Error("Invalid time."); })();
async function cleanSection(sec, v) {
  if (sec === "open") return v !== false;
  if (!v || typeof v !== "object") throw new Error("Invalid settings.");
  if (sec === "shop") { const o = {name: str(v.name, 80), address: str(v.address, 200), phone: str(v.phone, 30), postcode: str(v.postcode, 10).toUpperCase(), collectionTime: str(v.collectionTime, 30)};
    if (!o.name) throw new Error("Enter the shop name."); if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(o.postcode)) throw new Error("Enter a valid shop postcode."); return o; }
  if (sec === "hours") { const days = {}; for (const [k] of DAYS) { const d = (v.days || {})[k] || {}; days[k] = {closed: !!d.closed, open: hm(d.open || "16:00"), close: hm(d.close || "23:00")}; } return {enabled: !!v.enabled, days}; }
  if (sec === "delivery") {
    const factor = Number(v.factor); if (!(factor >= 1 && factor <= 3)) throw new Error("Invalid distance factor.");
    const bands = (Array.isArray(v.bands) ? v.bands : []).slice(0, 20).map(b => ({to: Number(b.to), fee: money2(b.fee), min: money2(b.min), eta: str(b.eta, 30)}));
    bands.forEach((b, i) => { if (!(b.to > 0 && b.to <= 100) || b.fee == null || (i && b.to <= bands[i - 1].to)) throw new Error("Invalid distance bands."); });
    const exceptions = (Array.isArray(v.exceptions) ? v.exceptions : []).slice(0, 100).map(e => { const o = {code: str(e.code, 10).toUpperCase(), rule: e.rule === "none" ? "none" : "fee"}; if (o.rule === "fee") o.fee = money2(e.fee) ?? 0; if (!normPc(o.code)) throw new Error("Invalid exception postcode."); return o; });
    return {enabled: !!v.enabled, factor: r2(factor), freeOver: money2(v.freeOver), bands, exceptions};
  }
  if (sec === "menu") { const o = {}; for (const [id, x] of Object.entries(v)) { if (!BASE_ITEMS[id] || !x) continue; const e = {};
      if ("price" in x) e.price = money2(x.price); if (x.soldOut) e.soldOut = true; if (x.hidden) e.hidden = true; if (Object.keys(e).length) o[id] = e; } return o; }
  if (sec === "payments") { const o = {card: !!v.card, cashDelivery: !!v.cashDelivery, cashCollection: !!v.cashCollection, payAtCounter: !!v.payAtCounter};
    if (!o.card && !o.cashDelivery) throw new Error("Keep at least one way to pay for delivery."); return o; }
  if (sec === "till") return {autoPrint: !!v.autoPrint, receiptFooter: str(v.receiptFooter, 120)};
  if (sec === "pins") { const o = {}; for (const k of ["staff", "manager"]) if (v[k]) { if (!/^\d{4,8}$/.test(v[k])) throw new Error("A PIN must be 4 to 8 digits."); o[k] = await sha(v[k]); } return o; }
  throw new Error("Unknown settings section.");
}

async function api(req, env, url, ctx) {
  const p = url.pathname, m = req.method;
  if (p === "/api/settings" && m === "GET") return json({settings: publicSettings(await getSettings(env), env)});
  if (p === "/api/quote" && m === "GET") {
    const S = await getSettings(env);
    try { return json({quote: await quote(env, S, url.searchParams.get("postcode") || "", Number(url.searchParams.get("subtotal")) || 0)}); }
    catch (e) { return json({quote: {ok: false, code: "lookup", message: e.message}}); }
  }
  if (p === "/api/shop/login" && m === "POST") {
    const b = await req.json().catch(() => ({})); const role = await roleFor(String(b.pin || ""), env);
    if (!role) { await new Promise(r => setTimeout(r, 600)); return bad("Wrong PIN", 401); }
    return json({role});
  }
  if (p === "/api/orders" && m === "POST") return createOrder(req, env);
  if (p.startsWith("/api/orders/") && m === "GET") {
    const o = await getOrder(env, decodeURIComponent(p.slice(12)));
    if (!o) return bad("Order not found.", 404);
    const {history, stripeSession, push, ...pub} = o; return json({order: pub});
  }
  if (p === "/api/track" && m === "GET") {
    const id = normOrderId(url.searchParams.get("id")), ph = phoneKey(url.searchParams.get("phone"));
    const o = id && await getOrder(env, id);
    if (!o || ph.length < 10 || phoneKey(o.customer.phone) !== ph) { await new Promise(r => setTimeout(r, 500)); return bad("Order not found.", 404); }
    const {history, stripeSession, push, ...pub} = o; return json({order: pub});
  }
  if (p === "/api/push/key" && m === "GET") return json({key: (await vapidKeys(env)).pub});
  if (/^\/api\/orders\/[^/]+\/push$/.test(p) && m === "POST") {
    const o = await getOrder(env, decodeURIComponent(p.split("/")[3])); if (!o) return bad("Order not found.", 404);
    const b = await req.json().catch(() => ({})); const sub = b.subscription || {};
    if (!pushHostOk(sub.endpoint) || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return bad("This browser's notifications aren't supported.");
    o.push = [...(o.push || []).filter(x => x.endpoint !== sub.endpoint), {endpoint: sub.endpoint, keys: {p256dh: str(sub.keys.p256dh, 200), auth: str(sub.keys.auth, 50)}}].slice(-3);
    await putOrder(env, o); return json({ok: true});
  }
  if (p === "/api/checkout" && m === "POST") return createCheckout(req, env);
  if (p === "/api/stripe/webhook" && m === "POST") return stripeWebhook(req, env);

  if (p.startsWith("/api/shop/")) {
    const role = await shopRole(req, env);
    if (!role) return bad("Wrong PIN", 401);
    if (p === "/api/shop/history" && m === "GET") { if (role !== "manager") return bad("Manager PIN needed", 403); return json({history: (await env.ORDERS.get("history", "json")) || []}); }
    if (p === "/api/shop/orders" && m === "GET") {
      const idx = (await env.ORDERS.get("index", "json")) || [];
      const all = await Promise.all(idx.slice(0, 150).map(id => getOrder(env, id)));
      return json({orders: all.filter(o => o && o.status !== "awaiting_payment").map(({push, ...o}) => o)});
    }
    if (p === "/api/shop/orders" && m === "POST") return createTillOrder(req, env);
    if (p === "/api/shop/customers" && m === "GET") {
      const qd = (url.searchParams.get("q") || "").replace(/\D/g, ""); if (qd.length < 4) return json({customers: []});
      const idx = (await env.ORDERS.get("index", "json")) || [];
      const all = await Promise.all(idx.slice(0, 300).map(id => getOrder(env, id)));
      const seen = new Set(), out = [];
      for (const o of all) { const c = o?.customer || {}; const pd = (c.phone || "").replace(/\D/g, "");
        if (!pd || seen.has(pd) || !pd.includes(qd)) continue; seen.add(pd);
        out.push({name: c.name || "", phone: c.phone, address: c.address || "", postcode: c.postcode || ""}); if (out.length >= 6) break; }
      return json({customers: out});
    }
    if (p.startsWith("/api/shop/orders/") && m === "PATCH") {
      const o = await getOrder(env, decodeURIComponent(p.slice(17))); if (!o) return bad("Order not found.", 404);
      const b = await req.json().catch(() => ({}));
      if (!SHOP_STATUSES.includes(b.status)) return bad("Invalid status.");
      o.status = b.status;
      if (b.prep != null) o.prep = Math.min(240, Math.max(0, Number(b.prep) || 0));
      if (b.reason != null) o.reason = str(b.reason, 200);
      if (b.paid === true && o.payment !== "card") o.paid = true;
      o.history.push({s: b.status, t: Date.now()}); await putOrder(env, o);
      if (o.push && o.push.length) { const job = sendPush(env, o, url.origin); if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job; }
      const {push, ...out} = o; return json({order: out});
    }
    if (p === "/api/shop/settings" && m === "PUT") {
      const b = await req.json().catch(() => ({}));
      if (b.section !== "open" && role !== "manager") return bad("Only the manager can change settings.", 403);
      const raw = await getRaw(env);
      let v; try { v = await cleanSection(b.section, b.value); } catch (e) { return bad(e.message); }
      if (b.section === "pins") raw.pins = {...(raw.pins || {}), ...v}; else raw[b.section] = v;
      await env.ORDERS.put("settings", JSON.stringify(raw));
      const h = (await env.ORDERS.get("history", "json")) || [];
      h.unshift({t: Date.now(), role, section: b.section, changes: (Array.isArray(b.changes) ? b.changes : []).slice(0, 200).map(c => ({label: str(c.label, 120), from: c.from == null ? null : str(c.from, 80), to: str(c.to, 80)}))});
      await env.ORDERS.put("history", JSON.stringify(h.slice(0, 300)));
      return json({settings: publicSettings(mergeSettings(raw), env)});
    }
  }
  return bad("Not found", 404);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/api/")) {
      try { return await api(req, env, url, ctx); } catch (e) { return bad("Server error", 500); }
    }
    return env.ASSETS.fetch(req);
  }
};
