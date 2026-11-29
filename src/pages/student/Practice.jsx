import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Bot, CheckCircle2, MessagesSquare, Play, RotateCcw, Send, XCircle } from 'lucide-react';
import { Accordion, Badge, Button, Card, DataTable, Page, PageHeader, Progress, Ring, Tabs } from '../../components/ui.jsx';
import { INTERVIEW_BANK, QUESTION_BANK } from '../../data/questions.js';
import { answerFeedback, nextLevel, pickQuestion, scoreAnswer, testScore } from '../../lib/engine.js';
import { useStudent } from './shared.js';

const LENGTH = 5;
const LEVELS = { Easy: 1, Medium: 2, Hard: 3, Adaptive: 2 };
const LEVEL_NAME = ['', 'Easy', 'Medium', 'Hard'];

export function MockTests() {
  const { student, data, addAttempt, toast } = useStudent();
  const [skill, setSkill] = useState('Java');
  const [mode, setMode] = useState('Adaptive');
  const [run, setRun] = useState(null); // { question, level, choice, answers, finished }

  const start = () => {
    const level = LEVELS[mode];
    setRun({ level, question: pickQuestion(QUESTION_BANK[skill], level, []), choice: null, answers: [], finished: false });
  };

  const next = () => {
    const correct = run.choice === run.question.answer;
    const answers = [...run.answers, { ...run.question, choice: run.choice, correct }];
    if (answers.length >= LENGTH) {
      const score = testScore(answers);
      addAttempt({ studentId: student.id, skill, score });
      toast(`Test submitted. You scored ${score}%.`);
      return setRun({ ...run, answers, finished: true });
    }
    const level = mode === 'Adaptive' ? nextLevel(run.level, correct) : run.level;
    return setRun({ level, question: pickQuestion(QUESTION_BANK[skill], level, answers.map((a) => a.text)), choice: null, answers, finished: false });
  };

  const history = data.attempts.filter((a) => a.studentId === student.id).slice().reverse();

  return (
    <Page>
      <PageHeader title="Mock tests" subtitle="Five questions, graded instantly with explanations" />
      {!run && (
        <div className="grid g2">
          <Card title="Set up a test">
            <p className="label">Skill</p>
            <Tabs tabs={Object.keys(QUESTION_BANK)} value={skill} onChange={setSkill} />
            <p className="label">Difficulty</p>
            <Tabs tabs={Object.keys(LEVELS)} value={mode} onChange={setMode} />
            <Button variant="gradient" size="lg" icon={Play} onClick={start}>Start test</Button>
          </Card>
          <Card title="Past attempts">
            <DataTable pageSize={5} rows={history} empty="No attempts yet." columns={[
              { key: 'skill', label: 'Skill' },
              { key: 'score', label: 'Score', render: (r) => <Badge tone={r.score >= 70 ? 'good' : r.score >= 50 ? 'warn' : 'bad'}>{`${r.score}%`}</Badge> },
              { key: 'date', label: 'Date' },
            ]} />
          </Card>
        </div>
      )}

      {run && !run.finished && (
        <Card className="quiz">
          <div className="row between">
            <span>{skill} · Question {run.answers.length + 1} of {LENGTH}</span>
            <Badge tone="violet">{LEVEL_NAME[run.question.level]}</Badge>
          </div>
          <Progress value={(run.answers.length / LENGTH) * 100} />
          <AnimatePresence mode="wait">
            <motion.div key={run.question.text} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <h2>{run.question.text}</h2>
              <div className="options" role="radiogroup" aria-label="Answers">
                {run.question.options.map((o, i) => (
                  <button type="button" role="radio" aria-checked={run.choice === i} key={o} className={run.choice === i ? 'on' : ''} onClick={() => setRun({ ...run, choice: i })}>
                    <b>{String.fromCharCode(65 + i)}</b>{o}
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="row between">
            <Button variant="ghost" onClick={() => setRun(null)}>Quit</Button>
            <Button icon={ArrowRight} disabled={run.choice === null} onClick={next}>{run.answers.length + 1 === LENGTH ? 'Submit' : 'Next'}</Button>
          </div>
        </Card>
      )}

      {run?.finished && (
        <Card title={`${skill} results`} action={<Button variant="ghost" icon={RotateCcw} onClick={() => setRun(null)}>New test</Button>}>
          <div className="center"><Ring value={testScore(run.answers)} size={160} label="weighted score" /></div>
          <Accordion items={run.answers.map((a, i) => ({
            key: a.text,
            title: <><span className={a.correct ? 'good-ink' : 'bad-ink'}>{a.correct ? <CheckCircle2 size={16} /> : <XCircle size={16} />}</span> Q{i + 1}. {a.text}</>,
            body: <><p>Your answer: <strong>{a.options[a.choice]}</strong></p>{!a.correct && <p>Correct answer: <strong>{a.options[a.answer]}</strong></p>}<p className="muted">{a.why}</p></>,
          }))} />
        </Card>
      )}
    </Page>
  );
}

const CRITERIA = ['accuracy', 'completeness', 'depth', 'clarity'];

export function MockInterview() {
  const { student, data, addInterview, toast } = useStudent();
  const [type, setType] = useState('Technical');
  const [session, setSession] = useState(null); // { index, followUp, turns, messages, typing, report }
  const [draft, setDraft] = useState('');
  const log = useRef(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' });
  }, [session?.messages.length, session?.typing]);

  const questions = INTERVIEW_BANK[type];

  const start = () => {
    setDraft('');
    setSession({ index: 0, followUp: false, turns: [], messages: [{ from: 'bot', text: questions[0].text }], typing: false, report: null });
  };

  const stop = () => {
    clearTimeout(timer.current);
    setSession(null);
  };

  const send = (e) => {
    e.preventDefault();
    if (!draft.trim() || session.typing) return;
    const q = questions[session.index];
    const asked = session.followUp ? q.followUp : q.text;
    const turns = [...session.turns, { question: asked, answer: draft, scores: scoreAnswer(draft, q.keywords) }];
    const messages = [...session.messages, { from: 'me', text: draft }];
    setDraft('');
    setSession({ ...session, turns, messages, typing: true });

    timer.current = setTimeout(() => {
      // Each topic gets one follow-up before moving on.
      const followUp = !session.followUp;
      const index = session.followUp ? session.index + 1 : session.index;
      if (index >= questions.length) {
        const mean = (key) => Math.round(turns.reduce((s, t) => s + t.scores[key], 0) / turns.length);
        const report = { total: mean('total'), ...Object.fromEntries(CRITERIA.map((c) => [c, mean(c)])) };
        addInterview({ studentId: student.id, type, score: report.total });
        toast('Interview complete. Your report is ready.');
        setSession({ index, followUp, turns, messages: [...messages, { from: 'bot', text: 'That is the end of the interview. Thank you!' }], typing: false, report });
        return;
      }
      const prompt = followUp ? questions[index].followUp : questions[index].text;
      setSession({ index, followUp, turns, messages: [...messages, { from: 'bot', text: prompt }], typing: false, report: null });
    }, 800);
  };

  return (
    <Page>
      <PageHeader title="Mock interview" subtitle="Multi-turn practice with follow-up questions and rubric feedback" />
      {!session && (
        <div className="grid g2">
          <Card title="Choose an interview">
            <Tabs tabs={Object.keys(INTERVIEW_BANK)} value={type} onChange={setType} />
            <p className="muted">{questions.length} topics, each with one follow-up. Answers are scored by keyword, length and structure rules, not by a real AI model.</p>
            <Button variant="gradient" size="lg" icon={MessagesSquare} onClick={start}>Begin interview</Button>
          </Card>
          <Card title="History">
            <DataTable pageSize={5} rows={data.interviews.filter((m) => m.studentId === student.id).slice().reverse()} empty="No interviews yet." columns={[
              { key: 'type', label: 'Type' },
              { key: 'score', label: 'Score', render: (r) => `${r.score}%` },
              { key: 'date', label: 'Date' },
            ]} />
          </Card>
        </div>
      )}

      {session && (
        <div className="grid g2">
          <Card title={`${type} interview`} action={<Button variant="ghost" size="sm" onClick={stop}>{session.report ? 'New interview' : 'Leave'}</Button>}>
            <div className="chat" ref={log} aria-live="polite">
              {session.messages.map((m, i) => (
                <motion.div key={i} className={`bubble ${m.from}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                  {m.from === 'bot' && <Bot size={16} aria-hidden="true" />}
                  <p>{m.text}</p>
                </motion.div>
              ))}
              {session.typing && <div className="bubble bot typing" aria-label="Interviewer is typing"><i /><i /><i /></div>}
            </div>
            {!session.report && (
              <form className="composer" onSubmit={send}>
                <textarea rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type your answer…" aria-label="Your answer" />
                <Button type="submit" icon={Send} disabled={!draft.trim() || session.typing}>Send</Button>
              </form>
            )}
          </Card>
          <Card title={session.report ? 'Your report' : 'Live rubric'} subtitle={session.report ? 'Average across all answers' : 'Scores for your last answer'}>
            {session.report ? <div className="center"><Ring value={session.report.total} label="overall" /></div> : null}
            {CRITERIA.map((c) => <Progress key={c} label={c[0].toUpperCase() + c.slice(1)} value={session.report?.[c] ?? session.turns.at(-1)?.scores[c] ?? 0} />)}
            {session.turns.length > 0 && (
              <ul className="tips">
                {answerFeedback(session.report || session.turns.at(-1).scores).map((t) => <li key={t}>{t}</li>)}
              </ul>
            )}
          </Card>
        </div>
      )}
    </Page>
  );
}
