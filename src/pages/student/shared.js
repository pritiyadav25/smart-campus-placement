import { ROLES } from '../../data/seed.js';
import { overallReadiness, skillGaps, skillReadiness } from '../../lib/engine.js';
import { useStore } from '../../store.jsx';

// Everything a student screen derives from the signed-in profile.
export function useStudent() {
  const store = useStore();
  const { data, user } = store;
  const student = data.students.find((s) => s.id === user.id);
  const readiness = skillReadiness(student, data.attempts);
  const requirements = ROLES[student.targetRole];
  return {
    ...store,
    student,
    readiness,
    requirements,
    gaps: skillGaps(readiness, requirements),
    overall: overallReadiness(readiness, requirements),
    applications: data.applications.filter((a) => a.studentId === student.id),
    company: (id) => data.companies.find((c) => c.id === id),
  };
}
