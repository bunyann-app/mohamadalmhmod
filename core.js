var COLS = ['banners','shops','craftsmen','market','gallery','photos','orders','reviews','users','sections','settings'];

var SEED = {
  banners: [
    {id:'b1',title:'عروض الأثاث المنزلي',sub:'خصم حتى 40% — لفترة محدودة',emoji:'🛋️',link:'shops'},
    {id:'b2',title:'حرفيون موثوقون',sub:'نجار، سباك، كهربائي — قريبون منك',emoji:'👷',link:'craftsmen'},
    {id:'b3',title:'سوق بنيان',sub:'بِع واشترِ بسهولة',emoji:'🛍️',link:'market'},
    {id:'b4',title:'صور اليوم',sub:'صور مجانية للتنزيل',emoji:'🖼️',link:'photos'}
  ],
  shops: [
    {id:'s1',name:'معرض النور للأثاث',emoji:'🛋️',category:'furniture',rating:4.6,ratingCount:128,deliveryFee:2.5,lat:36.199,lng:37.16,city:'aleppo',phone:'0532111222',whatsapp:'963532111222',hours:'9:00 ص — 9:00 م',description:'أثاث منزلي ومكتبي، غرف نوم، صالات، وطاولات.',approved:true},
    {id:'s2',name:'مواد البناء الحديثة',emoji:'🧱',category:'materials',rating:4.3,ratingCount:76,deliveryFee:4,lat:36.205,lng:37.145,city:'aleppo',phone:'0532222333',whatsapp:'963532222333',hours:'8:00 ص — 7:00 م',description:'أسمنت، حديد، بلاط، وكل مواد البناء.',approved:true},
    {id:'s3',name:'صيدلية الشفاء',emoji:'💊',category:'pharmacy',rating:4.8,ratingCount:210,deliveryFee:1,lat:35.95,lng:39.01,city:'raqqa',phone:'0533333444',whatsapp:'963533333444',hours:'24 ساعة',description:'أدوية ومستلزمات طبية، توصيل سريع.',approved:true},
    {id:'s4',name:'مطعم بيت الشام',emoji:'🍽️',category:'restaurant',rating:4.5,ratingCount:342,deliveryFee:1.5,lat:33.51,lng:36.29,city:'damascus',phone:'0534444555',whatsapp:'963534444555',hours:'11:00 ص — 12:00 م',description:'مأكولات شامية أصيلة، مشاوي، وفطور.',approved:true},
    {id:'s5',name:'إضاءة وديكور',emoji:'💡',category:'furniture',rating:4.2,ratingCount:54,deliveryFee:3,lat:36.71,lng:38.95,city:'talabya',phone:'0535555666',whatsapp:'963535555666',hours:'10:00 ص — 8:00 م',description:'ثريات، سبوتات، وديكورات إضاءة حديثة.',approved:true},
    {id:'s6',name:'سيراميك وأدوات صحية',emoji:'🚿',category:'materials',rating:4.1,ratingCount:39,deliveryFee:3.5,lat:33.52,lng:36.3,city:'damascus',phone:'0536666777',whatsapp:'963536666777',hours:'9:00 ص — 8:00 م',description:'سيراميك أرضيات وجدران، مغاسل وخلاطات.',approved:true}
  ],
  craftsmen: [
    {id:'c1',name:'محمد النجار',job:'نجار',emoji:'🪚',rating:4.8,ratingCount:47,price:25,phone:'0539111222',whatsapp:'963539111222',address:'حي النزهة',lat:36.201,lng:37.155,description:'نجارة وأثاث حسب الطلب، خبرة 15 سنة.',works:[],images:[]},
    {id:'c2',name:'أحمد السباك',job:'سباك',emoji:'🔧',rating:4.5,ratingCount:33,price:15,phone:'0539222333',whatsapp:'963539222333',address:'حي الجميلية',lat:36.208,lng:37.15,description:'تمديدات صحية، صيانة تسريبات، تركيب مغاسل.',works:[],images:[]},
    {id:'c3',name:'خالد الكهربائي',job:'كهربائي',emoji:'⚡',rating:4.7,ratingCount:58,price:20,phone:'0539333444',whatsapp:'963539333444',address:'حي العزيزية',lat:36.19,lng:37.165,description:'تمديدات كهرباء، لوحات، وإنارة.',works:[],images:[]},
    {id:'c4',name:'سامر الدهان',job:'دهان وديكور',emoji:'🎨',rating:4.4,ratingCount:21,price:12,phone:'0539444555',whatsapp:'963539444555',address:'حي الشيخ مقصود',lat:36.21,lng:37.14,description:'دهانات حديثة، ورق جدران، وديكورات.',works:[],images:[]},
    {id:'c5',name:'عمر البلاط',job:'بلاط وسيراميك',emoji:'🧱',rating:4.6,ratingCount:29,price:18,phone:'0539555666',whatsapp:'963539555666',address:'حي صلاح الدين',lat:36.185,lng:37.175,description:'تركيب بلاط وسيراميك بدقة عالية.',works:[],images:[]},
    {id:'c6',name:'يوسف الألمنيوم',job:'ألمنيوم وزجاج',emoji:'🪟',rating:4.3,ratingCount:18,price:30,phone:'0539666777',whatsapp:'963539666777',address:'حي الفردوس',lat:36.215,lng:37.16,description:'شبابيك، أبواب، وواجهات ألمنيوم.',works:[],images:[]}
  ],
  market: [
    {id:'m1',title:'غرفة نوم خشب زان — مستعملة بحالة ممتازة',emoji:'🛏️',price:320,category:'furniture',lat:36.2,lng:37.158,city:'aleppo',seller:'أبو محمد',phone:'0539777888',approved:true},
    {id:'m2',title:'ثلاجة 16 قدم — شغالة 100%',emoji:'🧊',price:180,category:'appliances',lat:35.955,lng:39.015,city:'raqqa',seller:'أم أحمد',phone:'0539888999',approved:true},
    {id:'m3',title:'طقم كنب 7 مقاعد',emoji:'🛋️',price:450,category:'furniture',lat:33.515,lng:36.295,city:'damascus',seller:'سامي',phone:'0539999000',approved:true},
    {id:'m4',title:'دراجة هوائية جبلية',emoji:'🚲',price:95,category:'sports',lat:36.705,lng:38.945,city:'talabya',seller:'هيثم',phone:'0541111222',approved:true},
    {id:'m5',title:'لابتوب Dell i5 — نظيف',emoji:'💻',price:260,category:'electronics',lat:36.198,lng:37.162,city:'aleppo',seller:'نور',phone:'0541222333',approved:true},
    {id:'m6',title:'سجاد تركي 3×4 متر',emoji:'🧶',price:140,category:'furniture',lat:33.508,lng:36.288,city:'damascus',seller:'ريم',phone:'0541333444',approved:true}
  ],
  gallery: [
    {id:'g1',title:'عرض اليوم — خصم 30% على الأثاث',emoji:'🛋️'},
    {id:'g2',title:'تشكيلة إضاءة جديدة',emoji:'💡'},
    {id:'g3',title:'مواد بناء بأسعار الجملة',emoji:'🧱'},
    {id:'g4',title:'خدمات حرفيين معتمدة',emoji:'👷'}
  ],
  photos: [
    {id:'p1',title:'إضاءة داخلية',emoji:'💡'},
    {id:'p2',title:'أثاث خشبي',emoji:'🛋️'},
    {id:'p3',title:'مواد بناء',emoji:'🧱'},
    {id:'p4',title:'ديكور جدران',emoji:'🎨'}
  ],
  orders: [
    {id:'o1',name:'أبو خالد',phone:'0539111000',details:'غرفة نوم + تركيب',amount:320,date:'2026-12-14 10:20',notes:'توصيل صباحًا'},
    {id:'o2',name:'سارة',phone:'0539222000',details:'طقم كنب',amount:450,date:'2026-12-14 16:05',notes:''}
  ],
  reviews: [
    {id:'r1',targetType:'shop',targetId:'s1',stars:5,name:'محمد',comment:'خدمة ممتازة وأثاث بجودة عالية.',date:'2026-12-10'},
    {id:'r2',targetType:'craftsman',targetId:'c1',stars:5,name:'عبدالله',comment:'نجار محترف ودقيق في المواعيد.',date:'2026-12-11'}
  ],
  users: [],
  sections: [
    {id:'sec1',title:'خياطة',sub:'خياطة وتعديل ملابس',emoji:'✂️',order:1,link:'craftsmen'},
    {id:'sec2',title:'صيدلة',sub:'أدوية ومستلزمات طبية',emoji:'💊',order:2,link:'shops'},
    {id:'sec3',title:'محال زينة',sub:'عطور ومستحضرات تجميل',emoji:'💄',order:3,link:'shops'},
    {id:'sec4',title:'زينة سيارات',sub:'إكسسوارات وتلميع سيارات',emoji:'🚗',order:4,link:'shops'}
  ],
  settings: []
};

var Store = (function () {
  var cache = {}, online = false;
  function key(c) { return 'bunyan_' + c; }
  function read(c) {
    if (cache[c]) return cache[c];
    var raw = null;
    try { raw = localStorage.getItem(key(c)); } catch (e) {}
    if (raw === null) {
      var seed = SEED[c] ? JSON.parse(JSON.stringify(SEED[c])) : [];
      cache[c] = seed; write(c, seed); return seed;
    }
    try { cache[c] = JSON.parse(raw) || []; } catch (e) { cache[c] = []; }
    return cache[c];
  }
  function write(c, list) {
    cache[c] = list;
    try { localStorage.setItem(key(c), JSON.stringify(list)); } catch (e) {}
  }
  function api(path, opt) {
    return fetch(path, opt).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function push(c, item) {
    if (!online) return;
    api('/api/' + c, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(item) }).catch(function () {});
  }
  function del(c, id) {
    if (!online) return;
    api('/api/' + c + '?id=' + encodeURIComponent(id), { method: 'DELETE' }).catch(function () {});
  }
  function save(c, item) {
    var list = read(c).slice(), idx = -1;
    for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(item.id)) idx = i;
    if (idx > -1) list[idx] = Object.assign({}, list[idx], item);
    else { if (!item.id) item.id = 'x' + Date.now(); list.unshift(item); }
    write(c, list); push(c, item); return list;
  }
  function remove(c, id) {
    var list = read(c).filter(function (x) { return String(x.id) !== String(id); });
    write(c, list); del(c, id); return list;
  }
  function sync() {
    return api('/api/banners').then(function () {
      online = true;
      return Promise.all(COLS.map(function (c) {
        return api('/api/' + c).then(function (d) {
          var items = (d && d.items) || [];
          if (items.length) { cache[c] = items; write(c, items); }
          else { read(c).forEach(function (it) { push(c, it); }); }
          return items;
        }).catch(function () { return null; });
      }));
    }).then(function () { return true; }).catch(function () { online = false; return false; });
  }
  return { all: read, save: save, remove: remove, sync: sync, isOnline: function () { return online; }, COLS: COLS };
})();

var Auth = (function () {
  var SK = 'bunyan_session', GK = 'bunyan_guest';
  var state = { user: null, guest: false }, mode = 'register';
  function $(id) { return document.getElementById(id); }
  function load() {
    try {
      var raw = localStorage.getItem(SK);
      if (raw) { state.user = JSON.parse(raw); state.guest = false; return; }
      if (localStorage.getItem(GK) === '1') state.guest = true;
    } catch (e) {}
  }
  function saveSession(u) {
    state.user = { id: u.id, email: u.email, name: u.name || String(u.email).split('@')[0], avatar: u.avatar || '' };
    state.guest = false;
    try { localStorage.setItem(SK, JSON.stringify(state.user)); localStorage.removeItem(GK); } catch (e) {}
  }
  function showGate() { var g = $('authGate'); if (g) g.style.display = 'flex'; renderForm(); }
  function hideGate() { var g = $('authGate'); if (g) g.style.display = 'none'; }
  function renderForm() {
    var box = $('authForm'); if (!box) return;
    var isReg = mode === 'register';
    box.innerHTML =
      '<div style="display:flex;gap:8px;margin-bottom:14px">' +
      '<button class="chip' + (isReg ? ' on' : '') + '" style="flex:1" onclick="Auth.setMode(\'register\')">حساب جديد</button>' +
      '<button class="chip' + (!isReg ? ' on' : '') + '" style="flex:1" onclick="Auth.setMode(\'login\')">لدي حساب</button></div>' +
      (isReg ? '<label>الاسم</label><input id="auName" placeholder="اسمك"><div style="height:10px"></div>' : '') +
      '<label>البريد الإلكتروني</label><input id="auEmail" type="email" inputmode="email" placeholder="you@example.com">' +
      '<div style="height:10px"></div>' +
      '<label>كلمة السر</label><input id="auPass" type="password" placeholder="••••••">' +
      '<div style="height:14px"></div>' +
      '<button class="btn" onclick="Auth.submit()">' + (isReg ? 'إنشاء الحساب' : 'دخول') + '</button>' +
      '<div class="msg" id="auMsg"></div><div style="height:6px"></div>' +
      '<button class="btn ghost" onclick="Auth.guest()">👁 المشاهدة كزائر</button>';
  }
  function setMode(m) { mode = m; renderForm(); }
  function showForm(m) {
    mode = m || 'register';
    var f = $('authForm'); if (f) f.style.display = 'block';
    renderForm();
    var e = $('auEmail'); if (e) setTimeout(function () { e.focus(); }, 120);
  }
  function submit() {
    var email = ($('auEmail') ? $('auEmail').value : '').trim().toLowerCase();
    var pass = ($('auPass') ? $('auPass').value : '');
    var name = ($('auName') ? $('auName').value.trim() : '');
    var msg = $('auMsg');
    function fail(t) { if (msg) { msg.textContent = t; msg.className = 'msg err'; } }
    if (!email || email.indexOf('@') === -1) return fail('اكتب بريدًا إلكترونيًا صحيحًا');
    if (pass.length < 4) return fail('كلمة السر 4 أحرف على الأقل');
    if (msg) { msg.textContent = 'جارٍ المعالجة…'; msg.className = 'msg info'; }
    fetch('/api/auth/' + (mode === 'register' ? 'register' : 'login'), {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: email, pass: pass, name: name })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (res.ok && res.d && res.d.ok && res.d.user) {
          saveSession(res.d.user); hideGate();
          if (window.App) { App.onAuthChange(); App.go('home'); }
        } else fail((res.d && res.d.error) || 'تعذّر إتمام العملية');
      }).catch(function () { fail('تعذّر الاتصال بالخادم'); });
  }
  function guest() {
    state.user = null; state.guest = true;
    try { localStorage.setItem(GK, '1'); localStorage.removeItem(SK); } catch (e) {}
    hideGate(); if (window.App) App.onAuthChange();
  }
  function logout() {
    try { fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }); } catch (e) {}
    state.user = null; state.guest = false;
    try { localStorage.removeItem(SK); localStorage.removeItem(GK); } catch (e) {}
    if (window.App) App.onAuthChange();
    showGate();
  }
  function isUser() { return !!state.user; }
  function requireUser() {
    if (isUser()) return true;
    alert('هذه الميزة للمستخدمين المسجّلين.\nسجّل بالبريد الإلكتروني أولًا.');
    showGate(); showForm('register'); return false;
  }
  function displayName() { return state.user ? (state.user.name || state.user.email) : 'زائر'; }
  function init() {
    load();
    if (state.user || state.guest) { hideGate(); return; }
    hideGate();
    fetch('/api/auth/me', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok && d.user) { saveSession(d.user); hideGate(); if (window.App) App.onAuthChange(); }
        else showGate();
      }).catch(function () { showGate(); });
  }
  return { init: init, showGate: showGate, hideGate: hideGate, showForm: showForm, setMode: setMode,
    submit: submit, guest: guest, logout: logout, isUser: isUser, requireUser: requireUser,
    displayName: displayName, state: state };
})();

var Geo = (function () {
  var CITIES = {
    talabya: { name: 'تل أبيض', lat: 36.71, lng: 38.95, currency: 'TRY', symbol: '₺', rate: 32, decimals: 0 },
    raqqa: { name: 'الرقة', lat: 35.95, lng: 39.01, currency: 'SYP', symbol: 'ل.س', rate: 13000, decimals: 0 },
    aleppo: { name: 'حلب', lat: 36.2, lng: 37.16, currency: 'SYP', symbol: 'ل.س', rate: 13000, decimals: 0 },
    damascus: { name: 'دمشق', lat: 33.51, lng: 36.29, currency: 'SYP', symbol: 'ل.س', rate: 13000, decimals: 0 }
  };
  var state = { lat: null, lng: null, city: null, cityName: '', currency: 'USD', symbol: '$', rate: 1, decimals: 2, granted: false };
  var listeners = [];
  function onChange(fn) { listeners.push(fn); }
  function emit() { for (var i = 0; i < listeners.length; i++) { try { listeners[i](); } catch (e) {} } }
  function distanceKm(lat, lng) {
    if (state.lat == null || lat == null) return null;
    var R = 6371, dLat = (lat - state.lat) * Math.PI / 180, dLng = (lng - state.lng) * Math.PI / 180;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(state.lat * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  function distanceText(lat, lng) {
    var d = distanceKm(lat, lng);
    if (d == null) return '';
    if (d < 1) return 'على بعد ' + Math.round(d * 1000) + ' م منك';
    return 'على بعد ' + d.toFixed(1) + ' كم منك';
  }
  function price(usd) {
    var v = Number(usd || 0) * state.rate, s;
    try { s = v.toLocaleString('ar', { minimumFractionDigits: state.decimals, maximumFractionDigits: state.decimals }); }
    catch (e) { s = v.toFixed(state.decimals); }
    return s + ' ' + state.symbol;
  }
  function setCity(k) {
    var c = CITIES[k]; if (!c) return;
    state.city = k; state.cityName = c.name; state.currency = c.currency;
    state.symbol = c.symbol; state.rate = c.rate; state.decimals = c.decimals;
    if (state.lat == null) { state.lat = c.lat; state.lng = c.lng; }
    try { localStorage.setItem('bunyan_city', k); } catch (e) {}
    emit();
  }
  function refresh() {
    var t = document.getElementById('locText');
    if (t) t.textContent = 'جارٍ تحديد موقعك…';
    if (!navigator.geolocation) { fallback(); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      state.lat = pos.coords.latitude; state.lng = pos.coords.longitude;
      state.granted = true; state.cityName = 'موقعك الحالي';
      var best = null, bestD = Infinity;
      for (var k in CITIES) { var d = distanceKm(CITIES[k].lat, CITIES[k].lng); if (d != null && d < bestD) { bestD = d; best = k; } }
      if (best && bestD < 200) {
        var c = CITIES[best];
        state.city = best; state.cityName = c.name; state.currency = c.currency;
        state.symbol = c.symbol; state.rate = c.rate; state.decimals = c.decimals;
      }
      emit();
    }, function () { fallback(); }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
  }
  function fallback() {
    state.granted = false;
    var saved = null; try { saved = localStorage.getItem('bunyan_city'); } catch (e) {}
    if (saved && CITIES[saved]) { setCity(saved); return; }
    state.cityName = 'اختر مدينتك'; emit();
  }
  function init() {
    var saved = null; try { saved = localStorage.getItem('bunyan_city'); } catch (e) {}
    if (saved && CITIES[saved]) setCity(saved);
    refresh();
  }
  function label() {
    if (state.granted) return 'موقعك الحالي — ' + state.cityName;
    if (state.city) return state.cityName;
    return 'اختر مدينتك';
  }
  return { CITIES: CITIES, state: state, init: init, refresh: refresh, setCity: setCity,
    distanceKm: distanceKm, distanceText: distanceText, price: price, label: label, onChange: onChange };
})();

var I18n = (function () {
  var D = {
    ar: { home: 'الرئيسية', market: 'السوق', photos: 'صور اليوم', trends: 'ترندات', cart: 'السلة',
      shops: 'المحلات', craftsmen: 'الحرفيون', nearShops: 'محلات قريبة منك',
      search: 'ابحث في الأقسام والحرفيين والمنتجات والخدمات…', settings: 'الإعدادات',
      profile: 'حسابي', orders: 'الطلبات', nearby: 'الأماكن القريبة', admin: 'لوحة المدير' },
    en: { home: 'Home', market: 'Market', photos: 'Photos', trends: 'Trends', cart: 'Cart',
      shops: 'Shops', craftsmen: 'Craftsmen', nearShops: 'Shops near you',
      search: 'Search sections, craftsmen, products and services…', settings: 'Settings',
      profile: 'My account', orders: 'Orders', nearby: 'Nearby places', admin: 'Admin panel' }
  };
  var lang = 'ar';
  function t(k) { var d = D[lang] || D.ar; return d[k] || D.ar[k] || k; }
  function apply() {
    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute('data-i18n'));
    var q = document.getElementById('q');
    if (q) q.setAttribute('placeholder', t('search'));
    var sl = document.getElementById('setLang');
    if (sl) sl.textContent = (lang === 'ar' ? 'العربية' : 'English');
  }
  function set(l) {
    lang = (l === 'en' ? 'en' : 'ar');
    try { localStorage.setItem('bunyan_lang', lang); } catch (e) {}
    document.documentElement.lang = lang;
    document.documentElement.dir = (lang === 'ar' ? 'rtl' : 'ltr');
    var b = document.getElementById('langBtn');
    if (b) b.textContent = (lang === 'ar' ? 'EN' : 'ع');
    apply();
  }
  function init() {
    var l = null; try { l = localStorage.getItem('bunyan_lang'); } catch (e) {}
    set(l || 'ar');
  }
  return { t: t, set: set, init: init, get: function () { return lang; }, toggle: function () { set(lang === 'ar' ? 'en' : 'ar'); } };
})();

var Cart = (function () {
  var K = 'bunyan_cart';
  function list() { try { return JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) { return []; } }
  function save(l) { try { localStorage.setItem(K, JSON.stringify(l)); } catch (e) {} updateBadge(); }
  function add(it) {
    var l = list(), found = null;
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(it.id)) found = l[i];
    if (found) found.qty = Number(found.qty || 1) + 1;
    else l.push({ id: it.id, title: it.title || it.name || 'منتج', price: Number(it.price || 0),
      image: it.image || (it.images && it.images[0]) || '', emoji: it.emoji || '🛍️', qty: 1 });
    save(l);
  }
  function setQty(id, q) {
    var l = list();
    for (var i = 0; i < l.length; i++) {
      if (String(l[i].id) === String(id)) { if (q <= 0) { l.splice(i, 1); } else { l[i].qty = q; } break; }
    }
    save(l);
  }
  function remove(id) { save(list().filter(function (x) { return String(x.id) !== String(id); })); }
  function clear() { save([]); }
  function count() { var l = list(), n = 0; l.forEach(function (x) { n += Number(x.qty || 1); }); return n; }
  function total() { var l = list(), s = 0; l.forEach(function (x) { s += Number(x.price || 0) * Number(x.qty || 1); }); return s; }
  function updateBadge() {
    var b = document.getElementById('cartBadge'); if (!b) return;
    var n = count();
    b.textContent = n;
    b.style.display = n ? 'grid' : 'none';
  }
  return { list: list, add: add, setQty: setQty, remove: remove, clear: clear, count: count, total: total, updateBadge: updateBadge };
})();

var MapView = (function () {
  var map = null, layer = null, me = null, filter = 'all';
  var hmap = null, hlayer = null, hme = null, hfs = false;
  var FILTERS = [
    { id: 'all', label: 'الكل', emoji: '✦' },
    { id: 'restaurant', label: 'مطاعم', emoji: '🍽️' },
    { id: 'shop', label: 'محلات', emoji: '🏪' },
    { id: 'craftsman', label: 'حرفيين', emoji: '👷' },
    { id: 'pharmacy', label: 'صيدليات', emoji: '💊' },
    { id: 'other', label: 'أخرى', emoji: '✦' }
  ];
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function stars(r) { var n = Math.round(Number(r || 0)), s = ''; for (var i = 1; i <= 5; i++) s += (i <= n ? '★' : '☆'); return s; }
  function pinIcon(e) { return L.divIcon({ className: '', html: '<div class="pin-pink">' + e + '</div>', iconSize: [26, 26], iconAnchor: [13, 26] }); }
  function meIcon() { return L.divIcon({ className: '', html: '<div style="width:16px;height:16px;border-radius:50%;background:#2b7fff;border:3px solid #fff;box-shadow:0 0 0 6px #2b7fff33"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }); }
  function ensure() {
    if (map) { setTimeout(function () { map.invalidateSize(); }, 120); return true; }
    if (typeof L === 'undefined') {
      var el = document.getElementById('map');
      if (el) el.innerHTML = '<div class="empty">تعذّر تحميل الخريطة — تحقق من الاتصال</div>';
      return false;
    }
    var lat = Geo.state.lat || 36.2, lng = Geo.state.lng || 37.16;
    map = L.map('map').setView([lat, lng], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
    layer = L.layerGroup().addTo(map);
    setTimeout(function () { map.invalidateSize(); }, 150);
    return true;
  }
  function places() {
    var out = [];
    Store.all('shops').forEach(function (s) {
      var t = s.category === 'pharmacy' ? 'pharmacy' : s.category === 'restaurant' ? 'restaurant' : s.category === 'other' ? 'other' : 'shop';
      out.push({ type: t, id: s.id, name: s.name, emoji: s.emoji || '🏪', lat: s.lat, lng: s.lng, rating: s.rating, ratingCount: s.ratingCount, kind: 'shop' });
    });
    Store.all('craftsmen').forEach(function (c) {
      out.push({ type: 'craftsman', id: c.id, name: c.name, emoji: c.emoji || '👷', lat: c.lat, lng: c.lng, rating: c.rating, ratingCount: c.ratingCount, kind: 'craftsman' });
    });
    return out;
  }
  function draw() {
    if (!ensure()) return;
    layer.clearLayers();
    if (Geo.state.lat != null) {
      if (me) map.removeLayer(me);
      me = L.marker([Geo.state.lat, Geo.state.lng], { icon: meIcon(), zIndexOffset: 1000 }).addTo(map).bindPopup('<b>موقعك الحالي</b>');
    }
    var list = places().filter(function (p) { return filter === 'all' || p.type === filter; });
    list.forEach(function (p) {
      if (p.lat == null) return;
      L.marker([p.lat, p.lng], { icon: pinIcon(p.emoji) }).addTo(layer).bindPopup(
        '<b>' + esc(p.name) + '</b><br><span style="color:#D98A85">' + stars(p.rating) + '</span> <small>(' + (p.ratingCount || 0) + ')</small><br>' +
        '<small>' + esc(Geo.distanceText(p.lat, p.lng)) + '</small><br>' +
        '<a href="https://www.google.com/maps/dir/?api=1&destination=' + p.lat + ',' + p.lng + '" target="_blank" rel="noopener" style="color:#D98A85;font-weight:800">الوصول ↗</a>'
      );
    });
    renderList(list);
  }
  function renderList(list) {
    var el = document.getElementById('nearbyList'); if (!el) return;
    if (!list.length) { el.innerHTML = '<div class="empty">لا توجد أماكن في هذا التصنيف</div>'; return; }
    list.sort(function (a, b) {
      var da = Geo.distanceKm(a.lat, a.lng), db = Geo.distanceKm(b.lat, b.lng);
      if (da == null) da = 9999; if (db == null) db = 9999; return da - db;
    });
    var h = '';
    list.forEach(function (p) {
      h += '<div class="market-item" onclick="App.openPlace(\'' + p.kind + '\',\'' + p.id + '\')">' +
        '<div class="imgbox sm">' + p.emoji + '</div>' +
        '<div class="info"><div class="t">' + esc(p.name) + '</div>' +
        '<div class="m"><span class="stars">' + stars(p.rating) + '</span> (' + (p.ratingCount || 0) + ')</div>' +
        '<div class="m">' + esc(Geo.distanceText(p.lat, p.lng)) + '</div>' +
        '<div style="margin-top:6px"><a class="btn sm" href="https://www.google.com/maps/dir/?api=1&destination=' + p.lat + ',' + p.lng + '" target="_blank" rel="noopener" onclick="event.stopPropagation()">الوصول</a></div>' +
        '</div></div>';
    });
    el.innerHTML = h;
  }
  function setFilter(id) { filter = id; draw(); }
  function renderFilters() {
    var el = document.getElementById('nearbyFilters'); if (!el) return;
    var h = '';
    FILTERS.forEach(function (f) {
      h += '<button class="chip' + (filter === f.id ? ' on' : '') + '" onclick="MapView.setFilter(\'' + f.id + '\')">' + f.emoji + ' ' + f.label + '</button>';
    });
    el.innerHTML = h;
  }
  function show() { renderFilters(); setTimeout(function () { ensure(); draw(); }, 60); }
  function ensureHome() {
    if (hmap) { setTimeout(function () { hmap.invalidateSize(); }, 120); return true; }
    if (typeof L === 'undefined') return false;
    var el = document.getElementById('homeMap'); if (!el) return false;
    var lat = Geo.state.lat || 36.2, lng = Geo.state.lng || 37.16;
    hmap = L.map('homeMap', { zoomControl: false, attributionControl: false, scrollWheelZoom: false }).setView([lat, lng], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(hmap);
    hlayer = L.layerGroup().addTo(hmap);
    setTimeout(function () { hmap.invalidateSize(); }, 150);
    return true;
  }
  function drawHome() {
    if (!ensureHome()) return;
    hlayer.clearLayers();
    if (Geo.state.lat != null) {
      if (hme) hmap.removeLayer(hme);
      hme = L.marker([Geo.state.lat, Geo.state.lng], { icon: meIcon(), zIndexOffset: 1000 }).addTo(hmap);
    }
    var list = places().filter(function (p) { return p.lat != null; });
    list.sort(function (a, b) {
      var da = Geo.distanceKm(a.lat, a.lng), db = Geo.distanceKm(b.lat, b.lng);
      if (da == null) da = 9999; if (db == null) db = 9999; return da - db;
    });
    list.slice(0, 25).forEach(function (p) {
      L.marker([p.lat, p.lng], { icon: pinIcon(p.emoji) }).addTo(hlayer)
        .bindPopup('<b>' + esc(p.name) + '</b><br><small>' + esc(Geo.distanceText(p.lat, p.lng)) + '</small>');
    });
    if (Geo.state.lat != null) hmap.setView([Geo.state.lat, Geo.state.lng], 13);
    else if (list.length) hmap.fitBounds(list.map(function (p) { return [p.lat, p.lng]; }), { padding: [24, 24], maxZoom: 13 });
    setTimeout(function () { if (hmap) hmap.invalidateSize(); }, 200);
  }
  function toggleHomeFs() {
    var wrap = document.getElementById('homeMapWrap'), btn = document.getElementById('homeMapBtn');
    if (!wrap) return;
    hfs = !hfs;
    wrap.classList.toggle('fs', hfs);
    document.body.classList.toggle('map-open', hfs);
    if (btn) { btn.textContent = hfs ? '✕' : '⛶'; btn.title = hfs ? 'تصغير' : 'ملء الشاشة'; }
    ensureHome();
    setTimeout(function () { if (hmap) hmap.invalidateSize(); }, 60);
    setTimeout(function () { if (hmap) hmap.invalidateSize(); }, 350);
    if (hfs) { try { history.pushState({ homeMapFs: true }, ''); } catch (e) {} }
  }
  window.addEventListener('popstate', function () { if (hfs) toggleHomeFs(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hfs) toggleHomeFs(); });
  return { show: show, draw: draw, setFilter: setFilter, renderFilters: renderFilters, drawHome: drawHome, toggleHomeFs: toggleHomeFs, ensureHome: ensureHome };
})();
