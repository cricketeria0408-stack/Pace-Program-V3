// ==================================================
// ANIMATIONS + MICRO-INTERACTIONS
// ==================================================
PP.Anim = {};

// Number counter animation
PP.Anim.count = (el, from, to, duration = 700, formatter = null) => {
  if (!el) return;
  from = Number(from) || 0;
  to = Number(to) || 0;
  const start = performance.now();
  const dur = duration;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const format = formatter || (v => v.toFixed(1));
  const step = (now) => {
    const elapsed = now - start;
    const t = Math.min(1, elapsed / dur);
    const eased = easeOut(t);
    const val = from + (to - from) * eased;
    el.innerHTML = format(val) + (el.dataset.suffix || '');
    if (t < 1) requestAnimationFrame(step);
    else el.innerHTML = format(to) + (el.dataset.suffix || '');
  };
  requestAnimationFrame(step);
};

// Toast notification
PP.Anim.toast = (msg, kind = '') => {
  const wrap = document.getElementById('toastWrap');
  if (!wrap) return;
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => t.remove(), 3200);
};

// PR / milestone celebration
PP.Anim.celebrate = (label, title, desc) => {
  const c = document.getElementById('celebrate');
  const inner = c.querySelector('.celebrate-inner');
  document.getElementById('celebLabel').textContent = label;
  document.getElementById('celebTitle').textContent = title;
  document.getElementById('celebDesc').textContent = desc || '';
  c.classList.add('show');
  // Particles
  const p = document.getElementById('celebParticles');
  p.innerHTML = '';
  const colors = ['#E63946', '#F4A261', '#7FB069', '#4A9EFF'];
  for (let i = 0; i < 40; i++) {
    const el = document.createElement('div');
    el.className = 'particle';
    const angle = (Math.PI * 2 * i) / 40 + Math.random() * 0.3;
    const dist = 200 + Math.random() * 300;
    el.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    el.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
    el.style.left = '50%';
    el.style.top = '50%';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.animationDelay = (Math.random() * 0.2) + 's';
    p.appendChild(el);
  }
  const dismiss = () => {
    c.classList.remove('show');
    c.removeEventListener('click', dismiss);
  };
  c.addEventListener('click', dismiss);
  setTimeout(dismiss, 3800);
};

// Detect and celebrate new speed PR
PP.Anim.checkSpeedPR = (newSpeed) => {
  const priors = PP.state.speedLog.filter(s => s.speed < newSpeed);
  const isPR = priors.length === PP.state.speedLog.length - 1 && PP.state.speedLog.length > 1;
  if (isPR) {
    PP.Anim.celebrate('NEW PERSONAL BEST', newSpeed.toFixed(1) + ' km/h', 'Speed record. Keep the front leg braced.');
  }
};

// Milestone check + celebrate
PP.Anim.checkAndCelebrateMilestones = () => {
  const unlocked = PP.checkMilestones();
  unlocked.forEach((m, i) => {
    setTimeout(() => {
      PP.Anim.celebrate('MILESTONE UNLOCKED', m.title, m.desc);
    }, i * 2000);
  });
};
