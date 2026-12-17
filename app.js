(function(){
  var intro=document.getElementById('intro');
  var v=document.getElementById('introVideo');
  if(!intro||!v) return;
  var prefersReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasSection=window.location.hash&&window.location.hash!=='#top';
  if(prefersReducedMotion||hasSection){
    intro.remove();
    return;
  }
  var done=false;
  document.documentElement.classList.add('intro-on');
  function end(){
    if(done) return; done=true;
    document.documentElement.classList.remove('intro-on');
    intro.classList.add('is-out');
    window.setTimeout(function(){ if(intro.parentNode) intro.parentNode.removeChild(intro); }, 520);
  }
  intro.addEventListener('click', end);
  intro.addEventListener('touchstart', end, {passive:true});
  window.addEventListener('keydown', end);
  v.addEventListener('error', end);
  v.addEventListener('ended', end);
  v.addEventListener('loadedmetadata', function(){
    try{ v.playbackRate = 1.15; }catch(e){}
  });
  v.addEventListener('playing', function(){ intro.classList.add('is-live'); });
  v.addEventListener('timeupdate', function(){ if(v.currentTime>=2.75) end(); });
  try{ var pr=v.play(); if(pr&&pr.catch) pr.catch(end); }catch(e){ end(); }
  // never sit on a black screen waiting for the video
  window.setTimeout(function(){ if(!done && v.readyState<2) end(); }, 1000);
  window.setTimeout(function(){ if(!done && (v.paused||v.currentTime<0.05)) end(); }, 1300);
  // hard stop: the whole entrance stays under three seconds
  window.setTimeout(end, 3400);
})();
