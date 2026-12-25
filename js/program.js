// ==================================================
// PROGRAM BLOCKS — your actual calendar
// ==================================================
PP.BLOCKS = [
  // ---------- 2026 (history) ----------
  {
    id: 'in_season', label: 'IN-SEASON 2026',
    from: '2026-07-21', to: '2026-09-14', sessionsPerWeek: 4, plyoStage: 1,
    schedule: { 0: 'match', 1: 'gym_hard', 2: 'gym_speed', 3: 'bowling_nets', 4: 'brace_only', 5: 'bowling_nets', 6: 'gym_hard' },
    color: '#E63946', gainMult: 0.5,
    note: 'Wed/Fri nets + Sun match. Front-leg brace fix. Weekly speed reading.'
  },
  {
    id: 'deload', label: 'POST-SEASON DELOAD',
    from: '2026-09-15', to: '2026-09-25', sessionsPerWeek: 1, plyoStage: 1,
    schedule: { 0: 'off', 1: 'off', 2: 'off', 3: 'deload_gym', 4: 'off', 5: 'off', 6: 'off' },
    color: '#8B8F98', gainMult: 0.2,
    note: '10-day break. 1 light session/week.'
  },
  {
    id: 'strength', label: 'OUTDOOR STRENGTH',
    from: '2026-09-26', to: '2026-11-15', sessionsPerWeek: 4, plyoStage: 2,
    schedule: { 0: 'off', 1: 'gym_heavy_lower', 2: 'gym_upper_power', 3: 'off', 4: 'gym_heavy_lower', 5: 'off', 6: 'bowling_light' },
    color: '#4A9EFF', gainMult: 1.5,
    note: '3 heavy gym + 1 bowling day.'
  },
  {
    id: 'indoor_power', label: 'INDOOR POWER 2026',
    from: '2026-11-16', to: '2026-12-25', sessionsPerWeek: 4, plyoStage: 2,
    schedule: { 0: 'off', 1: 'indoor_plyo', 2: 'indoor_upper_pwr', 3: 'off', 4: 'indoor_sprint', 5: 'off', 6: 'indoor_power_mix' },
    color: '#7FB069', gainMult: 1.6,
    note: 'Indoor gym only. Plyos, med ball, band sprints.'
  },
  // ---------- V4 re-plan: Dec 2026 → Aug 2027 ----------
  {
    id: 'back_reset', label: 'BACK RESET + BASE',
    from: '2026-12-26', to: '2027-01-18', sessionsPerWeek: 5, plyoStage: 1,
    schedule: { 0: 'off', 1: 'gym_reset_strength', 2: 'cond_intervals', 3: 'plyo_landing', 4: 'off', 5: 'gym_reset_strength', 6: 'cond_easy' },
    color: '#F4A261', gainMult: 0.4,
    note: 'Daily 15-min back block. Stage 1 plyos only (landing + stick). Strength base. 2× bike for fat loss. No bowling.'
  },
  {
    id: 'indoor_power_1', label: 'INDOOR POWER I',
    from: '2027-01-19', to: '2027-02-07', sessionsPerWeek: 5, plyoStage: 2,
    schedule: { 0: 'off', 1: 'plyo_power', 2: 'indoor_nets', 3: 'gym_strength_power', 4: 'cond_easy', 5: 'plyo_power', 6: 'indoor_nets' },
    color: '#7FB069', gainMult: 1.5,
    note: 'Stage 2 plyos (bounding + lateral). Indoor nets 2×/wk. Trap-bar strength. Back gate decides daily.'
  },
  {
    id: 'indoor_power_2', label: 'INDOOR POWER II',
    from: '2027-02-08', to: '2027-02-28', sessionsPerWeek: 5, plyoStage: 3,
    schedule: { 0: 'off', 1: 'plyo_power', 2: 'indoor_nets', 3: 'gym_strength_power', 4: 'cond_easy', 5: 'plyo_power', 6: 'weighted_bowling' },
    color: '#7FB069', gainMult: 1.7,
    note: 'Stage 3 reactive plyos. Weighted-ball bowling on Saturdays. Only progresses while the back stays quiet.'
  },
  {
    id: 'outdoor_return', label: 'OUTDOOR RETURN',
    from: '2027-03-01', to: '2027-03-28', sessionsPerWeek: 5, plyoStage: 3,
    schedule: { 0: 'off', 1: 'gym_strength_power', 2: 'bowling_nets', 3: 'plyo_power', 4: 'off', 5: 'weighted_bowling', 6: 'gym_speed' },
    color: '#4A9EFF', gainMult: 1.5,
    note: 'Back outside. Sprints return. 2 bowling days. Warm up 15 min — still cold.'
  },
  {
    id: 'checkpoint', label: 'CHECKPOINT TEST',
    from: '2027-03-29', to: '2027-04-11', sessionsPerWeek: 3, plyoStage: 2,
    schedule: { 0: 'off', 1: 'light_prep', 2: 'bowling_nets', 3: 'off', 4: 'light_prep', 5: 'off', 6: 'test_bowling' },
    color: '#E63946', gainMult: 0.5,
    note: 'Taper and test. Checkpoint target: 111 km/h. This number decides whether 125 by August stays live.'
  },
  {
    id: 'preseason', label: 'PRE-SEASON 2027',
    from: '2027-04-12', to: '2027-05-09', sessionsPerWeek: 5, plyoStage: 3,
    schedule: { 0: 'off', 1: 'gym_strength_power', 2: 'bowling_nets', 3: 'plyo_power', 4: 'off', 5: 'bowling_nets', 6: 'gym_speed' },
    color: '#8B7FD8', gainMult: 1.3,
    note: 'Bowling volume builds back to match load. Power maintained.'
  },
  {
    id: 'in_season_27', label: 'IN-SEASON 2027',
    from: '2027-05-10', to: '2027-08-15', sessionsPerWeek: 5, plyoStage: 2,
    schedule: { 0: 'match', 1: 'gym_hard', 2: 'gym_speed', 3: 'bowling_nets', 4: 'brace_only', 5: 'bowling_nets', 6: 'brace_only' },
    color: '#E63946', gainMult: 0.9,
    note: 'Nets Wed/Fri, match Sun. One hard gym day (Mon). Nothing heavy the day before bowling.'
  },
  {
    id: 'final_test', label: 'SPEED TEST · 125',
    from: '2027-08-16', to: '2027-08-31', sessionsPerWeek: 4, plyoStage: 2,
    schedule: { 0: 'match', 1: 'light_prep', 2: 'off', 3: 'test_bowling', 4: 'off', 5: 'bowling_nets', 6: 'off' },
    color: '#F4A261', gainMult: 0.6,
    note: 'Freshness over volume. Radar at match effort. The 125 test.'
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
PP.getPlyoStage = (date = new Date()) => (PP.getBlock(date).plyoStage || 1);

PP.getPlannedSessionType = (date) => {
  const b = PP.getBlock(date);
  const dow = new Date(date).getDay();
  return b.schedule[dow] || 'off';
};

// ==================================================
// ROADMAP — monthly targets, weighted by block gain multiplier
// ==================================================
// Weighted progress: each remaining day counts by its block's gainMult.
// The curve passes exactly through the checkpoint (if set) and ends at the target.
PP._W = (a, b) => { // sum of gainMult for days in [a, b], ISO strings, UTC stepping
  let w = 0;
  for (let t = Date.parse(a), e = Date.parse(b); t <= e; t += 864e5) w += PP.getBlock(new Date(t).toISOString().slice(0, 10)).gainMult;
  return w;
};
PP.roadmapValueAt = (d) => {
  const P = PP.state.program;
  const start = P.startDate, end = P.targetDate;
  if (d <= start) return P.baseline;
  if (d >= end) return P.target;
  const cp = P.checkpoint;
  if (cp && cp.date > start && cp.date < end) {
    if (d <= cp.date) return P.baseline + (cp.speed - P.baseline) * PP._W(start, d) / PP._W(start, cp.date);
    return cp.speed + (P.target - cp.speed) * PP._W(cp.date, d) / PP._W(cp.date, end);
  }
  return P.baseline + (P.target - P.baseline) * PP._W(start, d) / PP._W(start, end);
};
PP.generateRoadmap = () => {
  const P = PP.state.program;
  if (P.baseline == null || P.target == null) return [];
  const sd = new Date(P.startDate), td = new Date(P.targetDate);
  const out = [];
  let prev = P.baseline;
  for (let y = sd.getUTCFullYear(), m = sd.getUTCMonth(); (y < td.getUTCFullYear()) || (y === td.getUTCFullYear() && m <= td.getUTCMonth()); m === 11 ? (y++, m = 0) : m++) {
    let monthEnd = new Date(Date.UTC(y, m + 1, 0)).toISOString().slice(0, 10);
    if (monthEnd > P.targetDate) monthEnd = P.targetDate;
    const v = PP.roadmapValueAt(monthEnd);
    const monthDate = new Date(y, m, 1);
    const blk = PP.getBlock(monthEnd);
    out.push({
      monthDate,
      label: monthDate.toLocaleString('en', { month: 'short', year: '2-digit' }),
      block: blk.id, blockLabel: blk.label, color: blk.color,
      targetSpeed: Math.round(v * 10) / 10,
      gain: Math.round((v - prev) * 10) / 10
    });
    prev = v;
  }
  return out;
};

PP.currentMonthTarget = () => {
  const rm = PP.generateRoadmap();
  const now = new Date();
  return rm.find(m => m.monthDate.getFullYear() === now.getFullYear() && m.monthDate.getMonth() === now.getMonth());
};
