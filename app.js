(function(){
  var P=window.PRODUCTS, C=window.CATEGORIES;
  var view=document.getElementById('view'), cc=document.getElementById('cartCount');
  function money(n){ return Number(n).toLocaleString('en-US',{maximumFractionDigits:0}); }
  function byId(id){ return P.filter(function(p){return p.id===id;})[0]; }
  function catName(id){ var c=C.filter(function(x){return x.id===id;})[0]; return c?c.name:''; }
  function cart(){ try{return JSON.parse(localStorage.getItem('shafey2_cart')||'{}');}catch(e){return {};} }
  function save(c){ localStorage.setItem('shafey2_cart',JSON.stringify(c)); paintCount(true); }
  function items(){ var c=cart(); return Object.keys(c).map(function(k){return {p:byId(k),q:c[k]};}).filter(function(x){return x.p;}); }
  function paintCount(pop){
    var n=items().reduce(function(s,x){return s+x.q;},0);
    cc.textContent=n; cc.style.display=n?'grid':'none';
    if(pop&&n){ cc.animate([{transform:'scale(1)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'}); }
  }
  function add(id,q){ var c=cart(); c[id]=(c[id]||0)+(q||1); save(c);
    var p=byId(id); if(p) toast('اتضاف للسلة — '+p.name); }
  function setQ(id,q){ var c=cart(); if(q<=0) delete c[id]; else c[id]=q; save(c); }

  var io=null;
  function observeReveal(){
    if(io) io.disconnect();
    var els=[].slice.call(document.querySelectorAll('.reveal'));
    if(!('IntersectionObserver' in window)){ els.forEach(function(e){e.classList.add('in');}); return; }
    io=new IntersectionObserver(function(en){
      en.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{rootMargin:'0px 0px -8% 0px',threshold:.06});
    els.forEach(function(e,i){ if(!e.style.getPropertyValue('--i')) e.style.setProperty('--i',String(i%4)); io.observe(e); });
  }

  function card(p,i){
    return '<article class="pcard reveal" style="--i:'+((i||0)%4)+'">'+
      '<div class="thumb">'+
        '<div class="fwrap">'+
          '<a class="ffront" href="#/p/'+p.id+'">'+(p.badge?'<span class="badge">'+p.badge+'</span>':'')+'<img src="'+p.img+'" alt="'+p.name+'" loading="lazy"></a>'+
          '<div class="fback">'+
            '<div><span class="fcat">'+catName(p.cat)+(p.by?' · '+p.by:'')+'</span>'+
            '<h5>'+p.name+'</h5>'+
            '<p>'+p.desc+'</p></div>'+
            '<div><div class="fprice">'+money(p.price)+' ج.م</div>'+
            '<div class="fbtns"><button class="btn" onclick="window.__add(\''+p.id+'\',event)">أضف للسلة</button>'+
            '<a class="btn line" href="#/p/'+p.id+'">التفاصيل</a></div></div>'+
          '</div>'+
        '</div>'+
        '<button class="flipbtn" onclick="window.__flip(event,this)" aria-label="تفاصيل سريعة">'+
        '<svg viewBox="0 0 24 24"><path d="M4 9a8 8 0 0 1 13.6-3.3L20 8"/><path d="M20 4v4h-4"/><path d="M20 15a8 8 0 0 1-13.6 3.3L4 16"/><path d="M4 20v-4h4"/></svg></button>'+
      '</div>'+
      '<div class="pinfo"><span class="cat">'+catName(p.cat)+'</span>'+
      '<a href="#/p/'+p.id+'"><h4>'+p.name+'</h4></a>'+
      '<div class="price">'+money(p.price)+' <small>ج.م</small></div>'+
      '<button class="btn addbtn" onclick="window.__add(\''+p.id+'\',event)">أضف للسلة</button></div></article>';
  }
  function paintCats(a){
    document.getElementById('cats').innerHTML=C.map(function(c){
      return '<a href="#/c/'+c.id+'" class="'+(a===c.id?'on':'')+'">'+c.name+'</a>';}).join('');
  }

  function home(){
    var best=P.slice(0,8);
    view.innerHTML=
      '<div class="promo"><div class="wrap"><div><h2>كل احتياجات المكتب والمدرسة في مكان واحد</h2><p>كتب وقرطاسية وأدوات مكتبية — توصيل 2–4 أيام عمل.</p></div><a class="small" href="#/c/all">تسوّق كل المنتجات</a></div></div>'+
      '<section class="sec"><div class="wrap"><div class="sec-head"><h3>الأكثر مبيعًا</h3><a href="#/c/all">عرض الكل</a></div>'+
      '<div class="grid">'+best.map(card).join('')+'</div></div></section>'+
      '<section class="sec" style="padding-top:0"><div class="wrap"><div class="sec-head"><h3>أقسام المكتبة</h3></div>'+
      '<div class="grid">'+C.filter(function(c){return c.id!=='all';}).slice(0,4).map(function(c){
        var p=P.filter(function(x){return x.cat===c.id;})[0];
        return '<a class="pcard reveal" href="#/c/'+c.id+'"><div class="thumb"><img src="'+p.img+'" alt="'+c.name+'"></div><div class="pinfo"><h4>'+c.name+'</h4><div class="mini">'+P.filter(function(x){return x.cat===c.id;}).length+' منتجات</div></div></a>';
      }).join('')+'</div></div></section>';
    paintCats('all');
  }

  function listing(cat,q){
    var list=P.filter(function(p){ return (cat==='all'||p.cat===cat) && (!q || p.name.indexOf(q)>=0 || (p.by||'').indexOf(q)>=0); });
    view.innerHTML='<section class="sec"><div class="wrap"><div class="sec-head"><h3>'+(q?('نتائج البحث: '+q):(cat==='all'?'كل المنتجات':catName(cat)))+'</h3><span class="mini">'+list.length+' منتج</span></div>'+
      (list.length?'<div class="grid">'+list.map(card).join('')+'</div>':'<div class="empty"><h3>مفيش نتائج</h3><p>جرّب كلمة تانية.</p></div>')+'</div></section>';
    paintCats(cat);
  }

  function product(id){
    var p=byId(id); if(!p) return listing('all');
    var rel=P.filter(function(x){return x.cat===p.cat&&x.id!==p.id;}).slice(0,4);
    view.innerHTML='<div class="wrap"><div class="crumbs"><a href="#/">الرئيسية</a> / <a href="#/c/'+p.cat+'">'+catName(p.cat)+'</a> / '+p.name+'</div>'+
      '<section class="pdp"><div class="shot reveal"><img src="'+p.img+'" alt="'+p.name+'"></div>'+
      '<div><div class="meta">'+catName(p.cat)+' · '+p.by+'</div><h1>'+p.name+'</h1>'+
      '<div class="pprice">'+money(p.price)+' ج.م</div><div class="stock">● متوفر في المخزن</div>'+
      '<div class="actions"><div class="qty"><button onclick="window.__q(-1)">−</button><span id="q">1</span><button onclick="window.__q(1)">+</button></div>'+
      '<button class="btn" onclick="window.__addQ(\''+p.id+'\')">أضف للسلة</button></div>'+
      '<div class="acc"><details open><summary>الوصف</summary><p>'+p.desc+'</p></details>'+
      '<details><summary>الشحن</summary><p>توصيل 2–4 أيام عمل لكل محافظات مصر. الشحن حسب المحافظة، ومجاني للطلبات فوق 500 ج.م.</p></details>'+
      '<details><summary>الاسترجاع</summary><p>استرجاع أو استبدال خلال 14 يوم من الاستلام بشرط بقاء المنتج بحالته.</p></details></div>'+
      '</div></section>'+
      (rel.length?'<section class="sec"><div class="sec-head"><h3>من نفس القسم</h3></div><div class="grid">'+rel.map(card).join('')+'</div></section>':'')+'</div>';
    paintCats(p.cat); window.__qty=1;
  }

  function cartView(){
    var it=items();
    if(!it.length){ view.innerHTML='<div class="wrap"><div class="empty"><h3>السلة فاضية</h3><p>لسه مفيش حاجة في السلة.</p><p><a class="btn" href="#/c/all">اتفرج على المنتجات</a></p></div></div>'; paintCats(''); return; }
    var sub=it.reduce(function(s,x){return s+x.p.price*x.q;},0);
    view.innerHTML='<section class="sec"><div class="wrap"><div class="sec-head"><h3>سلة المشتريات</h3><span class="mini">'+it.length+' صنف</span></div>'+
      it.map(function(x){
        return '<div class="line-item reveal"><div class="th"><img src="'+x.p.img+'" alt=""></div>'+
          '<div><h4>'+x.p.name+'</h4><div class="mini">'+x.p.by+'</div>'+
          '<div class="qty" style="margin-top:10px"><button onclick="window.__setQ(\''+x.p.id+'\','+(x.q-1)+')">−</button><span>'+x.q+'</span><button onclick="window.__setQ(\''+x.p.id+'\','+(x.q+1)+')">+</button></div></div>'+
          '<div style="text-align:left"><div class="price">'+money(x.p.price*x.q)+' <small>ج.م</small></div>'+
          '<button onclick="window.__setQ(\''+x.p.id+'\',0)" style="background:none;border:0;color:#6B7280;font-size:12.5px;cursor:pointer;padding:0;margin-top:6px;font-family:inherit">حذف</button></div></div>';
      }).join('')+
      '<div class="summary"><div class="srow"><span>المجموع</span><span>'+money(sub)+' ج.م</span></div>'+
      '<div class="srow"><span>الشحن</span><span>'+(sub>=500?'مجاني':'يُحسب حسب المحافظة')+'</span></div>'+
      '<div class="srow total"><span>الإجمالي</span><span>'+money(sub)+' ج.م</span></div>'+
      '<a class="btn" style="width:100%;margin-top:14px" href="#/checkout">إتمام الطلب</a>'+
      '<div class="pay-note">الدفع: إنستاباي أو فودافون كاش. بتحوّل المبلغ وتصوّر التحويل، والطلب بيتأكد بعد مراجعة التحويل.</div></div>'+
      '</div></section>';
    paintCats('');
  }

  // المحافظات وشرائح الشحن — الأسعار مبدئية وتتعدل من لوحة التحكم بعد الربط
  var GOVS=[
    ['القاهرة','cairo'],['الجيزة','cairo'],
    ['القليوبية','delta'],['الدقهلية','delta'],['الغربية','delta'],['المنوفية','delta'],['الشرقية','delta'],
    ['دمياط','delta'],['كفر الشيخ','delta'],['البحيرة','delta'],['الإسماعيلية','delta'],['بورسعيد','delta'],
    ['السويس','delta'],['الإسكندرية','delta'],
    ['بني سويف','upper'],['الفيوم','upper'],['المنيا','upper'],['أسيوط','upper'],['سوهاج','upper'],
    ['قنا','upper'],['الأقصر','upper'],['أسوان','upper'],
    ['مطروح','far'],['شمال سيناء','far'],['جنوب سيناء','far'],['البحر الأحمر','far'],['الوادي الجديد','far']
  ];
  var ZONE={cairo:40,delta:55,upper:70,far:90};
  window.__govZone=function(name){
    for(var i=0;i<GOVS.length;i++){ if(GOVS[i][0]===name) return GOVS[i][1]; }
    return null;
  };
  function govOptions(){
    var out='<option value="">اختر المحافظة</option>';
    for(var i=0;i<GOVS.length;i++){ out+='<option value="'+GOVS[i][0]+'">'+GOVS[i][0]+'</option>'; }
    return out;
  }
  function checkout(){
    var it=items(); if(!it.length) return cartView();
    var sub=it.reduce(function(s,x){return s+x.p.price*x.q;},0);
    var field='height:48px;border:1px solid #E3E5EA;border-radius:12px;padding:0 14px;font-family:inherit;font-size:14px;width:100%;background:#fff;color:#15171C';
    var lab='display:block;font-size:12.5px;font-weight:600;color:#5B616E;margin:0 2px 7px';
    view.innerHTML='<section class="sec"><div class="wrap"><div class="sec-head"><h3>إتمام الطلب</h3><span class="mini">خطوة 1 من 2</span></div>'+
      '<div class="summary reveal" style="margin-top:0">'+
      '<div class="srow"><span>المنتجات ('+it.reduce(function(s,x){return s+x.q;},0)+' قطعة)</span><span>'+money(sub)+' ج.م</span></div>'+
      '<div class="srow" id="ship-row"><span>الشحن</span><span id="ship-val">'+(sub>=500?'مجاني':'يُحسب حسب المحافظة')+'</span></div>'+
      '<div class="srow total" style="margin-top:8px;border-top:1px solid #E7E8EC;padding-top:12px"><span>الإجمالي</span><span id="grand">'+money(sub)+' ج.م</span></div>'+
      '<div style="display:grid;gap:16px;margin-top:20px">'+
      '<div><label style="'+lab+'">اسم العميل</label><input id="f-name" autocomplete="name" placeholder="الاسم ثلاثي" style="'+field+'"></div>'+
      '<div><label style="'+lab+'">رقم الموبايل</label><input id="f-phone" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" style="'+field+'"></div>'+
      '<div><label style="'+lab+'">المحافظة</label><select id="f-gov" onchange="window.__govChange()" style="'+field+'">'+govOptions()+'</select></div>'+
      '<div><label style="'+lab+'">العنوان بالتفصيل</label><input id="f-addr" autocomplete="street-address" placeholder="الشارع، رقم العمارة، الدور، علامة مميزة" style="'+field+'"></div>'+
      '</div>'+
      '<div style="display:flex;gap:10px;margin-top:20px"><button class="btn line" style="flex:1" onclick="window.__pay(\'instapay\')">إنستاباي</button><button class="btn line" style="flex:1" onclick="window.__pay(\'vodafone\')">فودافون كاش</button></div>'+
      '<div class="pay-note">الدفع: إنستاباي أو فودافون كاش. بتحوّل المبلغ وتصوّر التحويل، والطلب بيتأكد بعد مراجعة التحويل.</div>'+
      '<div class="pay-note" style="margin-top:8px">الشحن حسب المحافظة: القاهرة والجيزة 40 ج.م · الإسكندرية والدلتا 55 ج.م · الصعيد 70 ج.م · المحافظات الحدودية 90 ج.م — ومجاني لأي طلب فوق 500 ج.م.</div>'+
      '</div></div></section>';
    window.__sub=sub;
    paintCats('');
  }
  window.__govChange=function(){
    var sel=document.getElementById('f-gov'); if(!sel) return;
    var sub=window.__sub||0, zone=window.__govZone(sel.value), ship=0;
    var sv=document.getElementById('ship-val'), gr=document.getElementById('grand');
    if(!zone){ if(sv) sv.textContent=(sub>=500?'مجاني':'يُحسب حسب المحافظة'); ship=0; if(sub<500){ if(gr) gr.textContent=money(sub)+' ج.م'; return; } }
    else { ship=(sub>=500?0:ZONE[zone]); if(sv) sv.textContent=(ship? money(ship)+' ج.م':'مجاني'); }
    if(gr) gr.textContent=money(sub+ship)+' ج.م';
  };

  function page(n){
    var t={shipping:['الشحن والاستلام','توصيل لكل محافظات مصر خلال 2–4 أيام عمل. الشحن بيتحدد حسب المحافظة وقت إتمام الطلب، ومجاني لأي طلب فوق 500 ج.م.'],
             returns:['الاسترجاع والاستبدال','استرجاع أو استبدال خلال 14 يوم من الاستلام بشرط بقاء المنتج بحالته.'],
             track:['تتبّع الطلب','بعد تأكيد الطلب هيوصلك رقم الطلب، وتقدر تتابع حالته برقم الطلب ورقم الموبايل.']}[n]||['صفحة','قيد الإنشاء'];
    view.innerHTML='<section class="sec"><div class="wrap"><div class="sec-head"><h3>'+t[0]+'</h3></div><p style="color:#6B7280;max-width:62ch">'+t[1]+'</p></div></section>';
    paintCats('');
  }

  window.__add=function(id,ev){ add(id,1); if(ev&&ev.target){ var b=ev.target; b.textContent='اتضاف ✓'; b.style.background='#137A4B'; b.style.borderColor='#137A4B'; setTimeout(function(){ b.textContent='أضف للسلة'; b.style.background=''; b.style.borderColor=''; },1200); } };
  window.__addQ=function(id){ add(id,window.__qty||1); location.hash='#/cart'; };
  window.__q=function(d){ window.__qty=Math.max(1,(window.__qty||1)+d); document.getElementById('q').textContent=window.__qty; };
  window.__setQ=function(id,q){ setQ(id,q); render(); };
  window.__search=function(v){ clearTimeout(window._st); window._st=setTimeout(function(){ var q=(v||'').trim(); location.hash = q ? ('#/c/all?q='+encodeURIComponent(q)) : '#/c/all'; },250); };
  window.__pay=function(){ alert('مرحلة التصميم — الدفع هيتفتح في المرحلة الجاية'); };

  var toastEl=null,tt=null;
  function toast(msg){
    if(!toastEl){ toastEl=document.createElement('div'); toastEl.className='toast'; document.body.appendChild(toastEl); }
    toastEl.innerHTML='<b>✓</b><span>'+msg+'</span>';
    toastEl.classList.add('on'); clearTimeout(tt);
    tt=setTimeout(function(){ toastEl.classList.remove('on'); },2000);
  }
  window.__flip=function(ev,btn){ if(ev){ev.preventDefault();ev.stopPropagation();} var t=btn.parentNode; if(t) t.classList.toggle('on'); };

  var sp=document.createElement('div'); sp.id='sp'; document.body.appendChild(sp);
  window.addEventListener('scroll',function(){
    var h=document.documentElement.scrollHeight-window.innerHeight;
    sp.style.width=(h>0?(window.scrollY/h*100):0)+'%';
    var hd=document.querySelector('header.hd');
    if(hd) hd.classList.toggle('scrolled',window.scrollY>10);
  },{passive:true});

  document.addEventListener('pointerdown',function(e){
    var b=e.target&&e.target.closest?e.target.closest('.btn'):null; if(!b) return;
    var r=b.getBoundingClientRect(), sz=Math.max(r.width,r.height), el=document.createElement('span');
    el.className='rip'; el.style.width=el.style.height=sz+'px';
    el.style.left=(e.clientX-r.left-sz/2)+'px'; el.style.top=(e.clientY-r.top-sz/2)+'px';
    b.appendChild(el); setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); },640);
  },{passive:true});

  var first=true;
  function render(){
    var h=(location.hash||'#/').replace(/^#\/?/,'');
    var qs=''; var qi=h.indexOf('?'); if(qi>=0){ qs=h.slice(qi+1); h=h.slice(0,qi); }
    var q=''; if(qs){ var m=qs.match(/q=([^&]+)/); if(m) q=decodeURIComponent(m[1]); }
    var parts=h.split('/');
    if(parts[0]==='p'&&parts[1]) product(parts[1]);
    else if(parts[0]==='c') listing(parts[1]||'all',q);
    else if(parts[0]==='cart') cartView();
    else if(parts[0]==='checkout') checkout();
    else if(parts[0]==='page') page(parts[1]);
    else home();
    window.scrollTo({top:0,behavior:'instant'});
    observeReveal();
    if(first){ document.body.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.7,.2,1)'}); first=false; }
  }
  function route(){
    view.animate([{opacity:1},{opacity:0}],{duration:110,easing:'linear'}).finished.then(function(){
      render();
      view.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.7,.2,1)'});
    }).catch(function(){ render(); });
  }
  window.addEventListener('hashchange',route);
  render(); paintCount(false);
})();
