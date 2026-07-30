// ==================================================
// FAULT CATALOG + TRACKING ENGINE  (v3)
// Faults are identified by Claude from video in chat.
// User marks which faults are present when logging a clip.
// Engine escalates (3 logs seen), retires (3 logs absent+assessable),
// and reactivates (archived fault seen again).
// ==================================================

// Which faults each camera ANGLE can actually assess.
// Absence only counts toward retirement if the angle could see it.
PP.ANGLE_ASSESSES = {
  side:   ['front_leg_collapse', 'bfc_heel_contact', 'com_projection_high', 'knee_tuck', 'approach_braking', 'followthrough_upright'],
  behind: ['lateral_trunk_flexion', 'approach_braking', 'followthrough_upright', 'arm_path', 'crease_alignment'],
  front:  ['lateral_trunk_flexion', 'arm_path', 'crease_alignment'],
  other:  []
};

PP.FAULTS = {
  lateral_trunk_flexion: {
    name: 'Lateral trunk flexion at release',
    zone: 'Delivery',
    desc: 'Torso tips away from the delivery side instead of folding forward over the front leg. Visible symptom of front-leg collapse.',
    cue: 'Chest to the toes.',
    drills: [
      { name: 'Pallof press hold', rx: '3 rounds · 20s each side', when: 'gym', note: 'After the brace iso. Anti-lateral-flexion, zero leg load — safe day-before-bowling.' },
      { name: 'Side plank + top-arm reach', rx: '3 rounds · 20s each side', when: 'gym', note: 'Direct antagonist to the sideways lean.' },
      { name: 'Tall-box bowling', rx: 'First 6 balls of nets · 70% · pass/fail', when: 'nets', note: 'Two cones shoulder-width at crease. Success = head stays inside the box through release. Speed irrelevant.' },
      { name: '"Chest to the toes" cue', rx: 'Every ball', when: 'bowling', note: 'Fold forward over a straight front leg instead of tipping sideways.' }
    ]
  },
  approach_braking: {
    name: 'Braking in final two strides',
    zone: 'Approach',
    desc: 'Visible shortening / settling before the jump — the lean-back. Costs the ~20% of ball velocity that comes from the approach.',
    cue: 'Accelerate through the crease.',
    drills: [
      { name: 'Run-through (no ball)', rx: '5 reps · full approach', when: 'nets', note: 'Sprint through the crease, no delivery. Feel the last two strides speed UP, not settle.' },
      { name: 'Hill sprints', rx: '6 × 20m · 95%', when: 'track', note: 'Already in the program. Trains crease attack + drive.' },
      { name: 'Cone-gate acceleration', rx: '6 reps', when: 'track', note: 'Cone at the gather, sprint through a gate at the crease. No slowing.' }
    ]
  },
  followthrough_upright: {
    name: 'Follow-through upright, not folded',
    zone: 'Delivery',
    desc: 'You finish tall and vertical rather than dragging low through the line. Downstream of the trunk-flexion fault.',
    cue: 'Drag the hand to the ground.',
    drills: [
      { name: 'Drag-hand follow-through', rx: '10 balls · 60%', when: 'nets', note: 'Bowling hand finishes low, past the opposite knee.' },
      { name: 'Follow-through walk-through', rx: '8 reps', when: 'nets', note: 'Exaggerate folding forward and low. Groove the pattern slow.' },
      { name: 'Half-kneeling med ball chop', rx: '3 × 8 each side', when: 'gym', note: 'Trains the fold-and-finish. Use your med ball.' }
    ]
  },
  front_leg_collapse: {
    name: 'Front-leg collapse (knee flexion at FFC)',
    zone: 'FFC',
    desc: 'PaceLab #1 constraint. Front knee gives on landing, COM drops instead of going forward — you can\'t catapult over a straight leg. Assess side-on only.',
    cue: 'Land tall. Post up.',
    drills: [
      { name: 'Front-foot brace isometric', rx: '5 × 5s each leg', when: 'gym', note: 'Non-negotiable. Delivery-stride hold, light DB in bowling hand. Front knee does NOT cave.' },
      { name: 'Single-leg box step-down (slow)', rx: '3 × 8 each leg', when: 'gym', note: '3-sec eccentric. Builds the strength to hold the brace under match load.' },
      { name: 'Pogo jumps', rx: '3 × 20', when: 'gym', note: 'Stiff ankles, minimal contact. Reflex stiffness so the leg posts instead of folding.' },
      { name: 'Depth jump to stick', rx: '3 × 5', when: 'gym', note: 'Land tall and STICK — no knee collapse. Only in strength/power blocks.' }
    ]
  },
  bfc_heel_contact: {
    name: 'Heel contact at back-foot',
    zone: 'BFC',
    desc: 'Heel touches down at back-foot contact — you can\'t pivot, both feet land forward, too long on rear-side mechanics. Assess side-on.',
    cue: 'Land on the ball of the foot.',
    drills: [
      { name: 'Pogo jumps', rx: '4 × 20', when: 'gym', note: 'Ankle stiffness so the heel never touches.' },
      { name: 'Ankle stiffness hops (forefoot)', rx: '3 × 15', when: 'gym', note: 'Stay on the ball of the foot the whole set.' },
      { name: 'A-skips', rx: '3 × 20m', when: 'track', note: 'Reinforce forefoot ground contact in a running pattern.' }
    ]
  },
  com_projection_high: {
    name: 'Jumping up, not forward',
    zone: 'Impulse',
    desc: 'Bound goes too vertical. Height should be ~1/3 of stump height. Energy up = energy lost. Assess side-on.',
    cue: 'Jump forward, not up.',
    drills: [
      { name: 'Broad jumps', rx: '3 × 5', when: 'gym', note: 'Max horizontal distance, low trajectory.' },
      { name: 'Bounding for distance', rx: '3 × 10 total', when: 'track', note: 'Long, flat, forward — mimics delivery stride.' },
      { name: 'Impulse-mat walk-in', rx: '6 reps', when: 'nets', note: 'Drive the gather low and long over the mat.' }
    ]
  },
  knee_tuck: {
    name: 'Knee-tuck / legs dangling in the air',
    zone: 'Impulse',
    desc: 'Legs stop cycling in the air, muscles go slack before landing — no pre-tension. Assess side-on.',
    cue: 'Shin lead. Keep cycling.',
    drills: [
      { name: 'Heavy banded marches', rx: '3 × 10 each leg', when: 'gym', note: 'Keep the legs driving/cycling under tension.' },
      { name: '"Boom-boom" switch drill', rx: '3 × 6', when: 'track', note: 'Fast leg switch to remove muscle slack before landing.' },
      { name: 'Wall drive holds', rx: '3 × 20s each', when: 'gym', note: 'Shin-lead position, drive knee down the wicket.' }
    ]
  }
};

PP.faultList = () => Object.keys(PP.FAULTS).map(id => ({ id, ...PP.FAULTS[id] }));

// Strengths a clip can confirm (for logging what's good / retiring faults)
PP.STRENGTHS = [
  { id: 'arm_path', label: 'Arm path clean & linear' },
  { id: 'followthrough_forward', label: 'Follow-through goes forward, down the wicket' },
  { id: 'narrow_runup', label: 'Run-up narrow (no criss-cross)' },
  { id: 'crease_alignment', label: 'Crease alignment good' }
];

// ==================================================
// TRACKING ENGINE
// ==================================================
PP.updateFaultTracking = (entry) => {
  // entry: { date, angle, faultsPresent:[ids] }
  const assessable = PP.ANGLE_ASSESSES[entry.angle] || [];
  const present = new Set(entry.faultsPresent || []);
  const ft = PP.state.faultTracking;

  // For every catalog fault this ANGLE can assess:
  assessable.forEach(fid => {
    if (!PP.FAULTS[fid]) return; // strengths like arm_path aren't faults
    let t = ft[fid];
    if (present.has(fid)) {
      if (!t) {
        t = { status: 'active', escalated: false, firstSeen: entry.date, lastSeen: entry.date, consecutiveSeen: 1, consecutiveAbsent: 0, returned: false, logCount: 1 };
      } else {
        const wasArchived = t.status === 'archived';
        t.status = 'active';
        t.lastSeen = entry.date;
        t.consecutiveSeen = wasArchived ? 1 : (t.consecutiveSeen + 1);
        t.consecutiveAbsent = 0;
        t.returned = wasArchived ? true : t.returned;
        t.logCount = (t.logCount || 0) + 1;
      }
      t.escalated = t.consecutiveSeen >= 3;
      ft[fid] = t;
    } else if (t && t.status === 'active') {
      // absent AND this angle could see it -> counts toward retirement
      t.consecutiveAbsent = (t.consecutiveAbsent || 0) + 1;
      t.consecutiveSeen = 0;
      t.escalated = false;
      if (t.consecutiveAbsent >= 3) t.status = 'archived';
      ft[fid] = t;
    }
  });
  PP.save();
};

PP.getActiveFaults = () => {
  return Object.keys(PP.state.faultTracking)
    .filter(id => PP.state.faultTracking[id].status === 'active' && PP.FAULTS[id])
    .map(id => ({ id, ...PP.FAULTS[id], track: PP.state.faultTracking[id] }))
    .sort((a, b) => (b.track.escalated - a.track.escalated) || (b.track.consecutiveSeen - a.track.consecutiveSeen));
};

PP.getArchivedFaults = () => {
  return Object.keys(PP.state.faultTracking)
    .filter(id => PP.state.faultTracking[id].status === 'archived' && PP.FAULTS[id])
    .map(id => ({ id, ...PP.FAULTS[id], track: PP.state.faultTracking[id] }));
};

// Drill "done today" toggle
PP.toggleDrill = (faultId, drillIdx) => {
  const today = PP.today();
  const i = PP.state.drillLog.findIndex(x => x.date === today && x.faultId === faultId && x.drillIdx === drillIdx);
  if (i >= 0) PP.state.drillLog.splice(i, 1);
  else PP.state.drillLog.push({ date: today, faultId, drillIdx });
  PP.save();
};
PP.drillDoneToday = (faultId, drillIdx) => {
  const today = PP.today();
  return PP.state.drillLog.some(x => x.date === today && x.faultId === faultId && x.drillIdx === drillIdx);
};

// ==================================================
// CUE MANAGEMENT
// ==================================================
PP.setActiveCue = (text, desc, weeks, returnsOn) => {
  const cur = PP.state.coaching.activeCue;
  if (cur && cur.text && cur.text !== text) {
    PP.state.coaching.cueArchive.unshift({
      text: cur.text, desc: cur.desc, archivedOn: PP.today(), returnsOn: returnsOn || null
    });
  }
  const review = weeks ? PP.fmtDate(PP.addDays(new Date(), weeks * 7)) : null;
  PP.state.coaching.activeCue = { text, desc, since: PP.today(), reviewOn: review };
  PP.save();
};
