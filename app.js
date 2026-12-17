var App = (function () {
  var current = 'home', shopFilter = 'all', marketFilter = 'all';
  var editOrderId = null, reviewStars = 0, rateStars = 0;
  var picked = { craft: [], ad: [] };
  var craftAvatar = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function stars(r) { var n = Math.round(Number(r || 0)), s = ''; for (var i = 1; i <= 5; i++) s += (i <= n ? '★' : '☆'); return s; }
  function setMsg(id, t, k) { var el = $(id); if (!el) return; el.textContent = t || ''; el.className = 'msg' + (k ? ' ' + k : ''); }
  function sortDist(list) {
    return list.slice().sort(function (a, b) {
      var da = Geo.distanceKm(a.lat, a.lng), db = Geo.distanceKm(b.lat, b.lng);
      if (da == null) da = 99999; if (db == null) db = 99999; return da - db;
    });
  }
  function thumb(item, cls) {
    var c = 'imgbox' + (cls ? ' ' + cls : '');
    var src = (item && item.image) || (item && item.images && item.images[0]);
    if (src) return '<div class="' + c + '"><img src="' + src + '" alt="" loading="lazy"></div>';
    return '<div class="' + c + '">' + ((item && item.emoji) || '📦') + '</div>';
  }
  function allImages(item) {
    if (!item) return [];
    if (item.images && item.images.length) return item.images;
    if (item.image) return [item.image];
    return [];
  }
  function imageStrip(item) {
    var imgs = allImages(item); if (!imgs.length) return '';
    return '<div class="img-strip">' + imgs.map(function (u) { return '<img src="' + u + '" alt="">'; }).join('') + '</div>';
  }
  function avgFor(type, id) {
    var list = Store.all('reviews').filter(function (r) { return r.targetType === type && String(r.targetId) === String(id); });
    if (!list.length) return { avg: 0, count: 0 };
    var sum = 0; list.forEach(function (r) { sum += Number(r.stars || 0); });
    return { avg: +(sum / list.length).toFixed(1), count: list.length };
  }
  function rateBox(type, id) {
    var a = avgFor(type, id);
    return '<div class="rate-box"><div class="rt">قيّم هذا العنصر (1–5 نجوم)</div>' +
      '<div class="rate-stars" id="rateStars">' +
      [1, 2, 3, 4, 5].map(function (n) { return '<span onclick="App.setRateStars(' + n + ')">★</span>'; }).join('') +
      '</div>' +
      '<div class="rate-avg">' + (a.count ? ('متوسط التقييم ' + a.avg.toFixed(1) + ' / 5 — ' + a.count + ' تقييم') : 'لا يوجد تقييم بعد') + '</div>' +
      '<div style="height:8px"></div>' +
      '<button class="btn sm" onclick="App.submitRate(\'' + type + '\',\'' + id + '\')">إرسال التقييم</button>' +
      '<div class="msg" id="rateMsg"></div></div>';
  }

  function go(v) {
    current = v;
    var views = document.querySelectorAll('.view');
    for (var i = 0; i < views.length; i++) views[i].classList.remove('active');
    var el = $('view-' + v); if (el) el.classList.add('active');
    var btns = document.querySelectorAll('.bottomnav button');
    for (var j = 0; j < btns.length; j++) btns[j].classList.toggle('on', btns[j].getAttribute('data-tab') === v);
    closeSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (v === 'nearby') MapView.show();
    if (v === 'home') setTimeout(function () { MapView.drawHome(); }, 80);
    if (v === 'orders') renderOrders();
    if (v === 'settings') renderSettings();
    if (v === 'profile') renderProfile();
    if (v === 'cart') renderCart();
    if (v === 'photos') renderPhotos();
    if (v === 'trends') renderTrends();
    if (v === 'admin' && window.Admin) Admin.render();
  }

  function cityLabel() { return Geo.label() + (Store.isOnline() ? ' · ☁ متصل' : ' · 📱 محلي'); }

  function openSidebar() {
    $('sidebar').classList.add('on'); $('shade').classList.add('on');
    $('sbName').textContent = Auth.displayName();
    $('sbCity').textContent = cityLabel();
    renderSidebarSections();
  }
  function closeSidebar() { $('sidebar').classList.remove('on'); $('shade').classList.remove('on'); }

  function toggleLang() { I18n.toggle(); renderSettings(); }

  function contact() {
    closeSidebar();
    var s = null;
    Store.all('settings').forEach(function (x) { if (String(x.id) === 'site') s = x; });
    s = s || {};
    var msg = 'تواصل معنا — بنيان\n';
    if (s.phone) msg += '\n📞 ' + s.phone;
    if (s.whatsapp) msg += '\n💬 واتساب: ' + s.whatsapp;
    if (s.email) msg += '\n✉️ ' + s.email;
    if (s.address) msg += '\n📍 ' + s.address;
    if (!s.phone && !s.whatsapp && !s.email) msg += '\nلم يضف المدير بيانات تواصل بعد.';
    alert(msg);
    if (s.whatsapp) {
      var w = String(s.whatsapp).replace(/[^0-9]/g, '');
      if (w) window.open('https://wa.me/' + w, '_blank');
    }
  }

  function logout() { closeSidebar(); Auth.logout(); }

  function onAuthChange() {
    $('sbName').textContent = Auth.displayName();
    $('sbCity').textContent = cityLabel();
    renderAvatar();
    if (current === 'profile') renderProfile();
  }

  function buildSlides() {
    var manual = Store.all('banners').filter(function (b) { return !b.hidden; });
    var auto = [];
    var SRC = [['shops', 'shop', 'محل'], ['craftsmen', 'craft', 'حرفي'], ['market', 'item', 'إعلان']];
    SRC.forEach(function (p) {
      Store.all(p[0]).forEach(function (it) {
        if (it.approved === false) return;
        var img = it.image || (it.images && it.images[0]);
        if (!img) return;
        auto.push({
          id: 'auto:' + p[0] + ':' + it.id, image: img,
          title: it.name || it.title || '', sub: it.job || it.categoryLabel || p[2],
          emoji: it.emoji || '🛍️', link: p[1] + ':' + it.id,
          rating: Number(it.rating || 0), ratingCount: Number(it.ratingCount || 0)
        });
      });
    });
    auto.sort(function (a, b) {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.ratingCount - a.ratingCount;
    });
    var list = manual.concat(auto.slice(0, 8));
    return list.length ? list : [{ id: 'b0', title: 'بنيان', sub: 'كل ما تحتاجه في مكان واحد', emoji: '🏗️', link: 'home' }];
  }

  function renderSlider() {
    var track = $('sliderTrack'); if (!track) return;
    var list = buildSlides();
    var h = '';
    function one(b) {
      var bg = b.image ? 'background-image:url(' + b.image + ')' : 'background:linear-gradient(135deg,#F2B6B2,#D98A85)';
      return '<div class="slide' + (b.image ? ' has-img' : '') + '" onclick="App.bannerClick(\'' + esc(b.link || 'home') + '\')" style="' + bg + '">' +
        '<span class="b-emoji">' + (b.emoji || '🛍️') + '</span>' +
        '<div><div class="b-title">' + esc(b.title) + '</div><div class="b-sub">' + esc(b.sub || '') + '</div></div></div>';
    }
    list.forEach(function (b) { h += one(b); });
    list.forEach(function (b) { h += one(b); });
    track.innerHTML = h;
    track.style.animationDuration = Math.max(18, list.length * 6) + 's';
  }

  function bannerClick(l) {
    var s = String(l || 'home'), p = s.split(':');
    if (p[0] === 'craft' && p[1]) return openCraft(p[1]);
    if (p[0] === 'shop' && p[1]) return openShop(p[1]);
    if (p[0] === 'item' && p[1]) return openMarketItem(p[1]);
    if (s === 'shops' || s === 'craftsmen' || s === 'market' || s === 'photos' || s === 'trends' || s === 'cart') return go(s);
    return go('home');
  }

  function secList() {
    return Store.all('sections').slice().sort(function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); });
  }

  function renderStories() {
    var el = $('stories'); if (!el) return;
    var list = secList();
    if (!list.length) { el.innerHTML = ''; return; }
    var h = '';
    list.forEach(function (s) {
      var a = avgFor('section', s.id);
      var img = s.image ? '<img src="' + s.image + '" alt="">' : (s.emoji || '📑');
      h += '<button class="story" onclick="App.openSection(\'' + s.id + '\')">' +
        '<span class="ring"><span class="in">' + img + '</span></span>' +
        '<span class="nm">' + esc(s.title) + '</span>' +
        (a.count ? '<span class="rt">★ ' + a.avg.toFixed(1) + '</span>' : '') + '</button>';
    });
    el.innerHTML = h;
  }

  function renderSidebarSections() {
    var el = $('sbSections'); if (!el) return;
    var list = secList();
    if (!list.length) { el.innerHTML = ''; return; }
    var h = '<div class="ttl">الأقسام</div>';
    list.forEach(function (s) {
      var img = s.image ? '<img src="' + s.image + '" alt="">' : (s.emoji || '📑');
      h += '<button class="sb-sec" onclick="App.openSection(\'' + s.id + '\')">' +
        '<span class="sc-img">' + img + '</span><span class="nm">' + esc(s.title) + '</span></button>';
    });
    el.innerHTML = h;
  }

  function shopCard(s) {
    return '<div class="shop-card" onclick="App.openShop(\'' + s.id + '\')">' + thumb(s) +
      '<div class="body"><div class="name">' + esc(s.name) + '</div>' +
      '<div class="meta"><span class="stars">' + stars(s.rating) + '</span> (' + (s.ratingCount || 0) + ')</div>' +
      '<div class="meta">' + esc(Geo.distanceText(s.lat, s.lng)) + '</div>' +
      '<div class="fee">توصيل ' + Geo.price(s.deliveryFee || 0) + '</div></div></div>';
  }

  function marketCard(m) {
    return '<div class="market-item" onclick="App.openMarketItem(\'' + m.id + '\')">' +
      '<button class="addcart" onclick="event.stopPropagation();App.addToCart(\'' + m.id + '\')" title="أضف إلى السلة">+</button>' +
      thumb(m, 'sm') +
      '<div class="info"><div class="t">' + esc(m.title) + '</div>' +
      '<div class="m">' + esc(m.location || Geo.distanceText(m.lat, m.lng)) + '</div>' +
      '<div class="p">' + Geo.price(m.price) + '</div></div></div>';
  }

  function isLiked(id) {
    try { return (JSON.parse(localStorage.getItem('bunyan_likes') || '[]')).indexOf(String(id)) !== -1; } catch (e) { return false; }
  }

  function photoCard(g) {
    var liked = isLiked(g.id);
    return '<div class="gallery-item">' + thumb(g) +
      '<div class="cap">' + esc(g.title) + '</div>' +
      '<div class="acts">' +
      '<button onclick="App.downloadPhoto(\'' + g.id + '\')">⬇ تنزيل</button>' +
      '<button onclick="App.sharePhoto(\'' + g.id + '\')">↗ مشاركة</button>' +
      '<button class="' + (liked ? 'liked' : '') + '" onclick="App.likePhoto(\'' + g.id + '\',this)">♥</button>' +
      '</div></div>';
  }

  function renderHome() {
    var crafts = Store.all('craftsmen').slice(0, 10), ch = '';
    if (!crafts.length) ch = '<div class="empty">لا يوجد حرفيون بعد</div>';
    crafts.forEach(function (c) {
      ch += '<div class="craft-circle" onclick="App.openCraft(\'' + c.id + '\')">' +
        '<div class="avatar">' + (c.image ? '<img src="' + c.image + '" alt="">' : (c.emoji || '👷')) + '</div>' +
        '<div class="cname">' + esc(c.name) + '</div><div class="cjob">' + esc(c.job || '') + '</div>' +
        '<div class="crate"><span class="stars">' + stars(c.rating) + '</span></div></div>';
    });
    $('homeCrafts').innerHTML = ch;
    var shops = sortDist(Store.all('shops').filter(function (s) { return s.approved !== false; })).slice(0, 4);
    $('homeShops').innerHTML = shops.length ? shops.map(shopCard).join('') : '<div class="empty" style="grid-column:1/-1">لا توجد محلات بعد</div>';
    var ph = Store.all('photos').slice(0, 4);
    $('homePhotos').innerHTML = ph.length ? ph.map(photoCard).join('') : '<div class="empty" style="grid-column:1/-1">لا توجد صور بعد</div>';
    var mk = sortDist(Store.all('market').filter(function (m) { return m.approved !== false; })).slice(0, 3);
    $('homeMarket').innerHTML = mk.length ? mk.map(marketCard).join('') : '<div class="empty">لا توجد إعلانات بعد</div>';
  }

  function renderShops() {
    var cats = [
      { id: 'all', label: 'الكل' }, { id: 'furniture', label: 'أثاث وديكور' },
      { id: 'materials', label: 'مواد بناء' }, { id: 'restaurant', label: 'مطاعم' },
      { id: 'pharmacy', label: 'صيدليات' }, { id: 'shop', label: 'محلات عامة' }, { id: 'other', label: 'أخرى' }
    ];
    var fh = '';
    cats.forEach(function (c) { fh += '<button class="chip' + (shopFilter === c.id ? ' on' : '') + '" onclick="App.setShopFilter(\'' + c.id + '\')">' + c.label + '</button>'; });
    $('shopFilters').innerHTML = fh;
    var list = sortDist(Store.all('shops').filter(function (s) {
      return s.approved !== false && (shopFilter === 'all' || s.category === shopFilter);
    }));
    $('shopsCount').textContent = list.length + ' محل';
    $('shopsGrid').innerHTML = list.length ? list.map(shopCard).join('') : '<div class="empty" style="grid-column:1/-1">لا توجد محلات في هذا التصنيف</div>';
  }

  function setShopFilter(id) { shopFilter = id; renderShops(); }

  function renderCraftsmen() {
    var list = Store.all('craftsmen');
    $('craftsCount').textContent = list.length + ' حرفي';
    var h = '';
    if (!list.length) h = '<div class="empty">لا يوجد حرفيون بعد</div>';
    list.forEach(function (c) {
      h += '<div class="craft-circle" onclick="App.openCraft(\'' + c.id + '\')">' +
        '<div class="avatar">' + (c.image ? '<img src="' + c.image + '" alt="">' : (c.emoji || '👷')) + '</div>' +
        '<div class="cname">' + esc(c.name) + '</div><div class="cjob">' + esc(c.job || '') + '</div>' +
        '<div class="crate"><span class="stars">' + stars(c.rating) + '</span> ' + Number(c.rating || 0).toFixed(1) + '</div>' +
        '<div class="cjob">(' + (c.ratingCount || 0) + ' تقييم)</div></div>';
    });
    $('craftsRow').innerHTML = h;
  }

  function renderMarket() {
    var cats = [
      { id: 'all', label: 'الكل' }, { id: 'furniture', label: 'أثاث' },
      { id: 'electronics', label: 'إلكترونيات' }, { id: 'appliances', label: 'أجهزة' },
      { id: 'sports', label: 'رياضة' }, { id: 'services', label: 'خدمات' }, { id: 'other', label: 'أخرى' }
    ];
    var fh = '';
    cats.forEach(function (c) { fh += '<button class="chip' + (marketFilter === c.id ? ' on' : '') + '" onclick="App.setMarketFilter(\'' + c.id + '\')">' + c.label + '</button>'; });
    $('marketFilters').innerHTML = fh;
    var list = sortDist(Store.all('market').filter(function (m) {
      return m.approved !== false && (marketFilter === 'all' || m.category === marketFilter);
    }));
    $('marketCount').textContent = list.length + ' إعلان';
    $('marketList').innerHTML = list.length ? list.map(marketCard).join('') : '<div class="empty">لا توجد إعلانات مطابقة</div>';
  }

  function setMarketFilter(id) { marketFilter = id; renderMarket(); }

  function renderPhotos() {
    var list = Store.all('photos');
    $('photosCount').textContent = list.length + ' صورة';
    $('photosGrid').innerHTML = list.length ? list.map(photoCard).join('') : '<div class="empty" style="grid-column:1/-1">لا توجد صور بعد</div>';
  }

  function renderTrends() {
    var el = $('trendsBody'); if (!el) return;
    function block(title, items, openFn) {
      if (!items.length) return '';
      var h = '<div class="section-head"><h2>' + title + '</h2></div>';
      items.forEach(function (it) {
        h += '<div class="market-item" onclick="' + openFn(it) + '">' + thumb(it, 'sm') +
          '<div class="info"><div class="t">' + esc(it.name || it.title) + '</div>' +
          '<div class="m"><span class="stars">' + stars(it.rating) + '</span> ' + Number(it.rating || 0).toFixed(1) + ' (' + (it.ratingCount || 0) + ')</div>' +
          '<div class="p">' + (it.price != null ? Geo.price(it.price) : '') + '</div></div></div>';
      });
      return h;
    }
    function top(col) {
      return Store.all(col).slice().sort(function (a, b) {
        var ra = Number(a.rating || 0), rb = Number(b.rating || 0);
        if (rb !== ra) return rb - ra;
        return Number(b.ratingCount || 0) - Number(a.ratingCount || 0);
      }).slice(0, 5);
    }
    var h = '';
    h += block('🔥 أعلى الحرفيين تقييمًا', top('craftsmen'), function (x) { return 'App.openCraft(\'' + x.id + '\')'; });
    h += block('🏪 أعلى المحلات تقييمًا', top('shops'), function (x) { return 'App.openShop(\'' + x.id + '\')'; });
    h += block('🛍️ الأكثر رواجًا في السوق', top('market'), function (x) { return 'App.openMarketItem(\'' + x.id + '\')'; });
    el.innerHTML = h || '<div class="empty">لا توجد بيانات بعد</div>';
  }

  function addToCart(id) {
    var it = null;
    Store.all('market').forEach(function (x) { if (String(x.id) === String(id)) it = x; });
    if (!it) return;
    Cart.add(it);
    renderCart();
    var b = $('cartBadge');
    if (b) { b.style.transform = 'scale(1.4)'; setTimeout(function () { b.style.transform = ''; }, 180); }
  }

  function renderCart() {
    var el = $('cartBody'); if (!el) return;
    var list = Cart.list();
    $('cartCount').textContent = list.length + ' عنصر';
    Cart.updateBadge();
    if (!list.length) {
      el.innerHTML = '<div class="empty">السلة فارغة — أضف منتجات من السوق بضغطة «+» على الصورة</div>' +
        '<button class="btn" onclick="App.go(\'market\')">تصفّح السوق</button>';
      return;
    }
    var h = '';
    list.forEach(function (x) {
      h += '<div class="cart-row">' +
        (x.image ? '<div class="imgbox"><img src="' + x.image + '" alt=""></div>' : '<div class="imgbox">' + (x.emoji || '🛍️') + '</div>') +
        '<div class="info"><div class="t">' + esc(x.title) + '</div><div class="p">' + Geo.price(x.price) + '</div></div>' +
        '<div class="qty"><button onclick="App.cartDec(\'' + x.id + '\')">−</button><b>' + (x.qty || 1) + '</b>' +
        '<button onclick="App.cartInc(\'' + x.id + '\')">+</button></div>' +
        '<button class="btn sm ghost" onclick="App.cartRemove(\'' + x.id + '\')">×</button></div>';
    });
    h += '<div class="card"><div class="kv"><span>المجموع</span><b>' + Geo.price(Cart.total()) + '</b></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn" onclick="App.cartCheckout()">إتمام الطلب</button>' +
      '<button class="btn ghost" style="margin-top:8px" onclick="App.cartClear()">إفراغ السلة</button></div>';
    el.innerHTML = h;
  }

  function cartInc(id) {
    var l = Cart.list();
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) { Cart.setQty(id, Number(l[i].qty || 1) + 1); break; }
    renderCart();
  }
  function cartDec(id) {
    var l = Cart.list();
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) { Cart.setQty(id, Number(l[i].qty || 1) - 1); break; }
    renderCart();
  }
  function cartRemove(id) { Cart.remove(id); renderCart(); }
  function cartClear() { if (!confirm('إفراغ السلة؟')) return; Cart.clear(); renderCart(); }

  function cartCheckout() {
    var list = Cart.list();
    if (!list.length) return;
    var details = list.map(function (x) { return x.title + ' ×' + (x.qty || 1); }).join(' / ');
    var order = {
      id: 'o' + Date.now(), name: Auth.displayName(), phone: '',
      details: details, amount: Cart.total(),
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      notes: 'طلب من السلة'
    };
    Store.save('orders', order);
    Cart.clear();
    renderCart();
    renderOrders();
    alert('✓ تم إرسال طلبك — المجموع ' + Geo.price(order.amount));
    go('orders');
  }

  function openShop(id) {
    var s = null; Store.all('shops').forEach(function (x) { if (String(x.id) === String(id)) s = x; });
    if (!s) return;
    var reviews = Store.all('reviews').filter(function (r) { return r.targetType === 'shop' && String(r.targetId) === String(id); });
    var hero = allImages(s).length ? imageStrip(s) : '<div class="card" style="padding:0;overflow:hidden">' + thumb(s, 'lg') + '</div>';
    var h = hero + '<div class="card">' +
      '<h2 style="margin:0 0 6px;font-size:18px">' + esc(s.name) + '</h2>' +
      '<div style="font-size:12px;color:var(--muted)"><span class="stars">' + stars(s.rating) + '</span> ' + Number(s.rating || 0).toFixed(1) + ' (' + (s.ratingCount || 0) + ' تقييم)</div>' +
      '<p style="font-size:13px;line-height:1.8;color:#444;margin:12px 0">' + esc(s.description || '') + '</p>' +
      '<div class="kv"><span>المسافة</span><b>' + esc(Geo.distanceText(s.lat, s.lng)) + '</b></div>' +
      '<div class="kv"><span>سعر التوصيل</span><b>' + Geo.price(s.deliveryFee || 0) + '</b></div>' +
      '<div class="kv"><span>أوقات العمل</span><b>' + esc(s.hours || '—') + '</b></div>' +
      '<div class="kv"><span>الهاتف</span><b>' + esc(s.phone || '—') + '</b></div>' +
      '<div style="height:12px"></div>' +
      '<div class="btn-row"><a class="btn" href="tel:' + esc(s.phone || '') + '">📞 اتصال</a>' +
      '<a class="btn ghost" href="https://wa.me/' + esc(s.whatsapp || '') + '" target="_blank" rel="noopener">واتساب</a></div>' +
      '<a class="btn soft" style="margin-top:10px" href="https://www.google.com/maps/dir/?api=1&destination=' + s.lat + ',' + s.lng + '" target="_blank" rel="noopener">📍 الوصول</a>' +
      '</div><div class="card"><h3 style="margin:0 0 10px;font-size:15px">التقييمات</h3>' +
      reviewForm('shop', s.id) + (reviews.length ? reviews.map(reviewRow).join('') : '<div class="empty">لا توجد تعليقات بعد</div>') +
      '</div><button class="btn ghost" onclick="App.go(\'shops\')">‹ رجوع للمحلات</button>';
    $('shopDetail').innerHTML = h; go('shop');
  }

  function openCraft(id) {
    var c = null; Store.all('craftsmen').forEach(function (x) { if (String(x.id) === String(id)) c = x; });
    if (!c) return;
    var reviews = Store.all('reviews').filter(function (r) { return r.targetType === 'craftsman' && String(r.targetId) === String(id); });
    var mine = owns(c);
    var h = imageStrip(c) + '<div class="card" style="text-align:center">' +
      '<div class="avatar" style="width:110px;height:110px;border-radius:50%;margin:0 auto 12px;display:grid;place-items:center;font-size:46px;color:#fff;background:linear-gradient(135deg,#F2B6B2,#D98A85);border:4px solid var(--pink-light);overflow:hidden">' +
      (c.image ? '<img src="' + c.image + '" alt="" style="width:100%;height:100%;object-fit:cover">' : (c.emoji || '👷')) + '</div>' +
      '<h2 style="margin:0;font-size:18px">' + esc(c.name) + '</h2>' +
      '<div style="color:var(--muted);font-size:13px;margin-top:4px">' + esc(c.job || '') + '</div>' +
      '<div style="margin-top:8px"><span class="stars" style="font-size:16px">' + stars(c.rating) + '</span></div>' +
      '<div style="font-size:12px;color:var(--muted);margin-top:4px">' + Number(c.rating || 0).toFixed(1) + ' من 5 — ' + (c.ratingCount || 0) + ' تقييم</div>' +
      (mine ? '<div class="btn-row" style="margin-top:12px">' +
        '<button class="btn sm soft" onclick="App.changeCraftAvatar(\'' + c.id + '\')">📷 تغيير صورة البروفايل</button>' +
        '<button class="btn sm soft" onclick="App.addCraftPhotos(\'' + c.id + '\')">➕ إضافة صور</button></div>' : '') +
      '</div>' +
      '<div class="card"><div class="kv"><span>السعر / يبدأ من</span><b>' + (c.price ? Geo.price(c.price) : 'حسب الاتفاق') + '</b></div>' +
      '<div class="kv"><span>العنوان</span><b>' + esc(c.address || '—') + '</b></div>' +
      '<div class="kv"><span>المسافة</span><b>' + esc(Geo.distanceText(c.lat, c.lng)) + '</b></div>' +
      '<div class="kv"><span>الهاتف</span><b>' + esc(c.phone || '—') + '</b></div>' +
      '<p style="font-size:13px;line-height:1.8;color:#444;margin:12px 0 0">' + esc(c.description || '') + '</p></div>' +
      '<div class="btn-row" style="margin-bottom:14px">' +
      '<a class="btn" href="tel:' + esc(c.phone || '') + '">📞 اتصال</a>' +
      '<a class="btn ghost" href="https://wa.me/' + esc(c.whatsapp || '') + '" target="_blank" rel="noopener">واتساب</a></div>' +
      '<button class="btn" style="margin-bottom:14px" onclick="App.go(\'orders\')">🛒 اطلب الآن</button>' +
      '<div class="card"><h3 style="margin:0 0 10px;font-size:15px">التقييمات</h3>' +
      reviewForm('craftsman', c.id) + (reviews.length ? reviews.map(reviewRow).join('') : '<div class="empty">لا توجد تعليقات بعد</div>') +
      '</div><button class="btn ghost" onclick="App.go(\'craftsmen\')">‹ رجوع للحرفيين</button>';
    $('craftDetail').innerHTML = h; go('craft');
  }

  function openMarketItem(id) {
    var m = null; Store.all('market').forEach(function (x) { if (String(x.id) === String(id)) m = x; });
    if (!m) return;
    var a = avgFor('market', m.id);
    var hero = allImages(m).length ? imageStrip(m) : '<div class="card" style="padding:0;overflow:hidden">' + thumb(m, 'lg') + '</div>';
    var h = hero + '<div class="card">' +
      '<h2 style="margin:0 0 8px;font-size:17px">' + esc(m.title) + '</h2>' +
      '<div style="font-size:20px;font-weight:900;color:var(--pink);margin-bottom:8px">' + Geo.price(m.price) + '</div>' +
      (a.count ? '<div style="font-size:12px;color:var(--muted)"><span class="stars">' + stars(a.avg) + '</span> ' + a.avg.toFixed(1) + ' (' + a.count + ' تقييم)</div>' : '<div style="font-size:12px;color:var(--muted)">لا يوجد تقييم بعد</div>') +
      '<div class="kv"><span>البائع</span><b>' + esc(m.seller || '—') + '</b></div>' +
      '<div class="kv"><span>الهاتف</span><b>' + esc(m.phone || '—') + '</b></div>' +
      '<div class="kv"><span>الموقع</span><b>' + esc(m.location || '—') + '</b></div>' +
      '<div class="kv"><span>المسافة</span><b>' + esc(Geo.distanceText(m.lat, m.lng)) + '</b></div>' +
      '<div style="height:12px"></div>' +
      '<button class="btn" onclick="App.addToCart(\'' + m.id + '\')">🛒 أضف إلى السلة</button>' +
      '<div class="btn-row" style="margin-top:10px"><a class="btn ghost" href="tel:' + esc(m.phone || '') + '">📞 اتصال</a>' +
      '<a class="btn ghost" href="https://wa.me/' + esc((m.whatsapp || m.phone || '').replace(/[^0-9]/g, '')) + '" target="_blank" rel="noopener">واتساب</a></div>' +
      '</div>' +
      '<div class="card">' + rateBox('market', m.id) + '</div>' +
      '<button class="btn ghost" onclick="App.go(\'market\')">‹ رجوع للسوق</button>';
    $('adDetail').innerHTML = h; go('ad');
  }

  function openSection(id) {
    var s = null; Store.all('sections').forEach(function (x) { if (String(x.id) === String(id)) s = x; });
    if (!s) return;
    if (s.link && s.link !== 'section') { go(s.link); return; }
    var a = avgFor('section', s.id);
    var h = '<div class="card" style="padding:0;overflow:hidden">' +
      (s.image ? '<img src="' + s.image + '" alt="" style="width:100%;max-height:240px;object-fit:cover">' : '<div class="imgbox lg">' + (s.emoji || '📑') + '</div>') +
      '</div><div class="card"><h2 style="margin:0 0 8px;font-size:18px">' + esc(s.title) + '</h2>' +
      (a.count ? '<div style="font-size:12px;color:var(--muted);margin-bottom:8px"><span class="stars">' + stars(a.avg) + '</span> ' + a.avg.toFixed(1) + ' (' + a.count + ' تقييم)</div>' : '') +
      '<p style="font-size:13px;line-height:1.9;color:#444;margin:0">' + esc(s.sub || s.description || '') + '</p></div>' +
      '<div class="card">' + rateBox('section', s.id) + '</div>' +
      '<button class="btn ghost" onclick="App.go(\'home\')">‹ رجوع</button>';
    $('sectionDetail').innerHTML = h; go('section');
  }

  function openPhoto(id) { downloadPhoto(id); }

  function openPlace(kind, id) { if (kind === 'craftsman') openCraft(id); else openShop(id); }

  function search(q) {
    q = (q || '').trim().toLowerCase();
    if (!q) { if (current === 'search') go('home'); return; }
    function m(s) { return String(s || '').toLowerCase().indexOf(q) !== -1; }
    var res = { sections: [], craftsmen: [], shops: [], market: [], photos: [] };
    Store.all('sections').forEach(function (s) { if (m(s.title) || m(s.sub)) res.sections.push(s); });
    Store.all('craftsmen').forEach(function (c) { if (m(c.name) || m(c.job) || m(c.description)) res.craftsmen.push(c); });
    Store.all('shops').forEach(function (s) { if (m(s.name) || m(s.description) || m(s.categoryLabel)) res.shops.push(s); });
    Store.all('market').forEach(function (x) { if (m(x.title) || m(x.categoryLabel)) res.market.push(x); });
    Store.all('photos').forEach(function (p) { if (m(p.title)) res.photos.push(p); });
    renderSearch(res, q);
    if (current !== 'search') go('search');
  }

  function renderSearch(res, q) {
    var el = $('searchResults'); if (!el) return;
    var total = res.sections.length + res.craftsmen.length + res.shops.length + res.market.length + res.photos.length;
    if (!total) { el.innerHTML = '<div class="empty">لا نتائج لـ «' + esc(q) + '»</div>'; return; }
    var h = '<div class="section-head"><h2>نتائج البحث</h2><span class="badge">' + total + '</span></div>';
    if (res.sections.length) {
      h += '<div class="search-group"><h3>الأقسام</h3>';
      res.sections.forEach(function (s) {
        h += '<div class="market-item" onclick="App.openSection(\'' + s.id + '\')">' + thumb(s, 'sm') +
          '<div class="info"><div class="t">' + esc(s.title) + '</div><div class="m">' + esc(s.sub || '') + '</div></div></div>';
      });
      h += '</div>';
    }
    if (res.craftsmen.length) {
      h += '<div class="search-group"><h3>الحرفيون</h3>';
      res.craftsmen.forEach(function (c) {
        h += '<div class="market-item" onclick="App.openCraft(\'' + c.id + '\')">' + thumb(c, 'sm') +
          '<div class="info"><div class="t">' + esc(c.name) + '</div><div class="m">' + esc(c.job || '') + ' · <span class="stars">' + stars(c.rating) + '</span></div></div></div>';
      });
      h += '</div>';
    }
    if (res.shops.length) {
      h += '<div class="search-group"><h3>المحلات والخدمات</h3>';
      res.shops.forEach(function (s) {
        h += '<div class="market-item" onclick="App.openShop(\'' + s.id + '\')">' + thumb(s, 'sm') +
          '<div class="info"><div class="t">' + esc(s.name) + '</div><div class="m">' + esc(Geo.distanceText(s.lat, s.lng)) + '</div></div></div>';
      });
      h += '</div>';
    }
    if (res.market.length) {
      h += '<div class="search-group"><h3>السوق</h3>';
      res.market.forEach(function (x) { h += marketCard(x); });
      h += '</div>';
    }
    if (res.photos.length) {
      h += '<div class="search-group"><h3>صور اليوم</h3><div class="gallery-grid">';
      res.photos.forEach(function (p) { h += photoCard(p); });
      h += '</div></div>';
    }
    el.innerHTML = h;
  }

  function clearSearch() { var q = $('q'); if (q) q.value = ''; if (current === 'search') go('home'); }

  function compress(file, maxW, q) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onerror = function () { reject(new Error('تعذّر قراءة الملف')); };
      r.onload = function (e) {
        var img = new Image();
        img.onerror = function () { reject(new Error('ملف الصورة غير صالح')); };
        img.onload = function () {
          if (img.width <= maxW && file.size < 400 * 1024) { resolve(e.target.result); return; }
          var s = Math.min(1, maxW / img.width), w = Math.round(img.width * s), h = Math.round(img.height * s);
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', q || 0.9));
        };
        img.src = e.target.result;
      };
      r.readAsDataURL(file);
    });
  }

  function pickImages(key, input) {
    if (!Auth.requireUser()) { input.value = ''; return; }
    var files = Array.prototype.slice.call(input.files || []);
    if (!files.length) return;
    var msgId = key === 'craft' ? 'cfMsg' : 'adMsg';
    setMsg(msgId, 'جارٍ معالجة ' + files.length + ' صورة…', 'info');
    Promise.all(files.map(function (f) { return compress(f, 2000, 0.9); })).then(function (urls) {
      picked[key] = picked[key].concat(urls);
      renderPrev(key); input.value = '';
      setMsg(msgId, '✓ ' + picked[key].length + ' صورة جاهزة', 'ok');
    }).catch(function (e) { setMsg(msgId, 'فشل: ' + e.message, 'err'); });
  }

  function renderPrev(key) {
    var box = $(key === 'craft' ? 'cfPrev' : 'adPrev'); if (!box) return;
    var list = picked[key] || [];
    if (!list.length) { box.innerHTML = ''; box.style.display = 'none'; return; }
    var h = '';
    list.forEach(function (u, i) {
      h += '<div class="pv"><img src="' + u + '" alt=""><button onclick="App.removeImage(\'' + key + '\',' + i + ')">×</button></div>';
    });
    box.innerHTML = h; box.style.display = 'grid';
  }

  function removeImage(key, i) { picked[key].splice(i, 1); renderPrev(key); }

  function pickCraftAvatar(input) {
    if (!Auth.requireUser()) { input.value = ''; return; }
    var f = input && input.files && input.files[0]; if (!f) return;
    if (!/^image\//i.test(f.type || '')) { setMsg('cfMsg', 'يرجى اختيار ملف صورة', 'err'); input.value = ''; return; }
    compress(f, 600, 0.85).then(function (url) {
      craftAvatar = url;
      var box = $('cfAvatarPrev');
      if (box) { box.innerHTML = '<div class="pv"><img src="' + url + '"><button onclick="App.clearCraftAvatar()">×</button></div>'; box.style.display = 'grid'; }
      input.value = '';
      setMsg('cfMsg', '✓ صورة البروفايل جاهزة', 'ok');
    }).catch(function (e) { setMsg('cfMsg', 'فشل: ' + e.message, 'err'); input.value = ''; });
  }

  function clearCraftAvatar() {
    craftAvatar = null;
    var box = $('cfAvatarPrev'); if (box) { box.innerHTML = ''; box.style.display = 'none'; }
  }

  function changeCraftAvatar(id) {
    var rec = null; Store.all('craftsmen').forEach(function (x) { if (String(x.id) === String(id)) rec = x; });
    if (!rec) return;
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      compress(f, 600, 0.85).then(function (url) {
        rec.avatar = url; rec.image = url;
        Store.save('craftsmen', rec);
        openCraft(id); renderCraftsmen(); renderHome(); renderSlider();
      }).catch(function (e) { alert('فشل: ' + e.message); });
    };
    inp.click();
  }

  function addCraftPhotos(id) {
    var rec = null; Store.all('craftsmen').forEach(function (x) { if (String(x.id) === String(id)) rec = x; });
    if (!rec) return;
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
    inp.onchange = function () {
      var files = Array.prototype.slice.call(inp.files || []);
      if (!files.length) return;
      Promise.all(files.map(function (f) { return compress(f, 1600, 0.88); })).then(function (urls) {
        rec.images = (rec.images || []).concat(urls);
        if (!rec.image) rec.image = urls[0];
        Store.save('craftsmen', rec);
        openCraft(id); renderCraftsmen(); renderHome();
      }).catch(function (e) { alert('فشل: ' + e.message); });
    };
    inp.click();
  }

  function addCraftsman() {
    if (!Auth.requireUser()) return;
    var name = $('cfName').value.trim();
    var jobSel = $('cfJob').value;
    var job = jobSel === 'other' ? (($('cfJobOther').value.trim()) || 'أخرى') : jobSel;
    var phone = $('cfPhone').value.trim(), addr = $('cfAddress').value.trim(), desc = $('cfDesc').value.trim();
    var priceVal = $('cfPrice') ? $('cfPrice').value.trim() : '';
    if (!name) { setMsg('cfMsg', 'اكتب اسم الحرفي', 'err'); return; }
    var imgs = picked.craft.slice();
    var item = {
      id: 'c' + Date.now(), name: name, job: job, phone: phone, whatsapp: phone,
      address: addr, description: desc, price: priceVal ? Number(priceVal) : null,
      emoji: '👷', rating: 0, ratingCount: 0, lat: Geo.state.lat, lng: Geo.state.lng,
      works: [], owner: Auth.state.user.email, images: imgs
    };
    if (craftAvatar) item.image = craftAvatar;
    else if (imgs.length) item.image = imgs[0];
    Store.save('craftsmen', item);
    $('cfName').value = ''; $('cfPhone').value = ''; $('cfAddress').value = ''; $('cfDesc').value = '';
    if ($('cfPrice')) $('cfPrice').value = '';
    $('cfJob').value = 'نجار'; $('cfJobOther').value = ''; $('cfJobOther').style.display = 'none';
    picked.craft = []; renderPrev('craft'); clearCraftAvatar();
    setMsg('cfMsg', '✓ تم إضافة الحرفي', 'ok');
    renderCraftsmen(); renderHome(); renderSlider();
  }

  function addUserAd() {
    if (!Auth.requireUser()) return;
    var title = $('adTitle').value.trim();
    if (!title) { setMsg('adMsg', 'اكتب عنوان الإعلان', 'err'); return; }
    var sel = $('adCat'), cat = sel.value;
    var catLabel = cat === 'other' ? (($('adCatOther').value.trim()) || 'أخرى') : sel.options[sel.selectedIndex].text;
    var imgs = picked.ad.slice();
    var item = {
      id: 'm' + Date.now(), title: title, category: cat, categoryLabel: catLabel,
      price: Number($('adPrice').value || 0), seller: Auth.displayName(),
      phone: $('adPhone').value.trim(), location: $('adLoc') ? $('adLoc').value.trim() : '',
      emoji: '🛍️', lat: Geo.state.lat, lng: Geo.state.lng, approved: true,
      owner: Auth.state.user.email, images: imgs
    };
    if (imgs.length) item.image = imgs[0];
    Store.save('market', item);
    $('adTitle').value = ''; $('adPrice').value = ''; $('adPhone').value = '';
    if ($('adLoc')) $('adLoc').value = '';
    $('adCatOther').value = ''; $('adCatOther').style.display = 'none';
    picked.ad = []; renderPrev('ad');
    setMsg('adMsg', '✓ تم نشر إعلانك', 'ok');
    renderMarket(); renderHome(); renderSlider();
  }

  function currentUserRec() {
    if (!Auth.isUser()) return null;
    var u = Auth.state.user || {}, email = String(u.email || '').toLowerCase(), found = null;
    Store.all('users').forEach(function (rec) {
      if (String(rec.id || '') === String(u.id || '') || String(rec.email || '').toLowerCase() === email) found = rec;
    });
    return found;
  }

  function renderAvatar() {
    var u = Auth.state.user || {};
    var av = u.avatar ? '<img src="' + u.avatar + '" alt="">' : esc(String(u.name || 'ب').charAt(0));
    var top = $('topAvatar'); if (top) top.innerHTML = av;
    var sb = $('sbAvatar'); if (sb) sb.innerHTML = av;
  }

  function pickAvatar(input) {
    if (!Auth.isUser()) { if (input) input.value = ''; return; }
    var f = input && input.files && input.files[0]; if (!f) return;
    if (!/^image\//i.test(f.type || '')) { setMsg('avMsg', 'يرجى اختيار ملف صورة', 'err'); input.value = ''; return; }
    setMsg('avMsg', 'جارٍ معالجة الصورة…', 'info');
    compress(f, 600, 0.9).then(function (url) {
      var rec = currentUserRec();
      if (!rec) throw new Error('لم يتم العثور على سجل حسابك');
      rec.avatar = url; Store.save('users', rec);
      Auth.state.user.avatar = url;
      try { localStorage.setItem('bunyan_session', JSON.stringify(Auth.state.user)); } catch (e) {}
      input.value = ''; renderProfile(); renderAvatar();
      setMsg('avMsg', '✓ تم تحديث صورتك', 'ok');
    }).catch(function (e) { setMsg('avMsg', 'فشل: ' + e.message, 'err'); });
  }

  function removeAvatar() {
    if (!Auth.isUser()) return;
    if (!confirm('حذف صورتك الشخصية؟')) return;
    var rec = currentUserRec();
    if (rec) { rec.avatar = ''; Store.save('users', rec); }
    Auth.state.user.avatar = '';
    try { localStorage.setItem('bunyan_session', JSON.stringify(Auth.state.user)); } catch (e) {}
    renderProfile(); renderAvatar();
  }

  function owns(item) {
    if (!Auth.isUser()) return false;
    return String(item.owner || '').toLowerCase() === String(Auth.state.user.email || '').toLowerCase();
  }

  function renderProfile() {
    var card = $('profileCard'); if (!card) return;
    if (!Auth.isUser()) {
      card.innerHTML = '<div class="empty" style="padding-bottom:10px">أنت تتصفح كزائر — سجّل بالبريد ليظهر هنا كل ما تنشره</div>' +
        '<button class="btn" onclick="Auth.showGate();Auth.showForm(\'register\')">📧 التسجيل بالبريد الإلكتروني</button>';
      $('myAdsList').innerHTML = ''; $('myCraftsList').innerHTML = '';
      $('myAdsCount').textContent = ''; $('myCraftsCount').textContent = '';
      return;
    }
    var u = Auth.state.user;
    var av = u.avatar ? '<img src="' + u.avatar + '" alt="">' : esc(String(u.name || 'م').charAt(0));
    card.innerHTML = '<div style="display:flex;gap:12px;align-items:center">' +
      '<div class="avatar-edit"><div class="av-circle">' + av + '</div>' +
      '<button class="cam" onclick="document.getElementById(\'avatarFile\').click()">📷</button></div>' +
      '<div style="min-width:0;flex:1"><b style="font-size:15px">' + esc(u.name) + '</b>' +
      '<div style="font-size:12px;color:var(--muted);overflow:hidden;text-overflow:ellipsis">' + esc(u.email) + '</div></div></div>' +
      '<input type="file" id="avatarFile" accept="image/*" style="display:none" onchange="App.pickAvatar(this)">' +
      '<div class="btn-row" style="margin-top:12px">' +
      '<button class="btn sm soft" onclick="document.getElementById(\'avatarFile\').click()">' + (u.avatar ? 'تغيير الصورة' : 'إضافة صورة شخصية') + '</button>' +
      (u.avatar ? '<button class="btn sm ghost" onclick="App.removeAvatar()">حذف الصورة</button>' : '') + '</div>' +
      '<div class="msg" id="avMsg"></div>';
    var email = String(u.email || '').toLowerCase();
    var ads = Store.all('market').filter(function (m) { return String(m.owner || '').toLowerCase() === email; });
    var crafts = Store.all('craftsmen').filter(function (c) { return String(c.owner || '').toLowerCase() === email; });
    $('myAdsCount').textContent = ads.length ? ads.length + ' إعلان' : '';
    $('myCraftsCount').textContent = crafts.length ? crafts.length + ' ملف' : '';
    $('myAdsList').innerHTML = ads.length ? ads.map(function (m) {
      return '<div class="market-item" style="cursor:default">' + thumb(m, 'sm') +
        '<div class="info"><div class="t">' + esc(m.title) + '</div><div class="p">' + Geo.price(m.price) + '</div></div>' +
        '<button class="btn sm ghost" onclick="App.deleteMyAd(\'' + m.id + '\')">حذف</button></div>';
    }).join('') : '<div class="empty">لا توجد إعلانات لك بعد</div>';
    $('myCraftsList').innerHTML = crafts.length ? crafts.map(function (c) {
      return '<div class="market-item" style="cursor:default">' + thumb(c, 'sm') +
        '<div class="info"><div class="t">' + esc(c.name) + '</div><div class="m">' + esc(c.job || '') + '</div></div>' +
        '<button class="btn sm soft" onclick="App.openCraft(\'' + c.id + '\')">فتح</button>' +
        '<button class="btn sm ghost" onclick="App.deleteMyCraft(\'' + c.id + '\')">حذف</button></div>';
    }).join('') : '<div class="empty">لم تضف ملف حرفي بعد</div>';
  }

  function deleteMyAd(id) {
    var it = null; Store.all('market').forEach(function (x) { if (String(x.id) === String(id)) it = x; });
    if (!it) return;
    if (!owns(it)) { alert('لا يمكنك حذف إعلان ليس لك'); return; }
    if (!confirm('حذف إعلانك؟')) return;
    Store.remove('market', id); renderProfile(); renderMarket(); renderHome(); renderSlider();
  }

  function deleteMyCraft(id) {
    var it = null; Store.all('craftsmen').forEach(function (x) { if (String(x.id) === String(id)) it = x; });
    if (!it) return;
    if (!owns(it)) { alert('لا يمكنك حذف ملف ليس لك'); return; }
    if (!confirm('حذف ملفك كحرفي؟')) return;
    Store.remove('craftsmen', id); renderProfile(); renderCraftsmen(); renderHome(); renderSlider();
  }

  function renderSettings() {
    $('setCurrency').textContent = Geo.state.currency + ' (' + Geo.state.symbol + ')';
    $('setLoc').textContent = Geo.label();
    $('setLang').textContent = (I18n.get() === 'ar' ? 'العربية' : 'English');
    if (Geo.state.city) $('setCity').value = Geo.state.city;
  }

  function renderOrders() {
    var list = Store.all('orders'), total = 0;
    list.forEach(function (o) { total += Number(o.amount || 0); });
    $('ordCount').textContent = list.length;
    $('ordSum').textContent = Geo.price(total);
    var h = '';
    if (!list.length) h = '<tr><td colspan="7" style="text-align:center;color:#999;padding:24px">لا توجد طلبات بعد</td></tr>';
    list.forEach(function (o) {
      h += '<tr><td>' + esc(o.name || '—') + '</td><td>' + esc(o.phone || '—') + '</td><td>' + esc(o.details || '—') + '</td>' +
        '<td style="font-weight:900;color:var(--pink)">' + Geo.price(o.amount) + '</td>' +
        '<td>' + esc(o.date || '') + '</td><td>' + esc(o.notes || '—') + '</td>' +
        '<td><button class="btn sm soft" onclick="App.editOrder(\'' + o.id + '\')">تعديل</button> ' +
        '<button class="btn sm ghost" onclick="App.deleteOrder(\'' + o.id + '\')">حذف</button></td></tr>';
    });
    $('ordersBody').innerHTML = h;
  }

  function saveOrder() {
    var data = {
      id: editOrderId, name: $('oName').value.trim(), phone: $('oPhone').value.trim(),
      details: $('oDetails').value.trim(), amount: $('oAmount').value.trim(), notes: $('oNotes').value.trim(),
      date: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };
    if (!data.name && !data.details) { setMsg('oMsg', 'اكتب الاسم أو التفاصيل', 'err'); return; }
    if (!data.id) data.id = 'o' + Date.now();
    Store.save('orders', data);
    resetOrder(); renderOrders(); setMsg('oMsg', '✓ تم الحفظ', 'ok');
  }

  function resetOrder() {
    editOrderId = null;
    $('oName').value = ''; $('oPhone').value = ''; $('oDetails').value = ''; $('oAmount').value = ''; $('oNotes').value = '';
    $('oSave').textContent = 'حفظ الطلب'; setMsg('oMsg', '', '');
  }

  function editOrder(id) {
    var o = null; Store.all('orders').forEach(function (x) { if (String(x.id) === String(id)) o = x; });
    if (!o) return;
    editOrderId = o.id;
    $('oName').value = o.name || ''; $('oPhone').value = o.phone || ''; $('oDetails').value = o.details || '';
    $('oAmount').value = o.amount || ''; $('oNotes').value = o.notes || '';
    $('oSave').textContent = 'تحديث الطلب';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteOrder(id) {
    if (!confirm('حذف هذا الطلب؟')) return;
    Store.remove('orders', id); renderOrders();
  }

  function reviewForm(type, id) {
    return '<div class="star-input" id="starInput">' +
      '<span onclick="App.setStars(1)">★</span><span onclick="App.setStars(2)">★</span>' +
      '<span onclick="App.setStars(3)">★</span><span onclick="App.setStars(4)">★</span>' +
      '<span onclick="App.setStars(5)">★</span></div>' +
      '<input id="revName" placeholder="اسمك" style="margin-bottom:8px">' +
      '<textarea id="revComment" placeholder="اكتب تعليقك…" style="min-height:60px"></textarea>' +
      '<div style="height:10px"></div>' +
      '<button class="btn sm" onclick="App.submitReview(\'' + type + '\',\'' + id + '\')">إرسال التقييم</button>' +
      '<div class="msg" id="revMsg"></div>';
  }

  function setStars(n) {
    var el = $('starInput'); if (!el) return;
    reviewStars = n;
    for (var i = 0; i < el.children.length; i++) el.children[i].className = (i < n ? 'on' : '');
  }

  function submitReview(type, id) {
    if (!reviewStars) { setMsg('revMsg', 'اختر عدد النجوم', 'err'); return; }
    var rev = {
      id: 'r' + Date.now(), targetType: type, targetId: id, stars: reviewStars,
      name: ($('revName') ? $('revName').value.trim() : '') || Auth.displayName(),
      comment: $('revComment') ? $('revComment').value.trim() : '',
      date: new Date().toISOString().slice(0, 10)
    };
    Store.save('reviews', rev);
    var col = type === 'shop' ? 'shops' : (type === 'craftsman' ? 'craftsmen' : null), item = null;
    if (col) {
      Store.all(col).forEach(function (x) { if (String(x.id) === String(id)) item = x; });
      if (item) {
        var all = Store.all('reviews').filter(function (r) { return r.targetType === type && String(r.targetId) === String(id); });
        var sum = 0; all.forEach(function (r) { sum += Number(r.stars || 0); });
        item.rating = all.length ? +(sum / all.length).toFixed(1) : 0;
        item.ratingCount = all.length;
        Store.save(col, item);
      }
    }
    reviewStars = 0;
    if (type === 'shop') openShop(id);
    else if (type === 'craftsman') openCraft(id);
    else openMarketItem(id);
  }

  function reviewRow(r) {
    return '<div class="review"><div class="who">' + esc(r.name) + ' <span class="stars">' + stars(r.stars) + '</span></div>' +
      (r.comment ? '<div class="txt">' + esc(r.comment) + '</div>' : '') +
      '<div class="when">' + esc(r.date || '') + '</div></div>';
  }

  function setRateStars(n) {
    rateStars = n;
    var el = $('rateStars'); if (!el) return;
    for (var i = 0; i < el.children.length; i++) el.children[i].className = (i < n ? 'on' : '');
  }

  function submitRate(type, id) {
    if (!rateStars) { setMsg('rateMsg', 'اختر عدد النجوم أولًا', 'err'); return; }
    var rev = {
      id: 'r' + Date.now(), targetType: type, targetId: id, stars: rateStars,
      name: Auth.displayName(), comment: '', date: new Date().toISOString().slice(0, 10)
    };
    Store.save('reviews', rev);
    rateStars = 0;
    if (type === 'section') openSection(id); else openMarketItem(id);
    renderStories(); renderSidebarSections();
  }

  function findPhoto(id) {
    var g = null;
    Store.all('photos').forEach(function (x) { if (String(x.id) === String(id)) g = x; });
    if (!g) Store.all('gallery').forEach(function (x) { if (String(x.id) === String(id)) g = x; });
    return g;
  }

  function downloadPhoto(id) {
    var g = findPhoto(id); if (!g) return;
    if (g.image) {
      var a = document.createElement('a');
      a.download = 'bunyan-' + id + '.jpg';
      a.href = g.image;
      a.target = '_blank';
      a.click();
      return;
    }
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1080;
    var ctx = c.getContext('2d');
    var grd = ctx.createLinearGradient(0, 0, 1080, 1080);
    grd.addColorStop(0, '#F2B6B2'); grd.addColorStop(1, '#D98A85');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 1080, 1080);
    ctx.font = '360px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(g.emoji || '🖼️', 540, 470);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 52px sans-serif';
    ctx.fillText(g.title || 'بنيان', 540, 830);
    var a3 = document.createElement('a');
    a3.download = 'bunyan-' + id + '.png'; a3.href = c.toDataURL('image/png'); a3.click();
  }

  function sharePhoto(id) {
    var g = findPhoto(id); if (!g) return;
    var text = (g.title || 'بنيان') + ' — BUNYAN';
    if (navigator.share) { navigator.share({ title: 'بنيان', text: text, url: location.href }).catch(function () {}); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(text + ' ' + location.href).then(function () { alert('تم نسخ الرابط'); }).catch(function () { alert(text); }); }
    else alert(text);
  }

  function likePhoto(id, btn) {
    var arr = []; try { arr = JSON.parse(localStorage.getItem('bunyan_likes') || '[]'); } catch (e) {}
    var i = arr.indexOf(String(id));
    if (i === -1) arr.push(String(id)); else arr.splice(i, 1);
    try { localStorage.setItem('bunyan_likes', JSON.stringify(arr)); } catch (e) {}
    if (btn) btn.className = (i === -1 ? 'liked' : '');
  }

  function renderAll() {
    renderSlider(); renderStories(); renderHome(); renderShops(); renderCraftsmen();
    renderMarket(); renderPhotos(); renderTrends(); renderOrders(); renderSidebarSections();
    renderCart();
  }

  function init() {
    Auth.init();
    I18n.init();
    Geo.onChange(function () {
      $('locText').textContent = Geo.label();
      renderHome(); renderShops(); renderMarket(); renderOrders(); renderCart();
      if (current === 'nearby') MapView.draw();
      if (current === 'settings') renderSettings();
      $('sbCity').textContent = cityLabel();
      MapView.drawHome();
    });
    renderAll();
    renderAvatar();
    Geo.init();
    MapView.drawHome();
    Cart.updateBadge();
    if (window.Admin) Admin.render();
    if (window.PWA) PWA.init();
    Store.sync().then(function (ok) {
      if (ok) { renderAll(); if (window.Admin) Admin.render(); MapView.drawHome(); }
      $('sbCity').textContent = cityLabel();
    });
  }

  return {
    init: init, go: go, openSidebar: openSidebar, closeSidebar: closeSidebar,
    toggleLang: toggleLang, contact: contact, logout: logout, onAuthChange: onAuthChange,
    bannerClick: bannerClick, setShopFilter: setShopFilter, setMarketFilter: setMarketFilter,
    openShop: openShop, openCraft: openCraft, openPlace: openPlace, openMarketItem: openMarketItem,
    openSection: openSection, openPhoto: openPhoto,
    search: search, clearSearch: clearSearch,
    addToCart: addToCart, cartInc: cartInc, cartDec: cartDec, cartRemove: cartRemove,
    cartClear: cartClear, cartCheckout: cartCheckout,
    addCraftsman: addCraftsman, addUserAd: addUserAd, pickImages: pickImages, removeImage: removeImage,
    pickCraftAvatar: pickCraftAvatar, clearCraftAvatar: clearCraftAvatar,
    changeCraftAvatar: changeCraftAvatar, addCraftPhotos: addCraftPhotos,
    pickAvatar: pickAvatar, removeAvatar: removeAvatar, renderAvatar: renderAvatar,
    saveOrder: saveOrder, resetOrder: resetOrder, editOrder: editOrder, deleteOrder: deleteOrder,
    setStars: setStars, submitReview: submitReview, setRateStars: setRateStars, submitRate: submitRate,
    downloadPhoto: downloadPhoto, sharePhoto: sharePhoto, likePhoto: likePhoto,
    deleteMyAd: deleteMyAd, deleteMyCraft: deleteMyCraft,
    renderHome: renderHome, renderShops: renderShops, renderCraftsmen: renderCraftsmen,
    renderMarket: renderMarket, renderPhotos: renderPhotos, renderTrends: renderTrends,
    renderCart: renderCart, renderOrders: renderOrders, renderProfile: renderProfile,
    renderSettings: renderSettings, renderStories: renderStories, renderSidebarSections: renderSidebarSections,
    renderSlider: renderSlider, renderAll: renderAll,
    esc: esc, stars: stars, thumb: thumb
  };
})();

var Admin = (function () {
  var PASS_KEY = 'bunyan_admin_pass', SESSION_KEY = 'bunyan_admin_session', DEFAULT_PASS = 'bunyan2026';
  var tab = 'overview', editId = null, editCol = null, imgValue = null;

  var F = {
    banners: [
      { k: 'title', l: 'العنوان' }, { k: 'sub', l: 'الوصف' }, { k: 'emoji', l: 'الرمز (إيموجي)' },
      { k: 'image', l: 'الصورة', t: 'img' },
      { k: 'link', l: 'ينقل إلى', t: 'sel', o: [['home', 'الرئيسية'], ['shops', 'المحلات'], ['craftsmen', 'الحرفيون'], ['market', 'السوق'], ['photos', 'صور اليوم'], ['trends', 'ترندات']] }
    ],
    sections: [
      { k: 'title', l: 'اسم القسم' }, { k: 'sub', l: 'الوصف' }, { k: 'emoji', l: 'أيقونة القسم' },
      { k: 'image', l: 'صورة القسم', t: 'img' }, { k: 'order', l: 'الترتيب', t: 'num' },
      { k: 'link', l: 'ينقل إلى', t: 'sel', o: [['section', 'صفحة القسم'], ['shops', 'المحلات'], ['craftsmen', 'الحرفيون'], ['market', 'السوق'], ['nearby', 'الأماكن القريبة'], ['photos', 'صور اليوم']] }
    ],
    craftsmen: [
      { k: 'name', l: 'الاسم' }, { k: 'job', l: 'المهنة' }, { k: 'phone', l: 'الهاتف' },
      { k: 'price', l: 'السعر / يبدأ من', t: 'num' }, { k: 'address', l: 'العنوان' },
      { k: 'description', l: 'الوصف', t: 'area' }, { k: 'image', l: 'صورة البروفايل', t: 'img' }
    ],
    shops: [
      { k: 'name', l: 'اسم المحل' },
      { k: 'category', l: 'التصنيف', t: 'sel', o: [['furniture', 'أثاث وديكور'], ['materials', 'مواد بناء'], ['restaurant', 'مطعم'], ['pharmacy', 'صيدلية'], ['shop', 'محل عام'], ['other', 'أخرى']] },
      { k: 'phone', l: 'الهاتف' }, { k: 'deliveryFee', l: 'سعر التوصيل', t: 'num' },
      { k: 'hours', l: 'أوقات العمل' }, { k: 'description', l: 'الوصف', t: 'area' },
      { k: 'image', l: 'الصورة', t: 'img' }
    ],
    market: [
      { k: 'title', l: 'عنوان الإعلان' }, { k: 'price', l: 'السعر', t: 'num' },
      { k: 'category', l: 'التصنيف', t: 'sel', o: [['furniture', 'أثاث'], ['electronics', 'إلكترونيات'], ['appliances', 'أجهزة'], ['sports', 'رياضة'], ['services', 'خدمات'], ['other', 'أخرى']] },
      { k: 'seller', l: 'البائع' }, { k: 'phone', l: 'الهاتف' }, { k: 'location', l: 'الموقع' },
      { k: 'image', l: 'الصورة', t: 'img' }
    ],
    photos: [{ k: 'title', l: 'العنوان' }, { k: 'emoji', l: 'الرمز' }, { k: 'image', l: 'الصورة', t: 'img' }],
    gallery: [{ k: 'title', l: 'العنوان' }, { k: 'emoji', l: 'الرمز' }, { k: 'image', l: 'الصورة', t: 'img' }],
    orders: [
      { k: 'name', l: 'الاسم' }, { k: 'phone', l: 'الهاتف' }, { k: 'details', l: 'التفاصيل', t: 'area' },
      { k: 'amount', l: 'المبلغ', t: 'num' }, { k: 'notes', l: 'ملاحظات' }
    ],
    settings: [
      { k: 'siteName', l: 'اسم الموقع' }, { k: 'tagline', l: 'الشعار' },
      { k: 'phone', l: 'هاتف التواصل' }, { k: 'whatsapp', l: 'واتساب' },
      { k: 'email', l: 'البريد الإلكتروني' }, { k: 'address', l: 'العنوان' }
    ]
  };

  var TABS = [
    { id: 'overview', label: '📊 نظرة عامة' },
    { id: 'banners', label: '🖼️ الشريط' },
    { id: 'sections', label: '📑 الأقسام' },
    { id: 'photos', label: '🌄 صور اليوم' },
    { id: 'gallery', label: '🎁 من المدير' },
    { id: 'shops', label: '🏪 المحلات' },
    { id: 'craftsmen', label: '👷 الحرفيون' },
    { id: 'market', label: '🛍️ السوق' },
    { id: 'orders', label: '🧾 الطلبات' },
    { id: 'settings', label: '⚙️ إعدادات الموقع' }
  ];

  function $(id) { return document.getElementById(id); }
  function esc(s) { return App.esc(s); }
  function pass() { try { return localStorage.getItem(PASS_KEY) || DEFAULT_PASS; } catch (e) { return DEFAULT_PASS; } }
  function isLogged() { try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) { return false; } }

  function login() {
    var v = $('adminPass') ? $('adminPass').value : '';
    if (v === pass()) {
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}
      if ($('adminPass')) $('adminPass').value = '';
      if ($('adminMsg')) { $('adminMsg').textContent = ''; $('adminMsg').className = 'msg'; }
      render();
    } else {
      if ($('adminMsg')) { $('adminMsg').textContent = 'كلمة السر غير صحيحة'; $('adminMsg').className = 'msg err'; }
    }
  }

  function logout() { try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {} render(); }

  function render() {
    var lb = $('adminLogin'), pn = $('adminPanel'); if (!lb || !pn) return;
    if (!isLogged()) { lb.style.display = 'block'; pn.style.display = 'none'; return; }
    lb.style.display = 'none'; pn.style.display = 'block';
    $('adShops').textContent = Store.all('shops').length;
    $('adCrafts').textContent = Store.all('craftsmen').length;
    $('adMarket').textContent = Store.all('market').length;
    $('adOrders').textContent = Store.all('orders').length;
    var th = '';
    TABS.forEach(function (t) { th += '<button class="chip' + (tab === t.id ? ' on' : '') + '" onclick="Admin.setTab(\'' + t.id + '\')">' + t.label + '</button>'; });
    $('adminTabs').innerHTML = th;
    renderBody();
  }

  function setTab(t) { tab = t; editId = null; editCol = null; imgValue = null; render(); }

  function renderBody() {
    var el = $('adminBody'); if (!el) return;
    if (tab === 'overview') { el.innerHTML = overviewUI(); return; }
    if (tab === 'settings') { el.innerHTML = settingsUI(); return; }
    el.innerHTML = listUI(tab);
  }

  function overviewUI() {
    var s = Store.all('settings').filter(function (x) { return String(x.id) === 'site'; })[0] || {};
    return '<div class="card"><h3 style="margin:0 0 10px;font-size:15px">ملخص الموقع</h3>' +
      '<div class="kv"><span>الأقسام</span><b>' + Store.all('sections').length + '</b></div>' +
      '<div class="kv"><span>صور اليوم</span><b>' + Store.all('photos').length + '</b></div>' +
      '<div class="kv"><span>الحرفيون</span><b>' + Store.all('craftsmen').length + '</b></div>' +
      '<div class="kv"><span>المحلات</span><b>' + Store.all('shops').length + '</b></div>' +
      '<div class="kv"><span>إعلانات السوق</span><b>' + Store.all('market').length + '</b></div>' +
      '<div class="kv"><span>الطلبات</span><b>' + Store.all('orders').length + '</b></div>' +
      '<div class="kv"><span>المستخدمون</span><b>' + Store.all('users').length + '</b></div>' +
      '<div class="kv"><span>اسم الموقع</span><b>' + esc(s.siteName || 'بنيان') + '</b></div>' +
      '</div>' +
      '<div class="card"><h3 style="margin:0 0 10px;font-size:15px">إجراءات سريعة</h3>' +
      '<button class="btn soft" onclick="Admin.setTab(\'sections\')">إدارة الأقسام والأيقونات</button>' +
      '<button class="btn soft" style="margin-top:8px" onclick="Admin.setTab(\'photos\')">إضافة صور اليوم</button>' +
      '<button class="btn soft" style="margin-top:8px" onclick="Admin.setTab(\'settings\')">إعدادات الموقع والتواصل</button>' +
      '</div>';
  }

  function settingsUI() {
    var s = Store.all('settings').filter(function (x) { return String(x.id) === 'site'; })[0] || { id: 'site' };
    var h = '<div class="card"><h3 style="margin:0 0 12px;font-size:15px">إعدادات الموقع</h3>';
    F.settings.forEach(function (f) {
      h += '<label>' + f.l + '</label><input id="f_' + f.k + '" value="' + esc(s[f.k] || '') + '"><div style="height:10px"></div>';
    });
    h += '<button class="btn" onclick="Admin.saveSettings()">حفظ الإعدادات</button><div class="msg" id="setMsg"></div></div>';
    return h;
  }

  function saveSettings() {
    var item = { id: 'site' };
    F.settings.forEach(function (f) { var el = $('f_' + f.k); if (el) item[f.k] = el.value.trim(); });
    Store.save('settings', item);
    var sn = $('siteName');
    if (sn && item.siteName) sn.innerHTML = esc(item.siteName) + '<small>BUNYAN</small>';
    var m = $('setMsg'); if (m) { m.textContent = '✓ تم الحفظ'; m.className = 'msg ok'; }
  }

  function listUI(col) {
    var list = Store.all(col).slice();
    if (col === 'sections') list.sort(function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); });
    var h = '<div class="card"><h3 style="margin:0 0 12px;font-size:15px">' + (editId ? 'تعديل عنصر' : 'إضافة عنصر جديد') + '</h3>' + form(col) + '</div>';
    h += '<div class="card"><h3 style="margin:0 0 10px;font-size:15px">العناصر (' + list.length + ')</h3>';
    if (!list.length) h += '<div class="empty">لا توجد عناصر بعد</div>';
    list.forEach(function (it) {
      var title = it.title || it.name || it.details || it.id;
      var sub = it.sub || it.job || it.categoryLabel || (it.price != null ? Geo.price(it.price) : '') || '';
      h += '<div class="market-item" style="cursor:default">' + App.thumb(it, 'sm') +
        '<div class="info"><div class="t">' + esc(title) + '</div><div class="m">' + esc(sub) + '</div></div>' +
        '<button class="btn sm soft" onclick="Admin.edit(\'' + col + '\',\'' + it.id + '\')">تعديل</button>' +
        '<button class="btn sm ghost" onclick="Admin.del(\'' + col + '\',\'' + it.id + '\')">حذف</button></div>';
    });
    return h + '</div>';
  }

  function form(col) {
    var f = F[col] || [];
    var item = null;
    if (editId) Store.all(col).forEach(function (x) { if (String(x.id) === String(editId)) item = x; });
    imgValue = item && item.image ? item.image : null;
    var h = '';
    f.forEach(function (x) {
      var v = item && item[x.k] != null ? item[x.k] : '';
      if (x.t === 'img') {
        h += '<label>' + x.l + '</label>' +
          '<div class="upload-box" onclick="Admin.pickImg()">' +
          '<span class="up-ic">' + (imgValue ? '🖼️' : '📷') + '</span>' +
          '<div style="font-weight:800;font-size:13px">' + (imgValue ? 'تغيير الصورة' : 'إضافة صورة بضغطة واحدة') + '</div>' +
          '<small>اضغط لاختيار صورة من جهازك</small></div>' +
          '<div id="imgPrev" class="pv-grid" style="' + (imgValue ? '' : 'display:none') + '">' +
          (imgValue ? '<div class="pv"><img src="' + imgValue + '"><button onclick="Admin.clearImg()">×</button></div>' : '') + '</div>';
      } else if (x.t === 'sel') {
        h += '<label>' + x.l + '</label><select id="f_' + x.k + '">';
        x.o.forEach(function (o) { h += '<option value="' + o[0] + '"' + (String(v) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; });
        h += '</select><div style="height:10px"></div>';
      } else if (x.t === 'area') {
        h += '<label>' + x.l + '</label><textarea id="f_' + x.k + '">' + esc(v) + '</textarea><div style="height:10px"></div>';
      } else {
        h += '<label>' + x.l + '</label><input id="f_' + x.k + '" type="' + (x.t === 'num' ? 'number' : 'text') + '" value="' + esc(v) + '"><div style="height:10px"></div>';
      }
    });
    h += '<button class="btn" onclick="Admin.save(\'' + col + '\')">' + (editId ? 'تحديث' : 'إضافة') + '</button>';
    if (editId) h += '<button class="btn ghost" style="margin-top:8px" onclick="Admin.cancel()">إلغاء التعديل</button>';
    h += '<div class="msg" id="adFormMsg"></div>';
    return h;
  }

  function pickImg() {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function (e) {
        var img = new Image();
        img.onload = function () {
          var maxW = 1600, s = Math.min(1, maxW / img.width);
          var w = Math.round(img.width * s), hh = Math.round(img.height * s);
          var c = document.createElement('canvas'); c.width = w; c.height = hh;
          c.getContext('2d').drawImage(img, 0, 0, w, hh);
          imgValue = c.toDataURL('image/jpeg', 0.88);
          var box = $('imgPrev');
          if (box) { box.innerHTML = '<div class="pv"><img src="' + imgValue + '"><button onclick="Admin.clearImg()">×</button></div>'; box.style.display = 'grid'; }
        };
        img.src = e.target.result;
      };
      r.readAsDataURL(f);
    };
    inp.click();
  }

  function clearImg() {
    imgValue = null;
    var box = $('imgPrev'); if (box) { box.innerHTML = ''; box.style.display = 'none'; }
  }

  function save(col) {
    var f = F[col] || [], item = { id: editId || (col.slice(0, 2) + Date.now()) };
    if (editId) Store.all(col).forEach(function (x) { if (String(x.id) === String(editId)) item = Object.assign({}, x); });
    f.forEach(function (x) {
      if (x.t === 'img') return;
      var el = $('f_' + x.k); if (!el) return;
      item[x.k] = (x.t === 'num') ? Number(el.value || 0) : el.value.trim();
    });
    if (imgValue) item.image = imgValue;
    if (col === 'sections' && !item.order) item.order = 99;
    if (col === 'craftsmen' && !item.emoji) item.emoji = '👷';
    if (col === 'shops' && !item.emoji) item.emoji = '🏪';
    if (col === 'market' && !item.emoji) item.emoji = '🛍️';
    if (col === 'photos' && !item.emoji) item.emoji = '🖼️';
    if (col === 'banners' && !item.emoji) item.emoji = '🛍️';
    if (col === 'shops' && item.lat == null) { item.lat = Geo.state.lat; item.lng = Geo.state.lng; }
    if (col === 'craftsmen' && item.lat == null) { item.lat = Geo.state.lat; item.lng = Geo.state.lng; }
    if (col === 'market' && item.lat == null) { item.lat = Geo.state.lat; item.lng = Geo.state.lng; }
    Store.save(col, item);
    editId = null; imgValue = null;
    render();
    App.renderAll();
    if (window.MapView) MapView.drawHome();
    alert('✓ تم الحفظ');
  }

  function edit(col, id) {
    editCol = col; editId = id; tab = col;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancel() { editId = null; editCol = null; imgValue = null; render(); }

  function del(col, id) {
    if (!confirm('حذف هذا العنصر؟')) return;
    Store.remove(col, id);
    render();
    App.renderAll();
    if (window.MapView) MapView.drawHome();
  }

  return {
    login: login, logout: logout, render: render, setTab: setTab,
    save: save, edit: edit, cancel: cancel, del: del,
    pickImg: pickImg, clearImg: clearImg, saveSettings: saveSettings
  };
})();

var PWA = (function () {
  var deferred = null;
  function init() {
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault(); deferred = e;
      if (document.getElementById('installBar')) return;
      var bar = document.createElement('div');
      bar.id = 'installBar'; bar.className = 'install-bar';
      bar.innerHTML = '<span style="flex:1">ثبّت تطبيق بنيان على هاتفك</span>' +
        '<button class="go" id="installGo">تثبيت</button>' +
        '<button class="no" id="installNo">×</button>';
      document.body.appendChild(bar);
      document.getElementById('installGo').onclick = function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; bar.remove(); });
      };
      document.getElementById('installNo').onclick = function () { bar.remove(); };
    });
    window.addEventListener('appinstalled', function () {
      var b = document.getElementById('installBar'); if (b) b.remove();
    });
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js').catch(function () {});
      });
    }
  }
  function install() {
    if (deferred) { deferred.prompt(); return; }
    alert('لتثبيت التطبيق:\n\n• أندرويد (Chrome): القائمة ⋮ ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».\n• آيفون (Safari): زر المشاركة ← «إضافة إلى الشاشة الرئيسية».');
  }
  return { init: init, install: install };
})();

document.addEventListener('DOMContentLoaded', function () { App.init(); });
