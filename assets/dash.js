/* لوحة تحكم Opportunity Hub — نسخة معاينة (تخزين محلي) */
(function(){
  var D = window.OH_DATA || {items:[]};
  var PASS = 'oh2026';
  var KEY = 'oh_items_v1';
  var CATS = {scholarship:'منحة دراسية', volunteer:'تطوع', course:'كورس', competition:'مسابقة'};

  function seed(){
    if(!localStorage.getItem(KEY)){
      localStorage.setItem(KEY, JSON.stringify(D.items.map(function(i){
        return {id:i.id, title:i.title, cat:i.cat, provider:i.provider, country:i.country,
                mode:i.mode, deadlineText:i.deadlineText, summary:i.summary, official:i.official, points:i.points||[]};
      })));
    }
    return JSON.parse(localStorage.getItem(KEY));
  }
  function save(list){ localStorage.setItem(KEY, JSON.stringify(list)); }

  var gate=document.getElementById('gate'), app=document.getElementById('app');
  function show(){ gate.style.display='none'; app.style.display='block'; render(); }
  var localDev = (location.protocol==='file:' || location.hostname==='localhost' || location.hostname==='127.0.0.1');
  if(localDev && /[?&]autologin/.test(location.search)) sessionStorage.setItem('oh_auth','1');
  if(sessionStorage.getItem('oh_auth')==='1') show();

  document.getElementById('gateForm').addEventListener('submit', function(e){
    e.preventDefault();
    var v=document.getElementById('pw').value;
    if(v===PASS){ sessionStorage.setItem('oh_auth','1'); show(); }
    else { document.getElementById('gerr').style.display='block'; }
  });
  var lo=document.getElementById('logout');
  if(lo) lo.onclick=function(){ sessionStorage.removeItem('oh_auth'); location.reload(); };

  var q='';
  function render(){
    var list=seed();
    var c={scholarship:0,volunteer:0,course:0,competition:0};
    list.forEach(function(i){ c[i.cat]=(c[i.cat]||0)+1; });
    document.getElementById('s-all').textContent=list.length;
    document.getElementById('s-scholarship').textContent=c.scholarship;
    document.getElementById('s-volunteer').textContent=c.volunteer;
    document.getElementById('s-course').textContent=c.course;
    document.getElementById('s-competition').textContent=c.competition;

    var rows=list.filter(function(i){
      if(!q) return true;
      return (i.title+' '+i.provider+' '+i.country).toLowerCase().indexOf(q.toLowerCase())>=0;
    }).map(function(i){
      return '<tr><td><b style="color:var(--navy2)">'+esc(i.title)+'</b><div style="font-size:12.5px;color:var(--muted)">'+esc(i.provider)+'</div></td>'
        + '<td><span class="pill '+i.cat+'">'+CATS[i.cat]+'</span></td>'
        + '<td>'+esc(i.country||'—')+'</td>'
        + '<td style="font-size:13px;color:var(--muted)">'+esc(i.deadlineText||'مفتوح')+'</td>'
        + '<td><div class="acts"><button class="ibtn" data-edit="'+i.id+'" title="تعديل"><svg viewBox="0 0 24 24"><path d="M4 20h4L20 8l-4-4L4 16v4Z"/></svg></button>'
        + '<button class="ibtn del" data-del="'+i.id+'" title="حذف"><svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg></button></div></td></tr>';
    }).join('');
    document.getElementById('rows').innerHTML = rows || '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:34px">مفيش فرص مطابقة</td></tr>';

    var msgs=JSON.parse(localStorage.getItem('oh_messages')||'[]');
    document.getElementById('msgCount').textContent = msgs.length ? msgs.length+' رسالة' : 'مفيش رسائل';
    document.getElementById('msgs').innerHTML = msgs.length ? msgs.map(function(m){
      return '<tr><td>'+esc(m.name)+'</td><td>'+esc(m.email)+'</td><td>'+esc(m.type)+'</td><td style="max-width:420px">'+esc(m.message)+'</td></tr>';
    }).join('') : '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:34px">لسه مفيش رسائل</td></tr>';
  }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }

  var ds=document.getElementById('dsearch');
  if(ds) ds.addEventListener('input', function(){ q=ds.value; render(); });

  var panel=document.getElementById('formPanel'), form=document.getElementById('itemForm'), editing=null;
  function openForm(item){
    editing = item ? item.id : null;
    document.getElementById('formTitle').textContent = item ? 'تعديل الفرصة' : 'إضافة فرصة جديدة';
    form.title.value = item?item.title:''; form.cat.value = item?item.cat:'scholarship';
    form.provider.value = item?item.provider:''; form.country.value = item?item.country:'';
    form.mode.value = item?item.mode:'online'; form.deadlineText.value = item?item.deadlineText:'';
    form.summary.value = item?item.summary:''; form.official.value = item?item.official:'';
    panel.style.display='block'; panel.scrollIntoView({behavior:'smooth',block:'start'});
  }
  document.getElementById('addBtn').onclick=function(){ openForm(null); };
  document.getElementById('closeForm').onclick=document.getElementById('cancelForm').onclick=function(){ panel.style.display='none'; };

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var list=seed();
    var data={title:form.title.value, cat:form.cat.value, provider:form.provider.value, country:form.country.value,
              mode:form.mode.value, deadlineText:form.deadlineText.value, summary:form.summary.value,
              official:form.official.value, points:[]};
    if(editing){
      list=list.map(function(i){ return i.id===editing ? Object.assign({}, i, data) : i; });
    } else {
      data.id='loc-'+Date.now();
      list.unshift(data);
    }
    save(list); panel.style.display='none'; render();
  });

  document.addEventListener('click', function(e){
    var ed=e.target.closest('[data-edit]'), de=e.target.closest('[data-del]');
    if(ed){
      var id=ed.getAttribute('data-edit');
      var item=seed().filter(function(i){return i.id===id;})[0];
      if(item) openForm(item);
    }
    if(de){
      var did=de.getAttribute('data-del');
      if(confirm('تحذف الفرصة دي؟')){
        save(seed().filter(function(i){return i.id!==did;})); render();
      }
    }
  });
})();
