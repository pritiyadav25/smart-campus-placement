// Pure placement logic. No React, so it can be unit tested with `npm test`.

export const STAGES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
const average = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);

export function checkEligibility(student, job) {
  const checks = [
    { label: `CGPA ${job.minCgpa} or higher`, ok: student.cgpa >= job.minCgpa, detail: `Yours: ${student.cgpa}` },
    { label: `Branch: ${job.branches.join(', ')}`, ok: job.branches.includes(student.branch), detail: `Yours: ${student.branch}` },
    { label: `At most ${job.maxBacklogs} active backlog(s)`, ok: student.backlogs <= job.maxBacklogs, detail: `Yours: ${student.backlogs}` },
    ...job.required.map((skill) => ({ label: `Required skill: ${skill}`, ok: skill in student.skills, detail: skill in student.skills ? 'On your profile' : 'Not on your profile' })),
  ];
  return { eligible: checks.every((c) => c.ok), checks };
}

// Weighted, explainable score: required skills 70, preferred 20, academics 10.
export function matchScore(student, job) {
  const coverage = (skills) => (skills.length ? average(skills.map((s) => Math.min((student.skills[s] || 0) / 70, 1))) : 1);
  const breakdown = [
    { label: 'Required skills', weight: 70, value: Math.round(coverage(job.required) * 70) },
    { label: 'Preferred skills', weight: 20, value: Math.round(coverage(job.preferred) * 20) },
    { label: 'Academic fit', weight: 10, value: Math.round(Math.min(student.cgpa / job.minCgpa, 1) * 10) },
  ];
  const all = [...job.required, ...job.preferred];
  return {
    score: clamp(breakdown.reduce((sum, b) => sum + b.value, 0)),
    breakdown,
    matched: all.filter((s) => s in student.skills),
    missing: all.filter((s) => !(s in student.skills)),
  };
}

// Readiness blends the self-reported level (40%) with recent test results (60%).
export function skillReadiness(student, attempts) {
  const mine = attempts.filter((a) => a.studentId === student.id);
  const names = new Set([...Object.keys(student.skills), ...mine.map((a) => a.skill)]);
  return Object.fromEntries(
    [...names].map((skill) => {
      const recent = mine.filter((a) => a.skill === skill).slice(-3).map((a) => a.score);
      const self = student.skills[skill] || 0;
      return [skill, clamp(recent.length ? self * 0.4 + average(recent) * 0.6 : self)];
    }),
  );
}

export function skillGaps(readiness, requirements) {
  return Object.entries(requirements)
    .map(([skill, target]) => {
      const current = readiness[skill] || 0;
      const gap = Math.max(target - current, 0);
      return { skill, target, current, gap, priority: gap >= 30 ? 'High' : gap >= 10 ? 'Medium' : gap > 0 ? 'Low' : 'Met' };
    })
    .sort((a, b) => b.gap - a.gap);
}

export function overallReadiness(readiness, requirements) {
  return clamp(average(Object.entries(requirements).map(([s, t]) => Math.min((readiness[s] || 0) / t, 1))) * 100);
}

export function buildRoadmap(gaps) {
  const open = gaps.filter((g) => g.gap > 0);
  return open.map((g, i) => ({
    week: i + 1,
    skill: g.skill,
    priority: g.priority,
    tasks: [
      { id: `${g.skill}-learn`, title: `Study core ${g.skill} concepts`, practice: 'Write one page of notes in your own words' },
      { id: `${g.skill}-practice`, title: `Solve 10 ${g.skill} exercises`, practice: 'Revisit every mistake the next day' },
      { id: `${g.skill}-build`, title: `Apply ${g.skill} in a small build`, practice: 'Push it to GitHub with a README' },
      { id: `${g.skill}-test`, title: `Take a ${g.skill} mock test`, practice: `Aim for ${g.target}% or higher` },
    ],
  }));
}

// Adaptive testing: step up after a correct answer, down after a wrong one.
export const nextLevel = (level, correct) => Math.max(1, Math.min(3, level + (correct ? 1 : -1)));

export function pickQuestion(bank, level, used) {
  const free = bank.filter((item) => !used.includes(item.text));
  if (!free.length) return null;
  const closest = Math.min(...free.map((item) => Math.abs(item.level - level)));
  const pool = free.filter((item) => Math.abs(item.level - level) === closest);
  return pool[Math.floor(Math.random() * pool.length)];
}

// Harder questions are worth more.
export function testScore(answers) {
  const total = answers.reduce((s, a) => s + a.level, 0);
  return total ? clamp((answers.reduce((s, a) => s + (a.correct ? a.level : 0), 0) / total) * 100) : 0;
}

// Heuristic rubric that stands in for an LLM evaluator in this front-end demo.
export function scoreAnswer(answer, keywords) {
  const text = answer.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return { accuracy: 0, completeness: 0, depth: 0, clarity: 0, total: 0 };
  const hits = keywords.filter((k) => text.includes(k)).length;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim()).length || 1;
  const perSentence = words.length / sentences;
  const reasoning = ['because', 'for example', 'for instance', 'trade-off', 'however', 'so that', 'which means'].filter((m) => text.includes(m)).length;
  const length = Math.min(words.length / 70, 1);

  const accuracy = clamp((hits / Math.min(keywords.length, 4)) * 100);
  const completeness = clamp(length * 60 + Math.min(hits / 4, 1) * 40);
  const depth = clamp(length * 50 + Math.min(reasoning, 2) * 25);
  const clarity = clamp((perSentence <= 28 ? 100 : 100 - (perSentence - 28) * 3) * Math.min(words.length / 20, 1));
  return { accuracy, completeness, depth, clarity, total: clamp((accuracy + completeness + depth + clarity) / 4) };
}

export function answerFeedback(s) {
  const tips = [];
  if (s.accuracy < 60) tips.push('Name the key concepts explicitly.');
  if (s.completeness < 60) tips.push('Cover more of the question before stopping.');
  if (s.depth < 60) tips.push('Explain why, and add a concrete example.');
  if (s.clarity < 60) tips.push('Use a few short, complete sentences.');
  return tips.length ? tips : ['Strong answer. Practise saying it concisely aloud.'];
}

export function analyzeResume(text, knownSkills) {
  const lower = text.toLowerCase();
  const escape = (s) => s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Match whole terms only, so "Java" is not found inside "JavaScript".
  const skills = knownSkills.filter((s) => new RegExp(`(^|[^a-z0-9])${escape(s)}($|[^a-z0-9])`).test(lower));
  const has = (re) => re.test(lower);
  const checks = [
    { label: 'Email address', ok: has(/[\w.+-]+@[\w-]+\.\w+/), tip: 'Add a professional email address.' },
    { label: 'Phone number', ok: has(/(\+?\d[\d\s-]{8,}\d)/), tip: 'Add a reachable phone number.' },
    { label: 'Education section', ok: has(/education|b\.?tech|b\.?e\.|university|college|cgpa/), tip: 'Add an Education section with your CGPA.' },
    { label: 'Skills section', ok: has(/skills/) && skills.length >= 3, tip: 'List at least three relevant technical skills.' },
    { label: 'Projects section', ok: has(/projects?/), tip: 'Describe two or three projects and your role in them.' },
    { label: 'Experience or internship', ok: has(/experience|intern/), tip: 'Add internships, training or volunteer work.' },
    { label: 'Measurable outcomes', ok: has(/\d+\s?(%|users|ms|x\b|times|students|requests)/), tip: 'Quantify results, for example "cut load time by 40%".' },
    { label: 'Profile links', ok: has(/github|linkedin|portfolio/), tip: 'Link your GitHub or LinkedIn profile.' },
  ];
  return {
    skills,
    checks,
    score: clamp((checks.filter((c) => c.ok).length / checks.length) * 100),
    email: text.match(/[\w.+-]+@[\w-]+\.\w+/)?.[0] || '',
    words: text.split(/\s+/).filter(Boolean).length,
  };
}

export function toCsv(rows) {
  if (!rows.length) return '';
  const cell = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // stop spreadsheet formula injection
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const headers = Object.keys(rows[0]);
  return [headers, ...rows.map((r) => headers.map((h) => r[h]))].map((line) => line.map(cell).join(',')).join('\n');
}
