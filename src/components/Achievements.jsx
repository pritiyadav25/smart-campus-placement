import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CalendarCheck, FileCheck2, Lock, MessagesSquare, Send, Sparkles, Target, Trophy } from 'lucide-react';
import { Card, Progress } from './ui.jsx';

export default function Achievements({ student, data }) {
  const mine = (list) => list.filter((x) => x.studentId === student.id);
  const attempts = mine(data.attempts);
  const badges = [
    ['Profile ready', 'Add five skills', Sparkles, Object.keys(student.skills).length >= 5, 'profile'],
    ['Resume checked', 'Save an analysed resume', FileCheck2, !!data.resumes[student.id], 'resume'],
    ['First application', 'Apply to an opening', Send, mine(data.applications).length > 0, 'jobs'],
    ['Test taker', 'Finish a mock test', Target, attempts.length > 0, 'tests'],
    ['Sharp shooter', 'Score 80% or more', Trophy, attempts.some((a) => a.score >= 80), 'tests'],
    ['Spoke up', 'Finish a mock interview', MessagesSquare, mine(data.interviews).length > 0, 'interview'],
    ['On a roll', 'Tick off five roadmap tasks', CalendarCheck, (data.roadmapDone[student.id] || []).length >= 5, 'skills'],
  ];
  const earned = badges.filter((b) => b[3]).length;
  return (
    <Card title="Achievements" subtitle={`${earned} of ${badges.length} earned`}>
      <Progress value={Math.round((earned / badges.length) * 100)} />
      <div className="badges">
        {badges.map(([name, how, Icon, done, page], i) => (
          <motion.div key={name} initial={{ opacity: 0, scale: 0.7 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.06, type: 'spring' }}>
            <Link to={`/student/${page}`} className={done ? 'earned' : ''}>
              <span>{done ? <Icon size={22} /> : <Lock size={18} />}</span>
              <strong>{name}</strong>
              <small>{done ? 'Earned' : how}</small>
            </Link>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}
