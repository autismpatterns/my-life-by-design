/* My Life by Design — the book, as data.
   Every key below is the same key the Claude Design chapters wrote to (mlbd.<chapter>.<key>),
   so a chapter's "Save a copy" file imports straight into the app. */
(function () {
  const T = (k, label, ph, o) => Object.assign({ t: 'text', k, label, ph: ph || '' }, o || {});
  const L = (k, label, ph) => ({ t: 'line', k, label, ph: ph || '' });
  const A = (k, label, ph) => T(k, label, ph, { alarm: true });
  const ticks = (base, n, label, o) => Object.assign({ t: 'ticks', base, n, label }, o || {});
  const check = (c, label) => ({ t: 'check', c, label });
  const group = (label, items, o) => Object.assign({ t: 'group', label, items }, o || {});
  const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  const ledger = (p, cols, n, label) => ({ t: 'ledger', p, cols, n, label });
  const months = (p, cols, label) => ({ t: 'months', p, cols, label });
  const fourWeeks = (base, word, label) => ({ t: 'weeks', base, word, label: label || 'Four weeks of it', names: ['Week 1', 'Week 2', 'Week 3', 'Week 4'] });

  const CH = [];

  CH.push({ id: '01', ns: 'mlbd.ch01.', title: 'Vision & Purpose', motto: 'I plan my days. God directs my steps. I walk in purpose.', spine: '#6E1B32', parts: [
    { title: 'Personal Vision', sub: 'present tense, an ordinary week', items: [
      L('v-date', 'Written on', 'date'),
      T('v-main', 'My vision', 'Start anywhere. It does not have to be good yet.', { tall: true }),
      T('v-one', 'In one sentence', 'If you could only keep one line of it…', { serif: true })] },
    { title: 'Values & Identity', sub: 'six values, and what each one says no to', items: range(1, 6).map(i => group('Value ' + i, [
      L('val-' + i + 'a', 'The value', i === 1 ? 'e.g. Honesty' : ''),
      L('val-' + i + 'b', 'So I say no to…', i === 1 ? 'the comfortable version of the story' : '')], { row: true }))
      .concat([T('val-identity', 'I am the kind of woman who…', 'Three or four lines. Present tense, no hedging.', { serif: true })]) },
    { title: 'Future-Self · the picture', sub: 'three years out, a normal day', items: [
      L('fs-year', 'Three years out', '2029'),
      T('fs-morn', 'My mornings'), T('fs-home', 'My home'), T('fs-boys', 'The boys'), T('fs-work', 'My work'),
      T('fs-body', 'My body & rest'), T('fs-faith', 'My prayer life'),
      A('fs-stopped', 'What she no longer does', 'The hardest box, and the most useful one.')] },
    { title: 'Future-Self · the letter', sub: 'read it back on a bad week', items: [
      T('fs-letter', 'The letter', 'Dear…', { serif: true, tall: true }), L('fs-sign', 'Signed'), L('fs-ldate', 'Date')] },
    { title: 'Annual Intentions', sub: 'this year I will… and how I will know', items: [
      ['faith', 'Faith'], ['family', 'Family'], ['marr', 'Marriage'], ['health', 'Health'], ['mind', 'Mind'], ['home', 'Home'], ['fin', 'Finances'], ['purp', 'Purpose']]
      .map(([k, n]) => group(n, [L('ai-' + k, 'This year I will…'), L('ai-' + k + '-e', 'I will know because…')], { row: true }))
      .concat([L('ai-word', 'My word for the year', 'one word')]) },
    { title: 'Life Wheel', sub: 'eight areas, scored each quarter', items: [{ t: 'wheel' },
      A('lw-lowest', 'The lowest score, and what I will do about it', 'One area. One action. Not a plan for all eight.')] },
    { title: 'What Matters Now', sub: 'ninety days, three things', items: [L('wm-from', 'Ninety days from', 'date')]
      .concat(range(1, 3).map(i => group('Priority ' + i, [T('wm-' + i, 'What', i === 1 ? 'The one that would change the most' : ''), L('wm-' + i + 's', 'First step, this week')], { alarm: i === 1 })))
      .concat([T('wm-not', 'Not now — and that is a decision', 'The things that are good but not for these ninety days.'),
        T('wm-prayer', 'A prayer for these ninety days', 'In your own words, or one you already know by heart.', { serif: true }),
        L('wm-review', 'Review me on', 'date, ninety days out')]) }
  ] });

  const ZILE = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică'];
  CH.push({ id: '02', ns: 'mlbd.ch02.', title: 'Credință & Duh', en: 'Faith & Spirit', motto: '„Opriți-vă și cunoașteți că Eu sunt Dumnezeu.”', spine: '#3A3038', lang: 'ro', parts: [
    { title: 'Pagini de rugăciune', sub: 'nume, nu propoziții', items: [
      T('pp-living', 'Pentru cei vii', 'Câte un nume pe rând.'), T('pp-departed', 'Pentru cei adormiți'),
      A('pp-heavy', 'Greul pe care îl duc acum', 'Acela pe care nu l-ai spune cu voce tare.'),
      L('pp-morn', 'Dimineața — când și unde'), L('pp-eve', 'Seara — când și unde')] },
    { title: 'Săptămâna în Scriptură', sub: 'un capitol, două rânduri, bifele zilei', items: [{ t: 'faithweeks', days: ZILE }] },
    { title: 'Recunoștință', sub: 'un rând pe zi', items: [L('gr-month', 'Luna', 'luna'), { t: 'days31', p: 'gr-' },
      T('gr-pattern', 'Citind luna înapoi — ce se tot repetă?', 'Fă asta în ultima zi. Ăsta e rostul paginii.')] },
    { title: 'Rugăciuni împlinite', sub: 'cerut, și cum a venit răspunsul', items: [
      { t: 'ledger', label: 'Rugăciuni', n: 9, kf: (i, c) => 'ap-' + (i - 1) + '-' + c,
        cols: [['d1', 'Cerut în'], ['ask', 'Ce am cerut'], ['d2', 'Răspuns în'], ['how', 'Cum a venit — inclusiv nu, și nu încă']] }] },
    { title: 'Gânduri', sub: '', items: [L('rf-date', 'Data', 'data'), T('rf-body', 'Gânduri', '…', { tall: true }),
      T('rf-do', 'Un lucru pe care îl voi face altfel'), T('rf-stop', 'Un lucru pe care nu-l mai măsor')] },
    { title: 'Cu ce încep', sub: 'un lucru mic, nu trei', items: [L('fi-when', 'Scris în', 'data'),
      A('fi-one', 'Lucrul mic de acum', 'ex. dimineața, trei cruci și o rugăciune scurtă, înainte de telefon'),
      L('fi-from', 'De când începe', 'mâine dimineață e un răspuns bun'),
      T('fi-min', 'Ce fac în zilele în care nu pot', 'Varianta de treizeci de secunde. Scrie-o acum, cât ești odihnită.'),
      T('fi-notyet', 'Ce nu îmi cer acum', 'Scrie aici ce lași deoparte cu bună știință. Nu e o restanță.'),
      T('fi-where', 'Unde sunt acum — și ce s-a schimbat', 'Fără să te justifici față de nimeni.'),
      T('fi-days', 'Zilele din an care contează pentru familia asta', 'Doar cele pe care le țineți cu adevărat.')] }
  ] });

  CH.push({ id: '03', ns: 'mlbd.ch03.', title: 'Health & Wellness', motto: 'One line a day beats a perfect week you never finish.', spine: '#8F4F4C', parts: [
    { title: 'The daily line', sub: 'weight · sleep · energy · water · cycle · one line', items: [{ t: 'healthdays' }] },
    { title: 'The monthly checkpoint', sub: 'the direction, not the number', items: [
      months('ms', [['kg', 'Weight'], ['wa', 'Waist'], ['hi', 'Hips'], ['ch', 'Chest'], ['ar', 'Arm'], ['th', 'Thigh'], ['n', 'One line']]),
      T('ms-start', 'Where I started', 'September, in your own words.'), T('ms-moved', 'What actually moved')] },
    { title: 'The cycle year', sub: 'the year seen from above', items: [{ t: 'cycle' },
      L('cy-len', 'Usual length', 'days, and how much it varies'), T('cy-before', 'What I notice before'), T('cy-helps', 'What helps')] },
    { title: 'What my body likes', sub: '', items: [T('f-good', 'Meals I come back to', 'One a line.'), T('f-bad', 'What doesn’t agree with me'),
      T('f-water', 'How water actually happens', 'Where the glass lives.'), T('f-sleep', 'Sleep — what makes a good night')] },
    { title: 'Appointments & results', sub: 'nobody else will chase them', items: [
      ledger('ap', [['d', 'Date'], ['w', 'Who'], ['y', 'Why'], ['s', 'What they said'], ['n', 'Next step']], 8, 'Appointments'),
      A('ap-chase', 'Still waiting on — chase these', 'A result, a referral, a call back. With the date you asked.'),
      T('ap-q', 'Questions for next time', 'Written as they occur to you, not in the waiting room.'),
      T('ap-rx', 'Repeat prescriptions & when they run out')] },
    { title: 'Where I start', sub: 'one change at a time', items: [A('st-one', 'The one change', 'Small. Specific. Today.'),
      L('st-when', 'When and where', 'Attach it to something you already do.'), L('st-know', 'How I’ll know it stuck'),
      fourWeeks('st.w', 'st.wn'), T('st-learn', 'What I learned trying', 'Including the weeks it did not happen.')] }
  ] });

  CH.push({ id: '04', ns: 'mlbd.ch04.', title: 'Mind & Growth', motto: 'Learn on purpose.', spine: '#C4AEB0', parts: [
    { title: 'What I am learning now', sub: 'three open, one to finish', items: range(1, 3).map(i => group(i === 1 ? 'The one I will finish' : 'Open · ' + i, [
      ticks('l' + i + '.d', 5, 'How far', { sq: true }), T('l' + i + '.what', 'What it is', 'What it is.', { serif: i === 1 }),
      L('l' + i + '.why', 'Why it matters'), L('l' + i + '.next', 'Next action — twenty minutes')], { alarm: i === 1 }))
      .concat([T('l.park', 'Parked, and honestly why', 'Not failure — a decision, with a date on it.')]) },
    { title: 'The reading shelf', sub: '', items: [ledger('bk', [['t', 'Title'], ['a', 'Author'], ['s', 'Started'], ['f', 'Finished'], ['n', 'One line']], 12, 'Books'),
      T('bk.next', 'Waiting to be read', 'Three at most, or it becomes a monument.'), T('bk.kids', 'Read to the children — worth keeping')] },
    { title: 'Notes worth keeping', sub: 'the sentence, where from, what changes', items: range(1, 6).map(i => group('Note ' + i, [
      T('nt' + i + '.q', 'The sentence', i === 1 ? 'The sentence, in your own words.' : ''),
      L('nt' + i + '.src', 'Where from', i === 1 ? 'book, page, who said it' : ''),
      L('nt' + i + '.use', 'What I would do differently', '')])) },
    { title: 'Skills', sub: 'the ladder, five rungs', items: range(1, 7).map(i => group('Skill ' + i, [
      L('sk' + i + '.name', 'The skill'), ticks('sk' + i + '.r', 5, 'Rung'), L('sk' + i + '.ev', 'The evidence — a thing you actually did')], { row: true }))
      .concat([T('sk.next', 'The rung I want next, and by when'), T('sk.teach', 'What I could teach today, if asked', 'You know more than you think. Write three.')]) },
    { title: 'The year of changed minds', sub: 'one row a month', items: [months('yr', [['l', 'What I learned'], ['c', 'What changed my mind'], ['d', 'What I dropped']]),
      T('yr.back', 'Reading this back in August', 'The one that surprised you.', { serif: true })] },
    { title: 'Where I start', sub: 'one subject, one slot, four weeks', items: [A('st.one', 'The twenty minutes — when, and on what', 'Small. Specific. This week.'),
      T('st.show', 'What I will have to show for it'), T('st.stop', 'What I will stop doing to make room'), fourWeeks('st.w', 'st.wn'),
      T('st.learn', 'What I learned trying', 'Including the weeks it did not happen.')] }
  ] });

  const FAM = ['Alexandra', 'Ionuț', 'Patrick', 'Philip'];
  CH.push({ id: '05', ns: 'mlbd.ch05.', title: 'Family & Relationships', motto: 'Love. Lead. Legacy.', spine: '#D8B9AE', parts: [
    { title: 'Who they are this year', sub: 'written once, in September', items: FAM.map((nm, i) => group(nm, [
      L('p' + (i + 1) + '.age', 'Age this year'),
      T('p' + (i + 1) + '.like', 'What they are like at the moment', i === 0 ? 'The real answer.' : ''),
      T('p' + (i + 1) + '.love', 'What they need most from me right now'),
      T('p' + (i + 1) + '.proud', 'One thing they did this year that I want remembered')])) },
    { title: 'The circle beyond this house', sub: 'and when you last actually spoke', items: [
      ledger('c', [['n', 'Who'], ['r', 'To me'], ['w', 'Why they matter'], ['l', 'Last spoke'], ['x', 'Next']], 10, 'People'),
      A('c.ring', 'Ring this week', 'Two names. Not five.'), T('c.kids', 'People I want the children to know')] },
    { title: 'The dates I will not miss', sub: 'birthdays, name days, saints', items: [
      ledger('d', [['d', 'Date'], ['w', 'Whose'], ['t', 'What it is'], ['p', 'What I will do'], ['o', 'Done']], 14, 'Dates'),
      T('d.late', 'The ones I am always late for — and the reminder that would fix it')] },
    { title: 'Time together', sub: 'one at a time, twelve months', items: [months('t', [['k1', 'Ionuț'], ['k2', 'Patrick'], ['k3', 'Philip']]),
      T('t.good', 'What worked — do it again', 'The cheap ones that landed.'),
      T('t.us', 'Us two — time with Ionuț', 'It is the first thing to disappear and the last to be missed.')] },
    { title: 'Ours — the traditions', sub: 'name them and they survive', items: [
      T('tr.a', 'Autumn — September to November', 'One a line. Small counts — the first fire, the walk for conkers.'),
      T('tr.w', 'Winter — Advent, Christmas, the New Year'), T('tr.s', 'Spring — Lent, Easter, the garden'),
      T('tr.u', 'Summer — the long holiday'), T('tr.e', 'Every week, all year')] },
    { title: 'The one I am putting off', sub: 'say it kindly, say it once', items: [
      A('h.what', 'Who, and what it is really about', 'The real subject, not the polite one.'),
      T('h.first', 'My first sentence', 'Word for word.'), T('h.want', 'What I want at the end of it'),
      L('h.when', 'When and where', 'Not in passing, not at bedtime.'), T('h.not', 'What I must not say'),
      T('h.after', 'What actually happened', 'Written after, with the date.'), T('h.forgive', 'Forgiven instead — and that is finished')] }
  ] });

  CH.push({ id: '06', ns: 'mlbd.ch06.', title: 'Finances', motto: 'Steward well. Live free.', spine: '#8a5a1e', parts: [
    { title: 'The year, in and out', sub: 'one row a month', items: [months('y', [['i', 'In (£)'], ['o', 'Out (£)'], ['s', 'Saved (£)'], ['n', 'What happened this month']], 'Months'),
      T('y.surprise', 'The month that surprised me, and why'), T('y.good', 'What a good month looks like here', 'In pounds, and in how it felt.')] },
    { title: 'The bills, and their dates', sub: 'so none of them surprise us', items: [
      ledger('b', [['d', 'Date'], ['w', 'What'], ['a', 'Amount (£)'], ['h', 'How it is paid'], ['c', 'Checked']], 14, 'Bills'),
      T('b.cut', 'Cancelled this year — and what it saved', 'The satisfying list.'), T('b.renew', 'Due for a look — renewals, rates, insurance')] },
    { title: 'What we owe', sub: 'and the order it goes in', items: [
      ledger('d', [['w', 'Owed to'], ['a', 'How much (£)'], ['r', 'Rate'], ['m', 'Monthly (£)'], ['e', 'Clear by']], 8, 'Debts'),
      A('d.first', 'The one we clear first — and why this one', 'Name it, and the date it will be gone.'),
      T('d.never', 'What I will not borrow for again'), T('d.done', 'Cleared — with the date', 'This list only ever grows.')] },
    { title: 'The pots', sub: 'money with a name on it', items: range(1, 8).map(i => group('Pot ' + i, [
      L('pt' + i + '.n', 'What it is for', i === 1 ? 'What it is for.' : ''), L('pt' + i + '.t', 'Target (£)'),
      ticks('pt' + i + '.f', 10, 'Filled, in tenths', { sq: true }), L('pt' + i + '.w', 'Where the money sits')]))
      .concat([T('pt.raid', 'Raided, and what for — honestly', 'A pot you raid every month is a pot with the wrong name.'),
        T('pt.want', 'The pot I want to exist by next September')]) },
    { title: 'Four times a year', sub: 'one honest number', items: [['q1', 'September 2026'], ['q2', 'December 2026'], ['q3', 'March 2027'], ['q4', 'June 2027']]
      .map(([q, n]) => group(n, [['cash', 'In the current account (£)'], ['save', 'Savings & pots (£)'], ['owe', 'Total owed (£)'], ['net', 'The difference (£)'],
        ['mo', 'Spending, a typical month (£)'], ['note', 'One line about it']].map(([r, l]) => L('q.' + q + '.' + r, l)), { row: true }))
      .concat([T('q.aim', 'What I want to be true by next September', 'One sentence, with a number in it.'), T('q.dream', 'What I would do with a good year')]) },
    { title: 'Where I start', sub: 'one number, one habit', items: [A('st.one', 'The habit — what, and when', 'Ten minutes, a named day, this week.'),
      L('st.num', 'The number I am watching'), L('st.where', 'Where it is written down', 'This page, the wall, the fridge.'),
      fourWeeks('st.w', 'st.wn'), T('st.learn', 'What I learned about how we actually spend')] }
  ] });

  CH.push({ id: '07', ns: 'mlbd.ch07.', title: 'Purpose & Impact', motto: 'Live it on purpose.', spine: '#E0CDB2', parts: [
    { title: 'What I am for', sub: 'one sentence, and the evidence', items: [A('p.one', 'The sentence', 'I am here to…'),
      T('p.easy', 'What comes easily to me', 'The things you forget are skills.'), T('p.ask', 'What people actually ask me for'),
      T('p.angry', 'What makes me angry on other people’s behalf', 'Usually the clearest signal there is.'),
      T('p.free', 'What I would still do if nobody paid or noticed')] },
    { title: 'Who I am for', sub: 'named people', items: [ledger('w', [['n', 'Who'], ['t', 'What they need'], ['d', 'What I do for them'], ['f', 'How often']], 9, 'People'),
      T('w.neglect', 'The one I am neglecting'), T('w.easy', 'Someone I could help this term without adding a thing')] },
    { title: 'Given away', sub: 'decided, not remembered', items: [ledger('g', [['d', 'When'], ['w', 'To whom'], ['t', 'What — hours or pounds'], ['y', 'Why, in a few words']], 12, 'Given'),
      T('g.reg', 'What we give regularly, and to whom', 'Decided once a year, not each time.'), T('g.want', 'What I want to be able to give one day')] },
    { title: 'The work I want to be known for', sub: 'this year, five years, ten', items: [['now', 'This year'], ['five', 'In five years'], ['ten', 'In ten years']]
      .map(([k, n], i) => group(n, [T('k.' + k, 'The work', i === 0 ? 'One thing. Started, not finished.' : ''), L('k.' + k + '.step', 'The first step, and when')])) },
    { title: 'The letters', sub: 'one each, added to over time', items: ['Ionuț', 'Patrick', 'Philip', 'To whoever reads this'].map((n, i) =>
      group(n, [T('lt' + i, 'Letter', i === 0 ? 'A few lines. Add to it whenever you feel like it.' : '', { serif: true, tall: true }), check('lt' + i + '.done', 'Finished')])) },
    { title: 'Where I start', sub: 'one person, once, this month', items: [A('st.one', 'Who, and what I will do', 'A name and a date.'),
      L('st.when', 'When it happens'), L('st.cost', 'What it will cost me', 'Time, honestly.'),
      { t: 'weeks', base: 'st.m', word: 'st.mn', label: 'Four months of it', names: ['Sep', 'Oct', 'Nov', 'Dec'], wordPh: 'who' },
      T('st.learn', 'What happened, and what it changed')] }
  ] });

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  CH.push({ id: '08', ns: 'mlbd.ch08.', title: 'Goals & Projects', motto: 'Plan with focus. Execute with faith.', spine: '#3A3038', parts: [
    { title: 'The five for this year', sub: 'written as finished things', items: range(1, 5).map(i => group('Goal ' + i, [
      L('g' + i + '.t', 'The goal', i === 1 ? 'The goal, written as a finished thing.' : ''), L('g' + i + '.by', 'By when'),
      ticks('g' + i + '.p', 10, 'Progress', { sq: true }), check('g' + i + '.done', 'Done'),
      T('g' + i + '.why', 'Why it matters', i === 1 ? 'Why this one matters enough to survive a bad term.' : '')]))
      .concat([T('g.not', 'What I am deliberately not doing this year', 'The list that makes the five possible.'),
        T('g.good', 'What would make this a good year, in one sentence', '', { serif: true })]) },
    { title: 'Two sheets, worked out properly', sub: 'six steps each', items: [1, 2].map(s => group('Goal sheet ' + s, [
      L('s' + s + '.t', 'Which goal', s === 1 ? 'Which goal this sheet is for.' : ''), L('s' + s + '.by', 'By when'),
      { t: 'steps', n: 6, c: k => 's' + s + '.d' + k, k: k => 's' + s + '.st' + k, ph: s === 1 ? 'A step you could finish in one sitting.' : '' },
      T('s' + s + '.done', 'Done looks like', s === 1 ? 'How you will know it is finished — a thing you can hold or show.' : ''),
      T('s' + s + '.risk', 'What will get in the way')])) },
    { title: 'The year at a glance', sub: 'one focus a month', items: [months('y', [['f', 'The focus'], ['o', 'The one thing that would make it a good month'], ['d', 'Done']]),
      T('y.back', 'Where the year actually went — written in August', '', { serif: true })] },
    { title: 'The week it gets done in', sub: 'the hour that belongs to your own work', items: DAYS.map((d, i) => group(d, [
      L('w.' + i + '.when', 'Which hour'), L('w.' + i + '.what', 'What you will do in it'), check('w.' + i + '.k', 'Kept')], { row: true }))
      .concat([T('w.stolen', 'The hour that keeps being stolen — and by what'), T('w.rescue', 'What I do when the whole week goes', 'A plan for the bad week, written in a good one.')]) },
    { title: 'Four reviews', sub: 'what actually moved', items: [['t1', 'End of Term 1 — December'], ['t2', 'End of Term 2 — April'], ['t3', 'End of Term 3 — July'], ['t4', 'The year — August']]
      .map(([k, n]) => group(n, [T('rv.' + k + '.f', 'Finished', 'One a line.'), T('rv.' + k + '.s', 'Slipped — and why'), T('rv.' + k + '.d', 'Dropped on purpose')])) },
    { title: 'Where I start', sub: 'the next single step', items: [A('st.one', 'The next step', 'One line. Before Friday.'),
      L('st.when', 'When, exactly'), L('st.need', 'What has to be true first', 'If the answer is nothing, do it now.'),
      { t: 'steps', n: 4, label: 'The next four steps after it', c: k => 'st.s' + k, k: k => 'st.sn' + k },
      T('st.learn', 'What I learned about how I actually finish things')] }
  ] });

  CH.push({ id: '10', ns: 'mlbd.ch10.', title: 'Notes & Ideas', motto: 'Write it down badly now; it will not come back at all.', spine: '#EADCC8', parts: [
    { title: 'Ideas, as they come', sub: 'dated, one line, judged later', items: [ledger('id', [['d', 'When'], ['w', 'The idea'], ['n', 'What it would take'], ['v', 'Verdict']], 15, 'Ideas'),
      T('id.again', 'The one I keep coming back to', 'If it is still here in three months, it is real.', { serif: true })] },
    { title: 'Someday', sub: 'no dates and no guilt', items: [T('sd0', 'To make or do', 'A shelf, a garden bed, a proper reading corner.'),
      T('sd1', 'To see or go'), T('sd2', 'To buy when there is money'),
      T('sd3', 'Gifts — who, and what they said they wanted', 'Fill this in all year and December stops being frantic.')] },
    { title: 'Lines worth keeping', sub: 'including the ones the boys said', items: range(1, 8).map(i => group('Line ' + i, [
      T('qt' + i + '.q', 'The line', i === 1 ? 'The line.' : '', { serif: true }), L('qt' + i + '.w', 'Who said it — and when')])) },
    { title: 'An empty page', sub: 'nobody is marking it', items: [T('free1', 'Anything', 'Anything. Nobody is marking this one.', { tall: true })] },
    { title: 'A page of squares', sub: 'on paper it is for sketching', items: [T('free2', 'Notes', '', { tall: true })] },
    { title: 'What became real', sub: 'once a term — promote one', items: [A('rl.one', 'Promoted this term — and where it went', 'One idea, and which chapter it moved to.'),
      T('rl.drop', 'Dropped, with no regret'), T('rl.wait', 'Still not ready — leave it alone'),
      T('rl.done', 'Ideas that became real things — the running list', 'This one is worth reading when a week has gone badly.')] }
  ] });

  /* every chapter's one change, as the Today page gathers them */
  const ONES = [['mlbd.ch03.', 'st-one', 'Health', '03'], ['mlbd.ch04.', 'st.one', 'Mind', '04'], ['mlbd.ch06.', 'st.one', 'Money', '06'],
    ['mlbd.ch07.', 'st.one', 'Purpose', '07'], ['mlbd.ch08.', 'st.one', 'Goals', '08'], ['mlbd.ch05.', 'h.what', 'The conversation', '05'],
    ['mlbd.ch10.', 'rl.one', 'Promoted idea', '10'], ['mlbd.ch02.', 'fi-one', 'Credință', '02']];

  const TERMS = [
    { n: 1, name: 'The Family Constitution', from: '2026-09-07', to: '2026-10-16', tint: '#F3E7D6', ink: '#8a5a1e' },
    { n: 2, name: 'Our Town Through Time', from: '2026-11-02', to: '2026-12-11', tint: '#EDE7DA', ink: '#6A5F50' },
    { n: 3, name: 'Nature’s Workshop', from: '2027-01-04', to: '2027-02-12', tint: '#E7EDE4', ink: '#4C6150' },
    { n: 4, name: 'Around the World in Sound', from: '2027-02-22', to: '2027-03-25', tint: '#E8E9F1', ink: '#4A4E77' },
    { n: 5, name: 'Story & Stage', from: '2027-04-12', to: '2027-05-21', tint: '#F3E4E4', ink: '#8F4F4C' },
    { n: 6, name: 'Our Living Planet', from: '2027-06-07', to: '2027-07-16', tint: '#E9EDF1', ink: '#3F5A6B' }];
  const BREAKS = [['2026-10-26', '2026-10-30', 'Half-term'], ['2026-12-21', '2027-01-01', 'Christmas'], ['2027-02-15', '2027-02-19', 'Half-term'],
    ['2027-03-29', '2027-04-09', 'Easter'], ['2027-05-31', '2027-06-04', 'Half-term'], ['2027-07-22', '2027-08-31', 'Summer']];
  const MONTHS = [['2026-09', 'Sep 26'], ['2026-10', 'Oct 26'], ['2026-11', 'Nov 26'], ['2026-12', 'Dec 26'], ['2027-01', 'Jan 27'], ['2027-02', 'Feb 27'],
    ['2027-03', 'Mar 27'], ['2027-04', 'Apr 27'], ['2027-05', 'May 27'], ['2027-06', 'Jun 27'], ['2027-07', 'Jul 27'], ['2027-08', 'Aug 27']];

  window.MLBD = { CH, ONES, TERMS, BREAKS, MONTHS, FAM, DAYS };
})();
