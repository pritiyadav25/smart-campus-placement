// Fictional demo data. Every person and company here is made up.

const day = 86400000;
export const daysFromNow = (n) => new Date(Date.now() + n * day).toISOString().slice(0, 10);

export const BRANCHES = ['CSE', 'IT', 'ECE', 'EEE', 'MECH'];

export const SKILLS = [
  'Java', 'Spring Boot', 'SQL', 'JavaScript', 'React', 'HTML/CSS', 'Python',
  'DSA', 'Aptitude', 'Communication', 'Git', 'REST APIs', 'Machine Learning',
  'Docker', 'AWS', 'Testing', 'Excel', 'Embedded C',
];

// Minimum proficiency (0-100) expected for each target role.
export const ROLES = {
  'Java Backend Developer': { Java: 80, 'Spring Boot': 75, SQL: 70, 'REST APIs': 70, DSA: 65, Git: 60 },
  'Frontend Developer': { JavaScript: 80, React: 75, 'HTML/CSS': 75, 'REST APIs': 55, Git: 60, Communication: 60 },
  'Data Analyst': { SQL: 80, Python: 70, Excel: 70, Aptitude: 70, Communication: 65 },
  'Full Stack Developer': { JavaScript: 70, React: 70, Java: 65, 'Spring Boot': 65, SQL: 65, Git: 60 },
  'ML Engineer': { Python: 80, 'Machine Learning': 75, SQL: 60, DSA: 65, Docker: 50 },
};

const FIRST = ['Aarav', 'Diya', 'Kabir', 'Ananya', 'Vivaan', 'Isha', 'Reyansh', 'Meera', 'Arjun', 'Saanvi', 'Ishaan', 'Kavya', 'Rohan', 'Nisha', 'Dev', 'Tara', 'Yash', 'Pooja', 'Neil', 'Riya', 'Aditya', 'Sneha', 'Karan', 'Zoya'];
const LAST = ['Sharma', 'Verma', 'Nair', 'Iyer', 'Gupta', 'Reddy', 'Das', 'Menon', 'Bose', 'Patel', 'Khan', 'Joshi'];

// Deterministic pseudo-random so the demo looks the same on every load.
const rand = (seed) => {
  const x = Math.sin(seed * 9973) * 10000;
  return x - Math.floor(x);
};

function makeStudents() {
  return FIRST.map((first, i) => {
    const branch = BRANCHES[i % BRANCHES.length];
    const skills = {};
    SKILLS.forEach((s, j) => {
      const r = rand(i * 31 + j + 1);
      if (r > 0.45) skills[s] = Math.round(40 + rand(i * 17 + j + 3) * 55);
    });
    return {
      id: `s${i + 1}`,
      name: `${first} ${LAST[i % LAST.length]}`,
      email: `${first.toLowerCase()}@campus.example`,
      phone: '+91 90000 00000',
      roll: `22${branch}${String(i + 101)}`,
      branch,
      cgpa: Number((6.2 + rand(i + 7) * 3.4).toFixed(2)),
      backlogs: rand(i + 50) > 0.82 ? 1 : 0,
      batch: 2027,
      targetRole: Object.keys(ROLES)[i % 5],
      locations: 'Bengaluru, Pune',
      skills,
      active: true,
    };
  });
}

const students = makeStudents();
// The demo student account has a hand-tuned profile with visible strengths and gaps.
Object.assign(students[0], {
  cgpa: 8.4,
  backlogs: 0,
  branch: 'CSE',
  roll: '22CSE101',
  targetRole: 'Java Backend Developer',
  skills: { Java: 78, SQL: 72, JavaScript: 66, React: 58, 'HTML/CSS': 74, DSA: 62, Git: 70, Aptitude: 68, Communication: 64, Python: 45 },
});

const companies = [
  { id: 'c1', name: 'NimbusSoft', industry: 'Cloud software', location: 'Bengaluru', size: '500-1000', about: 'Builds cloud workflow tools for mid-size businesses.', status: 'Approved' },
  { id: 'c2', name: 'QuantLeaf', industry: 'Analytics', location: 'Pune', size: '200-500', about: 'Decision analytics for retail and finance.', status: 'Approved' },
  { id: 'c3', name: 'PixelHarbor', industry: 'Product design', location: 'Hyderabad', size: '50-200', about: 'Design-led web product studio.', status: 'Approved' },
  { id: 'c4', name: 'Voltedge Systems', industry: 'Embedded & IoT', location: 'Chennai', size: '200-500', about: 'Firmware and connected devices.', status: 'Approved' },
  { id: 'c5', name: 'DeepMonsoon Labs', industry: 'AI research', location: 'Remote', size: '10-50', about: 'Applied machine learning for agriculture.', status: 'Pending' },
  { id: 'c6', name: 'FernByte', industry: 'Fintech', location: 'Mumbai', size: '50-200', about: 'Payment tooling for small merchants.', status: 'Pending' },
];

const job = (id, companyId, title, ctc, minCgpa, maxBacklogs, branches, required, preferred, deadline, description) => ({
  id, companyId, title, ctc, minCgpa, maxBacklogs, branches, required, preferred,
  deadline: daysFromNow(deadline), location: companies.find((c) => c.id === companyId).location,
  type: 'Full-time', description, status: 'Open',
});

const jobs = [
  job('j1', 'c1', 'Java Backend Developer', 11.5, 7.5, 0, ['CSE', 'IT'], ['Java', 'SQL'], ['Spring Boot', 'REST APIs', 'Git'], 9, 'Design and ship REST services that power workflow automation.'),
  job('j2', 'c1', 'Full Stack Engineer', 12, 7.0, 0, ['CSE', 'IT', 'ECE'], ['JavaScript', 'React', 'SQL'], ['Java', 'Docker'], 14, 'Own features across a React front end and Java services.'),
  job('j3', 'c2', 'Data Analyst', 8.5, 7.0, 1, ['CSE', 'IT', 'ECE', 'EEE', 'MECH'], ['SQL', 'Aptitude'], ['Python', 'Excel', 'Communication'], 6, 'Turn raw business data into dashboards and clear recommendations.'),
  job('j4', 'c3', 'Frontend Developer', 9, 6.5, 1, ['CSE', 'IT'], ['JavaScript', 'HTML/CSS'], ['React', 'Git', 'Communication'], 11, 'Craft accessible, animated interfaces for client products.'),
  job('j5', 'c4', 'Embedded Software Trainee', 7, 6.5, 0, ['ECE', 'EEE'], ['Embedded C'], ['Python', 'Testing'], 18, 'Write and test firmware for sensor gateways.'),
  job('j6', 'c2', 'ML Engineer Intern', 6, 8.0, 0, ['CSE', 'IT'], ['Python', 'Machine Learning'], ['SQL', 'Docker'], 4, 'Prototype forecasting models and evaluate them rigorously.'),
];

const STAGE_SEED = [
  ['s1', 'j1', 'Shortlisted'], ['s1', 'j3', 'Applied'], ['s1', 'j4', 'Interview Scheduled'],
  ['s2', 'j3', 'Selected'], ['s3', 'j2', 'Applied'], ['s4', 'j1', 'Applied'], ['s6', 'j1', 'Selected'],
  ['s7', 'j4', 'Rejected'], ['s9', 'j1', 'Interview Scheduled'], ['s11', 'j2', 'Selected'],
  ['s12', 'j3', 'Shortlisted'], ['s14', 'j4', 'Selected'], ['s16', 'j1', 'Applied'],
  ['s17', 'j6', 'Shortlisted'], ['s19', 'j5', 'Selected'], ['s21', 'j1', 'Shortlisted'],
  ['s22', 'j2', 'Rejected'],
];

const applications = STAGE_SEED.map(([studentId, jobId, stage], i) => ({
  id: `a${i + 1}`,
  studentId,
  jobId,
  stage,
  appliedOn: daysFromNow(-12 + (i % 9)),
  interview: stage === 'Interview Scheduled' ? { date: daysFromNow(3 + (i % 3)), time: '10:30', mode: 'Video call' } : null,
}));

export function createSeed() {
  return structuredClone({
    students,
    companies,
    jobs,
    applications,
    drives: [
      { id: 'd1', name: 'Winter Product Drive', companyId: 'c1', date: daysFromNow(12), venue: 'Seminar Hall A', status: 'Scheduled' },
      { id: 'd2', name: 'Analytics Hiring Day', companyId: 'c2', date: daysFromNow(7), venue: 'Lab Block 2', status: 'Scheduled' },
      { id: 'd3', name: 'Design Studio Walk-in', companyId: 'c3', date: daysFromNow(-10), venue: 'Online', status: 'Completed' },
    ],
    notifications: [
      { id: 'n1', to: 's1', text: 'You were shortlisted for Java Backend Developer at NimbusSoft.', date: daysFromNow(-1), read: false },
      { id: 'n2', to: 's1', text: 'Interview scheduled with PixelHarbor. Check your applications.', date: daysFromNow(-2), read: false },
      { id: 'n3', to: 's1', text: 'ML Engineer Intern closes in 4 days.', date: daysFromNow(-2), read: true },
      { id: 'n4', to: 'c1', text: '3 new applications for Java Backend Developer.', date: daysFromNow(-1), read: false },
      { id: 'n5', to: 'admin', text: '2 recruiter accounts are waiting for approval.', date: daysFromNow(0), read: false },
    ],
    attempts: [
      { id: 't1', studentId: 's1', skill: 'Java', score: 60, date: daysFromNow(-28) },
      { id: 't2', studentId: 's1', skill: 'SQL', score: 66, date: daysFromNow(-21) },
      { id: 't3', studentId: 's1', skill: 'DSA', score: 48, date: daysFromNow(-15) },
      { id: 't4', studentId: 's1', skill: 'Java', score: 74, date: daysFromNow(-9) },
      { id: 't5', studentId: 's1', skill: 'React', score: 55, date: daysFromNow(-4) },
    ],
    interviews: [
      { id: 'm1', studentId: 's1', type: 'HR', score: 68, date: daysFromNow(-11) },
    ],
    roadmapDone: {},
    resumes: {},
    accounts: [],
    saved: {},
    drafts: {},
    profiles: {},
  });
}

export const PLACEMENT_TREND = [
  { month: 'Jun', offers: 6 }, { month: 'Jul', offers: 11 }, { month: 'Aug', offers: 19 },
  { month: 'Sep', offers: 31 }, { month: 'Oct', offers: 42 }, { month: 'Nov', offers: 57 },
];
