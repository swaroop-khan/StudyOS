import React, { useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';
import { ChartNoAxesCombined, Sparkles, Trash2, TrendingUp, ClipboardCheck, ShieldCheck, TriangleAlert, ArrowUpRight } from 'lucide-react';
import { askGemini, demos } from '../services/geminiService';
import { Card, Heading, Button, ErrorBanner, EmptyState } from './ui';

export default function PerformanceAnalyzer({ history, onClearHistory, apiKey, demo }) {
  const [analysis, setAnalysis] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => setAnalysis(null), [history]);

  const topics = useMemo(() => {
    const grouped = history.reduce((result, quiz) => {
      const entry = result[quiz.topic] ??= { score: 0, total: 0 };
      entry.score += quiz.score;
      entry.total += quiz.total;
      return result;
    }, {});
    return Object.entries(grouped).map(([topic, totals]) => ({
      topic,
      accuracy: totals.total ? Math.round(totals.score / totals.total * 100) : 0,
    }));
  }, [history]);

  const questionCount = history.reduce((sum, quiz) => sum + quiz.total, 0);
  const overall = questionCount
    ? Math.round(history.reduce((sum, quiz) => sum + quiz.score, 0) / questionCount * 100)
    : null;
  const strongest = [...topics].sort((a, b) => b.accuracy - a.accuracy)[0];
  const weakest = [...topics].sort((a, b) => a.accuracy - b.accuracy)[0];

  const analyze = async () => {
    setBusy(true);
    setError('');
    try {
      if (demo || !(apiKey || import.meta.env.VITE_GEMINI_API_KEY)) {
        await new Promise(resolve => setTimeout(resolve, 800));
        setAnalysis(demos.diagnosis(history));
      } else {
        setAnalysis(await askGemini(
          `Analyze only these completed user quiz attempts. Return a concise diagnosis and exactly 3 practical remediation steps. Quiz records: ${JSON.stringify(history)}`,
          'diagnosis', apiKey,
        ));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return <>
    <Heading eyebrow="SEE THE PATTERN" title="Quiz Performance Analyzer" description="Your completed quizzes, summarized by topic." icon={ChartNoAxesCombined}/>
    <div className="kpi-grid">
      <Card className="kpi"><span className="kpi-icon indigo"><TrendingUp size={17}/></span><span className="kpi-label">OVERALL ACCURACY</span><strong>{overall === null ? '—' : `${overall}%`}</strong><span className="kpi-foot">{history.length ? `Across ${questionCount} answered questions` : 'Complete a quiz to start tracking'}</span></Card>
      <Card className="kpi"><span className="kpi-icon violet"><ClipboardCheck size={17}/></span><span className="kpi-label">QUIZZES TAKEN</span><strong>{history.length}</strong><span className="kpi-foot">Only your completed practice quizzes</span></Card>
      <Card className="kpi"><span className="kpi-icon emerald"><ShieldCheck size={17}/></span><span className="kpi-label">STRONGEST TOPIC</span><strong className="kpi-topic">{strongest?.topic || '—'}</strong><span className="kpi-foot">{strongest ? `${strongest.accuracy}% accuracy` : 'Take quizzes to see your strengths'}</span></Card>
      <Card className="kpi"><span className="kpi-icon rose"><TriangleAlert size={17}/></span><span className="kpi-label">PRIORITY TOPIC</span><strong className="kpi-topic">{weakest?.topic || '—'}</strong><span className="kpi-foot">{weakest ? `${weakest.accuracy}% accuracy · room to improve` : 'Take quizzes to find a focus area'}</span></Card>
    </div>

    <div className="analytics-grid">
      <Card className="chart-card">
        <div className="section-title"><div><div className="eyebrow">TOPIC BREAKDOWN</div><h3>Average accuracy</h3></div><span className="chart-unit">% ACCURACY</span></div>
        {topics.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={topics} margin={{ top: 12, right: 8, bottom: 4, left: -16 }}>
          <CartesianGrid stroke="#e2e8f0" vertical={false}/>
          <XAxis dataKey="topic" tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} interval={0} angle={-18} textAnchor="end" height={52}/>
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false}/>
          <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 10, color: '#0f172a', fontSize: 12 }} formatter={value => [`${value}%`, 'Accuracy']}/>
          <Bar dataKey="accuracy" radius={[5, 5, 0, 0]} maxBarSize={42}>{topics.map((topic, index) => <Cell key={index} fill={topic.accuracy < 60 ? '#e11d48' : topic.accuracy < 80 ? '#d97706' : '#059669'}/>)}</Bar>
        </BarChart></ResponsiveContainer></div> : <EmptyState title="No quiz data yet" text="Finish a practice quiz and your real score will appear here. No sample scores are included."/>}
        <div className="chart-legend"><span><i className="dot rose-dot"/>Under 60%</span><span><i className="dot amber-dot"/>60–79%</span><span><i className="dot green-dot"/>80%+</span></div>
      </Card>

      <Card className="diagnosis-card">
        <div className="diagnosis-top"><span className="diagnosis-icon"><Sparkles size={18}/></span><span className="ai-tag">BASED ON YOUR QUIZZES</span></div>
        <div className="eyebrow">A SMARTER NEXT STEP</div><h3>Weakness diagnosis<br/>&amp; action plan</h3>
        <p>{history.length ? 'Find where your quiz answers show gaps and get a practical plan to improve.' : 'Complete a practice quiz first. Your recommendations will be based on your own results.'}</p>
        <Button onClick={analyze} disabled={busy || !history.length}><Sparkles size={15}/>{busy ? 'Analyzing…' : 'Analyze my performance'}</Button>
        {analysis && <div className="diagnosis-result"><b>{analysis.summary}</b>{analysis.steps.map((step, index) => <div className="action-step" key={index}><span>{index + 1}</span><div><b>{step.title}</b><p>{step.detail}</p></div></div>)}</div>}
      </Card>
    </div>
    <ErrorBanner message={error}/>

    <Card className="history-card">
      <div className="section-title"><div><div className="eyebrow">YOUR PRACTICE LOG</div><h3>Recent quiz history</h3></div><button onClick={onClearHistory} disabled={!history.length} className="text-button reset-button"><Trash2 size={14}/> Clear quiz history</button></div>
      {history.length ? <div className="table-scroll"><table><thead><tr><th>TOPIC</th><th>DATE</th><th>RESULT</th><th>ACCURACY</th></tr></thead><tbody>{[...history].sort((a, b) => new Date(b.date) - new Date(a.date)).map(quiz => <tr key={quiz.id}>
        <td><div className="topic-cell"><span className="table-icon">{quiz.topic.slice(0, 1)}</span><b>{quiz.topic}</b></div></td>
        <td>{new Date(quiz.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td><td>{quiz.score} / {quiz.total} correct</td>
        <td><span className={`accuracy-tag ${quiz.score / quiz.total >= .8 ? 'high' : quiz.score / quiz.total >= .6 ? 'mid' : 'low'}`}>{Math.round(quiz.score / quiz.total * 100)}%</span></td>
      </tr>)}</tbody></table></div> : <EmptyState title="Your quiz history is empty" text="Complete a practice quiz to start building an analyzer from your own results."/>}
      <div className="history-foot"><span>{history.length} USER QUIZZES · SAVED IN THIS BROWSER</span><span>KEEP GOING <ArrowUpRight size={13}/></span></div>
    </Card>
  </>;
}
