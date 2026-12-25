// ==================================================
// BOOTSTRAP — wires all event listeners
// ==================================================
document.addEventListener('DOMContentLoaded', () => {
  PP.UI.renderAll();

  // Initial milestone check
  setTimeout(() => PP.Anim.checkAndCelebrateMilestones(), 400);

  // ============ TAB SWITCHING ============
  document.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('.tab');
    if (tabBtn && tabBtn.dataset.tab) {
      PP.UI.switchTab(tabBtn.dataset.tab);
      return;
    }
  });

  // ============ QUICK LOG (Today tab) ============
  document.getElementById('qlSaveBtn').addEventListener('click', () => {
    const s = parseFloat(document.getElementById('qlSpeed').value);
    const w = parseFloat(document.getElementById('qlWeight').value);
    const wa = parseFloat(document.getElementById('qlWaist').value);
    if (!s && !w && !wa) { PP.Anim.toast('Enter speed, weight or waist', 'error'); return; }
    if (s) {
      PP.state.speedLog.push({ date: PP.today(), speed: s, context: 'nets' });
      if (!PP.state.program.baseline) PP.state.program.baseline = s;
      PP.Anim.checkSpeedPR(s);
    }
    if (w || wa) {
      const entry = { date: PP.today(), bw: w || null };
      if (wa) entry.waist = wa;
      if (!w) entry.bw = PP.latestWeight();
      PP.state.weightLog.push(entry);
      if (w) PP.state.profile.bodyweight = w;
    }
    PP.save();
    ['qlSpeed','qlWeight','qlWaist'].forEach(id => document.getElementById(id).value = '');
    PP.UI.renderAll();
    setTimeout(() => PP.Anim.checkAndCelebrateMilestones(), 300);
    PP.Anim.toast('Saved', 'success');
  });

  // ============ SESSION BUILDER ============
  document.getElementById('buildSessBtn').addEventListener('click', () => {
    const type = document.getElementById('sessType').value;
    const bw = parseFloat(document.getElementById('sessBw').value) || PP.latestWeight();
    const sess = PP.buildSession({ type, bw });
    if (sess) PP.UI.renderSession(sess);
  });

  document.addEventListener('click', (e) => {
    if (e.target.id === 'buildTodayBtn') {
      PP.UI.switchTab('session');
      document.getElementById('sessType').value = 'auto';
      const sess = PP.buildSession({ type: 'auto', bw: PP.latestWeight() });
      if (sess) {
        PP.UI.renderSession(sess);
        // scroll to session
        setTimeout(() => document.getElementById('sessionOut').scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      }
    }
  });

  document.getElementById('closeSessBtn').addEventListener('click', () => {
    document.getElementById('sessionOut').classList.remove('open');
  });

  document.getElementById('doneSessBtn').addEventListener('click', () => {
    const out = document.getElementById('sessionOut');
    const type = out.dataset.type;
    const exercises = Array.from(out.querySelectorAll('.exercise')).map(el => ({
      id: el.dataset.exId,
      rpe: parseInt(el.querySelector('.ex-rpe').value) || null
    }));
    PP.logSession(type, exercises);
    out.classList.remove('open');
    PP.UI.renderAll();
    PP.Anim.toast('Session logged. Loads updated for next time.', 'success');
    setTimeout(() => PP.Anim.checkAndCelebrateMilestones(), 300);
  });

  // ============ SPEED LOG ============
  document.getElementById('addSpeedBtn').addEventListener('click', () => PP.UI.showSpeedForm());
  document.addEventListener('click', (e) => {
    if (e.target.id === 'spSaveBtn') {
      const d = document.getElementById('spDate').value;
      const s = parseFloat(document.getElementById('spSpeed').value);
      const c = document.getElementById('spContext').value;
      if (!d || !s) { PP.Anim.toast('Date + speed required', 'error'); return; }
      PP.state.speedLog.push({ date: d, speed: s, context: c });
      if (!PP.state.program.baseline) PP.state.program.baseline = s;
      PP.save();
      document.getElementById('speedFormWrap').classList.remove('open');
      PP.UI.renderAll();
      PP.Anim.checkSpeedPR(s);
      setTimeout(() => PP.Anim.checkAndCelebrateMilestones(), 300);
    }
    if (e.target.id === 'spCancelBtn') document.getElementById('speedFormWrap').classList.remove('open');
    // Delete speed
    if (e.target.dataset && e.target.dataset.delSpeed) {
      const [date, sp] = e.target.dataset.delSpeed.split('::');
      PP.state.speedLog = PP.state.speedLog.filter(r => !(r.date === date && String(r.speed) === sp));
      PP.save();
      PP.UI.renderAll();
    }
  });

  // ============ PROFILE SAVE ============
  document.getElementById('saveProfileBtn').addEventListener('click', () => {
    PP.state.program.baseline = parseFloat(document.getElementById('pBaseline').value) || null;
    PP.state.program.target = parseFloat(document.getElementById('pTarget').value) || 125;
    PP.state.program.targetDate = document.getElementById('pTargetDate').value;
    PP.state.program.startDate = document.getElementById('pStart').value || PP.state.program.startDate;
    PP.state.profile.arm = document.getElementById('pArm').value;
    const bw = parseFloat(document.getElementById('pBw').value);
    if (bw) { PP.state.profile.bodyweight = bw; PP.state.weightLog.push({ date: PP.today(), bw }); }
    PP.save();
    PP.UI.renderAll();
    PP.Anim.toast('Profile saved', 'success');
  });

  // ============ ICS EXPORT ============
  document.getElementById('exportIcsBtn').addEventListener('click', () => {
    PP.Reminders.download();
    PP.Anim.toast('Reminders .ics downloaded. Import to Google Calendar.', 'success');
  });

  // ============ TESTS ============
  document.getElementById('addTestBtn').addEventListener('click', () => PP.UI.showTestForm());
  document.addEventListener('click', (e) => {
    if (e.target.id === 'tSaveBtn') {
      PP.state.physicalTests.push({
        date: document.getElementById('tDate').value,
        cmj: +document.getElementById('tCmj').value || null,
        sj:  +document.getElementById('tSj').value || null,
        lj:  +document.getElementById('tLj').value || null,
        cp:  +document.getElementById('tCp').value || null,
        oh:  +document.getElementById('tOh').value || null,
        su:  +document.getElementById('tSu').value || null
      });
      PP.save();
      document.getElementById('testFormWrap').classList.remove('open');
      PP.UI.renderAll();
      setTimeout(() => PP.Anim.checkAndCelebrateMilestones(), 300);
      PP.Anim.toast('Retest saved', 'success');
    }
    if (e.target.id === 'tCancelBtn') document.getElementById('testFormWrap').classList.remove('open');
  });

  // ============ VIDEOS ============
  document.getElementById('addVideoBtn').addEventListener('click', () => PP.UI.showVideoForm());
  document.addEventListener('click', (e) => {
    if (e.target.id === 'vSaveBtn') {
      const entry = PP.UI.readVideoForm();
      PP.state.videoLog.push(entry);
      PP.updateFaultTracking(entry);   // engine: escalate / retire / reactivate
      PP.save();
      document.getElementById('videoFormWrap').classList.remove('open');
      PP.UI.renderAll();
      const active = PP.getActiveFaults().length;
      PP.Anim.toast(`Video logged · ${active} active fault${active !== 1 ? 's' : ''}`, 'success');
    }
    if (e.target.id === 'vCancelBtn') document.getElementById('videoFormWrap').classList.remove('open');
    if (e.target.dataset && e.target.dataset.delVideo) {
      const [date, url] = e.target.dataset.delVideo.split('::');
      PP.state.videoLog = PP.state.videoLog.filter(v => !(v.date === date && v.url === url));
      PP.save();
      PP.UI.renderAll();
    }
  });

  // ============ MATCH LOG ============
  document.getElementById('newMatchBtn').addEventListener('click', () => PP.UI.showMatchForm());
  document.addEventListener('click', (e) => {
    if (e.target.id === 'saveMatchBtn') {
      const m = PP.UI.readMatchForm();
      PP.saveMatch(m);
      document.getElementById('matchFormWrap').classList.remove('open');
      PP.UI.matchHist();
      PP.UI.matchPatterns();
      PP.Anim.toast('Match logged', 'success');
    }
    if (e.target.id === 'cancelMatchBtn') document.getElementById('matchFormWrap').classList.remove('open');
    if (e.target.dataset && e.target.dataset.editMatch) {
      const m = PP.state.matchLog.find(x => x.id === e.target.dataset.editMatch);
      if (m) PP.UI.showMatchForm(m);
    }
    if (e.target.dataset && e.target.dataset.delMatch) {
      if (confirm('Delete this match entry?')) {
        PP.deleteMatch(e.target.dataset.delMatch);
        PP.UI.matchHist();
        PP.UI.matchPatterns();
      }
    }
  });

  // ============ EXPORT / IMPORT / RESET ============
  document.getElementById('exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(PP.state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pace-program-${PP.today()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    PP.Anim.toast('Data exported', 'success');
  });
  document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
  document.getElementById('importFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        PP.state = Object.assign(PP.defaults(), data);
        PP.save();
        PP.UI.renderAll();
        PP.Anim.toast('Data imported', 'success');
      } catch (err) { PP.Anim.toast('Import failed: ' + err.message, 'error'); }
    };
    r.readAsText(file);
  });

  // ============ RESET (fixed) ============
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (!confirm('Erase ALL data? This cannot be undone. Export first if unsure.')) return;
    PP.reset();
    PP.UI.loadProfile();
    PP.UI.renderAll();
    PP.Anim.toast('All data wiped. Fresh start.', 'success');
  });

  // ============ RE-PLAN BUTTONS ============
  document.addEventListener('click', (e) => {
    if (e.target.dataset && e.target.dataset.replan) {
      const kind = e.target.dataset.replan;
      const value = e.target.dataset.value;
      if (kind === 'extend') PP.state.program.targetDate = value;
      if (kind === 'target') PP.state.program.target = parseFloat(value);
      PP.save();
      PP.UI.renderAll();
      PP.Anim.toast('Plan updated', 'success');
    }
  });

  // ============ BACK PANEL (v4) ============
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('.pain-chip');
    if (chip && chip.dataset.pain != null) {
      const v = parseInt(chip.dataset.pain);
      PP.setBackPain(v);
      PP.UI.backPanel();
      PP.UI.bodyTrend();
      const lvl = PP.backGate().level;
      PP.Anim.toast(lvl === 'red' ? 'Red — recovery day today' : lvl === 'amber' ? 'Amber — risky drills swapped' : 'Green — full plan', lvl === 'green' ? 'success' : 'error');
      return;
    }
    const item = e.target.closest('[data-backitem]');
    if (item) {
      const complete = PP.toggleBackItem(parseInt(item.dataset.backitem));
      PP.UI.backPanel();
      PP.UI.bodyTrend();
      if (complete) { PP.Anim.toast(`Back block done · ${PP.getBackStreak()} day streak`, 'success'); setTimeout(() => PP.Anim.checkAndCelebrateMilestones(), 300); }
    }
  });
  document.getElementById('backAllBtn').addEventListener('click', () => {
    PP.completeBackBlock();
    PP.UI.backPanel();
    PP.UI.bodyTrend();
    PP.Anim.toast(`Back block done · ${PP.getBackStreak()} day streak`, 'success');
    setTimeout(() => PP.Anim.checkAndCelebrateMilestones(), 300);
  });

  // ============ MED BALL WEIGHT CHIPS ============
  document.addEventListener('click', (e) => {
    if (e.target.dataset && e.target.dataset.medball) {
      PP.state.profile.equipment.medBall = parseFloat(e.target.dataset.medball);
      PP.save();
      PP.UI.medBallChips();
      PP.Anim.toast(`Med ball set to ${PP.medBall()} kg`, 'success');
    }
  });

  // ============ BOWLING DRILL TOGGLES ============
  document.addEventListener('click', (e) => {
    const el = e.target.closest('.drill-check');
    if (el && el.dataset.drill) {
      const [fid, idx] = el.dataset.drill.split('::');
      PP.toggleDrill(fid, parseInt(idx));
      PP.UI.bowlingDrills();
    }
  });

  // ============ REDRAW ON RESIZE ============
  window.addEventListener('resize', () => {
    PP.Charts.speedChart();
    PP.Charts.gantt();
  });

  // ============ PWA / SERVICE WORKER (optional, activates when hosted) ============
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});
