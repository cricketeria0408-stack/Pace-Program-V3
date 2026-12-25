// ==================================================
// STATE + STORAGE  (v3)
// ==================================================
window.PP = window.PP || {};

PP.STORAGE_KEY = 'pace-program-v2'; // keep same key so existing installs carry over
PP.SCHEMA = 4;

PP.defaults = () => ({
  schema: PP.SCHEMA,
  profile: {
    name: 'Saran',
    bodyweight: 72,
    arm: 'R',
    equipment: { medBall: 4 }   // kg — Saran has a single 4kg ball
  },
  program: {
    baseline: null,
    target: 125,
    targetDate: '2027-08-31',
    startDate: new Date().toISOString().slice(0, 10),
    checkpoint: { date: '2027-03-31', speed: 111 },
    replans: []
  },
  coaching: {
    activeCue: {
      text: 'Land tall. Post up.',
      desc: 'Front foot lands with the leg pre-tensed. Knee does not cave forward. Plant a pole to vault over.',
      since: null,
      reviewOn: null
    },
    cueArchive: []   // [{ text, desc, archivedOn, returnsOn }]
  },
  speedLog: [],
  weightLog: [],
  workoutLog: [],
  videoLog: [],       // v3: { id, date, angle, url, cue, zones, faultsPresent, strengths, notes }
  physicalTests: [],
  matchLog: [],
  exerciseState: {},
  faultTracking: {},  // { faultId: {status,escalated,firstSeen,lastSeen,consecutiveSeen,consecutiveAbsent,returned,logCount} }
  drillLog: [],       // { date, faultId, drillIdx }
  backLog: [],        // v4: { date, pain: 0-10|null, items: [idx] }
  milestones: {},
  meta: { firstOpen: new Date().toISOString(), lastOpen: null }
});

// ---------- deep migration V1/V2 -> V3 ----------
PP.migrate = (old) => {
  const d = PP.defaults();
  if (!old || typeof old !== 'object') return d;
  const s = Object.assign({}, d, old);
  s.profile = Object.assign({}, d.profile, old.profile || {});
  s.profile.equipment = Object.assign({}, d.profile.equipment, (old.profile && old.profile.equipment) || {});
  s.program = Object.assign({}, d.program, old.program || {});
  s.coaching = Object.assign({}, d.coaching, old.coaching || {});
  s.coaching.activeCue = Object.assign({}, d.coaching.activeCue, (old.coaching && old.coaching.activeCue) || {});
  s.coaching.cueArchive = (old.coaching && old.coaching.cueArchive) || [];
  s.speedLog = old.speedLog || [];
  s.weightLog = old.weightLog || [];
  s.workoutLog = old.workoutLog || [];
  s.videoLog = old.videoLog || [];
  s.physicalTests = old.physicalTests || [];
  s.matchLog = old.matchLog || [];
  s.exerciseState = old.exerciseState || {};
  s.faultTracking = old.faultTracking || {};
  s.drillLog = old.drillLog || [];
  s.backLog = old.backLog || [];
  s.program.replans = s.program.replans || [];
  // ---- v4 re-plan (Dec 2026): current pace 106, 125 moved to end of Aug 2027, checkpoint 111 end of March ----
  if (!old.schema || old.schema < 4) {
    s.program.replans.push({
      date: '2026-12-25',
      reason: 'Behind timeline (106 km/h), recurring low-back flare, winter indoors until end of Feb',
      from: { baseline: s.program.baseline, target: s.program.target, targetDate: s.program.targetDate, startDate: s.program.startDate },
      to:   { baseline: 106, target: 125, targetDate: '2027-08-31', startDate: '2026-12-25' }
    });
    s.program.baseline = 106;
    s.program.target = 125;
    s.program.targetDate = '2027-08-31';
    s.program.startDate = '2026-12-25';
    s.program.checkpoint = { date: '2027-03-31', speed: 111 };
  }
  s.program.checkpoint = s.program.checkpoint || { date: '2027-03-31', speed: 111 };
  s.milestones = old.milestones || {};
  s.meta = Object.assign({}, d.meta, old.meta || {});
  s.schema = PP.SCHEMA;
  return s;
};

PP.load = () => {
  try {
    const raw = localStorage.getItem(PP.STORAGE_KEY);
    if (!raw) return PP.defaults();
    return PP.migrate(JSON.parse(raw));
  } catch (e) { console.warn('Load failed', e); return PP.defaults(); }
};

PP.save = () => {
  try { localStorage.setItem(PP.STORAGE_KEY, JSON.stringify(PP.state)); }
  catch (e) { console.warn('Save failed', e); }
};

PP.reset = () => {
  localStorage.removeItem(PP.STORAGE_KEY);
  PP.state = PP.defaults();
};

PP.state = PP.load();
PP.state.meta.lastOpen = new Date().toISOString();

// ============= Utilities =============
PP.localDate = (d = new Date()) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
PP.today = () => PP.localDate();
PP.fmtDate = (d) => (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) ? d : PP.localDate(d);
PP.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
PP.daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / (1000 * 60 * 60 * 24));
PP.roundTo = (v, step) => Math.round(v / step) * step;
PP.medBall = () => (PP.state.profile.equipment && PP.state.profile.equipment.medBall) || 4;

PP.latestSpeed = () => {
  if (!PP.state.speedLog.length) return PP.state.program.baseline;
  return [...PP.state.speedLog].sort((a, b) => b.date.localeCompare(a.date))[0].speed;
};
PP.latestWeight = () => {
  if (PP.state.weightLog.length) return [...PP.state.weightLog].sort((a, b) => b.date.localeCompare(a.date))[0].bw;
  return PP.state.profile.bodyweight;
};
PP.previousSpeed = () => {
  if (PP.state.speedLog.length < 2) return null;
  return [...PP.state.speedLog].sort((a, b) => b.date.localeCompare(a.date))[1].speed;
};
