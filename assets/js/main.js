const toggle=document.querySelector('.menu-toggle');const menu=document.querySelector('#menu');toggle?.addEventListener('click',()=>{const open=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기')});menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.classList.remove('open');toggle?.setAttribute('aria-expanded','false')}));

/* 캐릭터 인사 요소 · 화면에 들어올 때 부드럽게 등장 */
(()=>{const items=document.querySelectorAll('[data-reveal]');if(!items.length||!('IntersectionObserver'in window))return;const io=new IntersectionObserver((entries)=>{entries.forEach((e)=>{if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{threshold:.15,rootMargin:'0px 0px -6% 0px'});items.forEach(el=>io.observe(el))})();

/* 히어로 · 강의 현장 라이브 미니 슬라이드 (자동 크로스페이드) */
(()=>{const reel=document.querySelector('[data-reel]');if(!reel)return;const slides=[...reel.querySelectorAll('[data-reel-slide]')],dots=[...reel.querySelectorAll('[data-reel-dot]')],stage=reel.querySelector('.hero-reel-stage');if(slides.length<2)return;const DUR=3500,reduce=window.matchMedia('(prefers-reduced-motion: reduce)');let idx=0,timer=null,inView=true,held=false;
const show=n=>{idx=(n+slides.length)%slides.length;slides.forEach((s,k)=>s.classList.toggle('is-active',k===idx));dots.forEach((d,k)=>d.setAttribute('aria-current',k===idx?'true':'false'))};
const stop=()=>{if(timer){clearInterval(timer);timer=null}reel.classList.add('is-paused')};
const run=()=>{stop();if(reduce.matches||!inView||held||document.hidden)return;reel.classList.remove('is-paused');timer=setInterval(()=>show(idx+1),DUR)};
const next=()=>{show(idx+1);run()};
dots.forEach((d,k)=>{d.addEventListener('click',()=>{show(k);run()});d.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(k+(e.key==='ArrowRight'?1:-1)+dots.length)%dots.length;show(n);dots[n].focus();run()}})});
stage?.addEventListener('click',next);
reel.addEventListener('pointerenter',()=>{held=true;stop()});
reel.addEventListener('pointerleave',()=>{held=false;run()});
reel.addEventListener('focusin',()=>{held=true;stop()});
reel.addEventListener('focusout',()=>{held=false;run()});
document.addEventListener('visibilitychange',()=>{document.hidden?stop():run()});
if('IntersectionObserver'in window){new IntersectionObserver(es=>{es.forEach(e=>{inView=e.isIntersecting});inView?run():stop()},{threshold:.25}).observe(reel)}
reduce.addEventListener?.('change',run);
run()})();

/* 캐릭터 · 손끝으로 누를 때 한 번만 은은하게 반응 (되풀이되는 움직임 없음) */
(()=>{const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');const faces=[...document.querySelectorAll('.guide-toggle .guide-toggle-avatar,.char-chip .char-chip-avatar')];if(!faces.length)return;faces.forEach(face=>{const host=face.closest('.guide-toggle,.char-chip');if(!host)return;const ping=()=>{if(reduce.matches)return;face.classList.remove('is-tap');void face.offsetWidth;face.classList.add('is-tap')};host.addEventListener('pointerdown',ping,{passive:true});host.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')ping()});face.addEventListener('animationend',e=>{if(e.animationName==='charTapOnce')face.classList.remove('is-tap')})})})();

/* ===== 교육 프로그램 · 인포그래픽 팝업 (2026-11-23) ===== */
(()=>{
  const modal=document.getElementById('program-modal');
  if(!modal) return;
  const cards=[...document.querySelectorAll('#programs .cards article[data-program]')];
  const img=document.getElementById('program-modal-img');
  const title=document.getElementById('program-modal-title');
  const kicker=document.getElementById('program-modal-kicker');
  const cta=document.getElementById('program-modal-cta');
  const zoom=document.getElementById('program-modal-zoom');
  const planLink=document.getElementById('program-modal-plan');
  const closeBtn=modal.querySelector('.program-modal-close');
  const dialog=modal.querySelector('.program-modal-dialog');
  const body=modal.querySelector('.program-modal-body');
  if(!cards.length||!img||!dialog) return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  let opener=null,timer=null;

  const isOpen=()=>!modal.hidden;

  function syncScroll(){
    if(!body) return;
    dialog.classList.toggle('has-scroll',body.scrollHeight-body.clientHeight>6);
    dialog.classList.toggle('at-end',body.scrollTop+body.clientHeight>=body.scrollHeight-6);
  }
  if(body){
    body.addEventListener('scroll',syncScroll,{passive:true});
    img.addEventListener('load',syncScroll);
    window.addEventListener('resize',syncScroll);
  }
  const focusables=()=>[...modal.querySelectorAll('button,a[href],img[tabindex],img')]
    .filter(el=>el.offsetParent!==null||el===dialog);

  function openProgram(card){
    clearTimeout(timer);
    const no=card.dataset.program||'01';
    const name=card.dataset.title||(card.querySelector('h3')?card.querySelector('h3').textContent:'').trim();
    const cat=card.dataset.category||'';
    /* 카드에 현장 사진이 지정되어 있으면 그 사진을, 없으면 기존 인포그래픽을 보여 줍니다. */
    const photo=card.dataset.modalImg||'';
    const imgSrc=photo||('/assets/images/info-'+no+'.webp');
    const imgAlt=card.dataset.modalAlt||(name+' 수업 흐름과 기대 효과를 정리한 인포그래픽');
    const zoomLabel=card.dataset.modalZoomLabel||'인포그래픽 원본 크게 보기';
    kicker.textContent='PROGRAM '+no+(cat?' / '+cat:'');
    title.textContent=name;
    img.width=photo&&card.dataset.modalW?Number(card.dataset.modalW):960;
    img.height=photo&&card.dataset.modalH?Number(card.dataset.modalH):1140;
    img.alt=imgAlt;
    img.src=imgSrc;
    if(zoom){
      zoom.href=imgSrc;
      zoom.innerHTML=zoomLabel+' <span aria-hidden="true">↗</span>';
    }
    if(closeBtn) closeBtn.setAttribute('aria-label',(photo?'현장 사진':'인포그래픽')+' 팝업 닫기');
    if(planLink) planLink.dataset.planProgram=no;
    if(cta){const K={'01':'웃음힐링','02':'실버인지','03':'디지털 금융,AI','04':'인문학,손자녀 소통','05':'슬로우조깅','06':'맞춤 특강'};cta.dataset.k=K[no]||'';}
    if(body){body.scrollTop=0;}
    opener=card;
    modal.hidden=false;
    modal.removeAttribute('aria-hidden');
    document.body.classList.add('is-modal-open');
    requestAnimationFrame(()=>modal.classList.add('is-open'));
    (closeBtn||dialog).focus({preventScroll:true});
    syncScroll();
    requestAnimationFrame(syncScroll);
  }

  function closeProgram(after){
    if(!isOpen()) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden','true');
    const finish=()=>{
      modal.hidden=true;
      document.body.classList.remove('is-modal-open');
      if(opener) opener.focus({preventScroll:true});
      if(typeof after==='function') after();
    };
    if(reduce.matches){finish();} else {timer=setTimeout(finish,280);}
  }

  cards.forEach(card=>{
    card.addEventListener('click',()=>openProgram(card));
    card.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '||e.key==='Spacebar'){e.preventDefault();openProgram(card);}
    });
  });

  closeBtn?.addEventListener('click',()=>closeProgram());
  modal.querySelectorAll('[data-modal-close]').forEach(el=>el.addEventListener('click',()=>closeProgram()));

  document.addEventListener('keydown',e=>{
    if(!isOpen()) return;
    if(e.key==='Escape'){e.preventDefault();closeProgram();return;}
    if(e.key==='Tab'){
      const list=focusables();
      if(!list.length){e.preventDefault();return;}
      const first=list[0],last=list[list.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
  });

  cta?.addEventListener('click',e=>{
    e.preventDefault();
    const key=cta.dataset.k||'';
    closeProgram(()=>{
      if(typeof window.__inqPick==='function'&&key) window.__inqPick(key);
      const target=document.getElementById('contact');
      if(!target) return;
      target.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'start'});
      if(history.replaceState) history.replaceState(null,'','#contact');
    });
  });

  planLink?.addEventListener('click',e=>{
    e.preventDefault();
    const key=planLink.dataset.planProgram||'01';
    closeProgram(()=>{
      if(typeof window.__currSelect==='function') window.__currSelect(key);
      const target=document.getElementById('curriculum');
      if(target) target.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'start'});
      if(history.replaceState) history.replaceState(null,'','#curriculum');
    });
  });
})();

/* ===== v8 (2026-12-06) · 회차별 강의안 미리보기 탭 ===== */
(()=>{
  const root=document.getElementById('curriculum');
  if(!root) return;
  const tabs=[...root.querySelectorAll('[data-curr-tab]')];
  const panels=[...root.querySelectorAll('[data-curr-panel]')];
  if(!tabs.length||!panels.length) return;
  function select(id,focus){
    const target=tabs.find(t=>t.dataset.currTab===id)||tabs[0];
    if(!target) return;
    tabs.forEach(t=>{
      const on=t===target;
      t.setAttribute('aria-selected',String(on));
      t.tabIndex=on?0:-1;
      t.classList.toggle('is-active',on);
    });
    panels.forEach(p=>{p.hidden=p.dataset.currPanel!==target.dataset.currTab;});
    if(focus) target.focus({preventScroll:true});
  }
  window.__currSelect=select;
  tabs.forEach((t,k)=>{
    t.addEventListener('click',()=>select(t.dataset.currTab));
    t.addEventListener('keydown',e=>{
      const keys=['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'];
      if(!keys.includes(e.key)) return;
      e.preventDefault();
      let n=k;
      if(e.key==='ArrowRight'||e.key==='ArrowDown') n=(k+1)%tabs.length;
      else if(e.key==='ArrowLeft'||e.key==='ArrowUp') n=(k-1+tabs.length)%tabs.length;
      else if(e.key==='Home') n=0;
      else n=tabs.length-1;
      select(tabs[n].dataset.currTab,true);
    });
  });
})();
