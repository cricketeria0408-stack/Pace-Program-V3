// ==================================================
// UI RENDERING
// ==================================================
PP.UI = {};

// ============ HEADER STATS ============
PP.UI.header = () => {
  const cur = PP.latestSpeed();
  const tgt = PP.state.program.target;
  const daysLeft = Math.max(0, PP.daysBetween(new Date(), new Date(PP.state.program.targetDate)));
  const el = document.getElementById('hdrStats');
  el.innerHTML = `
    <div class="stat-block">
      <div class="stat-label">Current</div>
      <div class="stat-val accent mono" id="hdrCur">${cur != null ? cur.toFixed(1) : '—'}<small>km/h</small></div>
    </div>
    <div class="stat-block">
      <div class="stat-label">Target</div>
      <div class="stat-val mono">${tgt}<small>km/h</small></div>
    </div>
    <div class="stat-block">
      <div class="stat-label">Days left</div>
      <div class="stat-val mono" id="hdrDays">${daysLeft}</div>
    </div>`;
  const bt = document.getElementById('brandTitle');
  if (bt) bt.textContent = `${tgt} · ${new Date(PP.state.program.targetDate).toLocaleDateString('en', { month: 'short', year: 'numeric' })}`;
  const block = PP.getCurrentBlock();
  const pill = document.getElementById('phasePill');
  pill.textContent = block.label;
  pill.style.color = block.color;
  pill.style.borderColor = block.color;
};

// ============ TODAY PLAN ============
PP.UI.todayPlan = () => {
  const now = new Date();
  const sessType = PP.getPlannedSessionType(now);
  const tpl = PP.SESSION_TEMPLATES[sessType];
  const label = tpl ? tpl.label : 'REST';
  const note = PP.getSessionNote(sessType);
  document.getElementById('todayDayPill').textContent = now.toLocaleDateString('en', { weekday: 'short' }).toUpperCase();
  const isOff = sessType === 'off';
  const gt = PP.backGate();
  const gateLine = isOff ? '' : gt.level === 'red' ? `<div class="callout">Back ${gt.pain}/10 — today becomes a <b>recovery day</b>.</div>`
    : gt.level === 'amber' ? `<div class="callout warn">Back ${gt.pain}/10 — risky drills will be swapped.</div>`
    : gt.level === 'unrated' ? `<p class="hint">Rate your back below first — it decides this session.</p>` : '';
  document.getElementById('todayPlan').innerHTML = `
    <div style="margin-bottom:10px"><span class="badge">${label}</span></div>
    ${gateLine}
    <p class="para" style="margin-bottom:12px">${note}</p>
    ${isOff ? '<div class="hint">Nothing planned. Rest is training.</div>' :
      `<button class="btn primary" id="buildTodayBtn">Build this session →</button>`}
  `;
  document.getElementById('daysTo').textContent = Math.max(0, PP.daysBetween(new Date(), new Date(PP.state.program.targetDate)));
  document.getElementById('sessionsLogged').textContent = PP.state.workoutLog.length;
  document.getElementById('weekStreak').textContent = PP.getWeekStreak() + ' wk';

  // Dynamic cue (from coaching state)
  const cue = PP.state.coaching.activeCue;
  const cueLine = document.getElementById('cueLine');
  const cueDesc = document.getElementById('cueDesc');
  if (cue && cueLine) {
    cueLine.textContent = cue.text;
    let extra = cue.desc || '';
    if (cue.reviewOn) extra += ` <span style="color:var(--amber)">Review ${cue.reviewOn}.</span>`;
    cueDesc.innerHTML = extra;
  }

  // Active-fault drill nudge on Today
  const nudge = document.getElementById('todayDrillNudge');
  if (nudge) {
    const active = PP.getActiveFaults();
    if (active.length) {
      const primary = active.find(f => f.track.escalated) || active[0];
      nudge.innerHTML = `<div class="callout warn" style="margin-top:14px"><b>${active.length} active fault${active.length>1?'s':''} from video log.</b> ${primary.track.escalated ? 'Primary focus: ' : 'Top: '}${primary.name}. Drills are on the <b>Session</b> tab.</div>`;
    } else nudge.innerHTML = '';
  }
};

// ============ BACK PANEL (v4) ============
PP.UI.backPanel = () => {
  const chips = document.getElementById('painChips');
  if (!chips) return;
  const e = PP.peekBackEntry();
  const cur = e ? e.pain : null;
  chips.innerHTML = Array.from({ length: 11 }, (_, v) => {
    const cls = v >= 5 ? 'r' : v >= 3 ? 'a' : 'g';
    return `<button type="button" class="pain-chip ${cls} ${cur === v ? 'selected' : ''}" data-pain="${v}">${v}</button>`;
  }).join('');

  const g = PP.backGate();
  const pill = document.getElementById('backGatePill');
  const note = document.getElementById('backGateNote');
  const map = {
    green: ['GREEN · FULL PLAN', 'pill green', `<div class="callout ok">Full plan today. Keep doing the block.</div>`],
    amber: ['AMBER · SWAPS ON', 'pill amber', `<div class="callout warn">Impact plyos, loaded bending and sprints are swapped for back-safe versions automatically. Weighted balls off.</div>`],
    red:   ['RED · RECOVERY', 'pill red', `<div class="callout">No gym power, no bowling today — recovery session instead. If pain goes into the leg, or you get numbness, tingling or weakness, see your doctor.</div>`],
    unrated: ['RATE IT', 'pill', `<p class="hint">Tap a number. It takes one second and decides today's session.</p>`]
  };
  const m = map[g.level];
  pill.textContent = m[0]; pill.className = m[1];
  note.innerHTML = g.source === 'yesterday' ? `<p class="hint">Using yesterday's rating (${g.pain}) until you rate today.</p>` + m[2] : m[2];

  const done = e ? e.items : [];
  document.getElementById('backBlockTitle').textContent = `${Math.round(PP.BACK_BLOCK_MIN)}-min back block · ${done.length}/${PP.BACK_BLOCK.length}`;
  const st = PP.getBackStreak();
  document.getElementById('backStreak').textContent = `${st} day streak`;
  document.getElementById('backBlockList').innerHTML = PP.BACK_BLOCK.map((b, i) => {
    const d = done.includes(i);
    return `<div class="back-item">
      <div class="drill-check ${d ? 'done' : ''}" data-backitem="${i}">✓</div>
      <div class="drill-main">
        <div class="drill-name ${d ? 'done' : ''}">${b.name}</div>
        <div class="drill-rx">${b.rx}</div>
        <div class="drill-note">${b.note}</div>
      </div>
    </div>`;
  }).join('');
};

// ============ BACK & BODY TREND (v4) ============
PP.UI.bodyTrend = () => {
  const wrap = document.getElementById('bodyTrend');
  if (!wrap) return;
  // pain sparkline, last 28 days
  const days = [];
  for (let i = 27; i >= 0; i--) {
    const d = PP.localDate(PP.addDays(new Date(), -i));
    const e = PP.peekBackEntry(d);
    days.push({ d, pain: e && e.pain != null ? e.pain : null, block: PP.backBlockDone(d) });
  }
  const w = 560, h = 90, pad = 6, bw = (w - pad * 2) / days.length;
  const bars = days.map((x, i) => {
    const xx = pad + i * bw;
    const col = x.pain == null ? '#262E3A' : x.pain >= 5 ? '#E63946' : x.pain >= 3 ? '#F4A261' : '#7FB069';
    const hh = x.pain == null ? 4 : Math.max(4, (x.pain / 10) * (h - 24));
    const dot = x.block ? `<circle cx="${xx + bw / 2}" cy="${h - 4}" r="2.2" fill="#4A9EFF"/>` : '';
    return `<rect x="${xx + 1}" y="${h - 12 - hh}" width="${bw - 2}" height="${hh}" rx="2" fill="${col}"/>${dot}`;
  }).join('');
  const rated = days.filter(x => x.pain != null);
  const avg = rated.length ? (rated.reduce((a, b) => a + b.pain, 0) / rated.length).toFixed(1) : '—';
  const blocks = days.filter(x => x.block).length;

  // weekly body entries
  const wl = [...PP.state.weightLog].sort((a, b) => a.date.localeCompare(b.date));
  const withWaist = wl.filter(x => x.waist);
  const first = withWaist[0], last = withWaist[withWaist.length - 1];
  const waistDelta = first && last && first !== last ? (last.waist - first.waist) : null;
  const rows = [...wl].reverse().slice(0, 8);
  let warn = '';
  // your own trigger: weight gain. Flag a fast rise in waist.
  if (withWaist.length >= 2) {
    const a = withWaist[withWaist.length - 2], b = last;
    if (b.waist - a.waist >= 1.5) warn = `<div class="callout warn"><b>Waist up ${(b.waist - a.waist).toFixed(1)} cm since ${a.date}.</b> Weight gain is one of your back triggers — worth tightening food this week.</div>`;
  }

  wrap.innerHTML = `
    <div class="grid g3">
      <div class="pb"><div class="pb-label">Avg back pain · 28d</div><div class="pb-value mono">${avg}<small>/10</small></div></div>
      <div class="pb"><div class="pb-label">Back blocks · 28d</div><div class="pb-value mono">${blocks}<small>/28</small></div></div>
      <div class="pb"><div class="pb-label">Waist change</div><div class="pb-value mono">${waistDelta == null ? '—' : (waistDelta > 0 ? '+' : '') + waistDelta.toFixed(1)}<small>cm</small></div><div class="pb-meta">${first ? 'since ' + first.date : 'log waist weekly'}</div></div>
    </div>
    <svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${bars}</svg>
    <p class="hint">Bars = daily back rating (green 0-2, amber 3-4, red 5+). Blue dot = 15-min block done.</p>
    ${warn}
    ${rows.length ? `<table><thead><tr><th>Date</th><th>Weight</th><th>Waist</th></tr></thead><tbody>${rows.map(r => `<tr><td class="mono">${r.date}</td><td class="mono">${r.bw != null ? r.bw + ' kg' : '—'}</td><td class="mono">${r.waist ? r.waist + ' cm' : '—'}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Log weight + waist once a week from Quick log.</div>'}
  `;
};

// ============ SESSION SELECT ============
PP.UI.sessionSelectOptions = () => {
  const sel = document.getElementById('sessType');
  const opts = PP.getAllSessionTypes();
  sel.innerHTML = opts.map(o => `<option value="${o.value}">${o.label}</option>`).join('');
  const block = PP.getCurrentBlock();
  document.getElementById('sessPhaseNote').innerHTML = `Current phase: <b>${block.label}</b> · ${block.note}`;
};

// ============ SESSION OUTPUT ============
PP.UI.renderSession = (sess) => {
  document.getElementById('sessionOutTitle').textContent = sess.label;
  const pill = document.getElementById('sessionOutPill');
  pill.textContent = sess.block.label;
  pill.style.color = sess.block.color;
  pill.style.borderColor = sess.block.color;
  let extra = '';
  const g = sess.gate || { level: 'unrated' };
  if (g.level === 'unrated') extra += `<div class="callout info"><b>Back not rated today.</b> Rate it on the Today tab — the session adjusts itself on a bad day.</div>`;
  if (g.level === 'green') extra += `<div class="callout ok"><b>Back ${g.pain}/10 · green.</b> Full session.</div>`;
  if (g.level === 'amber') extra += `<div class="callout warn"><b>Back ${g.pain}/10 · amber.</b> Impact, loaded bending and heavy spinal load swapped out:<ul class="swap-list">${sess.swaps.map(x => `<li>${x.from} → <b>${x.to}</b></li>`).join('')}</ul></div>`;
  if (g.level === 'red') extra += `<div class="callout"><b>Back ${g.pain}/10 · red.</b> ${sess.redOverride ? 'Today\'s session replaced by a recovery day.' : ''} If pain spreads into the leg, or you get numbness or tingling, see your doctor.</div>`;
  if (sess.plyo) extra += `<p class="hint" style="margin-top:10px">Plyo stage <b>${sess.plyo.stage}</b>${sess.plyo.dropped ? ` (dropped from ${sess.plyo.base} — back flared in the last 7 days)` : ''}: ${sess.plyo.stage === 1 ? 'landing + stick' : sess.plyo.stage === 2 ? 'bounding + lateral' : 'reactive'}.</p>`;
  document.getElementById('sessionOutNote').innerHTML = `<p class="para" style="margin-bottom:10px">${sess.note}</p>${extra}<div style="height:10px"></div>`;
  const body = document.getElementById('sessionOutBody');
  if (!sess.exercises.length) {
    body.innerHTML = '<div class="empty">No exercises today — recovery is the training.</div>';
  } else {
    body.innerHTML = sess.exercises.map((ex, i) => `
      <div class="exercise" data-ex-id="${ex.id}">
        <div class="ex-main">
          <div class="ex-name">${ex.name}</div>
          <div class="ex-meta">
            <span><b>${ex.sets}</b> sets</span>
            <span><b>${ex.reps}</b></span>
            <span><b>${ex.load}</b></span>
          </div>
          <div class="ex-cue">${ex.cue}</div>
        </div>
        <div class="ex-actions">
          <div class="ex-cat">${ex.cat}</div>
          <select class="ex-rpe" data-ex="${ex.id}">
            <option value="">RPE?</option>
            <option value="6">6 · easy</option>
            <option value="7">7 · moderate</option>
            <option value="8">8 · hard</option>
            <option value="9">9 · v.hard</option>
            <option value="10">10 · max</option>
          </select>
        </div>
      </div>`).join('');
  }
  document.getElementById('sessionOut').classList.add('open');
  document.getElementById('sessionOut').dataset.type = sess.type;
};

// ============ SPEED HISTORY TABLE ============
PP.UI.speedTable = () => {
  const wrap = document.getElementById('speedTableWrap');
  if (!PP.state.speedLog.length) { wrap.innerHTML = '<div class="empty">No speed readings yet.</div>'; return; }
  const rows = [...PP.state.speedLog].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  wrap.innerHTML = `
    <table>
      <thead><tr><th>Date</th><th>Speed</th><th>Context</th><th>Δ</th><th></th></tr></thead>
      <tbody>
        ${rows.map((r, i) => {
          const prev = rows[i + 1];
          let ch = '', chClass = 'trend-flat';
          if (prev) {
            const d = r.speed - prev.speed;
            ch = (d >= 0 ? '+' : '') + d.toFixed(1);
            chClass = d > 0.2 ? 'trend-up' : d < -0.2 ? 'trend-down' : 'trend-flat';
          }
          return `<tr>
            <td class="mono">${r.date}</td>
            <td class="mono"><b>${r.speed.toFixed(1)}</b> km/h</td>
            <td>${r.context}</td>
            <td class="mono ${chClass}">${ch}</td>
            <td><button class="btn ghost sm" data-del-speed="${r.date}::${r.speed}">×</button></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>`;
};

// ============ PB GRID ============
PP.UI.pbGrid = () => {
  const pbs = PP.getPBs();
  const wrap = document.getElementById('pbGrid');
  wrap.innerHTML = pbs.map(pb => {
    const hasValue = pb.value > 0;
    return `<div class="pb">
      <div class="pb-label">${pb.label}</div>
      <div class="pb-value mono">${hasValue ? pb.value.toFixed(pb.id === 'eur' ? 2 : 1) : '—'}<small>${pb.unit}</small></div>
      <div class="pb-meta">${pb.date || '—'}</div>
    </div>`;
  }).join('');
};

// ============ MILESTONE GRID ============
PP.UI.milestoneGrid = () => {
  const wrap = document.getElementById('milestoneGrid');
  const ms = PP.getMilestoneStates();
  wrap.innerHTML = ms.map(m => `
    <div class="ms ${m.unlocked ? 'unlocked' : 'locked'}">
      <div class="ms-icon">${m.icon}</div>
      <div class="ms-title">${m.title}</div>
      <div class="ms-desc">${m.desc}</div>
      ${m.unlocked ? `<div class="ms-date">${m.date}</div>` : ''}
    </div>`).join('');
};

// ============ ROADMAP ============
PP.UI.roadmap = () => {
  const rm = PP.generateRoadmap();
  const wrap = document.getElementById('roadmapBody');
  if (!rm.length) { wrap.innerHTML = '<div class="empty">Enter baseline &amp; target in <b>Log · Profile</b>.</div>'; return; }
  const cur = PP.latestSpeed();
  const now = new Date();
  wrap.innerHTML = `<table>
    <thead><tr><th>Month</th><th>Block</th><th>Target</th><th>Δ</th><th></th></tr></thead>
    <tbody>${rm.map(m => {
      const isPast = m.monthDate < now;
      const isCurrent = m.monthDate.getFullYear() === now.getFullYear() && m.monthDate.getMonth() === now.getMonth();
      let status = '';
      if (isCurrent) {
        const diff = (cur || PP.state.program.baseline) - m.targetSpeed;
        status = diff >= 0 ? '<span class="pill green">on pace</span>' : diff >= -1.5 ? `<span class="pill amber">-${Math.abs(diff).toFixed(1)}</span>` : `<span class="pill red">-${Math.abs(diff).toFixed(1)}</span>`;
      } else if (isPast) status = '<span class="pill">past</span>';
      const cp = PP.state.program.checkpoint;
      const cpDate = cp ? new Date(cp.date) : null;
      const isCp = cpDate && m.monthDate.getFullYear() === cpDate.getFullYear() && m.monthDate.getMonth() === cpDate.getMonth();
      if (isCp && !status) status = `<span class="pill blue">checkpoint ${cp.speed}</span>`;
      return `<tr>
        <td class="mono">${m.label}</td>
        <td><span style="color:${m.color}">●</span> ${m.blockLabel}</td>
        <td class="mono"><b>${m.targetSpeed.toFixed(1)}</b> km/h</td>
        <td class="mono">+${m.gain.toFixed(1)}</td>
        <td>${status}</td>
      </tr>`;
    }).join('')}</tbody></table>`;
  const st = document.getElementById('roadmapStatus');
  const mt = PP.currentMonthTarget();
  if (mt && cur != null) {
    const d = cur - mt.targetSpeed;
    st.textContent = d >= 0 ? 'ON PACE' : d >= -1.5 ? 'SLIGHTLY BEHIND' : 'OFF PACE';
    st.className = 'pill ' + (d >= 0 ? 'green' : d >= -1.5 ? 'amber' : 'red');
  } else { st.textContent = 'AWAITING DATA'; st.className = 'pill'; }
};

// ============ TESTS ============
PP.UI.tests = () => {
  const wrap = document.getElementById('testTableWrap');
  if (!PP.state.physicalTests.length) {
    wrap.innerHTML = `<div class="callout info"><b>PaceLab baseline (2024, age 27):</b> CMJ 32 · SJ 38 · LJ 230 · Chest 670 · Overhead 630 · Sit-up 380. First priority: <b>CMJ &gt; SJ</b> (yours was backwards — 32 &lt; 38 means elastic energy leak).</div>`;
    return;
  }
  const rows = [...PP.state.physicalTests].sort((a, b) => b.date.localeCompare(a.date));
  wrap.innerHTML = `<table>
    <thead><tr><th>Date</th><th>CMJ</th><th>SJ</th><th>EUR</th><th>LJ</th><th>Chest</th><th>OH</th><th>Sit-up</th></tr></thead>
    <tbody>${rows.map(t => {
      const eur = (t.cmj && t.sj) ? (t.cmj / t.sj).toFixed(2) : '—';
      const eurGood = t.cmj && t.sj && t.cmj > t.sj;
      return `<tr>
        <td class="mono">${t.date}</td>
        <td class="mono">${t.cmj ?? '—'}</td>
        <td class="mono">${t.sj ?? '—'}</td>
        <td class="mono ${eurGood ? 'trend-up' : 'trend-down'}">${eur}</td>
        <td class="mono">${t.lj ?? '—'}</td>
        <td class="mono">${t.cp ?? '—'}</td>
        <td class="mono">${t.oh ?? '—'}</td>
        <td class="mono">${t.su ?? '—'}</td>
      </tr>`;
    }).join('')}</tbody></table>
    <p class="hint">EUR = CMJ / SJ. Should be > 1.0. 2024 baseline: 0.84 (backwards).</p>`;
};

// ============ VIDEOS ============
PP.UI.videos = () => {
  const wrap = document.getElementById('videoListWrap');
  if (!PP.state.videoLog.length) { wrap.innerHTML = '<div class="empty">No videos logged yet.</div>'; return; }
  wrap.innerHTML = [...PP.state.videoLog].sort((a, b) => b.date.localeCompare(a.date)).map(v => `
    <div style="padding:12px 0;border-bottom:1px solid var(--line)">
      <div class="row" style="justify-content:space-between">
        <div>
          <div><span class="badge">${v.date}</span> <span class="badge">${v.angle}</span></div>
          <div style="margin-top:6px;font-size:13px">${v.url ? `<a href="${v.url}" target="_blank" style="color:var(--blue);text-decoration:none">${v.url}</a>` : '—'}</div>
          ${v.notes ? `<div style="font-size:12px;color:var(--muted);margin-top:4px">${v.notes}</div>` : ''}
        </div>
        <button class="btn ghost sm" data-del-video="${v.date}::${v.url}">×</button>
      </div>
    </div>`).join('');
};

// ============ WORKOUT HISTORY ============
PP.UI.workoutHist = () => {
  const wrap = document.getElementById('workoutHist');
  if (!PP.state.workoutLog.length) { wrap.innerHTML = '<div class="empty">No workouts logged yet.</div>'; return; }
  const rows = [...PP.state.workoutLog].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
  wrap.innerHTML = `<table>
    <thead><tr><th>Date</th><th>Session</th><th>#</th><th>Avg RPE</th></tr></thead>
    <tbody>${rows.map(w => {
      const rpes = w.exercises.map(e => e.rpe).filter(r => r);
      const avg = rpes.length ? (rpes.reduce((a, b) => a + b, 0) / rpes.length).toFixed(1) : '—';
      return `<tr>
        <td class="mono">${w.date}</td>
        <td>${PP.SESSION_TEMPLATES[w.type]?.label ?? w.type}</td>
        <td class="mono">${w.exercises.length}</td>
        <td class="mono">${avg}</td>
      </tr>`;
    }).join('')}</tbody></table>`;
};

// ============ PROFILE FORM ============
PP.UI.loadProfile = () => {
  document.getElementById('pBaseline').value = PP.state.program.baseline ?? '';
  document.getElementById('pTarget').value = PP.state.program.target;
  document.getElementById('pTargetDate').value = PP.state.program.targetDate;
  document.getElementById('pStart').value = PP.state.program.startDate;
  document.getElementById('pBw').value = PP.latestWeight();
  document.getElementById('pArm').value = PP.state.profile.arm || 'R';
  document.getElementById('sessBw').value = PP.latestWeight();
  PP.UI.medBallChips();
};

// ============ MED BALL WEIGHT CHIPS ============
PP.UI.medBallChips = () => {
  const wrap = document.getElementById('medBallChips');
  if (!wrap) return;
  const cur = PP.medBall();
  const opts = [1, 2, 3, 4, 5, 6, 8, 10];
  wrap.innerHTML = opts.map(w =>
    `<button type="button" class="mb-chip ${w === cur ? 'selected' : ''}" data-medball="${w}">${w} kg</button>`
  ).join('');
};

// ============ MATCH LOG FORM ============
PP.UI.showMatchForm = (existing = null) => {
  const wrap = document.getElementById('matchFormWrap');
  const m = existing || { date: PP.today(), overs: 0, maidens: 0, wickets: 0, dots: 0, runs: 0,
    sliders: { rhythm: 3, confidence: 3, decision: 3, brace: 3 },
    tags: [], variables: [], missing: '', worked: '', fix: '' };
  const tagsBy = (group) => PP.MATCH_TAGS.filter(t => t.group === group);
  const isSelected = id => m.tags.includes(id);
  const isVarSelected = id => (m.variables || []).includes(id);
  wrap.innerHTML = `
    <div class="grid g3" style="margin-bottom:12px">
      <div><label>Date</label><input type="date" id="mDate" value="${m.date}"/></div>
      <div><label>Opposition (opt)</label><input type="text" id="mOpp" value="${m.opposition||''}" placeholder="—"/></div>
      <div><label>Format</label><select id="mFormat">
        <option value="T20" ${m.format==='T20'?'selected':''}>T20</option>
        <option value="40" ${m.format==='40'?'selected':''}>40-over</option>
        <option value="50" ${m.format==='50'?'selected':''}>50-over</option>
        <option value="other" ${m.format==='other'?'selected':''}>Other</option>
      </select></div>
    </div>

    <label>Figures</label>
    <div class="match-figures">
      <div class="figure"><input type="number" id="mOvers" value="${m.overs}" min="0" step="0.1" inputmode="decimal"/><div class="figure-label">Overs</div></div>
      <div class="figure"><input type="number" id="mMaidens" value="${m.maidens}" min="0" inputmode="numeric"/><div class="figure-label">Maidens</div></div>
      <div class="figure"><input type="number" id="mWickets" value="${m.wickets}" min="0" inputmode="numeric"/><div class="figure-label">Wickets</div></div>
      <div class="figure"><input type="number" id="mDots" value="${m.dots}" min="0" inputmode="numeric"/><div class="figure-label">Dots</div></div>
      <div class="figure"><input type="number" id="mRuns" value="${m.runs}" min="0" inputmode="numeric"/><div class="figure-label">Runs</div></div>
    </div>

    <div style="margin-top:18px">
      <label>How it felt (1 = poor, 5 = elite)</label>
      ${['rhythm','confidence','decision','brace'].map(k => {
        const lbl = { rhythm:'Rhythm', confidence:'Confidence', decision:'Decision quality (mid-over)', brace:'Front-leg brace' }[k];
        return `<div class="match-slider-row">
          <div class="match-slider-label">${lbl}</div>
          <div class="row" style="gap:12px"><input type="range" min="1" max="5" value="${m.sliders[k]}" id="mS_${k}" style="width:180px"/><span class="match-slider-val mono" id="mV_${k}">${m.sliders[k]}</span></div>
        </div>`;
      }).join('')}
    </div>

    <div style="margin-top:18px">
      <label>What described the day</label>
      ${['rhythm','combo','routine','adapt','tech','feel'].map(group => `
        <div class="tag-group" data-tag-group="${group}">
          ${tagsBy(group).map(t => `<span class="tag ${isSelected(t.id) ? 'selected' + (t.good?' good':'') : ''}" data-tag="${t.id}">${t.label}</span>`).join('')}
        </div>
      `).join('')}
    </div>

    <div style="margin-top:18px">
      <label>Variables I changed this spell</label>
      <div class="tag-group" data-tag-group="vars">
        ${PP.MATCH_VARIABLES.map(v => `<span class="tag ${isVarSelected(v.id) ? 'selected' : ''}" data-var="${v.id}">${v.label}</span>`).join('')}
      </div>
    </div>

    <div class="grid g2" style="margin-top:18px">
      <div><label>What worked</label><textarea id="mWorked" rows="2" placeholder="e.g. brace held under fatigue">${m.worked || ''}</textarea></div>
      <div><label>Fix next time</label><textarea id="mFix" rows="2" placeholder="e.g. change pace after 2 bad balls">${m.fix || ''}</textarea></div>
    </div>

    <div class="row row-actions">
      <button class="btn ghost" id="cancelMatchBtn">Cancel</button>
      <button class="btn primary" id="saveMatchBtn" data-id="${m.id || ''}">Save</button>
    </div>
  `;
  wrap.classList.add('open');
  // slider live update
  ['rhythm','confidence','decision','brace'].forEach(k => {
    const s = document.getElementById('mS_' + k);
    const v = document.getElementById('mV_' + k);
    s.addEventListener('input', () => v.textContent = s.value);
  });
  // Tag toggling
  wrap.querySelectorAll('.tag').forEach(t => {
    t.addEventListener('click', () => {
      t.classList.toggle('selected');
      if (t.dataset.tag) {
        const tagDef = PP.MATCH_TAGS.find(x => x.id === t.dataset.tag);
        if (tagDef && tagDef.good && t.classList.contains('selected')) t.classList.add('good');
        else t.classList.remove('good');
      }
    });
  });
};

PP.UI.readMatchForm = () => {
  const wrap = document.getElementById('matchFormWrap');
  const selectedTags = Array.from(wrap.querySelectorAll('.tag[data-tag].selected')).map(t => t.dataset.tag);
  const selectedVars = Array.from(wrap.querySelectorAll('.tag[data-var].selected')).map(t => t.dataset.var);
  const id = document.getElementById('saveMatchBtn').dataset.id;
  return {
    id: id || undefined,
    date: document.getElementById('mDate').value,
    opposition: document.getElementById('mOpp').value,
    format: document.getElementById('mFormat').value,
    overs: parseFloat(document.getElementById('mOvers').value) || 0,
    maidens: parseInt(document.getElementById('mMaidens').value) || 0,
    wickets: parseInt(document.getElementById('mWickets').value) || 0,
    dots: parseInt(document.getElementById('mDots').value) || 0,
    runs: parseInt(document.getElementById('mRuns').value) || 0,
    sliders: {
      rhythm: parseInt(document.getElementById('mS_rhythm').value) || 3,
      confidence: parseInt(document.getElementById('mS_confidence').value) || 3,
      decision: parseInt(document.getElementById('mS_decision').value) || 3,
      brace: parseInt(document.getElementById('mS_brace').value) || 3
    },
    tags: selectedTags,
    variables: selectedVars,
    worked: document.getElementById('mWorked').value,
    fix: document.getElementById('mFix').value
  };
};

// ============ MATCH HISTORY ============
PP.UI.matchHist = () => {
  const wrap = document.getElementById('matchHistWrap');
  if (!PP.state.matchLog.length) { wrap.innerHTML = '<div class="empty">No matches logged yet.</div>'; return; }
  const rows = [...PP.state.matchLog].sort((a, b) => b.date.localeCompare(a.date));
  wrap.innerHTML = rows.map(m => {
    const econ = m.overs > 0 ? (m.runs / m.overs).toFixed(2) : '—';
    const tagPills = (m.tags || []).slice(0, 6).map(id => {
      const t = PP.MATCH_TAGS.find(x => x.id === id);
      return t ? `<span class="tag ${t.good ? 'selected good' : 'selected'}">${t.label}</span>` : '';
    }).join('');
    return `<div class="match-card">
      <div class="match-card-hd">
        <div>
          <span class="match-card-date">${m.date}</span>
          ${m.opposition ? ` · <b>${m.opposition}</b>` : ''}
          <span class="badge" style="margin-left:6px">${m.format || 'T20'}</span>
        </div>
        <div class="row"><button class="btn ghost sm" data-edit-match="${m.id}">Edit</button><button class="btn ghost sm" data-del-match="${m.id}">×</button></div>
      </div>
      <div class="match-figs-inline">
        <span><b>${m.overs}</b><span class="label">O</span></span>
        <span><b>${m.maidens}</b><span class="label">M</span></span>
        <span><b>${m.runs}</b><span class="label">R</span></span>
        <span><b>${m.wickets}</b><span class="label">W</span></span>
        <span><b>${m.dots}</b><span class="label">dot</span></span>
        <span><b>${econ}</b><span class="label">econ</span></span>
      </div>
      <div class="match-figs-inline" style="color:var(--muted);font-size:12px">
        Rhythm <b class="mono">${m.sliders?.rhythm||'—'}</b> ·
        Confidence <b class="mono">${m.sliders?.confidence||'—'}</b> ·
        Decision <b class="mono">${m.sliders?.decision||'—'}</b> ·
        Brace <b class="mono">${m.sliders?.brace||'—'}</b>
      </div>
      ${tagPills ? `<div class="match-card-tags">${tagPills}</div>` : ''}
      ${m.worked || m.fix ? `<div style="margin-top:8px;font-size:12px;color:var(--muted);line-height:1.5">${m.worked ? `<div><b style="color:var(--green)">Worked:</b> ${m.worked}</div>` : ''}${m.fix ? `<div><b style="color:var(--amber)">Fix:</b> ${m.fix}</div>` : ''}</div>` : ''}
    </div>`;
  }).join('');
};

// ============ MATCH PATTERNS ============
PP.UI.matchPatterns = () => {
  const wrap = document.getElementById('matchPatterns');
  const p = PP.getMatchPatterns();
  if (!p) { wrap.innerHTML = '<div class="empty">Log 3+ matches to see patterns emerge.</div>'; return; }
  wrap.innerHTML = `
    <p class="para">Aggregated across your last ${p.last10Count} match entries.</p>
    <div class="grid g4">
      <div class="pb"><div class="pb-label">Total overs</div><div class="pb-value mono">${p.totals.overs.toFixed(1)}</div></div>
      <div class="pb"><div class="pb-label">Wickets</div><div class="pb-value mono">${p.totals.wickets}</div></div>
      <div class="pb"><div class="pb-label">Economy</div><div class="pb-value mono">${p.econ}</div></div>
      <div class="pb"><div class="pb-label">Dots</div><div class="pb-value mono">${p.totals.dots}</div></div>
    </div>
    <div class="grid g4" style="margin-top:12px">
      <div class="pb"><div class="pb-label">Avg rhythm</div><div class="pb-value mono">${p.avgs.rhythm}<small>/5</small></div></div>
      <div class="pb"><div class="pb-label">Avg confidence</div><div class="pb-value mono">${p.avgs.confidence}<small>/5</small></div></div>
      <div class="pb"><div class="pb-label">Avg decision</div><div class="pb-value mono">${p.avgs.decision}<small>/5</small></div></div>
      <div class="pb"><div class="pb-label">Avg brace</div><div class="pb-value mono">${p.avgs.brace}<small>/5</small></div></div>
    </div>
    ${p.topTags.length ? `<div style="margin-top:16px">
      <label>Most common tags</label>
      <div class="tag-group">${p.topTags.map(t => `<span class="tag selected ${t.good?'good':''}">${t.label} · ${t.count}×</span>`).join('')}</div>
    </div>` : ''}
  `;
};

// ============ TABS ============
PP.UI.switchTab = (name) => {
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.tab-body').forEach(t => t.classList.toggle('active', t.id === 'tab-' + name));
  if (name === 'progress') PP.UI.renderProgressTab();
  if (name === 'session') { PP.Charts.gantt(); PP.UI.sessionSelectOptions(); PP.UI.bowlingDrills(); }
  if (name === 'log') PP.UI.renderLogTab();
  if (name === 'match') { PP.UI.matchHist(); PP.UI.matchPatterns(); }
};

PP.UI.renderProgressTab = () => {
  PP.Charts.rings();
  PP.Charts.speedChart();
  PP.UI.speedTable();
  PP.UI.pbGrid();
  PP.UI.milestoneGrid();
  PP.UI.roadmap();
  PP.UI.bodyTrend();
};

PP.UI.renderLogTab = () => {
  PP.UI.loadProfile();
  PP.UI.tests();
  PP.UI.videos();
  PP.UI.workoutHist();
};

// ============ FULL RENDER ============
PP.UI.renderAll = () => {
  PP.UI.header();
  PP.UI.backPanel();
  PP.Charts.arc();
  PP.UI.todayPlan();
  PP.UI.renderProgressTab();
  PP.UI.renderLogTab();
  PP.UI.bowlingDrills();
};

// ============ INLINE FORMS ============
PP.UI.showSpeedForm = () => {
  const wrap = document.getElementById('speedFormWrap');
  wrap.innerHTML = `
    <div class="grid g4">
      <div><label>Date</label><input type="date" id="spDate" value="${PP.today()}"/></div>
      <div><label>Speed (km/h)</label><input type="number" id="spSpeed" step="0.1" inputmode="decimal"/></div>
      <div><label>Context</label><select id="spContext">
        <option value="nets">Nets — full effort</option>
        <option value="match">Match</option>
        <option value="test">Test session</option>
      </select></div>
      <div class="row" style="align-items:flex-end;gap:6px">
        <button class="btn primary" id="spSaveBtn">Save</button>
        <button class="btn ghost" id="spCancelBtn">Cancel</button>
      </div>
    </div>`;
  wrap.classList.add('open');
};

PP.UI.showTestForm = () => {
  const wrap = document.getElementById('testFormWrap');
  wrap.innerHTML = `
    <div class="grid g3">
      <div><label>Date</label><input type="date" id="tDate" value="${PP.today()}"/></div>
      <div><label>CMJ (cm)</label><input type="number" id="tCmj" inputmode="numeric"/></div>
      <div><label>Squat jump (cm)</label><input type="number" id="tSj" inputmode="numeric"/></div>
      <div><label>Long jump (cm)</label><input type="number" id="tLj" inputmode="numeric"/></div>
      <div><label>Chest pass (cm)</label><input type="number" id="tCp" inputmode="numeric"/></div>
      <div><label>Overhead throw (cm)</label><input type="number" id="tOh" inputmode="numeric"/></div>
      <div><label>Sit-up throw (cm)</label><input type="number" id="tSu" inputmode="numeric"/></div>
      <div style="grid-column:span 2" class="row" style="align-items:flex-end;gap:6px">
        <button class="btn primary" id="tSaveBtn">Save retest</button>
        <button class="btn ghost" id="tCancelBtn">Cancel</button>
      </div>
    </div>`;
  wrap.classList.add('open');
};

PP.UI.showVideoForm = () => {
  const wrap = document.getElementById('videoFormWrap');
  const faultChips = PP.faultList().map(f =>
    `<span class="tag" data-vfault="${f.id}">${f.name}</span>`).join('');
  const strengthChips = PP.STRENGTHS.map(s =>
    `<span class="tag" data-vstrength="${s.id}">${s.label}</span>`).join('');
  wrap.innerHTML = `
    <div class="grid g3">
      <div><label>Date</label><input type="date" id="vDate" value="${PP.today()}"/></div>
      <div><label>Angle</label><select id="vAngle">
        <option value="side">Side-on</option>
        <option value="front">Front-on</option>
        <option value="behind">Behind arm</option>
        <option value="other">Other</option>
      </select></div>
      <div><label>URL / filename (for your reference)</label><input type="text" id="vUrl" placeholder="drive.google.com/... or filename.mp4"/></div>
    </div>
    <div style="margin-top:14px">
      <label>Faults present (from Claude's analysis)</label>
      <div class="tag-group" data-tag-group="vfaults">${faultChips}</div>
      <p class="hint">Tick the faults Claude identified in this clip. The engine escalates a fault after 3 logs and retires it after 3 clean logs on an angle that can see it.</p>
    </div>
    <div style="margin-top:14px">
      <label>Strengths confirmed</label>
      <div class="tag-group" data-tag-group="vstrengths">${strengthChips}</div>
    </div>
    <div style="margin-top:14px">
      <label>Notes</label>
      <textarea id="vNotes" rows="2" placeholder="e.g. Chest-to-toes cue, tall-box drill added"></textarea>
    </div>
    <div class="row row-actions" style="gap:6px">
      <button class="btn ghost" id="vCancelBtn">Cancel</button>
      <button class="btn primary" id="vSaveBtn">Save &amp; update faults</button>
    </div>`;
  wrap.classList.add('open');
  wrap.querySelectorAll('.tag').forEach(t => t.addEventListener('click', () => {
    t.classList.toggle('selected');
    if (t.dataset.vstrength && t.classList.contains('selected')) t.classList.add('good');
    else if (t.dataset.vstrength) t.classList.remove('good');
  }));
};

PP.UI.readVideoForm = () => {
  const wrap = document.getElementById('videoFormWrap');
  return {
    id: 'v_' + Date.now(),
    date: document.getElementById('vDate').value,
    angle: document.getElementById('vAngle').value,
    url: document.getElementById('vUrl').value,
    faultsPresent: Array.from(wrap.querySelectorAll('[data-vfault].selected')).map(t => t.dataset.vfault),
    strengths: Array.from(wrap.querySelectorAll('[data-vstrength].selected')).map(t => t.dataset.vstrength),
    notes: document.getElementById('vNotes').value
  };
};

// ============ BOWLING DRILLS PANEL ============
PP.UI.bowlingDrills = () => {
  const wrap = document.getElementById('bowlingDrills');
  if (!wrap) return;
  const active = PP.getActiveFaults();
  const archived = PP.getArchivedFaults();
  if (!active.length && !archived.length) {
    wrap.innerHTML = `<div class="empty">No faults tracked yet. Log a video in <b>Log · Video log</b> and tick the faults Claude found — drills appear here automatically.</div>`;
    return;
  }
  let html = '';
  if (!active.length) html += `<div class="callout ok">No active faults. Everything logged clean. Keep filming to confirm.</div>`;
  html += active.map(f => {
    const drills = f.drills.map((d, idx) => {
      const done = PP.drillDoneToday(f.id, idx);
      return `<div class="drill">
        <div class="drill-check ${done ? 'done' : ''}" data-drill="${f.id}::${idx}">✓</div>
        <div class="drill-main">
          <div class="drill-name ${done ? 'done' : ''}">${d.name}<span class="drill-when">${d.when}</span></div>
          <div class="drill-rx">${d.rx}</div>
          <div class="drill-note">${d.note}</div>
        </div>
      </div>`;
    }).join('');
    return `<div class="fault-card ${f.track.escalated ? 'escalated' : ''} ${f.track.returned ? 'returned' : ''}">
      <div class="fault-hd">
        <div>
          <div class="fault-name">${f.name}</div>
          <div class="fault-zone">${f.zone} · seen ${f.track.consecutiveSeen}× ${f.track.returned ? '· RETURNED' : ''}</div>
        </div>
        ${f.track.escalated ? '<span class="pill red">PRIMARY FOCUS</span>' : '<span class="pill amber">active</span>'}
      </div>
      <div class="fault-desc">${f.desc}</div>
      <div class="fault-cue">Cue: ${f.cue}</div>
      ${drills}
    </div>`;
  }).join('');

  if (archived.length) {
    html += `<details class="fault-archive"><summary>Archived faults (${archived.length}) — retired after 3 clean logs, auto-return if seen again</summary>
      ${archived.map(f => `<div class="archived-fault"><b>${f.name}</b> · ${f.zone} · last seen ${f.track.lastSeen}</div>`).join('')}
    </details>`;
  }
  wrap.innerHTML = html;
};
