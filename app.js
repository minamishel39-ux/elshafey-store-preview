(function(){
  var P = window.PRODUCTS, C = window.CATEGORIES;
  var view = document.getElementById('view');
  var cartCount = document.getElementById('cartCount');
  var state = { cat: 'all', q: '' };

  function money(n){ return Number(n).toLocaleString('ar-EG', { maximumFractionDigits: 0 }); }
  function byId(id){ return P.filter(function(p){ return p.id === id; })[0]; }
  function cart(){ try { return JSON.parse(localStorage.getItem('shafey_cart') || '{}'); } catch(e){ return {}; } }
  function saveCart(c){ localStorage.setItem('shafey_cart', JSON.stringify(c)); paintCount(); }
  function cartItems(){ var c = cart(); return Object.keys(c).map(function(k){ return { p: byId(k), q: c[k] }; }).filter(function(x){ return x.p; }); }
  function paintCount(){ var n = cartItems().reduce(function(s,x){ return s + x.q; }, 0); cartCount.textContent = n; cartCount.style.display = n ? 'grid' : 'none'; }
  function add(id, q){ var c = cart(); c[id] = (c[id] || 0) + (q || 1); saveCart(c); }
  function setQty(id, q){ var c = cart(); if (q <= 0) delete c[id]; else c[id] = q; saveCart(c); }
  function cover(p, cls){ return '<div class="' + (cls || 'cover') + '" style="background:linear-gradient(155deg,' + p.c1 + ',' + p.c2 + ')"><span class="t">' + p.name + '</span></div>'; }

  function card(p){
    return '<article class="pcard">' +
      '<a href="#/p/' + p.id + '">' + cover(p) + '</a>' +
      '<div class="pmeta">' +
        '<span class="cat">' + catName(p.cat) + '</span>' +
        '<a href="#/p/' + p.id + '"><h4 class="nm">' + p.name + '</h4></a>' +
        '<span class="by">' + p.by + '</span>' +
        '<div class="prow"><span class="price">' + money(p.price) + ' <small>ج.م</small></span>' +
        '<button class="add" aria-label="أضف للسلة" onclick="window.__add(\'' + p.id + '\')"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div>' +
      '</div></article>';
  }
  function catName(id){ var c = C.filter(function(x){ return x.id === id; })[0]; return c ? c.name : ''; }

  function paintCats(active){
    document.getElementById('cats').innerHTML = C.map(function(c){
      return '<a href="#/c/' + c.id + '" class="' + (active === c.id ? 'on' : '') + '">' + c.name + '</a>';
    }).join('');
  }

  function home(){
    var best = P.slice(0, 4);
    view.innerHTML =
      '<section class="hero"><div class="hero-grid">' +
        '<div>' +
          '<div class="eyebrow">مكتبة الشافعي</div>' +
          '<h2>كل اللي محتاجه المكتب أو المدرسة، في مكان واحد</h2>' +
          '<p>كتب وقرطاسية وأدوات مكتبية مختارة بعناية، بأسعار واضحة، وتوصيل لكل محافظات مصر.</p>' +
          '<div class="hero-cta"><a class="btn" href="#/c/books">اتفرج على الكتب</a><a class="btn ghost" href="#/c/office">أدوات مكتبية</a></div>' +
        '</div>' +
        '<div class="stack" aria-hidden="true">' +
          '<div class="bk bk1">كتب أدب</div><div class="bk bk2">قرطاسية</div><div class="bk bk3">أقلام</div><div class="bk bk4">دفاتر</div>' +
          '<div class="shelf"></div>' +
        '</div>' +
      '</div></section>' +
      '<section class="section"><div class="shead"><h3>مختارات المكتبة</h3><a href="#/c/all">كل المنتجات</a></div>' +
        '<div class="grid">' + best.map(card).join('') + '</div></section>' +
      '<section class="section"><div class="shead"><h3>الأكثر طلبًا</h3><a href="#/c/pens">أقلام</a></div>' +
        '<div class="grid">' + P.slice(8, 12).map(card).join('') + '</div></section>';
    paintCats('all');
  }

  function listing(cat){
    var list = P.filter(function(p){ return cat === 'all' || p.cat === cat; });
    view.innerHTML = '<section class="section">' +
      '<div class="shead"><h3>' + (cat === 'all' ? 'كل المنتجات' : catName(cat)) + '</h3><span class="by">' + list.length + ' منتج</span></div>' +
      '<div class="grid">' + list.map(card).join('') + '</div></section>';
    paintCats(cat);
  }

  function product(id){
    var p = byId(id); if (!p) return listing('all');
    var rel = P.filter(function(x){ return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);
    view.innerHTML = '<section class="pdp">' +
      '<div class="big" style="background:linear-gradient(155deg,' + p.c1 + ',' + p.c2 + ')"><span class="t">' + p.name + '</span></div>' +
      '<div>' +
        '<span class="cat" style="color:var(--gold);font-size:11.5px;letter-spacing:.14em;font-weight:700">' + catName(p.cat) + '</span>' +
        '<h2>' + p.name + '</h2>' +
        '<div class="by">' + p.by + '</div>' +
        '<div class="p-price">' + money(p.price) + ' ج.م</div>' +
        '<span class="stock">● متوفر في المخزن</span>' +
        '<div class="actions"><div class="qty"><button onclick="window.__qty(-1)">−</button><span id="q">1</span><button onclick="window.__qty(1)">+</button></div>' +
        '<button class="btn" onclick="window.__addQty(\'' + p.id + '\')">أضف للسلة</button></div>' +
        '<div class="acc">' +
          '<details open><summary>الوصف</summary><p>' + p.desc + '</p></details>' +
          '<details><summary>الشحن</summary><p>توصيل 2–4 أيام عمل لكل محافظات مصر. الشحن مجاني للطلبات فوق 500 ج.م.</p></details>' +
          '<details><summary>الاسترجاع</summary><p>استبدال أو استرجاع خلال 14 يوم بشرط عدم استخدام المنتج وبقاء الغلاف الخارجي.</p></details>' +
        '</div>' +
      '</div></section>' +
      (rel.length ? '<section class="section"><div class="shead"><h3>من نفس القسم</h3></div><div class="grid">' + rel.map(card).join('') + '</div></section>' : '');
    paintCats(p.cat);
    window.__q = 1;
  }

  function cartView(){
    var items = cartItems();
    if (!items.length) {
      view.innerHTML = '<div class="empty"><h3>السلة فاضية</h3><p>لسه مفيش حاجة في السلة.</p><p><a class="btn" href="#/c/all">اتفرج على المنتجات</a></p></div>';
      paintCats(''); return;
    }
    var sub = items.reduce(function(s,x){ return s + x.p.price * x.q; }, 0);
    var ship = sub >= 500 ? 0 : 45;
    view.innerHTML = '<section class="section"><div class="shead"><h3>سلة المشتريات</h3><span class="by">' + items.length + ' صنف</span></div>' +
      items.map(function(x){
        return '<div class="cart-line">' + cover(x.p, 'th') +
          '<div><a href="#/p/' + x.p.id + '"><strong>' + x.p.name + '</strong></a><div class="by">' + x.p.by + '</div>' +
          '<div class="qty" style="margin-top:8px"><button onclick="window.__setQty(\'' + x.p.id + '\',' + (x.q - 1) + ')">−</button><span>' + x.q + '</span><button onclick="window.__setQty(\'' + x.p.id + '\',' + (x.q + 1) + ')">+</button></div></div>' +
          '<div style="text-align:left"><div class="price">' + money(x.p.price * x.q) + ' <small>ج.م</small></div>' +
          '<button onclick="window.__setQty(\'' + x.p.id + '\',0)" style="background:none;border:0;color:var(--ink-2);font-size:12px;cursor:pointer;text-decoration:underline;padding:0;margin-top:6px">حذف</button></div></div>';
      }).join('') +
      '<div class="totals">' +
        '<div class="trow"><span>المجموع</span><span>' + money(sub) + ' ج.م</span></div>' +
        '<div class="trow"><span>الشحن</span><span>' + (ship ? money(ship) + ' ج.م' : 'مجاني') + '</span></div>' +
        '<div class="trow big"><span>الإجمالي</span><span>' + money(sub + ship) + ' ج.م</span></div>' +
        '<div class="note" style="margin-top:14px">الدفع المرحلي: إنستاباي أو فودافون كاش — بتحوّل وتصوّر التحويل، والطلب بيتأكد بعد مراجعة التحويل. (الشاشة دي تصميم مبدئي.)</div>' +
        '<button class="btn" style="width:100%;margin-top:14px" onclick="alert(\'مرحلة التصميم — إتمام الطلب هيتفتح في المرحلة الجاية\')">إتمام الطلب</button>' +
      '</div></section>';
    paintCats('');
  }

  function page(name){
    var t = { shipping: ['الشحن والاستلام', 'توصيل لكل محافظات مصر خلال 2–4 أيام عمل. الشحن 45 ج.م، ومجاني للطلبات فوق 500 ج.م.'],
              returns: ['الاسترجاع والاستبدال', 'استرجاع أو استبدال خلال 14 يوم من الاستلام، بشرط بقاء المنتج بحالته.'],
              track: ['تتبّع الطلب', 'بعد تأكيد الطلب هتوصلك رسالة برقم الطلب، وتقدر تتابع حالته من هنا برقم الطلب ورقم الموبايل.'] }[name] || ['صفحة', 'قيد الإنشاء'];
    view.innerHTML = '<section class="section"><div class="shead"><h3>' + t[0] + '</h3></div><p style="color:var(--ink-2);max-width:60ch">' + t[1] + '</p></section>';
    paintCats('');
  }

  window.__add = function(id){ add(id, 1); };
  window.__qty = function(d){ window.__q = Math.max(1, (window.__q || 1) + d); document.getElementById('q').textContent = window.__q; };
  window.__addQty = function(id){ add(id, window.__q || 1); window.location.hash = '#/cart'; };
  window.__setQty = function(id, q){ setQty(id, q); route(); };
  window.focusSearch = function(){ window.location.hash = '#/c/all'; };

  function route(){
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = h.split('/');
    window.scrollTo(0, 0);
    if (parts[0] === 'p' && parts[1]) return product(parts[1]);
    if (parts[0] === 'c') return listing(parts[1] || 'all');
    if (parts[0] === 'cart') return cartView();
    if (parts[0] === 'page') return page(parts[1]);
    return home();
  }
  window.addEventListener('hashchange', route);
  route(); paintCount();
})();
