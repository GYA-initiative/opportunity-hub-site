/* مكتبة الفرص — فلاتر وعرض */
(function(){
  var D = window.OH_DATA || {items:[],cats:[]};
  var params = new URLSearchParams(location.search);
  var state = {q: params.get('q')||'', cat: params.get('cat')||'', mode:'', country:'', page:1, per:9};
  var qEl=document.getElementById('q'), catEl=document.getElementById('cat'),
      modeEl=document.getElementById('mode'), countryEl=document.getElementById('country'),
      grid=document.getElementById('grid'), countEl=document.getElementById('count'),
      emptyEl=document.getElementById('empty'), moreBtn=document.getElementById('more');

  if(qEl) qEl.value = state.q;
  if(catEl) catEl.value = state.cat;

  // countries
  var countries = [];
  D.items.forEach(function(i){ if(i.country && countries.indexOf(i.country)<0) countries.push(i.country); });
  countries.sort(function(a,b){ return a.localeCompare(b,'ar'); });
  countries.forEach(function(c){
    var o=document.createElement('option'); o.value=c; o.textContent=c; countryEl.appendChild(o);
  });

  function filtered(){
    return D.items.filter(function(it){
      if(state.cat && it.cat!==state.cat) return false;
      if(state.mode && it.mode!==state.mode) return false;
      if(state.country && it.country!==state.country) return false;
      if(state.q){
        var q = state.q.trim().toLowerCase();
        var hay = (it.title+' '+it.provider+' '+it.country+' '+it.summary).toLowerCase();
        if(hay.indexOf(q)<0) return false;
      }
      return true;
    });
  }

  function render(){
    var list = filtered();
    var shown = list.slice(0, state.page*state.per);
    grid.innerHTML = '';
    shown.forEach(function(it){ grid.insertAdjacentHTML('beforeend', window.OH.card(it)); });
    countEl.textContent = list.length ? (window.OH_T?OH_T('showing',{a:shown.length,b:list.length}):('بنعرض '+shown.length+' من '+list.length+' فرصة')) : '';
    emptyEl.style.display = list.length ? 'none' : 'block';
    moreBtn.style.display = shown.length < list.length ? 'inline-flex' : 'none';
    if(params.get('still')!==null){ /* keep layout stable in captures */ }
  }

  function reset(){ state.page=1; render(); }

  if(qEl) qEl.addEventListener('input', function(){ state.q=qEl.value; reset(); });
  if(catEl) catEl.addEventListener('change', function(){ state.cat=catEl.value; reset(); });
  if(modeEl) modeEl.addEventListener('change', function(){ state.mode=modeEl.value; reset(); });
  if(countryEl) countryEl.addEventListener('change', function(){ state.country=countryEl.value; reset(); });
  if(moreBtn) moreBtn.addEventListener('click', function(){ state.page++; render(); });

  render();
})();
