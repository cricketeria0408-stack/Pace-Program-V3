// ==================================================
// SESSION BUILDER
// ==================================================
PP.buildSession = (opts) => {
  const bw = opts.bw || PP.latestWeight() || 75;
  const block = PP.getCurrentBlock();
  let sessType = opts.type;
  if (!sessType || sessType === 'auto') sessType = PP.getPlannedSessionType(new Date());

  const gate = PP.backGate();
  const plyo = PP.effectivePlyoStage();
  const swaps = [];
  let redOverride = false;

  // RED: any training session becomes a back recovery day
  if (gate.level === 'red' && sessType !== 'off' && !opts.ignoreGate) {
    swaps.push({ from: PP.SESSION_TEMPLATES[sessType] ? PP.SESSION_TEMPLATES[sessType].label : sessType, to: 'BACK RECOVERY DAY' });
    sessType = 'back_recovery';
    redOverride = true;
  }
  const tpl = PP.SESSION_TEMPLATES[sessType];
  if (!tpl) return null;

  // expand the staged plyo slot
  let ids = [];
  tpl.ex.forEach(id => { if (id === 'plyo_stage') ids.push(...PP.PLYO_STAGES[plyo.stage]); else ids.push(id); });

  // AMBER: swap impact / flexion / spinal-load drills
  if (gate.level === 'amber' && !opts.ignoreGate) {
    ids = ids.map(id => {
      if (Object.prototype.hasOwnProperty.call(PP.AMBER_SWAPS, id)) {
        const to = PP.AMBER_SWAPS[id];
        swaps.push({ from: PP.EX[id] ? PP.EX[id].name : id, to: to ? PP.EX[to].name : 'removed' });
        return to;
      }
      return id;
    }).filter(Boolean);
  }
  ids = ids.filter((id, i) => ids.indexOf(id) === i); // dedupe after swaps

  const exercises = ids.map(exId => {
    const ex = PP.EX[exId];
    if (!ex) return null;
    const st = PP.state.exerciseState[exId] || { prog: 0, sessions: 0 };
    const p = ex.prescribe(bw, block.id, st.prog);
    return { id: exId, name: ex.name, cat: ex.cat, ...p };
  }).filter(Boolean);

  const usesPlyo = tpl.ex.includes('plyo_stage');
  return {
    type: sessType,
    label: tpl.label,
    note: PP.getSessionNote(sessType),
    block, gate, swaps, redOverride,
    plyo: usesPlyo ? plyo : null,
    exercises
  };
};

PP.getAllSessionTypes = () => {
  return [
    { value: 'auto', label: 'Auto (from your calendar)' },
    ...Object.keys(PP.SESSION_TEMPLATES)
      .filter(k => k !== 'off' && k !== 'back_recovery')
      .map(k => ({ value: k, label: PP.SESSION_TEMPLATES[k].label }))
  ];
};

// Progression on RPE
PP.applyProgression = (exId, rpe) => {
  if (!rpe) return;
  const progressive = ['bulg','slrdl','hip_thrust','tbdl','step_up','reverse_lunge','goblet_squat','db_row','landmine','db_bench','overhead_press','suitcase'];
  // never auto-increase spinal-loading lifts on a day the back was rated 3+
  const g = PP.backGate();
  if (g.level === 'amber' || g.level === 'red') { if (rpe <= 7) rpe = 8; }
  if (!progressive.includes(exId)) {
    // just increment session counter
    const st = PP.state.exerciseState[exId] || { prog: 0, sessions: 0 };
    st.sessions += 1;
    PP.state.exerciseState[exId] = st;
    return;
  }
  const st = PP.state.exerciseState[exId] || { prog: 0, sessions: 0 };
  if (rpe <= 7) st.prog += 2.5;
  else if (rpe >= 9) st.prog = Math.max(0, st.prog - 2.5);
  st.sessions += 1;
  PP.state.exerciseState[exId] = st;
};

// Log a completed session
PP.logSession = (sessType, exercises) => {
  const block = PP.getCurrentBlock();
  const logEntry = {
    date: PP.today(),
    blockId: block.id,
    type: sessType,
    exercises: exercises.map(e => {
      PP.applyProgression(e.id, e.rpe);
      return { id: e.id, rpe: e.rpe };
    })
  };
  PP.state.workoutLog.push(logEntry);
  PP.save();
  return logEntry;
};
