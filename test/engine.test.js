import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeResume, buildRoadmap, checkEligibility, matchScore, nextLevel,
  scoreAnswer, skillGaps, skillReadiness, testScore, toCsv,
} from '../src/lib/engine.js';

const student = { id: 's1', cgpa: 8, branch: 'CSE', backlogs: 0, skills: { Java: 70, SQL: 35 } };
const job = { minCgpa: 7.5, branches: ['CSE'], maxBacklogs: 0, required: ['Java', 'SQL'], preferred: ['Docker'] };

test('eligibility passes and explains failures', () => {
  assert.equal(checkEligibility(student, job).eligible, true);
  const failed = checkEligibility({ ...student, cgpa: 6, branch: 'ECE' }, job);
  assert.equal(failed.eligible, false);
  assert.equal(failed.checks.filter((c) => !c.ok).length, 2);
});

test('match score is weighted and lists missing skills', () => {
  const result = matchScore(student, job);
  assert.equal(result.score, 63); // 53 required + 0 preferred + 10 academic
  assert.deepEqual(result.missing, ['Docker']);
});

test('readiness blends tests, gaps sort by size, roadmap skips met skills', () => {
  const readiness = skillReadiness(student, [{ studentId: 's1', skill: 'SQL', score: 85 }]);
  assert.equal(readiness.SQL, 65);
  const gaps = skillGaps(readiness, { Java: 70, SQL: 80, Docker: 50 });
  assert.deepEqual(gaps.map((g) => g.skill), ['Docker', 'SQL', 'Java']);
  assert.equal(buildRoadmap(gaps).length, 2);
});

test('adaptive level stays in range and score weights difficulty', () => {
  assert.equal(nextLevel(3, true), 3);
  assert.equal(nextLevel(1, false), 1);
  assert.equal(testScore([{ level: 1, correct: false }, { level: 3, correct: true }]), 75);
});

test('interview rubric rewards substance over an empty answer', () => {
  assert.equal(scoreAnswer('', ['hash']).total, 0);
  const good = scoreAnswer('We hash passwords with bcrypt and a salt because plain text is unsafe. For example, never log them.', ['hash', 'salt', 'bcrypt', 'plain', 'never']);
  assert.ok(good.total > scoreAnswer('idk', ['hash']).total);
});

test('resume analysis does not confuse Java with JavaScript', () => {
  assert.deepEqual(analyzeResume('Skills: JavaScript, C', ['Java', 'JavaScript']).skills, ['JavaScript']);
});

test('csv export quotes commas and neutralises formulas', () => {
  assert.equal(toCsv([{ a: 'x,y', b: '=1+1' }]), 'a,b\n"x,y",\'=1+1');
});
