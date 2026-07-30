// ==================================================
// MATCH LOG
// ==================================================
PP.MATCH_TAGS = [
  // Rhythm
  { id: 'in_rhythm',       label: 'In rhythm',              group: 'rhythm', good: true },
  { id: 'choppy',          label: 'Choppy / off-rhythm',    group: 'rhythm', good: false },
  // Spot / pace
  { id: 'spot_pace_both',  label: 'Spot + pace together',   group: 'combo', good: true },
  { id: 'spot_only',       label: 'Spot only, pace off',    group: 'combo', good: false },
  { id: 'pace_only',       label: 'Pace only, spot off',    group: 'combo', good: false },
  { id: 'neither',         label: 'Neither hit',            group: 'combo', good: false },
  // Routine
  { id: 'routine_every',   label: 'Pre-ball routine every ball', group: 'routine', good: true },
  { id: 'routine_most',    label: 'Routine on most balls',  group: 'routine', good: true },
  { id: 'routine_some',    label: 'Routine on some balls',  group: 'routine', good: false },
  { id: 'routine_none',    label: 'Skipped routine',        group: 'routine', good: false },
  // Adaptation
  { id: 'adapted',         label: 'Changed plan when needed', group: 'adapt', good: true },
  { id: 'locked_a',        label: 'Locked to Plan A',       group: 'adapt', good: false },
  { id: 'over_adapted',    label: 'Changed too often',      group: 'adapt', good: false },
  // Brace / technique
  { id: 'brace_all',       label: 'Front-leg brace felt strong', group: 'tech', good: true },
  { id: 'brace_faded',     label: 'Brace faded late',       group: 'tech', good: false },
  { id: 'collapsed',       label: 'Front leg collapsed',    group: 'tech', good: false },
  // Feel
  { id: 'confident',       label: 'Confident',              group: 'feel', good: true },
  { id: 'flat',            label: 'Flat / low energy',      group: 'feel', good: false },
  { id: 'fired_up',        label: 'Fired up',               group: 'feel', good: true },
  { id: 'nervous',         label: 'Nervous / tight',        group: 'feel', good: false }
];

PP.MATCH_VARIABLES = [
  { id: 'line',    label: 'Line' },
  { id: 'length',  label: 'Length' },
  { id: 'pace',    label: 'Pace' },
  { id: 'angle',   label: 'Crease angle' },
  { id: 'seam',    label: 'Seam position' },
  { id: 'bumper',  label: 'Bumper' },
  { id: 'yorker',  label: 'Yorker' }
];

PP.saveMatch = (m) => {
  m.id = m.id || 'm_' + Date.now();
  m.date = m.date || PP.today();
  const existing = PP.state.matchLog.findIndex(x => x.id === m.id);
  if (existing >= 0) PP.state.matchLog[existing] = m;
  else PP.state.matchLog.push(m);
  PP.save();
};

PP.deleteMatch = (id) => {
  PP.state.matchLog = PP.state.matchLog.filter(m => m.id !== id);
  PP.save();
};

// ==================================================
// PATTERN ANALYSIS — pulls out repeat signals
// ==================================================
PP.getMatchPatterns = () => {
  const log = PP.state.matchLog;
  if (!log.length) return null;
  const last10 = log.slice(-10);
  // Tag frequency
  const tagCounts = {};
  last10.forEach(m => (m.tags || []).forEach(t => { tagCounts[t] = (tagCounts[t] || 0) + 1; }));
  const sorted = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);
  const topTags = sorted.slice(0, 4).map(([id, count]) => {
    const t = PP.MATCH_TAGS.find(x => x.id === id);
    return t ? { ...t, count } : null;
  }).filter(Boolean);
  // Average sliders
  const avgs = { rhythm: 0, confidence: 0, decision: 0, brace: 0, n: 0 };
  last10.forEach(m => {
    if (m.sliders) {
      avgs.rhythm += m.sliders.rhythm || 0;
      avgs.confidence += m.sliders.confidence || 0;
      avgs.decision += m.sliders.decision || 0;
      avgs.brace += m.sliders.brace || 0;
      avgs.n += 1;
    }
  });
  if (avgs.n) {
    avgs.rhythm = (avgs.rhythm / avgs.n).toFixed(1);
    avgs.confidence = (avgs.confidence / avgs.n).toFixed(1);
    avgs.decision = (avgs.decision / avgs.n).toFixed(1);
    avgs.brace = (avgs.brace / avgs.n).toFixed(1);
  }
  // Aggregate figures
  const totals = last10.reduce((acc, m) => {
    acc.overs += m.overs || 0;
    acc.wickets += m.wickets || 0;
    acc.dots += m.dots || 0;
    acc.runs += m.runs || 0;
    return acc;
  }, { overs: 0, wickets: 0, dots: 0, runs: 0 });
  const econ = totals.overs > 0 ? (totals.runs / totals.overs).toFixed(2) : '—';
  return { last10Count: last10.length, topTags, avgs, totals, econ };
};
