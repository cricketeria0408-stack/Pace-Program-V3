// ==================================================
// CONSISTENCY (weekly ring)
// ==================================================
PP.getWeekConsistency = () => {
  const now = new Date();
  const dow = now.getDay(); // 0 = Sun
  const monday = new Date(now); monday.setDate(now.getDate() - ((dow + 6) % 7));
  monday.setHours(0,0,0,0);
  const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
  // Count planned sessions this week
  let planned = 0, done = 0;
  for (let d = new Date(monday); d <= sunday; d.setDate(d.getDate() + 1)) {
    const t = PP.getPlannedSessionType(d);
    if (t !== 'off') planned++;
  }
  // Count actual workouts logged this week
  const weekStart = PP.fmtDate(monday);
  const weekEnd = PP.fmtDate(sunday);
  done = PP.state.workoutLog.filter(w => w.date >= weekStart && w.date <= weekEnd).length;
  return { planned, done, weekStart, weekEnd };
};

PP.getBraceThisWeek = () => {
  const c = PP.getWeekConsistency();
  const withBrace = PP.state.workoutLog
    .filter(w => w.date >= c.weekStart && w.date <= c.weekEnd)
    .filter(w => w.exercises.some(e => e.id === 'ffciso')).length;
  return { done: withBrace, target: Math.max(3, c.planned - 1) };
};

PP.getSpeedThisWeek = () => {
  const c = PP.getWeekConsistency();
  const logged = PP.state.speedLog.filter(s => s.date >= c.weekStart && s.date <= c.weekEnd).length;
  return { done: logged, target: 1 };
};

// ==================================================
// WEEKLY STREAK — consecutive weeks with sessions >= planned
// ==================================================
PP.getWeekStreak = () => {
  const now = new Date();
  const dow = now.getDay();
  const thisMon = new Date(now); thisMon.setDate(now.getDate() - ((dow + 6) % 7));
  thisMon.setHours(0,0,0,0);
  let streak = 0;
  for (let i = 0; i < 52; i++) {
    const mon = new Date(thisMon); mon.setDate(thisMon.getDate() - i * 7);
    const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
    // planned
    let planned = 0;
    for (let d = new Date(mon); d <= sun; d.setDate(d.getDate() + 1)) {
      if (PP.getPlannedSessionType(d) !== 'off') planned++;
    }
    const done = PP.state.workoutLog.filter(w => w.date >= PP.fmtDate(mon) && w.date <= PP.fmtDate(sun)).length;
    // For current week, count if we've hit at least planned so far this week; otherwise skip breaking streak yet
    const isCurrentWeek = i === 0;
    if (isCurrentWeek) {
      // if we've matched or exceeded planned so far this week (partial), count it. Otherwise don't count but don't break.
      if (planned === 0 || done >= planned) { streak++; continue; }
      // if partial week and not yet at target, don't break — this is a "pending" week
      const daysDone = PP.daysBetween(mon, now) + 1;
      const partialTarget = Math.max(1, Math.floor(planned * daysDone / 7));
      if (done >= partialTarget) { streak++; continue; }
      // otherwise stop counting from here (don't include current partial as broken yet)
      continue;
    }
    // past week: if planned > 0 and done < planned, break
    if (planned === 0) { streak++; continue; }
    if (done >= Math.max(1, planned - 1)) { streak++; continue; }
    break;
  }
  return streak;
};

// ==================================================
// PERSONAL BESTS
// ==================================================
PP.PB_METRICS = [
  { id: 'speed',   label: 'Speed',           unit: 'km/h', source: () => Math.max(...PP.state.speedLog.map(s => s.speed), 0), higher: true, get date() { return PP.state.speedLog.length ? [...PP.state.speedLog].sort((a,b) => b.speed - a.speed)[0].date : null; }},
  { id: 'cmj',     label: 'CMJ',             unit: 'cm',   source: () => Math.max(...PP.state.physicalTests.map(t => t.cmj || 0), 0), higher: true, get date() { const tests = PP.state.physicalTests.filter(t => t.cmj); return tests.length ? [...tests].sort((a,b) => b.cmj - a.cmj)[0].date : null; }},
  { id: 'sj',      label: 'Squat jump',      unit: 'cm',   source: () => Math.max(...PP.state.physicalTests.map(t => t.sj || 0), 0), higher: true, get date() { const tests = PP.state.physicalTests.filter(t => t.sj); return tests.length ? [...tests].sort((a,b) => b.sj - a.sj)[0].date : null; }},
  { id: 'lj',      label: 'Long jump',       unit: 'cm',   source: () => Math.max(...PP.state.physicalTests.map(t => t.lj || 0), 0), higher: true, get date() { const tests = PP.state.physicalTests.filter(t => t.lj); return tests.length ? [...tests].sort((a,b) => b.lj - a.lj)[0].date : null; }},
  { id: 'cp',      label: 'Chest pass',      unit: 'cm',   source: () => Math.max(...PP.state.physicalTests.map(t => t.cp || 0), 0), higher: true, get date() { const tests = PP.state.physicalTests.filter(t => t.cp); return tests.length ? [...tests].sort((a,b) => b.cp - a.cp)[0].date : null; }},
  { id: 'oh',      label: 'Overhead throw',  unit: 'cm',   source: () => Math.max(...PP.state.physicalTests.map(t => t.oh || 0), 0), higher: true, get date() { const tests = PP.state.physicalTests.filter(t => t.oh); return tests.length ? [...tests].sort((a,b) => b.oh - a.oh)[0].date : null; }},
  { id: 'su',      label: 'Sit-up throw',    unit: 'cm',   source: () => Math.max(...PP.state.physicalTests.map(t => t.su || 0), 0), higher: true, get date() { const tests = PP.state.physicalTests.filter(t => t.su); return tests.length ? [...tests].sort((a,b) => b.su - a.su)[0].date : null; }},
  { id: 'eur',     label: 'CMJ/SJ ratio',    unit: '',     source: () => {
      const tests = PP.state.physicalTests.filter(t => t.cmj && t.sj);
      if (!tests.length) return 0;
      return Math.max(...tests.map(t => t.cmj/t.sj));
    }, higher: true, get date() { const tests = PP.state.physicalTests.filter(t => t.cmj && t.sj); if (!tests.length) return null; return [...tests].sort((a,b) => (b.cmj/b.sj) - (a.cmj/a.sj))[0].date; }}
];

PP.getPBs = () => PP.PB_METRICS.map(m => ({ ...m, value: m.source(), date: m.date }));

// ==================================================
// MILESTONES
// ==================================================
PP.MILESTONES = [
  { id: 'speed_110', icon: '⚡', title: 'First 110 km/h',    desc: 'Break 110',    check: () => (PP.latestSpeed() || 0) >= 110 },
  { id: 'speed_115', icon: '🎯', title: 'First 115 km/h',    desc: 'Break 115',    check: () => (PP.latestSpeed() || 0) >= 115 },
  { id: 'speed_120', icon: '🔥', title: 'First 120 km/h',    desc: 'Break 120',    check: () => (PP.latestSpeed() || 0) >= 120 },
  { id: 'speed_125', icon: '🏆', title: 'The 125 barrier',   desc: 'Target hit',   check: () => (PP.latestSpeed() || 0) >= 125 },
  { id: 'eur_flip',  icon: '⚙️', title: 'Elastic fix',       desc: 'CMJ > SJ',     check: () => PP.state.physicalTests.some(t => t.cmj && t.sj && t.cmj > t.sj) },
  { id: 'cmj_45',    icon: '🦵', title: 'CMJ 45cm',          desc: 'CMJ ≥ 45',     check: () => PP.state.physicalTests.some(t => (t.cmj || 0) >= 45) },
  { id: 'chest_800', icon: '💪', title: 'Chest 800cm',       desc: 'Chest ≥ 800',  check: () => PP.state.physicalTests.some(t => (t.cp || 0) >= 800) },
  { id: 'situp_500', icon: '🌀', title: 'Sit-up 500cm',      desc: 'Sit-up ≥ 500', check: () => PP.state.physicalTests.some(t => (t.su || 0) >= 500) },
  { id: 'ses_30',    icon: '📈', title: '30 sessions',       desc: '30 logged',    check: () => PP.state.workoutLog.length >= 30 },
  { id: 'ses_100',   icon: '🎖️', title: '100 sessions',      desc: '100 logged',   check: () => PP.state.workoutLog.length >= 100 },
  { id: 'streak_4',  icon: '🔗', title: '4-week streak',     desc: '4 wk in a row', check: () => PP.getWeekStreak() >= 4 },
  { id: 'streak_12', icon: '🔗', title: '12-week streak',    desc: '12 wk in a row', check: () => PP.getWeekStreak() >= 12 },
  { id: 'back_7',    icon: '🧱', title: 'Back block · 7 days',  desc: '7 days straight',  check: () => PP.getBackStreak() >= 7 },
  { id: 'back_30',   icon: '🛡️', title: 'Back block · 30 days', desc: '30 days straight', check: () => PP.getBackStreak() >= 30 },
  { id: 'cp_111',    icon: '🚩', title: 'Checkpoint 111',       desc: '111 km/h',         check: () => (PP.latestSpeed() || 0) >= 111 }
];

// Check milestones — returns array of newly unlocked
PP.checkMilestones = () => {
  const unlocked = [];
  for (const m of PP.MILESTONES) {
    const st = PP.state.milestones[m.id] || { unlocked: false };
    if (!st.unlocked && m.check()) {
      PP.state.milestones[m.id] = { unlocked: true, date: PP.today() };
      unlocked.push(m);
    }
  }
  if (unlocked.length) PP.save();
  return unlocked;
};

PP.getMilestoneStates = () => PP.MILESTONES.map(m => ({
  ...m,
  unlocked: PP.state.milestones[m.id]?.unlocked || false,
  date: PP.state.milestones[m.id]?.date || null
}));
