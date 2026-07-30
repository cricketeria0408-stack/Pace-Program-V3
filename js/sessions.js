// ==================================================
// SESSION BUILDER
// ==================================================
PP.buildSession = (opts) => {
  const bw = opts.bw || PP.latestWeight() || 75;
  const block = PP.getCurrentBlock();
  let sessType = opts.type;
  if (!sessType || sessType === 'auto') {
    sessType = PP.getPlannedSessionType(new Date());
  }
  const tpl = PP.SESSION_TEMPLATES[sessType];
  if (!tpl) return null;
  const exercises = tpl.ex.map(exId => {
    const ex = PP.EX[exId];
    if (!ex) return null;
    const st = PP.state.exerciseState[exId] || { prog: 0, sessions: 0 };
    const p = ex.prescribe(bw, block.id, st.prog);
    return { id: exId, name: ex.name, cat: ex.cat, ...p };
  }).filter(Boolean);
  return {
    type: sessType,
    label: tpl.label,
    note: PP.getSessionNote(sessType),
    block: block,
    exercises: exercises
  };
};

PP.getAllSessionTypes = () => {
  return [
    { value: 'auto', label: 'Auto (from your calendar)' },
    ...Object.keys(PP.SESSION_TEMPLATES)
      .filter(k => k !== 'off')
      .map(k => ({ value: k, label: PP.SESSION_TEMPLATES[k].label }))
  ];
};

// Progression on RPE
PP.applyProgression = (exId, rpe) => {
  if (!rpe) return;
  const progressive = ['bulg','slrdl','hip_thrust','tbdl','step_up','reverse_lunge','goblet_squat','db_row','landmine','db_bench','overhead_press','suitcase'];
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
