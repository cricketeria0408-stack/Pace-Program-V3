// ==================================================
// PROGRAM BLOCKS — your actual calendar
// ==================================================
PP.BLOCKS = [
  {
    id: 'in_season',
    label: 'IN-SEASON',
    from: '2026-07-21', to: '2026-09-14',
    sessionsPerWeek: 4,
    schedule: { 0: 'match', 1: 'gym_hard', 2: 'gym_speed', 3: 'bowling_nets', 4: 'brace_only', 5: 'bowling_nets', 6: 'gym_hard' },
    color: '#E63946',
    gainMult: 0.5,
    note: 'Wed/Fri nets + Sun match. Fix front-leg brace. Weekly speed reading.'
  },
  {
    id: 'deload',
    label: 'POST-SEASON DELOAD',
    from: '2026-09-15', to: '2026-09-25',
    sessionsPerWeek: 1,
    schedule: { 0: 'off', 1: 'off', 2: 'off', 3: 'deload_gym', 4: 'off', 5: 'off', 6: 'off' },
    color: '#8B8F98',
    gainMult: 0.2,
    note: '10-day break. 1 light session/week. Recover, mobility, mental reset.'
  },
  {
    id: 'strength',
    label: 'OUTDOOR STRENGTH',
    from: '2026-09-26', to: '2026-11-15',
    sessionsPerWeek: 4,
    schedule: { 0: 'off', 1: 'gym_heavy_lower', 2: 'gym_upper_power', 3: 'off', 4: 'gym_heavy_lower', 5: 'off', 6: 'bowling_light' },
    color: '#4A9EFF',
    gainMult: 1.5,
    note: 'Outdoor training allowed. 3 heavy gym + 1 bowling day. Cold Germany — warm up 15 min before every session.'
  },
  {
    id: 'indoor_power',
    label: 'INDOOR POWER',
    from: '2026-11-16', to: '2026-12-30',
    sessionsPerWeek: 4,
    schedule: { 0: 'off', 1: 'indoor_plyo', 2: 'indoor_upper_pwr', 3: 'off', 4: 'indoor_sprint', 5: 'off', 6: 'indoor_power_mix' },
    color: '#7FB069',
    gainMult: 1.6,
    note: 'No outdoor. Indoor gym only. Plyometrics, med ball, band-resisted sprints, single-leg power.'
  },
  {
    id: 'break',
    label: 'COMPLETE BREAK',
    from: '2026-12-31', to: '2027-01-25',
    sessionsPerWeek: 1.5,
    schedule: { 0: 'off', 1: 'off', 2: 'off', 3: 'mandatory_light', 4: 'off', 5: 'optional_light', 6: 'off' },
    color: '#F4A261',
    gainMult: 0.3,
    note: '1 mandatory + 1 optional session/week. Rest, recover, minimal stimulus.'
  },
  {
    id: 'peak',
    label: 'PEAK BUILD',
    from: '2027-01-26', to: '2027-03-15',
    sessionsPerWeek: 5,
    schedule: { 0: 'off', 1: 'gym_power', 2: 'weighted_bowling', 3: 'gym_speed_peak', 4: 'off', 5: 'weighted_bowling', 6: 'gym_power' },
    color: '#E63946',
    gainMult: 1.7,
    note: 'Weighted-ball bowling (over + underload), max sprints, peak power. Where pace shows up.'
  },
  {
    id: 'test',
    label: 'SPEED TEST',
    from: '2027-03-16', to: '2027-03-31',
    sessionsPerWeek: 3,
    schedule: { 0: 'test_bowling', 1: 'off', 2: 'light_prep', 3: 'off', 4: 'test_bowling', 5: 'off', 6: 'light_prep' },
    color: '#F4A261',
    gainMult: 0.6,
    note: 'Taper. Freshness > volume. Test at match effort. Log every session.'
  }
];

PP.getBlock = (date) => {
  const d = PP.fmtDate(date);
  for (const b of PP.BLOCKS) if (d >= b.from && d <= b.to) return b;
  // Before program starts → return first block
  if (d < PP.BLOCKS[0].from) return PP.BLOCKS[0];
  // After program ends → return last block
  return PP.BLOCKS[PP.BLOCKS.length - 1];
};

PP.getCurrentBlock = () => PP.getBlock(new Date());

PP.getPlannedSessionType = (date) => {
  const b = PP.getBlock(date);
  const dow = new Date(date).getDay();
  return b.schedule[dow] || 'off';
};

// ==================================================
// ROADMAP — monthly targets, weighted by block gain multiplier
// ==================================================
PP.generateRoadmap = () => {
  const baseline = PP.state.program.baseline;
  const target = PP.state.program.target;
  if (baseline == null || target == null) return [];
  const startDate = new Date(PP.state.program.startDate);
  const targetDate = new Date(PP.state.program.targetDate);
  const months = [];
  let d = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  while (d <= targetDate) {
    months.push(new Date(d));
    d.setMonth(d.getMonth() + 1);
  }
  // Weight each month by the blocks it overlaps
  const monthWeights = months.map(m => {
    const monthStart = new Date(m);
    const monthEnd = new Date(m.getFullYear(), m.getMonth() + 1, 0);
    let weightedGain = 0, days = 0;
    for (let day = new Date(monthStart); day <= monthEnd; day.setDate(day.getDate() + 1)) {
      const b = PP.getBlock(day);
      weightedGain += b.gainMult;
      days += 1;
    }
    return days > 0 ? weightedGain / days : 0;
  });
  const totalWeight = monthWeights.reduce((a, b) => a + b, 0);
  const totalGain = target - baseline;
  let cum = baseline;
  return months.map((m, i) => {
    const share = totalWeight > 0 ? monthWeights[i] / totalWeight : 1 / months.length;
    const monthGain = totalGain * share;
    cum += monthGain;
    return {
      monthDate: m,
      label: m.toLocaleString('en', { month: 'short', year: '2-digit' }),
      block: PP.getBlock(m).id,
      blockLabel: PP.getBlock(m).label,
      color: PP.getBlock(m).color,
      targetSpeed: Math.round(cum * 10) / 10,
      gain: Math.round(monthGain * 10) / 10
    };
  });
};

PP.currentMonthTarget = () => {
  const rm = PP.generateRoadmap();
  const now = new Date();
  return rm.find(m => m.monthDate.getFullYear() === now.getFullYear() && m.monthDate.getMonth() === now.getMonth());
};
