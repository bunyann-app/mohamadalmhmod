// ===== BUNYAN — التخزين + الجلسات + صورة الحرفي + الشريط العلوي + الثيم + الأيقونة =====
// يوضع في جذر مجلد النشر (بجانب index.html) ويُرفع مع: npx wrangler pages deploy .
// يتطلب ربط KV باسم DATA (انظر wrangler.toml)

const COLS = ['banners', 'shops', 'craftsmen', 'market', 'gallery', 'orders', 'reviews', 'users', 'sections'];
const SESSION_COOKIE = 'bunyan_sid';
const SESSION_TTL = 31536000; // سنة واحدة

// ===== 1) جلسات دخول على الخادم =====
const AUTH_PATCH = `
(function(){
  if(!window.Auth||window.__bunyanAuthFix) return;
  window.__bunyanAuthFix=true;
  var origInit=Auth.init, origSubmit=Auth.submit, origLogout=Auth.logout;
  function applyUser(u){
    Auth.state.user=u; Auth.state.guest=false;
    try{localStorage.setItem('bunyan_session',JSON.stringify(u));localStorage.removeItem('bunyan_guest');}catch(e){}
    try{
      var list=Store.all('users')||[], found=null;
      list.forEach(function(x){ if(String(x.id)===String(u.id)||String(x.email||'').toLowerCase()===String(u.email||'').toLowerCase()) found=x; });
      if(found) Store.save('users',Object.assign({},found,u)); else Store.save('users',u);
    }catch(e){}
    Auth.hideGate();
    if(window.App&&App.onAuthChange) App.onAuthChange();
  }
  Auth.init=function(){
    origInit();
    if(Auth.state.user||Auth.state.guest) return;
    Auth.hideGate();
    fetch('/api/auth/me',{credentials:'same-origin'}).then(function(r){return r.json();}).then(function(d){
      if(d&&d.ok&&d.user) applyUser(d.user); else Auth.showGate();
    }).catch(function(){ Auth.showGate(); });
  };
  Auth.submit=function(){
    var e=document.getElementById('auEmail'), p=document.getElementById('auPass'), n=document.getElementById('auName'), m=document.getElementById('auMsg');
    var email=(e?e.value:'').trim().toLowerCase(), pass=(p?p.value:''), name=(n?n.value.trim():''), isReg=!!n;
    function fail(t){if(m){m.textContent=t;m.className='msg err';}}
    if(!email||email.indexOf('@')===-1) return fail('اكتب بريدًا إلكترونيًا صحيحًا');
    if(pass.length<4) return fail('كلمة السر 4 أحرف على الأقل');
    if(m){m.textContent='جارٍ المعالجة…';m.className='msg info';}
    fetch('/api/auth/'+(isReg?'register':'login'),{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({email:email,pass:pass,name:name})})
     .then(function(r){return r.json().then(function(d){return {ok:r.ok,d:d};});})
     .then(function(res){
       if(res.ok&&res.d&&res.d.ok&&res.d.user){
         applyUser(res.d.user);
         if(window.App&&App.go) App.go('home');
       } else { fail((res.d&&res.d.error)||'تعذّر إتمام العملية'); }
     })
     .catch(function(){ origSubmit(); });
  };
  Auth.logout=function(){
    try{fetch('/api/auth/logout',{method:'POST',credentials:'same-origin'});}catch(e){}
    origLogout();
  };
})();
`;

// ===== 2) صورة بروفايل الحرفي =====
const CRAFT_PATCH = `
(function(){
  if(!window.App||window.__bunyanCraftAvatar) return;
  window.__bunyanCraftAvatar=true;
  window.__craftAvatar=null;
  function compressImg(file,maxW,q){
    return new Promise(function(resolve,reject){
      var r=new FileReader();
      r.onload=function(){
        var img=new Image();
        img.onload=function(){
          var w=img.width,h=img.height;
          if(w>maxW){h=Math.round(h*maxW/w);w=maxW;}
          var c=document.createElement('canvas');c.width=w;c.height=h;
          c.getContext('2d').drawImage(img,0,0,w,h);
          try{resolve(c.toDataURL('image/jpeg',q||0.85));}catch(e){reject(e);}
        };
        img.onerror=function(){reject(new Error('صورة غير صالحة'));};
        img.src=r.result;
      };
      r.onerror=function(){reject(new Error('تعذّر قراءة الملف'));};
      r.readAsDataURL(file);
    });
  }
  function showPreview(url){
    var box=document.getElementById('cfAvatarPrev');
    if(!box) return;
    box.style.display='grid';
    box.innerHTML='<div class="pv"><img src="'+url+'" alt=""><button onclick="App.clearCraftAvatar()">×</button></div>';
  }
  App.pickCraftAvatar=function(input){
    var f=input&&input.files&&input.files[0];
    if(!f) return;
    if(!/^image\//i.test(f.type||'')){alert('يرجى اختيار ملف صورة');input.value='';return;}
    compressImg(f,600,0.85).then(function(url){
      window.__craftAvatar=url; showPreview(url); input.value='';
    }).catch(function(e){alert('فشل: '+e.message);input.value='';});
  };
  App.clearCraftAvatar=function(){
    window.__craftAvatar=null;
    var box=document.getElementById('cfAvatarPrev');
    if(box){box.innerHTML='';box.style.display='none';}
  };
  App.changeCraftAvatar=function(id){
    var rec=null;
    Store.all('craftsmen').forEach(function(x){if(String(x.id)===String(id))rec=x;});
    if(!rec) return;
    var inp=document.createElement('input');
    inp.type='file';inp.accept='image/*';
    inp.onchange=function(){
      var f=inp.files&&inp.files[0]; if(!f) return;
      compressImg(f,600,0.85).then(function(url){
        rec.avatar=url; rec.image=url;
        Store.save('craftsmen',rec);
        if(App.renderProfile) App.renderProfile();
        if(App.renderCraftsmen) App.renderCraftsmen();
        if(App.renderHome) App.renderHome();
      }).catch(function(e){alert('فشل: '+e.message);});
    };
    inp.click();
  };
  var origSave=Store.save;
  Store.save=function(c,item){
    if(c==='craftsmen'&&item){
      var av=window.__craftAvatar||item.avatar;
      if(av){item.avatar=av;item.image=av;}
      if(window.__craftAvatar){window.__craftAvatar=null;App.clearCraftAvatar();}
    }
    return origSave(c,item);
  };
  function enhanceMyCrafts(){
    var box=document.getElementById('myCraftsList');
    if(!box) return;
    var rows=box.querySelectorAll('.market-item');
    for(var i=0;i<rows.length;i++){
      if(rows[i].querySelector('.craft-av-btn')) continue;
      var del=rows[i].querySelector('button');
      var oc=del?String(del.getAttribute('onclick')||''):'';
      var m=/deleteMyCraft\('([^']+)'\)/.exec(oc);
      if(!m) continue;
      var b=document.createElement('button');
      b.className='btn sm soft craft-av-btn';
      b.textContent='📷';
      b.title='تغيير صورة البروفايل';
      b.setAttribute('onclick','App.changeCraftAvatar(\''+m[1]+'\')');
      del.parentNode.insertBefore(b,del);
    }
  }
  document.addEventListener('DOMContentLoaded',function(){
    var box=document.getElementById('myCraftsList');
    if(box&&window.MutationObserver){new MutationObserver(enhanceMyCrafts).observe(box,{childList:true});}
    enhanceMyCrafts();
  });
})();
`;

// ===== 3) الشريط العلوي: أعلى تقييم + تحكم المدير =====
const STRIP_PATCH = `
(function(){
  if(!window.App||!window.Store||window.__bunyanStrip) return;
  window.__bunyanStrip=true;
  var origAll=Store.all;
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function compressImg(file,maxW,q){
    return new Promise(function(resolve,reject){
      var r=new FileReader();
      r.onload=function(){
        var img=new Image();
        img.onload=function(){
          var w=img.width,h=img.height;
          if(w>maxW){h=Math.round(h*maxW/w);w=maxW;}
          var c=document.createElement('canvas');c.width=w;c.height=h;
          c.getContext('2d').drawImage(img,0,0,w,h);
          try{resolve(c.toDataURL('image/jpeg',q||0.85));}catch(e){reject(e);}
        };
        img.onerror=function(){reject(new Error('صورة غير صالحة'));};
        img.src=r.result;
      };
      r.onerror=function(){reject(new Error('تعذّر قراءة الملف'));};
      r.readAsDataURL(file);
    });
  }
  function buildSlides(raw){
    var ov={};
    raw.forEach(function(b){ if(String(b.id).indexOf('auto:')===0) ov[b.id]=b; });
    var manual=raw.filter(function(b){ return String(b.id).indexOf('auto:')!==0 && !b.hidden; });
    var auto=[];
    var SRC=[['shops','shop','محل'],['craftsmen','craft','حرفي'],['market','item','إعلان']];
    SRC.forEach(function(p){
      origAll(p[0]).forEach(function(it){
        if(it.approved===false) return;
        var img=it.image||(it.images&&it.images[0]);
        if(!img) return;
        var id='auto:'+p[0]+':'+it.id;
        var o=ov[id];
        if(o&&o.hidden) return;
        auto.push({
          id:id,
          image:(o&&o.image)||img,
          title:(o&&o.title)||it.name||it.title||'',
          sub:(o&&o.sub)||it.job||it.category||p[2],
          emoji:it.emoji||'🛍️',
          link:p[1]+':'+it.id,
          source:p[0],
          rating:Number(it.rating||0),
          ratingCount:Number(it.ratingCount||0)
        });
      });
    });
    auto.sort(function(a,b){
      if(b.rating!==a.rating) return b.rating-a.rating;
      return b.ratingCount-a.ratingCount;
    });
    return manual.concat(auto).slice(0,12);
  }
  Store.all=function(c){
    var list=origAll(c);
    if(c!=='banners') return list;
    try{ return buildSlides(list); }catch(e){ return list; }
  };
  App.bannerClick=function(l){
    var s=String(l||'home');
    var p=s.split(':');
    if(p[0]==='craft'&&p[1]&&App.openCraft) return App.openCraft(p[1]);
    if(p[0]==='shop'&&p[1]&&App.openShop) return App.openShop(p[1]);
    if(p[0]==='item'&&p[1]&&App.openMarketItem) return App.openMarketItem(p[1]);
    if(s==='shops'||s==='craftsmen'||s==='market') return App.go(s);
    return App.go('home');
  };
  function paintBanners(){
    var track=document.getElementById('bannerTrack'), dots=document.getElementById('bannerDots');
    if(!track||!dots) return;
    var list=Store.all('banners');
    if(!list.length){ track.innerHTML=''; dots.innerHTML=''; return; }
    var h='';
    list.forEach(function(b){
      var bg=b.image?'background-image:url('+b.image+')':'background:linear-gradient(135deg,#F2B6B2,#D98A85)';
      h+='<div class="banner-slide'+(b.image?' has-img':'')+'" onclick="App.bannerClick(\''+esc(b.link||'home')+'\')" style="'+bg+'">'
        +'<span class="b-emoji">'+(b.emoji||'🛍️')+'</span>'
        +'<div><div class="b-title">'+esc(b.title)+'</div><div class="b-sub">'+esc(b.sub||'')+'</div></div></div>';
    });
    track.innerHTML=h;
    var d=''; for(var i=0;i<list.length;i++) d+='<i class="'+(i===0?'on':'')+'"></i>';
    dots.innerHTML=d;
    track.style.transform='translateX(0%)';
  }
  function refresh(){
    try{ paintBanners(); }catch(e){}
    if(window.Admin&&Admin.render) Admin.render();
  }
  window.AdminStrip={
    change:function(id){
      var inp=document.createElement('input');inp.type='file';inp.accept='image/*';
      inp.onchange=function(){
        var f=inp.files&&inp.files[0]; if(!f) return;
        compressImg(f,1400,0.85).then(function(url){
          Store.save('banners',{id:id,image:url});
          refresh();
        }).catch(function(e){alert('فشل: '+e.message);});
      };
      inp.click();
    },
    remove:function(id){
      if(!confirm('حذف هذه الصورة من الشريط؟')) return;
      if(String(id).indexOf('auto:')===0) Store.save('banners',{id:id,hidden:true});
      else Store.remove('banners',id);
      refresh();
    },
    reset:function(){
      if(!confirm('استعادة كل الصور الأصلية للشريط؟')) return;
      origAll('banners').forEach(function(b){
        if(String(b.id).indexOf('auto:')===0) Store.remove('banners',b.id);
      });
      refresh();
    }
  };
  var origDel=(window.Admin&&Admin.del)?Admin.del:function(){};
  if(window.Admin){
    Admin.del=function(col,id){
      if(col==='banners'&&String(id).indexOf('auto:')===0){
        Store.save('banners',{id:id,hidden:true});
        refresh();
        return;
      }
      return origDel(col,id);
    };
  }
  function stripCard(){
    var slides=Store.all('banners');
    var h='<div class="card" id="stripCard"><h3 style="margin:0 0 8px;font-size:15px">الشريط العلوي — تحكم كامل</h3>'
      +'<div style="font-size:12px;color:var(--muted);margin-bottom:10px">الصور تُختار تلقائياً من أعلى تقييم في الموقع، والضغط عليها ينقل للقسم الذي نُشرت فيه. يمكنك تغيير أي صورة أو حذفها.</div>';
    if(!slides.length) h+='<div class="empty">لا توجد صور في الشريط</div>';
    slides.forEach(function(s){
      var isAuto=String(s.id).indexOf('auto:')===0;
      var badge=!isAuto?'يدوي':(s.source==='shops'?'محل':s.source==='craftsmen'?'حرفي':'إعلان');
      h+='<div class="market-item" style="cursor:default">'
        +'<div class="imgbox sm">'+(s.image?'<img src="'+s.image+'" alt="">':(s.emoji||'🛍️'))+'</div>'
        +'<div class="info"><div class="t">'+esc(s.title||'')+'</div><div class="m">'+badge+(isAuto?' — ★ '+Number(s.rating||0).toFixed(1):'')+'</div></div>'
        +'<button class="btn sm soft" onclick="AdminStrip.change(\''+s.id+'\')">تغيير</button>'
        +'<button class="btn sm ghost" onclick="AdminStrip.remove(\''+s.id+'\')">حذف</button></div>';
    });
    h+='<button class="btn ghost" style="margin-top:10px" onclick="AdminStrip.reset()">استعادة كل الصور الأصلية</button></div>';
    return h;
  }
  function injectStrip(){
    var body=document.getElementById('adminBody');
    if(!body) return;
    var tabs=document.getElementById('adminTabs');
    var active=tabs?tabs.querySelector('.chip.on'):null;
    var isBanners=active&&String(active.textContent||'').indexOf('البانر')!==-1;
    var existing=document.getElementById('stripCard');
    if(!isBanners){ if(existing&&existing.parentNode) existing.parentNode.removeChild(existing); return; }
    if(existing) return;
    var div=document.createElement('div');
    div.innerHTML=stripCard();
    var card=div.firstChild;
    if(card) body.insertBefore(card,body.firstChild);
  }
  document.addEventListener('DOMContentLoaded',function(){
    var body=document.getElementById('adminBody');
    if(body&&window.MutationObserver){ new MutationObserver(injectStrip).observe(body,{childList:true}); }
    injectStrip();
  });
})();
`;

// ===== 4) يُحقن في نموذج «إضافة حرفي جديد» داخل index.html =====
const CRAFT_FORM_HTML = `
      <label>صورة الحرفي (البروفايل)</label>
      <div class="upload-box" onclick="document.getElementById('cfAvatarFile').click()">
        <span class="up-ic">🧑‍🔧</span><div style="font-weight:800;font-size:13px">أضف صورة بروفايل</div>
        <small>تظهر دائرية في قسم الحرفيين</small>
      </div>
      <input type="file" id="cfAvatarFile" accept="image/*" style="display:none" onchange="App.pickCraftAvatar(this)">
      <div id="cfAvatarPrev" class="pv-grid" style="display:none"></div>
      <div style="height:12px"></div>
      `;
const CRAFT_FORM_ANCHOR = '<label>صورك وأعمالك</label>';

// ===== 5) الأيقونة الجديدة =====
const NEW_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5BDB9"/><stop offset="1" stop-color="#D98A85"/></linearGradient><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8F0"/><stop offset="1" stop-color="#F9DFCC"/></linearGradient></defs><rect width="512" height="512" rx="116" fill="url(#bg)"/><text x="256" y="300" font-family="Segoe UI,Tahoma,Arial,sans-serif" font-size="300" font-weight="bold" text-anchor="middle" fill="url(#cr)">ب</text><path d="M64 300C170 214 330 214 448 268c-96 6-232 34-352 92z" fill="#3A2A28" opacity="0.9"/><text x="256" y="452" font-family="Segoe UI,Tahoma,Arial,sans-serif" font-size="92" font-weight="bold" text-anchor="middle" fill="#3A2A28">بنيان</text></svg>';

// ===== 6) الثيم الوردي البودرة =====
const THEME = [
  [/#FF5A8A/gi, '#D98A85'],
  [/#FFD6E8/gi, '#F2B6B2'],
  [/#FFE3EF/gi, '#F8DAD7'],
  [/#FFF2F7/gi, '#FDF3F2'],
  [/255,\s*90,\s*138/g, '217,138,133']
];
function applyTheme(text) {
  let out = text;
  for (let i = 0; i < THEME.length; i++) out = out.replace(THEME[i][0], THEME[i][1]);
  return out;
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

function jsonWithCookie(body, status, cookie) {
  const h = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  if (cookie) h.set('set-cookie', cookie);
  return new Response(JSON.stringify(body), { status: status || 200, headers: h });
}

function parseCookies(request) {
  const raw = request.headers.get('Cookie') || '';
  const out = {};
  raw.split(';').forEach(function (part) {
    const i = part.indexOf('=');
    if (i > 0) {
      const k = part.slice(0, i).trim();
      const v = part.slice(i + 1).trim();
      if (k) out[k] = decodeURIComponent(v);
    }
  });
  return out;
}

async function hashPass(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
}

function publicUser(u) {
  return { id: u.id, email: u.email, name: u.name || String(u.email || '').split('@')[0], avatar: u.avatar || '' };
}

function setSessionCookie(token) {
  return SESSION_COOKIE + '=' + token + '; Path=/; Max-Age=' + SESSION_TTL + '; HttpOnly; Secure; SameSite=Lax';
}

async function makeSession(env, userId) {
  const sid = crypto.randomUUID();
  const raw = await env.DATA.get('users:' + userId);
  const user = raw ? JSON.parse(raw) : { id: userId };
  await env.DATA.put('sess:' + sid, JSON.stringify(user), { expirationTtl: SESSION_TTL });
  return sid;
}

async function listAll(env, prefix) {
  const keys = [];
  let cursor;
  do {
    const page = await env.DATA.list({ prefix: prefix, limit: 1000, cursor: cursor });
    for (const k of page.keys) keys.push(k.name);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  const items = await Promise.all(keys.map(function (k) { return env.DATA.get(k, 'json'); }));
  return items.filter(Boolean);
}

function sortItems(items) {
  return items.sort(function (a, b) {
    const ka = String(a.updated || a.updatedAt || a.createdAt || a.date || '');
    const kb = String(b.updated || b.updatedAt || b.createdAt || b.date || '');
    return kb.localeCompare(ka);
  });
}

async function findUserByEmail(env, email) {
  const idx = await env.DATA.get('email:' + email, 'json');
  if (idx && idx.id) {
    const u = await env.DATA.get('users:' + idx.id, 'json');
    if (u) return u;
  }
  const all = await listAll(env, 'users:');
  for (const u of all) {
    if (String(u.email || '').toLowerCase() === email) return u;
  }
  return null;
}

async function currentUser(request, env) {
  const c = parseCookies(request);
  const token = c[SESSION_COOKIE];
  if (!token) return null;
  const s = await env.DATA.get('sess:' + token, 'json');
  if (!s) return null;
  const uid = s.userId || s.id;
  if (!uid) return null;
  return await env.DATA.get('users:' + uid, 'json');
}

async function handleAuth(request, env, url, action) {
  if (action === 'me') {
    const u = await currentUser(request, env);
    return json({ ok: true, user: u ? publicUser(u) : null });
  }
  if (action === 'logout') {
    const c = parseCookies(request);
    const token = c[SESSION_COOKIE];
    if (token) await env.DATA.delete('sess:' + token);
    return jsonWithCookie({ ok: true }, 200, SESSION_COOKIE + '=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax');
  }
  if (action !== 'register' && action !== 'login') {
    return json({ ok: false, error: 'مسار مصادقة غير معروف' }, 404);
  }
  if (request.method !== 'POST') return json({ ok: false, error: 'الطريقة غير مدعومة' }, 405);
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ ok: false, error: 'صيغة الطلب غير صحيحة' }, 400);
  }
  const email = String(body.email || '').trim().toLowerCase();
  const pass = String(body.pass || '');
  const name = String(body.name || '').trim();
  if (!email || email.indexOf('@') === -1) return json({ ok: false, error: 'اكتب بريدًا إلكترونيًا صحيحًا' }, 400);
  if (pass.length < 4) return json({ ok: false, error: 'كلمة السر 4 أحرف على الأقل' }, 400);
  const h = await hashPass(pass);
  let user = await findUserByEmail(env, email);
  if (action === 'register') {
    if (user) return json({ ok: false, error: 'هذا البريد مسجّل مسبقًا — استخدم «لدي حساب»' }, 409);
    const id = 'u' + Date.now();
    const now = new Date().toISOString();
    user = { id: id, email: email, name: name || email.split('@')[0], pass: h, createdAt: now, updatedAt: now };
    await env.DATA.put('users:' + id, JSON.stringify(user));
    await env.DATA.put('email:' + email, JSON.stringify({ id: id }));
  } else {
    if (!user) return json({ ok: false, error: 'لا يوجد حساب بهذا البريد — أنشئ حسابًا جديدًا' }, 404);
    if (user.pass !== h) return json({ ok: false, error: 'كلمة السر غير صحيحة' }, 401);
  }
  const sid = await makeSession(env, user.id);
  return jsonWithCookie({ ok: true, user: publicUser(user) }, 200, setSessionCookie(sid));
}

async function handleApi(request, env, url) {
  const parts = url.pathname.split('/').filter(Boolean);
  const col = parts[1];
  if (col === 'auth') return handleAuth(request, env, url, parts[2]);
  if (!col || COLS.indexOf(col) === -1) {
    return json({ ok: false, error: 'مجموعة غير معروفة: ' + (col || '') }, 404);
  }
  const prefix = col + ':';

  if (col === 'users') {
    if (request.method === 'GET') {
      return json({ ok: true, items: sortItems(await listAll(env, prefix)) });
    }
    const me = await currentUser(request, env);
    if (!me) return json({ ok: false, error: 'يجب تسجيل الدخول' }, 401);
    if (request.method === 'POST') {
      let body;
      try {
        body = await request.json();
      } catch (e) {
        return json({ ok: false, error: 'صيغة الطلب غير صحيحة' }, 400);
      }
      const existing = await env.DATA.get(prefix + me.id, 'json');
      const item = Object.assign({}, existing || {}, body, { id: me.id });
      if (existing && existing.pass) item.pass = existing.pass;
      item.updatedAt = new Date().toISOString();
      await env.DATA.put(prefix + me.id, JSON.stringify(item));
      return json({ ok: true, item: item });
    }
    return json({ ok: false, error: 'العملية غير مسموحة على الحسابات' }, 403);
  }

  if (request.method === 'GET') {
    const items = sortItems(await listAll(env, prefix));
    return json({ ok: true, items: items });
  }

  if (request.method === 'POST') {
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return json({ ok: false, error: 'صيغة الطلب غير صحيحة (JSON)' }, 400);
    }
    if (!body || typeof body !== 'object') return json({ ok: false, error: 'جسم الطلب مطلوب' }, 400);
    let id = body.id ? String(body.id) : null;
    let existing = null;
    if (id) existing = await env.DATA.get(prefix + id, 'json');
    if (!id) id = 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const now = new Date().toISOString();
    const item = Object.assign({}, existing || {}, body, { id: id });
    if (!item.createdAt) item.createdAt = (existing && existing.createdAt) || now;
    item.updatedAt = now;
    await env.DATA.put(prefix + id, JSON.stringify(item));
    return json({ ok: true, item: item }, existing ? 200 : 201);
  }

  if (request.method === 'DELETE') {
    const id = url.searchParams.get('id');
    if (!id) return json({ ok: false, error: 'معرّف العنصر (id) مطلوب' }, 400);
    await env.DATA.delete(prefix + String(id));
    return json({ ok: true, deleted: String(id) });
  }

  return json({ ok: false, error: 'الطريقة غير مدعومة: ' + request.method }, 405);
}

function freshHeaders(res) {
  const headers = new Headers(res.headers);
  headers.set('cache-control', 'no-store');
  headers.delete('etag');
  headers.delete('content-length');
  headers.delete('content-encoding');
  return headers;
}

function injectIndex(text) {
  const themed = applyTheme(text);
  const i = themed.indexOf(CRAFT_FORM_ANCHOR);
  return i === -1 ? themed : (themed.slice(0, i) + CRAFT_FORM_HTML + themed.slice(i));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.indexOf('/api/') === 0) {
      try {
        return await handleApi(request, env, url);
      } catch (e) {
        return json({ ok: false, error: 'خطأ في الخادم: ' + (e && e.message ? e.message : String(e)) }, 500);
      }
    }
    if (url.pathname === '/app.js') {
      const res = await env.ASSETS.fetch(request);
      if (!res.ok) return res;
      let text = applyTheme(await res.text());
      text = text.replace(/var ICON='<svg[\s\S]*?<\/svg>';/, "var ICON='" + NEW_ICON + "';");
      return new Response(text + '\n' + AUTH_PATCH + '\n' + CRAFT_PATCH + '\n' + STRIP_PATCH, { status: 200, headers: freshHeaders(res) });
    }
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const res = await env.ASSETS.fetch(request);
      if (!res.ok) return res;
      return new Response(injectIndex(await res.text()), { status: 200, headers: freshHeaders(res) });
    }
    return env.ASSETS.fetch(request);
  }
};
