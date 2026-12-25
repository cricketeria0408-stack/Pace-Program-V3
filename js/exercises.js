// ==================================================
// EXERCISE LIBRARY
// Each exercise's prescribe(bw, blockId, prog) returns { sets, reps, load, cue }
// prog = kg progression (accumulated from RPE-based auto-scaling)
// ==================================================
PP.EX = {
  // ----- PLYO -----
  pogo: { name: 'Pogo jumps', cat: 'plyo',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '20', load: 'Bodyweight',
      cue: 'Stiff ankles. Minimal ground contact. Trains reflex stiffness for BFC.' }) },
  cmj: { name: 'Countermovement jump', cat: 'plyo',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '5', load: 'BW, max effort',
      cue: 'Full recovery between reps. Fixes your CMJ<SJ imbalance.' }) },
  depth_jump: { name: 'Depth jump (30cm box)', cat: 'plyo',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '5', load: 'BW',
      cue: 'Step off, minimize ground contact, jump straight up. Trains fast SSC.' }) },
  broad_jump: { name: 'Broad jump', cat: 'plyo',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '5', load: 'BW',
      cue: 'Max distance forward. Not vertical. Simulates run-up drive.' }) },
  bounds: { name: 'Alternating bounds', cat: 'plyo',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '10 total', load: 'BW',
      cue: 'Long forward leaps, alternating legs. Simulates delivery stride.' }) },

  // ----- LOWER STRENGTH -----
  bulg: { name: 'Bulgarian split squat', cat: 'strength',
    prescribe: (bw, block, prog = 0) => {
      const l = Math.max(5, PP.roundTo(bw * 0.15 + prog, 2.5));
      return { sets: 3, reps: '6 each leg', load: `${l}kg per hand`, cue: 'Front knee tracks over foot. Slow eccentric 3s.' };
    } },
  slrdl: { name: 'Single-leg RDL', cat: 'strength',
    prescribe: (bw, block, prog = 0) => {
      const l = Math.max(5, PP.roundTo(bw * 0.20 + prog, 2.5));
      return { sets: 3, reps: '6 each leg', load: `${l}kg DB (opposite hand)`, cue: 'Back-safe posterior chain. Hinge, don\'t squat.' };
    } },
  hip_thrust: { name: 'Hip thrust', cat: 'strength',
    prescribe: (bw, block, prog = 0) => {
      const l = PP.roundTo(bw * 0.8 + prog, 2.5);
      return { sets: 3, reps: '8', load: `${l}kg`, cue: 'Full hip extension. Glutes drive, not lower back.' };
    } },
  tbdl: { name: 'Trap-bar deadlift', cat: 'strength',
    prescribe: (bw, block, prog = 0) => {
      const l = PP.roundTo(bw * 1.0 + prog, 2.5);
      return { sets: 3, reps: '5', load: `${l}kg`, cue: 'NEVER conventional DL. Neutral spine. Stop if back barks.' };
    } },
  step_up: { name: 'Loaded step-up (knee-height)', cat: 'strength',
    prescribe: (bw, block, prog = 0) => {
      const l = Math.max(5, PP.roundTo(bw * 0.12 + prog, 2.5));
      return { sets: 3, reps: '6 each leg', load: `${l}kg per hand`, cue: 'Drive through heel. No pushing off back leg.' };
    } },
  reverse_lunge: { name: 'Reverse lunge', cat: 'strength',
    prescribe: (bw, block, prog = 0) => {
      const l = Math.max(5, PP.roundTo(bw * 0.15 + prog, 2.5));
      return { sets: 3, reps: '8 each leg', load: `${l}kg per hand`, cue: 'Front knee 90°. Back-safe alternative to lunge.' };
    } },
  goblet_squat: { name: 'Goblet squat', cat: 'strength',
    prescribe: (bw, block, prog = 0) => {
      const l = PP.roundTo(bw * 0.35 + prog, 2.5);
      return { sets: 3, reps: '8', load: `${l}kg`, cue: 'Chest up. Full depth. Back-friendly quad focus.' };
    } },

  // ----- UPPER -----
  pullup: { name: 'Pull-ups', cat: 'strength',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: 'AMRAP (target 6-10)', load: 'BW (add weight when >8)', cue: 'Full ROM. Chin over bar.' }) },
  db_row: { name: 'One-arm DB row', cat: 'strength',
    prescribe: (bw, block, prog = 0) => {
      const l = PP.roundTo(bw * 0.4 + prog, 2.5);
      return { sets: 3, reps: '8 each', load: `${l}kg DB`, cue: 'Squeeze scapula. Elbow drives back and up.' };
    } },
  landmine: { name: 'Landmine push press', cat: 'power',
    prescribe: (bw, block, prog = 0) => {
      const l = PP.roundTo(bw * 0.3 + prog, 2.5);
      return { sets: 3, reps: '5 each arm', load: `${l}kg`, cue: 'Drive from legs. Explosive up. Simulates bowling arm path.' };
    } },
  db_bench: { name: 'DB bench press', cat: 'strength',
    prescribe: (bw, block, prog = 0) => {
      const l = PP.roundTo(bw * 0.35 + prog, 2.5);
      return { sets: 3, reps: '6', load: `${l}kg per hand`, cue: 'Controlled down, explosive up.' };
    } },
  overhead_press: { name: 'Overhead DB press', cat: 'strength',
    prescribe: (bw, block, prog = 0) => {
      const l = PP.roundTo(bw * 0.25 + prog, 2.5);
      return { sets: 3, reps: '6', load: `${l}kg per hand`, cue: 'Core tight. No lower-back extension.' };
    } },

  // ----- MED BALL POWER (load reads your actual med ball weight) -----
  mbchest: { name: 'Med ball chest pass (distance)', cat: 'power',
    prescribe: (bw, block, prog) => ({ sets: 4, reps: '5', load: `${PP.medBall()} kg med ball`,
      cue: 'MAX EFFORT. Throw for distance. Your #1 upper-body gap.' }) },
  mbover: { name: 'Med ball overhead back throw', cat: 'power',
    prescribe: (bw, block, prog) => ({ sets: 4, reps: '5', load: `${PP.medBall()} kg`,
      cue: 'Full body extension. Throw as far behind as possible.' }) },
  mbsitup: { name: 'Med ball sit-up throw', cat: 'power',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '8', load: `${PP.medBall()} kg`,
      cue: 'Sit-up throw was 48% of elite — highest-leverage core lift.' }) },
  rotslam: { name: 'Rotational med ball slam', cat: 'power',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '5 each side', load: `${PP.medBall()} kg`,
      cue: 'Full body rotation. Hard slam. Trunk drives arm speed.' }) },
  mb_scoop: { name: 'Rotational scoop throw', cat: 'power',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '5 each side', load: `${PP.medBall()} kg`,
      cue: 'Side-on to wall. Scoop from hip, throw sideways. Simulates torso rotation.' }) },
  mb_slam: { name: 'Overhead slam', cat: 'power',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '6', load: `${PP.medBall()} kg`,
      cue: 'Vertical slam. Full extension overhead, hard down.' }) },

  // ----- CORE / STABILITY -----
  pallof: { name: 'Pallof press', cat: 'core',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '10 each side, 2s hold', load: 'Cable/band, moderate',
      cue: 'Anti-rotation. Fights the lateral trunk lean flagged in your PaceLab.' }) },
  suitcase: { name: 'Suitcase carry', cat: 'core',
    prescribe: (bw, block, prog = 0) => {
      const l = PP.roundTo(bw * 0.3 + prog, 2.5);
      return { sets: 3, reps: '20m each side', load: `${l}kg DB`, cue: 'Anti-lateral flexion. Trunk straight, no lean.' };
    } },
  side_plank: { name: 'Side plank', cat: 'core',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '30-45s each side', load: 'BW',
      cue: 'Lateral core stability for delivery-stride trunk.' }) },

  // ----- TECHNICAL -----
  ffciso: { name: 'Front-foot brace isometric', cat: 'technical',
    prescribe: (bw, block, prog) => ({ sets: 5, reps: '5 sec each leg', load: 'Light DB in bowling hand',
      cue: 'Delivery stride position. Do NOT let front knee cave. NON-NEGOTIABLE.' }) },
  brace_step_down: { name: 'Single-leg box step-down (slow)', cat: 'technical',
    prescribe: (bw, block, prog) => ({ sets: 3, reps: '8 each leg', load: 'BW or light DB',
      cue: '3-sec eccentric. Trains front-leg brace strength directly.' }) },

  // ----- SPRINT -----
  sprints_25: { name: '25m acceleration sprints', cat: 'sprint',
    prescribe: (bw, block, prog) => ({ sets: 6, reps: '1', load: '90-95% · rest 60-90s',
      cue: 'Drive first 5m. Arms linear forward, NOT across body.' }) },
  hill_sprints: { name: '20m hill sprints', cat: 'sprint',
    prescribe: (bw, block, prog) => ({ sets: 6, reps: '1', load: '95% · walk down recovery',
      cue: 'Aggressive knee drive. Attacks the crease-attack pattern.' }) },
  indoor_accel: { name: '15m indoor acceleration', cat: 'sprint',
    prescribe: (bw, block, prog) => ({ sets: 8, reps: '1', load: '90% · rest 60s',
      cue: 'Short & sharp. Drive out of blocks. Indoor-safe max effort.' }) },
  band_sprint: { name: 'Band-resisted sprint (5m)', cat: 'sprint',
    prescribe: (bw, block, prog) => ({ sets: 6, reps: '1', load: 'Medium band · rest 45s',
      cue: 'Overload the drive phase. Excellent indoor sprint substitute.' }) },

  // ----- BOWLING -----
  weighted_over: { name: 'Overload bowling (220-260g)', cat: 'bowling',
    prescribe: (bw, block, prog) => ({ sets: 2, reps: '3 balls each weight', load: '220g + 260g balls',
      cue: 'Full effort. Constraint on GTO. Alternate with regulation balls.' }) },
  weighted_under: { name: 'Underload bowling (100-120g)', cat: 'bowling',
    prescribe: (bw, block, prog) => ({ sets: 2, reps: '3 balls each weight', load: '100g + 120g balls',
      cue: 'Lighter than match ball. Trains arm speed. Full effort.' }) },
  standard_ball: { name: 'Standard bowling (156g)', cat: 'bowling',
    prescribe: (bw, block, prog) => ({ sets: 1, reps: '6-8 overs', load: 'Match ball',
      cue: 'One cue: "Land tall. Post up." Every ball.' }) },
  test_effort: { name: 'Speed test spell', cat: 'bowling',
    prescribe: (bw, block, prog) => ({ sets: 1, reps: '8-10 balls, full effort', load: 'Match ball + radar',
      cue: 'Warm up thoroughly. Record every ball. Average middle 6.' }) },

  // ----- V4 · BOWLING PLYOS (staged) -----
  // Stage 1 — landing + stick
  snap_down: { name: 'Snap-down to stick', cat: 'plyo · S1',
    prescribe: () => ({ sets: 3, reps: '5', load: 'BW',
      cue: 'Rise on toes, snap down fast into an athletic stance and FREEZE. Teaches absorbing force without the knee caving.' }) },
  sl_drop_stick: { name: 'Front-leg drop to stick', cat: 'plyo · S1',
    prescribe: () => ({ sets: 3, reps: '4 each leg (front leg focus)', load: 'BW · 20cm box',
      cue: 'Step off, land on your FRONT (left) leg, stick 2s with knee stiff and chest tall. The brace, under impact.' }) },
  lateral_hop_stick: { name: 'Lateral hop to stick', cat: 'plyo · S1',
    prescribe: () => ({ sets: 3, reps: '5 each side', load: 'BW',
      cue: 'Small hop sideways, land on one leg and hold 2s. Hips level, no trunk lean.' }) },
  // Stage 2 — bounding + lateral power
  skater_jump: { name: 'Skater jumps (lateral bound)', cat: 'plyo · S2',
    prescribe: () => ({ sets: 3, reps: '6 each side', load: 'BW',
      cue: 'Push sideways and forward, land on the outside leg and stick briefly. Lateral drive into the crease.' }) },
  sl_hop_distance: { name: 'Single-leg hop for distance', cat: 'plyo · S2',
    prescribe: () => ({ sets: 3, reps: '4 each leg', load: 'BW',
      cue: 'Max distance, land and stick. Front leg first. Measure it now and then — it tracks with pace.' }) },
  split_switch_jump: { name: 'Split-stance switch jump', cat: 'plyo · S2',
    prescribe: () => ({ sets: 3, reps: '6 total', load: 'BW',
      cue: 'Jump, switch legs in the air, land soft and balanced. Trains the scissor of the back foot → front foot.' }) },
  // Stage 3 — reactive
  sl_pogo: { name: 'Single-leg pogo', cat: 'plyo · S3',
    prescribe: () => ({ sets: 3, reps: '10 each leg', load: 'BW',
      cue: 'Stiff ankle, minimal contact time. Reflex stiffness for front-foot contact.' }) },
  bound_to_brace: { name: 'Bound into delivery stride + stick', cat: 'plyo · S3',
    prescribe: () => ({ sets: 3, reps: '5', load: 'BW',
      cue: 'Two run-up steps, bound, land in your delivery stride and hold the front-leg brace 2s. The whole action, minus the ball.' }) },

  // ----- V4 · bowling-specific med ball -----
  mb_stepin_throw: { name: 'Med ball step-in delivery throw', cat: 'power',
    prescribe: (bw, block, prog) => ({ sets: 4, reps: '4', load: `${PP.medBall()} kg`,
      cue: 'Three walking steps, land in a front-leg brace, throw hard at the wall from the bowling side. Chest to the toes on release.' }) },

  // ----- V4 · back-friendly + conditioning -----
  split_iso: { name: 'Split-squat isometric hold', cat: 'strength',
    prescribe: () => ({ sets: 3, reps: '30s each leg', load: 'BW or light DB',
      cue: 'Bottom of a split squat, hold still. Leg strength with no impact.' }) },
  dead_bug: { name: 'Dead bug', cat: 'core',
    prescribe: () => ({ sets: 3, reps: '8 each side, slow', load: 'BW',
      cue: 'Lower back stays gently pressed to the floor. Anti-extension core, zero spine flexion.' }) },
  bike_z2: { name: 'Easy bike / incline walk', cat: 'conditioning',
    prescribe: () => ({ sets: 1, reps: '30-40 min', load: 'Easy · can talk in full sentences',
      cue: 'Fat-burn base. No impact on the back. Nose breathing if you can.' }) },
  bike_intervals: { name: 'Bike intervals', cat: 'conditioning',
    prescribe: () => ({ sets: 8, reps: '30s hard / 90s easy', load: 'After 8 min warm-up',
      cue: 'Hard means 9/10 for the 30s. Bike, rower or ski-erg — not running while the back is flaring.' }) },
  indoor_bowling: { name: 'Indoor nets', cat: 'bowling',
    prescribe: () => ({ sets: 1, reps: '4-6 overs', load: 'Build 70% → 95% (last over)',
      cue: 'One cue every ball. Long warm-up — sports halls are cold.' }) },

  // ----- MOBILITY -----
  mobility: { name: 'Full-body mobility', cat: 'recovery',
    prescribe: (bw, block, prog) => ({ sets: 1, reps: '15 min', load: 'BW',
      cue: 'Hips, T-spine, ankles, shoulders. No stretching if cold — dynamic only.' }) }
};

// ==================================================
// SESSION TEMPLATES — which exercises for each session type
// ==================================================
PP.SESSION_TEMPLATES = {
  gym_hard:         { label: 'GYM · HEAVY',          ex: ['pogo','cmj','bulg','mbchest','slrdl','pullup','rotslam','pallof','ffciso'] },
  gym_speed:        { label: 'GYM · SPEED & POWER',  ex: ['sprints_25','mbover','landmine','mbchest','mbsitup','rotslam','ffciso'] },
  brace_only:       { label: 'BRACE-ONLY · 10 MIN',  ex: ['pogo','ffciso'] },
  bowling_nets:     { label: 'BOWLING · NETS',       ex: ['ffciso','standard_ball'] },
  match:            { label: 'MATCH DAY',            ex: ['ffciso','standard_ball'] },
  gym_heavy_lower:  { label: 'GYM · HEAVY LOWER',    ex: ['pogo','tbdl','bulg','hip_thrust','slrdl','brace_step_down','pallof','ffciso'] },
  gym_upper_power:  { label: 'GYM · UPPER POWER',    ex: ['sprints_25','mbchest','mbover','landmine','pullup','rotslam','db_row','ffciso'] },
  bowling_light:    { label: 'BOWLING · LIGHT',      ex: ['ffciso','standard_ball'] },
  indoor_plyo:      { label: 'INDOOR · PLYOMETRICS', ex: ['pogo','cmj','depth_jump','broad_jump','bounds','brace_step_down','pallof','ffciso'] },
  indoor_upper_pwr: { label: 'INDOOR · UPPER POWER', ex: ['mbchest','mbover','mbsitup','landmine','pullup','db_row','rotslam','pallof'] },
  indoor_sprint:    { label: 'INDOOR · SPRINT',      ex: ['indoor_accel','band_sprint','bounds','mb_scoop','landmine','ffciso'] },
  indoor_power_mix: { label: 'INDOOR · MIXED POWER', ex: ['pogo','broad_jump','mbchest','rotslam','bulg','slrdl','suitcase','ffciso'] },
  deload_gym:       { label: 'DELOAD · LIGHT',       ex: ['mobility','pogo','goblet_squat','db_row','pallof'] },
  mandatory_light:  { label: 'BREAK · MANDATORY',    ex: ['mobility','pogo','ffciso','pallof'] },
  optional_light:   { label: 'BREAK · OPTIONAL',     ex: ['mobility','pogo','ffciso'] },
  gym_power:        { label: 'GYM · PEAK POWER',     ex: ['pogo','depth_jump','bulg','mbchest','mbover','landmine','rotslam','ffciso'] },
  weighted_bowling: { label: 'BOWLING · WEIGHTED',   ex: ['ffciso','weighted_over','standard_ball','weighted_under','standard_ball'] },
  gym_speed_peak:   { label: 'GYM · SPEED PEAK',     ex: ['hill_sprints','sprints_25','mbchest','mbover','landmine','ffciso'] },
  test_bowling:     { label: 'BOWLING · SPEED TEST', ex: ['mobility','ffciso','test_effort'] },
  light_prep:       { label: 'LIGHT PREP',           ex: ['mobility','pogo','ffciso'] },
  // ----- V4 -----
  gym_reset_strength: { label: 'RESET · STRENGTH',       ex: ['pogo','plyo_stage','goblet_squat','hip_thrust','slrdl','db_row','suitcase','pallof','ffciso'] },
  plyo_landing:       { label: 'PLYO · LANDING (S1)',    ex: ['pogo','plyo_stage','mbchest','mb_scoop','side_plank','ffciso'] },
  cond_intervals:     { label: 'CONDITIONING · INTERVALS', ex: ['bike_intervals','pallof'] },
  cond_easy:          { label: 'CONDITIONING · EASY',    ex: ['bike_z2'] },
  plyo_power:         { label: 'PLYO · BOWLING POWER',   ex: ['pogo','plyo_stage','mb_stepin_throw','mbchest','mbover','landmine','bulg','ffciso'] },
  gym_strength_power: { label: 'GYM · STRENGTH-POWER',   ex: ['tbdl','bulg','hip_thrust','pullup','db_row','landmine','suitcase','ffciso'] },
  indoor_nets:        { label: 'BOWLING · INDOOR NETS',  ex: ['ffciso','indoor_bowling'] },
  back_recovery:      { label: 'BACK RECOVERY DAY',      ex: ['bike_z2','dead_bug','side_plank'] },
  off:              { label: 'REST DAY',             ex: [] }
};

PP.getSessionNote = (sessType) => {
  const notes = {
    gym_hard: 'Non-bowling day with ≥1 day before next bowling. Lower + upper.',
    gym_speed: 'Day before bowling. Sprint + upper power. Minimal leg fatigue.',
    brace_only: 'Any day. Frequency > volume on the brace fix.',
    bowling_nets: 'One cue: "Land tall. Post up." Every ball.',
    match: 'Match day. Warm up long. Same cue as nets.',
    gym_heavy_lower: 'Strength block heavy legs. Focus on trap-bar DL and single-leg.',
    gym_upper_power: 'Upper power + throws. Maximum effort on every med ball rep.',
    bowling_light: 'Off-season bowling touch. Technical focus. 4-6 overs.',
    indoor_plyo: 'Indoor plyometric block. Fast SSC training.',
    indoor_upper_pwr: 'Indoor upper power. All med ball, throws, landmine work.',
    indoor_sprint: 'Indoor acceleration + band-resisted work. Substitute for outdoor sprints.',
    indoor_power_mix: 'Mixed indoor session. Plyo + med ball + single-leg strength.',
    deload_gym: 'Light deload. Move, don\'t train. Recovery focus.',
    mandatory_light: 'Break week — 1 mandatory maintenance session. Keep the neural pattern.',
    optional_light: 'Break week — take it or skip it. Zero guilt if you skip.',
    gym_power: 'Peak block power. Every rep at max intent. Med ball & plyos.',
    weighted_bowling: 'Weighted-ball bowling. Alternate 220g/260g with standard 156g. 100g/120g on separate day.',
    gym_speed_peak: 'Peak speed block. Hill sprints, med ball, landmine.',
    test_bowling: 'SPEED TEST DAY. Full warm-up. Radar on. 8-10 balls. Log every one.',
    light_prep: 'Freshness session. Move, don\'t fatigue.',
    off: 'Full rest. Walk, hydrate, sleep. Recovery is training.',
    gym_reset_strength: 'Back reset block. Strength base, light hinge practice, stage-1 landings. Nothing should hurt — if it does, swap it.',
    plyo_landing: 'Stage 1: learn to land and stick. Quality over height. The front leg brace starts here.',
    cond_intervals: 'Fat-burn intervals on the bike. Back-friendly. 25 min total.',
    cond_easy: 'Easy aerobic work. Burns fat, helps recovery, zero impact.',
    plyo_power: 'Bowling-specific power. Plyo stage set by your block — drops a stage automatically if the back flared this week.',
    gym_strength_power: 'Heavy strength + power. Trap-bar only, never conventional deadlift.',
    indoor_nets: 'Indoor nets. Short spell, high quality. One cue every ball.',
    back_recovery: 'Back rated 5+ today. No gym power, no bowling. Back block, easy bike, gentle core. Rate again tomorrow.'
  };
  return notes[sessType] || '';
};
