/* 공유 스크립트 — 모든 페이지 공용 (요소 없으면 무시) */
(function(){
  // scroll progress bar
  var bar = document.createElement('div');
  bar.className = 'progress';
  document.body.appendChild(bar);
  var navEl = document.querySelector('nav');
  function onScroll(){
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max>0 ? (h.scrollTop/max*100) : 0) + '%';
    if(navEl) navEl.classList.toggle('scrolled', h.scrollTop > 8);
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // mobile nav toggle
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if(toggle && links){
    toggle.addEventListener('click', function(){
      toggle.classList.toggle('open'); links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){ toggle.classList.remove('open'); links.classList.remove('open'); });
    });
  }

  // staggered reveal for grid items
  var stagger = '.pcard,.ev,.tl,.mod,.mini,.stp,.pc,.q,.sf,.mode,.tool,.t';
  document.querySelectorAll(stagger).forEach(function(el){
    if(!el.classList.contains('reveal')) return;
    var i = 0, p = el.previousElementSibling;
    while(p){ if(p.classList.contains('reveal')) i++; p = p.previousElementSibling; }
    el.style.transitionDelay = Math.min(i*60, 320) + 'ms';
  });

  // reveal on scroll
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting) e.target.classList.add('in'); });
  }, {threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

  // nav active (anchor links on landing)
  var navLinks = [].slice.call(document.querySelectorAll('.nav-links a[data-sec]'));
  if(navLinks.length){
    var secs = navLinks.map(function(a){ return document.getElementById(a.getAttribute('data-sec')); }).filter(Boolean);
    var sio = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          navLinks.forEach(function(a){ a.classList.toggle('active', a.getAttribute('data-sec')===e.target.id); });
        }
      });
    }, {rootMargin:'-45% 0px -50% 0px'});
    secs.forEach(function(s){ sio.observe(s); });
  }

  // fit matrix filter
  var chips = document.getElementById('reqChips');
  if(chips){
    var evs = [].slice.call(document.querySelectorAll('#evGrid .ev'));
    chips.querySelectorAll('.chip').forEach(function(c){
      c.addEventListener('click', function(){
        chips.querySelectorAll('.chip').forEach(function(x){ x.classList.remove('on'); });
        c.classList.add('on');
        var r = c.getAttribute('data-req');
        evs.forEach(function(ev){
          var hit = r==='all' || ev.getAttribute('data-tags').split(' ').indexOf(r)>=0;
          ev.classList.toggle('hot', hit && r!=='all');
          ev.classList.toggle('dim', !hit && r!=='all');
        });
      });
    });
  }

  // prompt demo ('맥락' 가르치기)
  var demo = document.querySelector('.demo .opts');
  if(demo){
    var picks = {role:'', task:'', form:''};
    var resultMap = {
      '과학 시간에 ‘광합성’을 발표해야 해.':'광합성은 식물이 햇빛을 받아 스스로 양분을 만드는 과정이에요.\n잎의 초록색 부분이 햇빛을 모아, 물과 공기를 양분으로 바꿔요.\n그래서 식물은 햇빛이 있어야 잘 자라요.',
      '환경 포스터에 넣을 문구가 필요해.':'“오늘 버린 플라스틱, 내일의 바다예요.”\n작은 실천이 지구를 지켜요. 텀블러 쓰기부터 시작해요!'
    };
    document.querySelectorAll('.demo .opts').forEach(function(g){
      g.querySelectorAll('.opt').forEach(function(o){
        o.addEventListener('click', function(){
          var grp = g.getAttribute('data-group'), was = o.classList.contains('on');
          g.querySelectorAll('.opt').forEach(function(x){ x.classList.remove('on'); });
          if(!was){ o.classList.add('on'); picks[grp] = o.getAttribute('data-v'); } else { picks[grp] = ''; }
          render();
        });
      });
    });
    function render(){
      var out = document.getElementById('promptOut'), rt = document.getElementById('resultText');
      var parts = [picks.role, picks.task, picks.form].filter(Boolean);
      if(!parts.length){ out.textContent='왼쪽에서 한 줄씩 골라보세요.'; rt.textContent='아직 고른 항목이 없습니다.'; return; }
      out.innerHTML = parts.map(function(p){ return '<span class="hl">'+p+'</span>'; }).join('\n');
      var r = picks.task ? (resultMap[picks.task]||'') : '상황을 고르면 답이 나타납니다.';
      if(picks.task && picks.form.indexOf('예시')>=0) r += '\n예시: 햇빛 좋은 날, 화분이 쑥쑥 자라는 걸 떠올려봐요.';
      rt.textContent = r;
    }
  }

  // interactive quiz (보기 선택 → 정/오답 + 해설)
  document.querySelectorAll('.quiz').forEach(function(q){
    var ans = q.getAttribute('data-answer');
    var explain = q.querySelector('.quiz-explain');
    q.querySelectorAll('.choice').forEach(function(b){
      b.addEventListener('click', function(){
        q.querySelectorAll('.choice').forEach(function(x){ x.classList.remove('correct','wrong'); });
        var pick = b.getAttribute('data-i');
        if(pick===ans){ b.classList.add('correct'); }
        else {
          b.classList.add('wrong');
          var right = q.querySelector('.choice[data-i="'+ans+'"]');
          if(right) right.classList.add('correct');
        }
        if(explain) explain.hidden = false;
      });
    });
  });

  // placeholder links
  document.querySelectorAll('[data-fill]').forEach(function(a){
    a.addEventListener('click', function(e){
      if(a.getAttribute('href')==='#'){ e.preventDefault(); alert('실제 URL로 교체 예정입니다 ('+a.getAttribute('data-fill')+')'); }
    });
  });
})();
