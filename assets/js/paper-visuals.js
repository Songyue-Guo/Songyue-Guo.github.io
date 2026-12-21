/* Eight-second paper storyboards. No third-party player or animation dependency. */
(() => {
  'use strict';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  if (typeof Element.prototype.animate !== 'function') return;

  document.querySelectorAll('[data-paper-animation]').forEach(card => {
    const kind = card.dataset.paperAnimation;
    const animationNames = { tarot: ' Tarot-SAM3 animation', mega: ' evidence-selection animation', fqora: ' FQora market animation', fedgr: ' FedGR animation', fedaim: ' FedAIM animation' };
    if (!Object.hasOwn(animationNames, kind)) return;
    const animationName = animationNames[kind];
    const button = card.querySelector('.mega-play');
    const label = card.querySelector('[data-play-label]');
    const icon = card.querySelector('.mega-play-icon');
    const duration = Math.min(15000, Math.max(3000, Number(card.dataset.duration) || 8000));
    let animations = [], state = 'idle', inView = false, seen = false, userPaused = false;
    let startTimer = 0;
    const updateButton = () => {
      button.hidden = motion.matches;
      const playing = state === 'playing';
      label.textContent = playing ? 'Pause' : state === 'paused' ? 'Play' : 'Replay';
      icon.textContent = playing ? 'Ⅱ' : state === 'paused' ? '▷' : '↻';
      button.setAttribute('aria-label', (playing ? 'Pause' : state === 'paused' ? 'Resume' : 'Replay') + animationName);
      card.dataset.playback = state;
    };
    const cancelTimer = () => { clearTimeout(startTimer); startTimer = 0; };
    const stop = () => {
      cancelTimer();
      animations.forEach(a => { a.onfinish = null; a.cancel(); });
      animations = []; state = 'idle'; userPaused = false;
      updateButton();
    };
    const pause = manual => {
      if (state !== 'playing') return;
      animations.forEach(a => a.pause());
      state = 'paused'; userPaused = manual;
      updateButton();
    };
    const resume = (manual = false) => {
      if (state !== 'paused' || motion.matches || document.hidden || (!inView && !manual)) return;
      animations.forEach(a => a.play());
      state = 'playing'; userPaused = false;
      updateButton();
    };
    const track = (name, frames) => {
      const target = card.querySelector('[data-track="' + name + '"]');
      if (!target) return null;
      const a = target.animate(frames, { duration, fill: 'both', easing: 'linear' });
      a.pause(); a.currentTime = 0;
      animations.push(a);
      return a;
    };
    const opacity = (name, points) => track(name, points.map(([offset, value]) => ({ offset, opacity: value })));
    const appear = (name, at, distance = 8) => track(name, [
      { offset: 0, opacity: 0, transform: 'translateY(' + distance + 'px)' },
      { offset: at, opacity: 0, transform: 'translateY(' + distance + 'px)', easing: 'cubic-bezier(.2,.8,.2,1)' },
      { offset: Math.min(at + .055, 1), opacity: 1, transform: 'translateY(0)' },
      { offset: 1, opacity: 1, transform: 'translateY(0)' }
    ]);
    const play = () => {
      if (motion.matches || document.hidden) return;
      stop(); seen = true;
      try {


        if (kind === 'tarot') {
          // Keep the same scene throughout. The unanimated SVG shows the final mask.
          opacity('infer', [[0,1],[.21,1],[.24,0],[1,0]]);
          opacity('compare', [[0,0],[.23,0],[.26,1],[.46,1],[.49,0],[1,0]]);
          opacity('correct', [[0,0],[.48,0],[.51,1],[.76,1],[.79,0],[1,0]]);
          opacity('result', [[0,0],[.78,0],[.81,1],[1,1]]);
          appear('target', .1, 5);
          opacity('box', [[0,0],[.23,0],[.29,1],[.43,1],[.49,0],[1,0]]);
          opacity('candidate', [[0,0],[.28,0],[.34,1],[.71,1],[.79,0],[1,0]]);
          opacity('extra', [[0,0],[.36,0],[.42,1],[.68,1],[.76,0],[1,0]]);
          opacity('missing', [[0,0],[.45,0],[.51,1],[.71,1],[.79,0],[1,0]]);
          opacity('points', [[0,0],[.49,0],[.54,1],[.7,1],[.77,0],[1,0]]);
          ['include','exclude'].forEach((point, i) => {
            const at = .5 + i * .09;
            track(point, [
              {offset:0, transform:'scale(0)'}, {offset:at, transform:'scale(0)'},
              {offset:at+.04, transform:'scale(1.3)'}, {offset:at+.07, transform:'scale(1)'},
              {offset:1, transform:'scale(1)'}
            ]);
          });
          track('mask', [
            {offset:0, clipPath:'inset(0 100% 0 0)'},
            {offset:.74, clipPath:'inset(0 100% 0 0)'},
            {offset:.86, clipPath:'inset(-4px)'}, {offset:1, clipPath:'inset(-4px)'}
          ]);
        } else if (kind === 'fedgr' || kind === 'fedaim') {
          // Four scenes share the same eight-second pacing. The final diagram is also the no-motion fallback.
          const gr = kind === 'fedgr';
          const scenes = gr ? ['gr-scene-data','gr-scene-local','gr-scene-server','gr-scene-result']
                            : ['aim-scene-data','aim-scene-route','aim-scene-interact','aim-scene-result'];
          opacity(scenes[0], [[0,1],[.215,1],[.24,0],[1,0]]);
          opacity(scenes[1], [[0,0],[.24,0],[.265,1],[.535,1],[.56,0],[1,0]]);
          opacity(scenes[2], [[0,0],[.56,0],[.585,1],[.815,1],[.84,0],[1,0]]);
          opacity(scenes[3], [[0,0],[.84,0],[.865,1],[1,1]]);
          const move = (name, from, to, start, end) => track(name, [
            {offset:0,transform:from},
            {offset:start,transform:from,easing:'cubic-bezier(.22,.68,.35,1)'},
            {offset:end,transform:to},
            {offset:1,transform:to}
          ]);
          const travel = (name, dx, dy, start, end) => track(name, [
            {offset:0,opacity:0,transform:'translate(0,0)'},
            {offset:start,opacity:0,transform:'translate(0,0)'},
            {offset:start+.012,opacity:1,transform:'translate(0,0)'},
            {offset:end-.015,opacity:1,transform:'translate('+dx+'px,'+dy+'px)'},
            {offset:end,opacity:0,transform:'translate('+dx+'px,'+dy+'px)'},
            {offset:1,opacity:0,transform:'translate('+dx+'px,'+dy+'px)'}
          ]);
          if (gr) {
            for (let i=0;i<3;i++) appear('gr-client-'+i, .012+i*.035, 10);
            appear('gr-levels', .115, 5);
            appear('gr-forces', .28, 0);
            // Features move in representation space; the imbalanced data counts remain unchanged.
            for (let i=0;i<4;i++) {
              move('gr-attract-'+i, 'translate('+(24+i*6)+'px,'+(i%2?12:-12)+'px)', 'translate(0,0)', .29+i*.012, .46+i*.014);
              move('gr-repel-'+i, 'translate('+(-38-i*4)+'px,'+(i%2?-9:9)+'px)', 'translate(0,0)', .31+i*.012, .48+i*.01);
            }
            for (let i=0;i<3;i++) travel('gr-update-'+i, 80-i*80, -25, .59+i*.022, .69+i*.022);
            move('gr-server-purple','translate(14px,0) scale(1.25)','translate(0,0) scale(1)',.63,.77);
            move('gr-server-green','translate(-14px,0) scale(1.25)','translate(0,0) scale(1)',.65,.79);
            appear('gr-regularizer', .68, 0);
            appear('gr-result-local', .845, 5); appear('gr-result-global', .86, 5); appear('gr-result-line', .89, 3);
          } else {
            for (let i=0;i<4;i++) appear('aim-client-'+i, .008+i*.025, 8);
            appear('aim-drift', .12, 0);
            move('aim-drift','scale(.45)','scale(1)',.13,.21);
            appear('aim-emd', .245, 5);
            appear('aim-extreme', .29, 6); appear('aim-nonextreme', .325, 6);
            // Follow the drawn routing paths into two bias-specific server branches.
            const route = (name, y, start) => track(name, [
              {offset:0,opacity:0,transform:'translate(0,0)'},
              {offset:start,opacity:0,transform:'translate(0,0)'},
              {offset:start+.01,opacity:1,transform:'translate(0,0)'},
              {offset:start+.04,opacity:1,transform:'translate(30px,0)'},
              {offset:start+.08,opacity:1,transform:'translate(30px,'+y+'px)'},
              {offset:start+.115,opacity:1,transform:'translate(57px,'+y+'px)'},
              {offset:start+.125,opacity:0,transform:'translate(57px,'+y+'px)'},
              {offset:1,opacity:0,transform:'translate(57px,'+y+'px)'}
            ]);
            route('aim-route-high', -37, .325); route('aim-route-low', 36, .365);
            appear('aim-server-left', .565, 5); appear('aim-server-right', .58, 5);
            appear('aim-entropy', .60, 0);
            travel('aim-exchange-right', 54, 0, .62, .705);
            travel('aim-exchange-left', -54, 0, .685, .77);
            appear('aim-global', .735, 7);
            appear('aim-result-emd', .845, 4); appear('aim-result-branches', .86, 4); appear('aim-result-interact', .89, 4);
          }
        } else if (kind === 'fqora') {
          // One persistent market; information, prices and utilities change over eight seconds.
          appear('fq-seller', .01, 7); appear('fq-buyer', .04, 7); appear('fq-arbiter', .10, 5);
          opacity('fq-phase-query', [[0,1],[.21,1],[.24,0],[1,0]]);
          opacity('fq-phase-price', [[0,0],[.21,0],[.25,1],[.44,1],[.48,0],[1,0]]);
          opacity('fq-phase-balance', [[0,0],[.44,0],[.48,1],[.80,1],[.84,0],[1,0]]);
          opacity('fq-phase-result', [[0,0],[.80,0],[.85,1],[1,1]]);
          track('fq-query-packet', [
            {offset:0,opacity:0,transform:'translateX(0)'},
            {offset:.10,opacity:0,transform:'translateX(0)'},
            {offset:.13,opacity:1,transform:'translateX(0)'},
            {offset:.22,opacity:1,transform:'translateX(-24px)'},
            {offset:.24,opacity:0,transform:'translateX(-24px)'},
            {offset:1,opacity:0,transform:'translateX(-24px)'}
          ]);
          track('fq-data-packet', [
            {offset:0,opacity:0,transform:'translateX(0)'},
            {offset:.20,opacity:0,transform:'translateX(0)'},
            {offset:.23,opacity:1,transform:'translateX(0)'},
            {offset:.32,opacity:1,transform:'translateX(24px)'},
            {offset:.34,opacity:0,transform:'translateX(24px)'},
            {offset:1,opacity:0,transform:'translateX(24px)'}
          ]);
          track('fq-halo', [
            {offset:0,opacity:0,transform:'scale(.9)'},
            {offset:.26,opacity:0,transform:'scale(.9)'},
            {offset:.32,opacity:.6,transform:'scale(1)'},
            {offset:.42,opacity:0,transform:'scale(1.2)'},
            {offset:.46,opacity:0,transform:'scale(.9)'},
            {offset:.53,opacity:.5,transform:'scale(1)'},
            {offset:.65,opacity:0,transform:'scale(1.2)'},
            {offset:.69,opacity:0,transform:'scale(.9)'},
            {offset:.74,opacity:.4,transform:'scale(1)'},
            {offset:.84,opacity:0,transform:'scale(1.2)'},
            {offset:1,opacity:0,transform:'scale(1.2)'}
          ]);
          // Schematic utility trade-offs, settling near one another without implying equality.
          track('fq-seller-utility', [
            {offset:0,opacity:.4,transform:'scaleX(.35)'},
            {offset:.30,opacity:.4,transform:'scaleX(.35)'},
            {offset:.42,opacity:1,transform:'scaleX(1.25)'},
            {offset:.58,opacity:1,transform:'scaleX(.72)'},
            {offset:.72,opacity:1,transform:'scaleX(1.10)'},
            {offset:.83,opacity:1,transform:'scaleX(1)'},
            {offset:1,opacity:1,transform:'scaleX(1)'}
          ]);
          track('fq-buyer-utility', [
            {offset:0,opacity:.4,transform:'scaleX(1.2)'},
            {offset:.30,opacity:.4,transform:'scaleX(1.2)'},
            {offset:.42,opacity:1,transform:'scaleX(.55)'},
            {offset:.58,opacity:1,transform:'scaleX(1.15)'},
            {offset:.72,opacity:1,transform:'scaleX(.92)'},
            {offset:.83,opacity:1,transform:'scaleX(1)'},
            {offset:1,opacity:1,transform:'scaleX(1)'}
          ]);
        } else {
        // Stage 1: candidate evidence; reranking fades as the hidden-state route opens.
        opacity('scene-pool', [[0,1],[.185,1],[.22,0],[1,0]]);
        opacity('scene-features', [[0,0],[.19,0],[.22,1],[.515,1],[.55,0],[1,0]]);
        opacity('scene-selection', [[0,0],[.525,0],[.555,1],[.825,1],[.86,0],[1,0]]);
        opacity('scene-result', [[0,0],[.835,0],[.875,1],[1,1]]);
        for (let i=0; i<6; i++) appear('pool-doc-' + i, .012 + i*.014, 12);
        opacity('rank-route', [[0,.7],[.08,.7],[.16,.22],[1,.22]]);
        appear('hidden-route', .075, 6);
        // Stage 2: middle-layer activations produce four information-gain features.
        for (let i=0; i<5; i++) track('layer-' + i, [
          {offset:0,opacity:.35,transform:'translateY(0)'},
          {offset:.23+i*.018,opacity:.35,transform:'translateY(0)'},
          {offset:.26+i*.018,opacity:1,transform:'translateY(-4px)'},
          {offset:.31+i*.018,opacity:i===0||i===4?.4:1,transform:'translateY(0)'},
          {offset:1,opacity:i===0||i===4?.4:1,transform:'translateY(0)'}
        ]);
        for (let i=0; i<4; i++) appear('feature-' + i, .28+i*.035, 6);
        track('feature-scan', [
          {offset:0,opacity:0,transform:'translateX(0)'},
          {offset:.30,opacity:0,transform:'translateX(0)'},
          {offset:.32,opacity:.7,transform:'translateX(0)'},
          {offset:.48,opacity:.7,transform:'translateX(315px)'},
          {offset:.50,opacity:0,transform:'translateX(315px)'},
          {offset:1,opacity:0,transform:'translateX(315px)'}
        ]);
        appear('gain-node', .41, 0);
        // Stage 3: joint selection. Two complementary documents cover A/B/C.
        for (let i=0; i<6; i++) {
          const selected = i===1 || i===4;
          track('candidate-' + i, [
            {offset:0,opacity:1,transform:'scale(1)'},
            {offset:.59,opacity:1,transform:'scale(1)'},
            {offset:.68,opacity:selected?1:.2,transform:selected?'scale(1.08)':'scale(.94)'},
            {offset:.76,opacity:selected?1:.2,transform:selected?'scale(1.02)':'scale(.94)'},
            {offset:1,opacity:selected?1:.2,transform:selected?'scale(1.02)':'scale(.94)'}
          ]);
        }
        appear('coverage-ab', .61, 0);
        appear('coverage-c', .69, 0);
        appear('set-connectors', .64, 0);
        appear('covered-A', .67, 0); appear('covered-B', .69, 0); appear('covered-C', .75, 0);
        appear('set-count', .76, 0);
        // Stage 4: selected evidence supports the cited answer; retain this frame.
        appear('result-doc-1', .845, 8); appear('result-doc-2', .865, 8);
        appear('result-flow', .88, 0); appear('result-answer', .90, 6);
        }
        const clock = track('progress', [{transform:'scaleX(0)'},{transform:'scaleX(1)'}]);
        if (!clock) { stop(); return; }
        clock.onfinish = () => {
          animations.forEach(a => { a.onfinish = null; a.cancel(); });
          animations = []; state = 'idle'; userPaused = false;
          updateButton();
        };
        state = 'playing';
        animations.forEach(a => a.play());
        updateButton();
      } catch (_) { stop(); }
    };
    const syncVisibility = () => {
      if (!inView || document.hidden) { cancelTimer(); pause(false); return; }
      if (state === 'paused' && !userPaused) resume();
      else if (!seen && !motion.matches && !startTimer) {
        // Let the publication row's entrance animation finish first.
        startTimer = setTimeout(() => { startTimer=0; if(inView && !document.hidden) play(); }, 650);
      }
    };
    const paper = card.closest('.paper');
    if (paper.id) {
      document.querySelectorAll('#news a[href^="#"]').forEach(link => {
        if (link.hash !== '#' + paper.id) return;
        link.addEventListener('click', event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          if (userPaused || motion.matches) return;
          stop();
          seen = false;
          syncVisibility();
        });
      });
    }
    button.addEventListener('click', () => {
      if (state === 'playing') pause(true);
      else if (state === 'paused') resume(true);
      else play();
    });
    card.addEventListener('pointerenter', () => {
      if (finePointer.matches && seen && state === 'idle' && inView) play();
    });
    if ('IntersectionObserver' in window) {
      try {
        const observer = new IntersectionObserver(entries => {
          entries.forEach(entry => { inView = entry.isIntersecting && entry.intersectionRatio >= .35; });
          syncVisibility();
        }, { threshold: [0, .35] });
        observer.observe(card);
      } catch (_) { inView = true; /* Manual playback still works. */ }
    } else { inView = true; /* No offscreen autoplay without an observer. */ }
    document.addEventListener('visibilitychange', syncVisibility);
    window.addEventListener('beforeprint', stop);
    window.addEventListener('pagehide', stop);
    motion.addEventListener('change', () => { stop(); if (!motion.matches) syncVisibility(); });
    updateButton();
  });
})();
