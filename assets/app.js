/* Opportunity Hub — shared UI */
(function(){
  var D = window.OH_DATA || {items:[],cats:[],resources:[]};
  var catName = {};
  D.cats.forEach(function(c){ catName[c.key] = c.short || c.name; });
  var STILL = /[?&]still/.test(location.search);
  var ICONS = {scholarship:'i-cap', volunteer:'i-hands', course:'i-book', competition:'i-trophy'};

  function el(html){ var d=document.createElement('div'); d.innerHTML=html.trim(); return d.firstChild; }
  function esc(s){ return String(s||'').replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function deadlineInfo(it){
    if(!it.deadline) return {cls:'', text: it.deadlineText || ''};
    var d = new Date(it.deadline+'T23:59:59');
    var days = Math.ceil((d - new Date())/86400000);
    if(days < 0) return {cls:'closed', text:'مقفولة'};
    if(days <= 21) return {cls:'soon', text:(window.OH_T?OH_T('due_days',{n:days}):('باقي '+days+' يوم'))};
    return {cls:'', text:'مفتوحة'};
  }
  // real state only: from a dated deadline, or an explicit status flag. Never from descriptive text.
  function statusInfo(it){
    if(it.deadline){
      var d = new Date(it.deadline+'T23:59:59');
      var days = Math.ceil((d - new Date())/86400000);
      if(days < 0) return {cls:'closed', text:'مقفولة'};
      if(days <= 21) return {cls:'soon', text:'قريب'};
      return {cls:'', text:'مفتوح'};
    }
    if(it.status === 'open') return {cls:'', text:'مفتوح'};
    if(it.status === 'soon') return {cls:'soon', text:'قريب'};
    if(it.status === 'closed') return {cls:'closed', text:'مقفولة'};
    return null;
  }

  window.OH = {
    card: function(it){
      var dl = deadlineInfo(it), st = statusInfo(it);
      var em = {scholarship:'🎓', volunteer:'🤝', course:'📚', competition:'🏆'}[it.cat] || '📌';
      var sp = {scholarship:['#5B0BE8','#3A0699'], volunteer:['#0EA5A0','#066B68'], course:['#2563EB','#143F9E'], competition:['#F59E0B','#9A5B00']}[it.cat] || ['#5B0BE8','#3A0699'];
      var blurb = (it.summary||'').slice(0,130) + ((it.summary||'').length>130?'…':'');
      var modeTxt = it.mode==='online'?'أونلاين':it.mode==='hybrid'?'حضوري وأونلاين':'حضوري';
      var dateTxt = it.deadline ? new Date(it.deadline+'T00:00:00').toLocaleDateString(window.OH_LOCALE||'ar-EG',{day:'numeric',month:'long',year:'numeric'}) : '';
      return '<article class="card book" style="--sp:'+sp[0]+';--sp-d:'+sp[1]+'">'
        + '<div class="spine" aria-hidden="true"><span class="em">'+em+'</span></div>'
        + '<div class="book-body">'
        +   '<div class="book-top"><span class="tag '+it.cat+'">'+esc(catName[it.cat])+'</span>'
        +     (st ? '<span class="status '+st.cls+'"><i></i>'+esc(st.text)+'</span>' : '')+'</div>'
        +   '<h3>'+esc(it.title)+'</h3>'
        +   '<p class="blurb">'+esc(blurb)+'</p>'
        +   '<div class="book-tags">'
        +     '<span class="chip">📍 '+esc(modeTxt)+'</span>'
        +     '<span class="chip">🌍 '+esc(it.country)+'</span>'
        +     '<span class="chip">🏛️ '+esc(it.provider)+'</span>'
        +   '</div>'
        +   '<div class="src">⭐ المصدر الرسمي: '+esc(it.provider)+'</div>'
        +   '<div class="book-foot">'
        +     '<span class="due"><span class="due-k">آخر موعد</span>'
        +       '<span class="due-v '+(it.deadline && dl.cls ? dl.cls : '')+'">'+esc(it.deadline ? dateTxt : 'حسب الموقع الرسمي')+'</span>'
        +       (it.deadline ? (it.deadlineText ? '<span class="due-date">'+esc(it.deadlineText)+'</span>' : '') : (it.deadlineText ? '<span class="due-date">'+esc(it.deadlineText)+'</span>' : ''))
        +     '</span>'
        +     '<span class="book-acts"><button class="go" data-open="'+it.id+'">التفاصيل <svg><use href="#i-arrow"/></svg></button>'
        +     '<a class="go ghost" href="'+it.official+'" target="_blank" rel="noopener">الموقع</a></span>'
        +   '</div>'
        + '</div></article>';
    },
    open: function(id){
      var it = D.items.filter(function(x){return x.id===id;})[0];
      if(!it) return;
      var st = statusInfo(it);
      var bg = document.getElementById('mbg'), m = document.getElementById('modal');
      var dateTxt = it.deadline ? new Date(it.deadline+'T00:00:00').toLocaleDateString(window.OH_LOCALE||'ar-EG',{day:'numeric',month:'long',year:'numeric'}) : '';
      function sec(title, items){
        if(!items || !items.length) return '';
        return '<div class="msec"><h4>'+esc(title)+'</h4><ul>'+items.map(function(p){return '<li>'+esc(p)+'</li>';}).join('')+'</ul></div>';
      }
      function facts(rows){
        rows = (rows||[]).filter(function(r){return r && r[0];});
        if(!rows.length) return '';
        return '<div class="kv">'+rows.map(function(r){return '<div><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>';}).join('')+'</div>';
      }
      var head = '<div class="modal-top"><div><span class="tag '+it.cat+'">'+esc(catName[it.cat])+'</span>'
        + '<h2>'+esc(it.title)+'</h2><div class="prov" style="color:var(--muted);font-weight:700;font-size:14px">'+esc(it.provider)+'</div></div>'
        + '<button class="x" id="mx" aria-label="إغلاق"><svg><use href="#i-close"/></svg></button></div>';

      var body = '<div class="modal-body">';
      body += '<p class="mlead">'+esc(it.about || it.summary)+'</p>';
      if(it.about && it.summary && it.about !== it.summary) body += '<p class="msub">'+esc(it.summary)+'</p>';
      body += sec('أهم النقاط', it.points);
      var quick = [
        ['القسم', catName[it.cat]],
        ['الجهة المانحة', it.provider],
        ['الدولة', it.country],
        ['طريقة الحضور', it.mode==='online'?'أونلاين':it.mode==='hybrid'?'حضوري وأونلاين':'حضوري'],
        ['المستوى / الفئة', it.level || 'غير مذكور'],
        ['مدة البرنامج', it.duration || 'غير مذكور'],
        ['لغة الدراسة', it.language || 'غير مذكور'],
        ['التمويل', it.fundingShort || 'غير مذكور'],
        ['الموعد', it.deadline ? dateTxt : (it.deadlineText || 'غير مذكور')],
        ['الحالة', st ? st.text : 'غير مذكور']
      ];
      body += '<div class="msec"><h4>بطاقة سريعة</h4>'+facts(quick)+'</div>';
      body += sec('التمويل والتغطية', it.funding);
      body += sec('الشروط والمؤهلات', it.eligibility);
      body += sec('المواعيد المهمة', it.dates);
      body += sec('المستندات المطلوبة', it.docs);
      body += sec('خطوات التقديم', it.steps);
      body += sec('التكاليف ورسوم التقديم', it.costs);
      body += sec('ملاحظات', it.notes);
      body += '<div class="mfoot"><a class="btn btn-primary" href="'+it.official+'" target="_blank" rel="noopener">قدّم من الموقع الرسمي</a>'
        + '<a class="btn btn-outline" href="'+it.official+'" target="_blank" rel="noopener">صفحة الجهة الرسمية</a></div>'
        + '<p class="mnote">المصدر الرسمي: '+esc(it.provider)+' — المواعيد والشروط بتتغير، راجع صفحة الفرصة الرسمية قبل التقديم.</p>'
        + '</div>';

      m.innerHTML = head + body;
      bg.classList.add('open');
      document.body.style.overflow='hidden';
      document.getElementById('mx').onclick = window.OH.close;
    },
    close: function(){ document.getElementById('mbg').classList.remove('open'); document.body.style.overflow=''; }
  };

  document.addEventListener('click', function(e){
    var t = e.target.closest('[data-open]');
    if(t){ window.OH.open(t.getAttribute('data-open')); }
    if(e.target.id==='mbg'){ window.OH.close(); }
  });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') window.OH.close(); });

  // burger
  var b = document.getElementById('burger'), mm = document.getElementById('mmenu');
  if(b) b.onclick = function(){ mm.classList.toggle('open'); };

  // header shadow
  window.addEventListener('scroll', function(){
    var h = document.getElementById('head');
    if(h) h.classList.toggle('scrolled', window.scrollY > 8);
  });

  // counters
  function countUp(node, target, delay){
    if(STILL){ node.textContent = target; return; }
    node.textContent = '0';
    var dur = 1100, t0 = null;
    setTimeout(function(){
      function step(ts){
        if(!t0) t0 = ts;
        var p = Math.min((ts-t0)/dur, 1);
        node.textContent = Math.round(target*(1-Math.pow(1-p,3)));
        if(p<1){ requestAnimationFrame(step); }
        else {
          node.textContent = target;
          node.classList.remove('pop'); void node.offsetWidth; node.classList.add('pop');
          setTimeout(function(){ node.classList.remove('pop'); }, 900);
        }
      }
      requestAnimationFrame(step);
    }, delay||0);
  }
  var stats = document.getElementById('stats');
  if(stats){
    var n = D.items.length;
    var per = {}; D.items.forEach(function(i){ per[i.cat]=(per[i.cat]||0)+1; });
    var vals = [n, per.scholarship||0, per.competition||0, D.resources.length];
    var bs = stats.querySelectorAll('b');
    var cells = stats.querySelectorAll(':scope > div');
    function playStats(){
      if(STILL) return;
      bs.forEach(function(node,i){ countUp(node, vals[i], i*150); });
      Array.prototype.forEach.call(cells, function(c,i){
        c.style.animation='none'; void c.offsetWidth;
        c.style.animation='cellLift .95s cubic-bezier(.16,.84,.3,1) both '+(i*0.12)+'s';
      });
    }
    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if(en.isIntersecting){ playStats(); }
          else { bs.forEach(function(node){ node.textContent='0'; node.classList.remove('pop'); }); }
        });
      }, {threshold:.45});
      io.observe(stats);
    } else { playStats(); }
  }

  // categories
  var cg = document.getElementById('catGrid');
  if(cg){
    D.cats.forEach(function(c){
      var n = D.items.filter(function(i){return i.cat===c.key;}).length;
      cg.appendChild(el('<a class="cat" data-cat="'+c.key+'" href="opportunities.html?cat='+c.key+'">'
        + '<span class="ico"><svg><use href="#'+ICONS[c.key]+'"/></svg></span>'
        + '<h3>'+esc(c.name)+'</h3><p>'+esc(c.desc)+'</p><b class="n">'+n+' فرصة</b></a>'));
    });
  }

  // latest cards
  var latest = document.getElementById('latest');
  if(latest){
    D.items.slice(0,6).forEach(function(it){ latest.appendChild(el(window.OH.card(it))); });
  }

  // resources
  var rg = document.getElementById('resGrid');
  if(rg){
    var RICON = {code:'i-code', book:'i-book', cap:'i-cap', brief:'i-brief'};
    D.resources.forEach(function(r){
      rg.appendChild(el('<a href="'+r.url+'" target="_blank" rel="noopener">'
        + '<span class="ico"><svg><use href="#'+(RICON[r.icon]||'i-book')+'"/></svg></span>'
        + '<span><h3>'+esc(r.name)+'</h3><p>'+esc(r.desc)+'</p></span></a>'));
    });
  }

  // search
  var hs = document.getElementById('homeSearch'), hb = document.getElementById('homeSearchBtn');
  function goSearch(){ var q = (hs.value||'').trim(); location.href = 'opportunities.html' + (q ? '?q='+encodeURIComponent(q) : ''); }
  if(hb) hb.onclick = goSearch;
  if(hs) hs.addEventListener('keydown', function(e){ if(e.key==='Enter') goSearch(); });

  // contact form (preview: saves locally, no backend yet)
  var cf = document.getElementById('contactForm');
  if(cf) cf.addEventListener('submit', function(e){
    e.preventDefault();
    var data = {name:cf.name.value, email:cf.email.value, type:cf.type.value, message:cf.message.value, at:new Date().toISOString()};
    var list = JSON.parse(localStorage.getItem('oh_messages')||'[]'); list.unshift(data);
    localStorage.setItem('oh_messages', JSON.stringify(list));
    cf.reset(); document.getElementById('cDone').style.display='block';
  });

  // reveal
  var rvs = document.querySelectorAll('.rv');
  if(STILL){ rvs.forEach(function(n){ n.classList.add('in'); }); }
  else if('IntersectionObserver' in window){
    var ro = new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); ro.unobserve(en.target); } }); }, {threshold:.12});
    rvs.forEach(function(n){ ro.observe(n); });
  } else { rvs.forEach(function(n){ n.classList.add('in'); }); }
  setTimeout(function(){ rvs.forEach(function(n){ n.classList.add('in'); }); }, 1400);
})();


/* team flags: tap/click popover, keyboard + outside click */
(function(){
  var lastTouch = 0;
  function closeAll(except){
    document.querySelectorAll('.tm-card.pop-open').forEach(function(c){
      if(c===except) return;
      c.classList.remove('pop-open');
      var b=c.querySelector('.tm-flag-btn'); if(b) b.setAttribute('aria-expanded','false');
    });
  }
  function handle(e){
    var t = e.target;
    if(!t || !t.closest) { closeAll(null); return; }
    var btn = t.closest('.tm-flag-btn');
    var card = btn ? btn.closest('.tm-card') : null;
    if(btn && card){
      if(e.cancelable && e.type === 'touchend') e.preventDefault();
      var open = card.classList.contains('pop-open');
      closeAll(card);
      card.classList.toggle('pop-open', !open);
      btn.setAttribute('aria-expanded', String(!open));
      return;
    }
    closeAll(null);
  }
  document.addEventListener('touchend', function(e){ lastTouch = Date.now(); handle(e); }, {passive:false});
  document.addEventListener('click', function(e){ if(Date.now() - lastTouch < 600) return; handle(e); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ closeAll(null); } });
})();
