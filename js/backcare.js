// ==================================================
// BACK CARE  (v4)
// Daily 15-min back block (tick list), daily back rating (0-10),
// and the BACK GATE that swaps risky drills on a bad day.
// MRI 30.11.2026: no structural finding. Pattern: belt-line pain,
// right side, triggered by bending / unexpected load / weight gain.
// ==================================================

// ---------- 15-min block: half mobility, half stability ----------
PP.BACK_BLOCK = [
  { name: 'Cat–camel',                         rx: '8 slow reps',              min: 1,   note: 'Easy range only. Warms the spine up, no stretching into pain.' },
  { name: 'Supine knee-across rotation',       rx: '2 × 30s each side',        min: 2.5, note: 'Your go-to stretch. Knee across the body, shoulders flat.' },
  { name: 'Half-kneeling hip flexor stretch',  rx: '2 × 30s each side',        min: 2,   note: 'Squeeze the glute of the back leg. Tight hip flexors pull on the belt line.' },
  { name: 'Figure-4 glute stretch',            rx: '30s each side',            min: 1,   note: 'On your back, ankle over knee, pull the thigh in.' },
  { name: 'Dowel hip hinge',                   rx: '2 × 10',                   min: 2,   note: 'Stick on your back touching head, upper back, tailbone. Bend from the hips, not the belt line. Bending is your trigger — this retrains it.' },
  { name: 'McGill curl-up',                    rx: '3 × 10s holds each side',  min: 1.5, note: 'One knee bent, hands under the low back. Lift head and shoulders slightly. Spine does not flex.' },
  { name: 'Side plank',                        rx: '3 × 10s each side',        min: 2,   note: 'Knees down is fine. Right side is the one that matters for your pain.' },
  { name: 'Bird-dog',                          rx: '6 × 10s each side',        min: 3,   note: 'Opposite arm and leg. Hips stay level, no twisting.' }
];
PP.BACK_BLOCK_MIN = PP.BACK_BLOCK.reduce((a, b) => a + b.min, 0);

// ---------- log helpers ----------
PP.getBackEntry = (date = PP.today()) => {
  let e = PP.state.backLog.find(x => x.date === date);
  if (!e) { e = { date, pain: null, items: [] }; PP.state.backLog.push(e); }
  return e;
};
PP.peekBackEntry = (date = PP.today()) => PP.state.backLog.find(x => x.date === date) || null;

PP.toggleBackItem = (idx) => {
  const e = PP.getBackEntry();
  const i = e.items.indexOf(idx);
  if (i >= 0) e.items.splice(i, 1); else e.items.push(idx);
  PP.save();
  return e.items.length === PP.BACK_BLOCK.length; // true when complete
};
PP.completeBackBlock = () => {
  const e = PP.getBackEntry();
  e.items = PP.BACK_BLOCK.map((_, i) => i);
  PP.save();
};
PP.setBackPain = (v) => { const e = PP.getBackEntry(); e.pain = v; PP.save(); };

PP.backBlockDone = (date) => {
  const e = PP.peekBackEntry(date);
  return !!e && e.items.length >= PP.BACK_BLOCK.length;
};

// consecutive days with the full block done (today counts if done; if not done yet today, streak runs to yesterday)
PP.getBackStreak = () => {
  let streak = 0;
  let d = new Date();
  if (!PP.backBlockDone(PP.today())) d = PP.addDays(d, -1);
  for (let i = 0; i < 400; i++) {
    if (PP.backBlockDone(PP.localDate(d))) { streak++; d = PP.addDays(d, -1); }
    else break;
  }
  return streak;
};

// recent pain values (last n days, rated only)
PP.recentPain = (days = 7) => {
  const cutoff = PP.localDate(PP.addDays(new Date(), -(days - 1)));
  return PP.state.backLog.filter(e => e.date >= cutoff && e.pain != null);
};

// ---------- the gate ----------
// green 0-2: full plan · amber 3-4: impact/flexion swapped · red 5+: recovery day
PP.backGate = () => {
  const today = PP.peekBackEntry();
  let pain = today && today.pain != null ? today.pain : null;
  let source = 'today';
  if (pain == null) {
    // fall back to yesterday's rating, else unrated
    const y = PP.peekBackEntry(PP.localDate(PP.addDays(new Date(), -1)));
    if (y && y.pain != null) { pain = y.pain; source = 'yesterday'; }
    else return { level: 'unrated', pain: null, source: null };
  }
  const level = pain >= 5 ? 'red' : pain >= 3 ? 'amber' : 'green';
  return { level, pain, source };
};

// plyo stage: block stage, dropped by one if the back flared (≥3) in the last 7 days
PP.effectivePlyoStage = () => {
  const base = PP.getPlyoStage();
  const flared = PP.recentPain(7).some(e => e.pain >= 3);
  return { stage: flared ? Math.max(1, base - 1) : base, base, dropped: flared && base > 1 };
};
PP.PLYO_STAGES = {
  1: ['snap_down', 'sl_drop_stick', 'lateral_hop_stick'],
  2: ['skater_jump', 'sl_hop_distance', 'split_switch_jump'],
  3: ['sl_pogo', 'bound_to_brace', 'depth_jump']
};

// AMBER swaps — impact, loaded flexion, big extension, spinal load. null = removed.
PP.AMBER_SWAPS = {
  depth_jump: 'snap_down', bound_to_brace: 'sl_drop_stick', sl_pogo: 'pogo',
  skater_jump: 'lateral_hop_stick', sl_hop_distance: 'sl_drop_stick', split_switch_jump: 'split_iso',
  bounds: 'lateral_hop_stick', broad_jump: 'snap_down',
  mbsitup: 'dead_bug', mb_slam: 'pallof', rotslam: 'pallof', mbover: 'mbchest', mb_stepin_throw: 'mbchest',
  tbdl: 'hip_thrust', slrdl: 'hip_thrust', overhead_press: 'landmine',
  sprints_25: 'bike_intervals', hill_sprints: 'bike_intervals', indoor_accel: 'bike_intervals', band_sprint: 'bike_intervals',
  weighted_over: null, weighted_under: null, test_effort: null
};
