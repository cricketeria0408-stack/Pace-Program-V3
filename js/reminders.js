// ==================================================
// ICS CALENDAR REMINDER EXPORT
// Generates a 90-day .ics with daily 8am reminders,
// rotating weekly with cues tied to current phase.
// ==================================================
PP.Reminders = {};

PP.Reminders.MESSAGES = {
  in_season: [
    'Land tall. Post up.',
    'Rhythm and spot. Pace comes free.',
    'One cue all week. Front-leg brace.',
    'Free speed lives in the front leg.',
    'Match ball. Same cue. Every ball.',
    'Fast bowling is 50% DNA. Show up for the other 50%.',
    'Peak spells are rhythmic. Bring rhythm.'
  ],
  deload: [
    'Rest is the training this week.',
    'Sleep, hydrate, walk.',
    'One light session. That\'s all.',
    'Recovery compounds. Trust it.',
    'Mind clears. Legs load up.'
  ],
  strength: [
    'Heavy day. Every rep with intent.',
    'Med ball throws at 100%. No half-effort.',
    'Trap-bar deadlift, not conventional.',
    'Single-leg strength = front-leg brace.',
    'Cold outside. Warm up 15 min.',
    'Foundation month. Build the base.'
  ],
  indoor_power: [
    'Indoor power block. Max intent every rep.',
    'Plyos train free speed. Go hard.',
    'Band sprints > sitting on the couch.',
    'Med ball chest pass. Your #1 gap.',
    'Elastic energy. CMJ over SJ.'
  ],
  break: [
    'Full break this week. Enjoy it.',
    'Optional session today. Skip if tired.',
    'Rest builds ceiling. Trust it.',
    'You return stronger than you left.'
  ],
  peak: [
    'Peak block. Weighted balls today?',
    'Sprints at 95%+. Nothing less.',
    'Every rep is a rehearsal for the test.',
    'Feel the free arm speed.',
    'This is where the gun catches up.'
  ],
  back_reset: [
    'Rate the back. Then the 15-min block.',
    'Bend from the hips, not the belt line.',
    'Land and stick. Quality before height.',
    'Bike today. Fat off, back happy.',
    'Strong core, quiet back.'
  ],
  indoor_power_1: [
    'Rate the back first — it decides today.',
    'Skater jumps: push sideways AND forward.',
    'Indoor nets: one cue, every ball.',
    'Trap-bar, never conventional.',
    'Chest to the toes.'
  ],
  indoor_power_2: [
    'Reactive week. Stiff ankles, short contacts.',
    'Weighted balls Saturday — full effort.',
    'Bound, brace, stick.',
    'Back block keeps the power block alive.'
  ],
  outdoor_return: [
    'Back outside. Warm up 15 min.',
    'Sprints are back. Attack the crease.',
    'Checkpoint is coming: 111.'
  ],
  checkpoint: [
    'Taper. Fresh legs, quiet back.',
    'Checkpoint test: radar on, middle 6.'
  ],
  preseason: [
    'Build the overs. Keep the power.',
    'Rhythm and spot. Pace comes free.'
  ],
  in_season_27: [
    'Match week. Back block every morning.',
    'Land tall. Post up.',
    'Rhythm and spot. Pace comes free.'
  ],
  final_test: [
    'The 125 test. Trust the work.',
    'Freshness over volume.'
  ],
  test: [
    'Taper week. Freshness > volume.',
    'Radar day. Warm up long, throw hard.',
    'One shot. All the work has been done.',
    'Trust rhythm. Speed follows.'
  ]
};

PP.Reminders.buildICS = (days = 90, hour = 8, minute = 0) => {
  const now = new Date();
  const startD = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const events = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startD); d.setDate(d.getDate() + i);
    const block = PP.getBlock(d);
    const msgs = PP.Reminders.MESSAGES[block.id] || PP.Reminders.MESSAGES.in_season;
    const weekIdx = Math.floor(i / 7);
    const msg = msgs[weekIdx % msgs.length];
    const dstart = new Date(d); dstart.setHours(hour, minute, 0, 0);
    const dend = new Date(dstart); dend.setMinutes(dstart.getMinutes() + 5);
    const uid = `pace-${d.toISOString().slice(0,10)}-${Date.now()}@pace-program`;
    const dtStart = fmt(dstart);
    const dtEnd = fmt(dend);
    const dtStamp = fmt(now);
    const sessType = PP.getPlannedSessionType(d);
    const tpl = PP.SESSION_TEMPLATES[sessType];
    const sessLabel = tpl ? tpl.label : 'Rest';
    const summary = `🎯 ${msg}`;
    // every reminder also nudges the back routine
    const description = `Today: ${sessLabel}\\nBlock: ${block.label}\\nCue: ${msg}\\n\\n1) Rate your back  2) 15-min back block  3) Build today's session.`;
    events.push([
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${msg}`,
      'TRIGGER:-PT0M',
      'END:VALARM',
      'END:VEVENT'
    ].join('\r\n'));
  }
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pace Program//Reminders v4//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR'
  ].join('\r\n');
  return ics;

  function fmt(d) {
    return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  }
};

PP.Reminders.download = () => {
  const ics = PP.Reminders.buildICS(90);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pace-reminders-${PP.today()}.ics`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
