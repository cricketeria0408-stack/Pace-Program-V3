// ==================================================
// SVG RENDERERS
// ==================================================
PP.Charts = {};

// ============ SPEED ARC (signature) ============
PP.Charts.arc = () => {
  const wrap = document.getElementById('arcContainer');
  const status = document.getElementById('arcStatus');
  const baseline = PP.state.program.baseline;
  const target = PP.state.program.target;
  const cur = PP.latestSpeed();
  if (baseline == null || target == null) {
    wrap.innerHTML = `<div class="empty">Enter your baseline speed in <b>Log · Profile</b> to see the arc.</div>`;
    status.innerHTML = '';
    return;
  }
  const roadmap = PP.generateRoadmap();
  const range = Math.max(1, target - baseline);
  const pct = cur == null ? 0 : Math.max(0, Math.min(100, ((cur - baseline) / range) * 100));
  const ticks = roadmap.map((m, i) => {
    const p = roadmap.length > 1 ? (i / (roadmap.length - 1)) * 100 : 0;
    const done = m.targetSpeed <= (cur || baseline);
    return `
      <div class="arc-tick ${done ? 'done' : ''}" style="left:${p}%"></div>
      <div class="arc-label" style="left:${p}%">
        <span>${m.targetSpeed.toFixed(1)}</span>
        <span class="m">${m.label}</span>
      </div>`;
  }).join('');

  const nowMarker = cur != null ? `
    <div class="arc-tick now" style="left:${pct}%"></div>
    <div class="arc-label now" style="left:${pct}%">
      <span>${cur.toFixed(1)}</span>
      <span class="m">NOW</span>
    </div>` : '';

  wrap.innerHTML = `
    <div class="arc">
      <div class="arc-endpts">
        <div class="arc-endpt">${baseline.toFixed(1)}<small>Baseline</small></div>
        <div class="arc-endpt target">${target}<small>${new Date(PP.state.program.targetDate).toLocaleDateString('en', { month: 'short', year: 'numeric' })}</small></div>
      </div>
      <div class="arc-track">
        <div class="arc-fill" style="width:0%"></div>
        ${ticks}
        ${nowMarker}
      </div>
    </div>`;

  // Animate fill after render
  requestAnimationFrame(() => {
    const fill = wrap.querySelector('.arc-fill');
    if (fill) fill.style.width = pct + '%';
  });

  const mt = PP.currentMonthTarget();
  if (mt) {
    const diff = (cur || baseline) - mt.targetSpeed;
    if (diff >= 0) {
      status.innerHTML = `<div class="callout ok"><b>On or ahead of pace.</b> Month checkpoint: ${mt.targetSpeed.toFixed(1)} km/h. You're at ${(cur || baseline).toFixed(1)}.</div>`;
      document.getElementById('replanPanel').classList.remove('open');
    } else if (diff >= -1.5) {
      status.innerHTML = `<div class="callout warn"><b>Slightly behind.</b> Month target ${mt.targetSpeed.toFixed(1)}, you're at ${(cur || baseline).toFixed(1)} (${diff.toFixed(1)}). Check technique + effort.</div>`;
      document.getElementById('replanPanel').classList.remove('open');
    } else {
      status.innerHTML = `<div class="callout"><b>Off pace.</b> Month target ${mt.targetSpeed.toFixed(1)}, you're at ${(cur || baseline).toFixed(1)} (${diff.toFixed(1)}). See <b>Progress · Re-plan</b>.</div>`;
      document.getElementById('replanPanel').classList.add('open');
      PP.Charts.replan(diff);
    }
  } else status.innerHTML = '';

  // V4 checkpoint
  const cp = PP.state.program.checkpoint;
  if (cp && PP.today() <= cp.date) {
    const days = PP.daysBetween(PP.today(), cp.date);
    const gap = cp.speed - (cur || baseline);
    status.innerHTML += `<div class="callout info"><b>Checkpoint: ${cp.speed} km/h by ${new Date(cp.date).toLocaleDateString('en', { day: 'numeric', month: 'short' })}.</b> ${gap > 0 ? `+${gap.toFixed(1)} to go in ${days} days.` : 'Already there.'} Hit it and 125 by August stays live. Miss it by 2+ and the re-plan panel offers a later date.</div>`;
  }
};

// ============ SPEED HISTORY CHART ============
PP.Charts.speedChart = () => {
  const svg = document.getElementById('speedChart');
  if (!svg) return;
  const w = svg.clientWidth || 800, h = 240;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = '';
  const log = [...PP.state.speedLog].sort((a, b) => a.date.localeCompare(b.date));
  const roadmap = PP.generateRoadmap();
  if (!log.length && !roadmap.length) {
    svg.innerHTML = `<text x="${w/2}" y="${h/2}" text-anchor="middle" fill="#5C6068" font-family="Inter" font-size="12">Log a baseline speed to see the chart</text>`;
    return;
  }
  const startDate = new Date(PP.state.program.startDate);
  const targetDate = new Date(PP.state.program.targetDate);
  const totalDays = Math.max(1, PP.daysBetween(startDate, targetDate));
  const baseline = PP.state.program.baseline || (log[0] ? log[0].speed : 100);
  const target = PP.state.program.target;
  const yMin = Math.floor(baseline - 3);
  const yMax = Math.ceil(target + 2);
  const padL = 40, padR = 12, padT = 14, padB = 24;
  const x = d => padL + (PP.daysBetween(startDate, new Date(d)) / totalDays) * (w - padL - padR);
  const y = v => padT + (1 - (v - yMin) / (yMax - yMin)) * (h - padT - padB);

  let out = '';
  // Gridlines + y labels
  for (let g = yMin; g <= yMax; g += 2) {
    out += `<line x1="${padL}" y1="${y(g)}" x2="${w-padR}" y2="${y(g)}" stroke="#262E3A" stroke-width="1"/>`;
    out += `<text x="${padL-6}" y="${y(g)+3}" text-anchor="end" fill="#5C6068" font-family="JetBrains Mono" font-size="9">${g}</text>`;
  }
  // Target line
  out += `<line x1="${padL}" y1="${y(target)}" x2="${w-padR}" y2="${y(target)}" stroke="#E63946" stroke-width="1" stroke-dasharray="3 3"/>`;

  // Roadmap plan line
  if (roadmap.length) {
    let path = '';
    roadmap.forEach((m, i) => {
      const cx = x(PP.fmtDate(m.monthDate)), cy = y(m.targetSpeed);
      path += (i === 0 ? 'M' : 'L') + cx + ',' + cy + ' ';
    });
    const plan = `<path d="${path}" stroke="#4A9EFF" stroke-width="1.5" stroke-dasharray="4 3" fill="none" opacity=".55"/>`;
    out += plan;
  }

  // Block bands (subtle background)
  PP.BLOCKS.forEach(b => {
    const x1 = x(b.from), x2 = x(b.to);
    if (x2 < padL || x1 > w - padR) return;
    const cx1 = Math.max(padL, x1), cx2 = Math.min(w - padR, x2);
    out += `<rect x="${cx1}" y="${padT}" width="${cx2-cx1}" height="${h-padT-padB}" fill="${b.color}" opacity=".04"/>`;
  });

  // Actual line + dots
  if (log.length) {
    let actPath = '';
    log.forEach((p, i) => {
      const cx = x(p.date), cy = y(p.speed);
      actPath += (i === 0 ? 'M' : 'L') + cx + ',' + cy + ' ';
    });
    // draw-in animation via stroke-dasharray
    out += `<path id="actLine" d="${actPath}" stroke="#E63946" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    log.forEach(p => {
      out += `<circle cx="${x(p.date)}" cy="${y(p.speed)}" r="3.5" fill="#E63946"/>`;
    });
  }

  // Legend
  out += `
    <g transform="translate(${w-170},${padT+4})">
      <line x1="0" y1="0" x2="18" y2="0" stroke="#E63946" stroke-width="2"/>
      <text x="24" y="4" fill="#8B8F98" font-family="Inter" font-size="10">Actual</text>
      <line x1="0" y1="14" x2="18" y2="14" stroke="#4A9EFF" stroke-width="1.5" stroke-dasharray="4 3"/>
      <text x="24" y="18" fill="#8B8F98" font-family="Inter" font-size="10">Plan</text>
      <line x1="0" y1="28" x2="18" y2="28" stroke="#E63946" stroke-width="1" stroke-dasharray="3 3"/>
      <text x="24" y="32" fill="#8B8F98" font-family="Inter" font-size="10">Target ${target}</text>
    </g>`;

  svg.innerHTML = out;

  // Animate actual line draw
  const actLine = svg.getElementById('actLine');
  if (actLine) {
    const len = actLine.getTotalLength();
    actLine.style.strokeDasharray = len;
    actLine.style.strokeDashoffset = len;
    requestAnimationFrame(() => {
      actLine.style.transition = 'stroke-dashoffset 1s cubic-bezier(.165,.84,.44,1)';
      actLine.style.strokeDashoffset = 0;
    });
  }
};

// ============ CONSISTENCY RINGS ============
PP.Charts.rings = () => {
  const wrap = document.getElementById('ringsRow');
  const sessions = PP.getWeekConsistency();
  const brace = PP.getBraceThisWeek();
  const speed = PP.getSpeedThisWeek();
  const streak = PP.getWeekStreak();

  const R = 44, C = 2 * Math.PI * R;

  const ring = (label, value, target, unit, color, pct) => {
    const dash = C * Math.min(1, pct);
    return `
      <div class="ring">
        <div class="ring-inner">
          <svg class="ring-svg" viewBox="0 0 110 110">
            <circle cx="55" cy="55" r="${R}" class="ring-bg"/>
            <circle cx="55" cy="55" r="${R}" class="ring-fg ${color}" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-target="${C - dash}"/>
          </svg>
          <div class="ring-value">${value}<small>${unit}</small></div>
        </div>
        <div class="ring-label">${label}</div>
      </div>`;
  };

  const sPct = sessions.planned > 0 ? sessions.done / sessions.planned : 0;
  const bPct = brace.target > 0 ? brace.done / brace.target : 0;
  const spdPct = speed.done > 0 ? 1 : 0;

  wrap.innerHTML = [
    ring('Sessions this week', `${sessions.done}/${sessions.planned}`, sessions.planned, '', 'red', sPct),
    ring('Brace iso', `${brace.done}/${brace.target}`, brace.target, '', 'green', bPct),
    ring('Speed reading', speed.done > 0 ? '✓' : '—', 1, speed.done > 0 ? 'DONE' : 'PENDING', 'blue', spdPct),
    ring('Week streak', streak, 0, 'WEEKS', 'red', Math.min(1, streak / 12))
  ].join('');

  // Animate stroke-dashoffset in
  setTimeout(() => {
    wrap.querySelectorAll('.ring-fg').forEach(r => {
      r.style.strokeDashoffset = r.dataset.target;
    });
  }, 60);
};

// ============ GANTT / PROGRAM TIMELINE ============
PP.Charts.gantt = () => {
  const wrap = document.getElementById('ganttContainer');
  const cardsWrap = document.getElementById('blockCards');
  const w = 800, h = 100;
  const startDate = new Date(PP.BLOCKS[0].from);
  const endDate = new Date(PP.BLOCKS[PP.BLOCKS.length - 1].to);
  const totalDays = PP.daysBetween(startDate, endDate);
  const padL = 10, padR = 10, padT = 30, padB = 30;
  const x = (d) => padL + (PP.daysBetween(startDate, new Date(d)) / totalDays) * (w - padL - padR);

  let bars = '';
  PP.BLOCKS.forEach((b, i) => {
    const x1 = x(b.from), x2 = x(b.to);
    bars += `<rect x="${x1}" y="${padT}" width="${Math.max(2, x2-x1)}" height="30" fill="${b.color}" opacity=".22" rx="4"/>`;
    bars += `<rect x="${x1}" y="${padT}" width="${Math.max(2, x2-x1)}" height="30" fill="none" stroke="${b.color}" stroke-width="1" rx="4"/>`;
    // Label
    const midX = (x1 + x2) / 2;
    const barW = x2 - x1;
    if (barW > 50) {
      bars += `<text x="${midX}" y="${padT + 19}" text-anchor="middle" fill="#E8E4DA" font-family="JetBrains Mono" font-size="9" font-weight="600" letter-spacing="1">${b.label.split(' ')[0]}</text>`;
    }
  });

  // Month markers
  let months = '';
  const startD = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const endD = new Date(endDate);
  for (let d = new Date(startD); d <= endD; d.setMonth(d.getMonth() + 1)) {
    const px = x(d);
    if (px < padL || px > w - padR) continue;
    months += `<line x1="${px}" y1="${padT+30}" x2="${px}" y2="${padT+34}" stroke="#5C6068" stroke-width="1"/>`;
    months += `<text x="${px}" y="${padT+46}" text-anchor="middle" fill="#8B8F98" font-family="JetBrains Mono" font-size="8">${d.toLocaleString('en', { month: 'short' })}</text>`;
  }

  // Now marker
  const now = new Date();
  const nowX = x(now);
  let nowMark = '';
  if (nowX >= padL && nowX <= w - padR) {
    nowMark = `
      <line x1="${nowX}" y1="${padT-6}" x2="${nowX}" y2="${padT+36}" stroke="#E63946" stroke-width="2"/>
      <circle cx="${nowX}" cy="${padT-6}" r="4" fill="#E63946"/>
      <text x="${nowX}" y="${padT-12}" text-anchor="middle" fill="#E63946" font-family="JetBrains Mono" font-size="9" font-weight="700" letter-spacing="1">NOW</text>`;
  }

  wrap.innerHTML = `<div class="gantt"><svg class="gantt-svg" viewBox="0 0 ${w} ${h}">${bars}${months}${nowMark}</svg></div>`;

  const currentBlock = PP.getCurrentBlock();
  document.getElementById('currentBlockPill').textContent = currentBlock.label;
  document.getElementById('currentBlockPill').style.borderColor = currentBlock.color;
  document.getElementById('currentBlockPill').style.color = currentBlock.color;

  // Block cards
  cardsWrap.innerHTML = `<div class="block-cards">${PP.BLOCKS.map(b => {
    const isCurrent = b.id === currentBlock.id;
    return `
      <div class="block-card ${isCurrent ? 'current' : ''}" style="border-left-color:${b.color}">
        <div class="block-card-label">${b.label}${isCurrent ? ' · NOW' : ''}</div>
        <div class="block-card-range">${b.from} → ${b.to}</div>
        <div class="block-card-note">${b.note}</div>
        <div class="block-card-meta"><b>${b.sessionsPerWeek}</b> sessions/wk</div>
      </div>`;
  }).join('')}</div>`;
};

// ============ REPLAN ============
PP.Charts.replan = (diff) => {
  const cur = PP.latestSpeed();
  const target = PP.state.program.target;
  const rm = PP.generateRoadmap();
  const monthsLeft = Math.max(1, rm.filter(m => m.monthDate >= new Date()).length);
  const needed = target - cur;
  const currentRate = needed / monthsLeft;
  const feasibleRate = 1.5;
  const monthsNeeded = Math.ceil(needed / feasibleRate);
  const newDate = new Date();
  newDate.setMonth(newDate.getMonth() + monthsNeeded);
  const feasibleTarget = Math.round((cur + feasibleRate * monthsLeft) * 2) / 2;

  document.getElementById('replanBody').innerHTML = `
    <p class="para">You're ${Math.abs(diff).toFixed(1)} km/h behind this month's checkpoint. To hit ${target} in ${monthsLeft} months you'd need <b>${currentRate.toFixed(1)} km/h/month</b> — above the sustainable rate (~1.5).</p>
    <div class="grid g2">
      <div class="block-card">
        <div class="block-card-label">Option A · Extend timeline</div>
        <p class="block-card-note" style="margin-top:8px">Keep ${target}, move date to <b>${newDate.toLocaleDateString('en', { month: 'short', year: 'numeric' })}</b>. Realistic gain preserved.</p>
        <button class="btn sm" style="margin-top:10px" data-replan="extend" data-value="${newDate.toISOString().slice(0,10)}">Apply extend</button>
      </div>
      <div class="block-card">
        <div class="block-card-label">Option B · Lower target</div>
        <p class="block-card-note" style="margin-top:8px">Keep date, drop target to <b>${feasibleTarget}</b> km/h. Achievable version now, revisit 125 next cycle.</p>
        <button class="btn sm" style="margin-top:10px" data-replan="target" data-value="${feasibleTarget}">Apply lower target</button>
      </div>
    </div>
    <p class="hint">Don't intensify silently. Flag it in a Claude chat first.</p>
  `;
};
