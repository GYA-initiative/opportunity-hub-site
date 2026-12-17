/* Opportunity Hub — motion: scroll progress, staggered reveals, parallax, counters */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var still = /[?&]still/.test(location.search);

  // top progress bar
  if(!document.getElementById('bar')){
    var bar=document.createElement('div'); bar.id='bar'; document.body.appendChild(bar);
    var onScroll=function(){
      var h=document.documentElement, max=h.scrollHeight-h.clientHeight;
      bar.style.width=(max>0 ? (h.scrollTop/max)*100 : 0)+'%';
    };
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  }

  // staggered reveal
  var stag=document.querySelectorAll('.stagger');
  if(still || reduce || !('IntersectionObserver' in window)){
    stag.forEach(function(n){ n.classList.add('in'); });
  } else {
    var so=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); so.unobserve(e.target); } });
    },{threshold:.14, rootMargin:'0px 0px -40px 0px'});
    stag.forEach(function(n){ so.observe(n); });
    setTimeout(function(){ stag.forEach(function(n){ n.classList.add('in'); }); }, 2600);
  }

  // section headings animate their rule
  document.querySelectorAll('.head-c').forEach(function(n){ n.classList.add('rv'); });

  // hero parallax (desktop only, cheap)
  var art=document.querySelector('.hero-art');
  if(art && !reduce && !still && window.innerWidth>900){
    var raf=null;
    window.addEventListener('scroll', function(){
      if(raf) return;
      raf=requestAnimationFrame(function(){
        var y=window.scrollY;
        if(y<900) art.style.transform='translate3d(0,'+(y*0.05).toFixed(1)+'px,0)';
        raf=null;
      });
    }, {passive:true});
  }

  // cards on the library page get a light stagger after each render
  var grid=document.getElementById('grid');
  if(grid && !reduce && !still){
    var mo=new MutationObserver(function(){
      Array.prototype.forEach.call(grid.children, function(c,i){
        c.style.animation='cardIn .55s cubic-bezier(.16,.84,.3,1) both';
        c.style.animationDelay=Math.min(i,8)*0.05+'s';
      });
    });
    mo.observe(grid,{childList:true});
  }

  // dashboard: count the stat numbers up when they appear
  var dstats=document.querySelector('.dstats');
  if(dstats && !reduce && !still){
    var finalVals=null;
    var settle=function(){ if(!finalVals) return; dstats.querySelectorAll('b').forEach(function(b,i){ b.textContent=finalVals[i]; }); };
    var io2=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        finalVals=Array.prototype.map.call(dstats.querySelectorAll('b'), function(b){ return parseInt(b.textContent,10)||0; });
        dstats.querySelectorAll('b').forEach(function(b,i){
          var target=parseInt(b.textContent,10)||0; if(target===0) return;
          b.textContent='0';
          setTimeout(function(){
            var t0=null;
            function step(ts){ if(!t0)t0=ts; var p=Math.min((ts-t0)/1000,1);
              b.textContent=Math.round(target*(1-Math.pow(1-p,3)));
              if(p<1){ requestAnimationFrame(step); }
              else { b.textContent=target; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
            }
            requestAnimationFrame(step);
          }, i*140);
        });
        setTimeout(settle, 2000);
      });
    },{threshold:.5});
    io2.observe(dstats);
  }
})();
