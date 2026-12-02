import React, { useEffect, useState } from 'react';
import { Menu, Command } from 'lucide-react';
import Sidebar from './components/Sidebar';
import ConceptExplainer from './components/ConceptExplainer';
import NotesSummarizer from './components/NotesSummarizer';
import QuestionGenerator from './components/QuestionGenerator';
import StudyPlanner from './components/StudyPlanner';
import PerformanceAnalyzer from './components/PerformanceAnalyzer';

const titles = {
  concept: ['Good things take understanding.', 'A clearer way to learn.'],
  notes: ['Keep the signal.', 'Lose the noise.'],
  questions: ['Practice makes progress.', 'Let’s see what you know.'],
  planner: ['Make a plan.', 'Make it happen.'],
  performance: ['Progress you can see.', 'Insights that move you forward.'],
};

function loadUserQuizzes() {
  try {
    const saved = JSON.parse(localStorage.getItem('ait-quizzes') || '[]');
    const userQuizzes = Array.isArray(saved) ? saved.filter(quiz =>
      quiz?.source === 'Practice' && typeof quiz.topic === 'string' &&
      Number.isFinite(quiz.score) && Number.isFinite(quiz.total) && quiz.total > 0 && quiz.date,
    ) : [];
    // Migrate away the old preloaded sample records so analytics only show real attempts.
    localStorage.setItem('ait-quizzes', JSON.stringify(userQuizzes));
    return userQuizzes;
  } catch {
    localStorage.setItem('ait-quizzes', '[]');
    return [];
  }
}

export default function App() {
  const [active, setActive] = useState('concept');
  const [apiKey, setApiKeyState] = useState(() => localStorage.getItem('ait-api-key') || '');
  const [demo, setDemo] = useState(() => localStorage.getItem('ait-demo') !== 'false');
  const [history, setHistory] = useState(loadUserQuizzes);
  const [mobileOpen, setMobileOpen] = useState(false);

  const setApiKey = value => {
    setApiKeyState(value);
    localStorage.setItem('ait-api-key', value);
  };

  useEffect(() => localStorage.setItem('ait-demo', String(demo)), [demo]);

  const addQuiz = quiz => setHistory(current => {
    if (current.some(item => item.id === quiz.id)) return current;
    const updated = [quiz, ...current];
    localStorage.setItem('ait-quizzes', JSON.stringify(updated));
    return updated;
  });

  const clearHistory = () => {
    if (!window.confirm('Clear all completed quiz results saved in this browser? This cannot be undone.')) return;
    localStorage.setItem('ait-quizzes', '[]');
    setHistory([]);
  };

  const go = id => {
    setActive(id);
    setMobileOpen(false);
  };

  return <div className="app-shell">
    <div className={mobileOpen ? 'sidebar-overlay show' : 'sidebar-overlay'} onClick={() => setMobileOpen(false)}/>
    <div className={mobileOpen ? 'sidebar-wrap mobile-open' : 'sidebar-wrap'}>
      <Sidebar active={active} onChange={go} apiKey={apiKey} setApiKey={setApiKey} demo={demo} setDemo={setDemo}/>
    </div>
    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}><Menu size={19}/></button><div className="breadcrumb"><b>StudyOS</b><span>/</span>{active === 'performance' ? 'Performance' : active === 'questions' ? 'Practice Questions' : active === 'planner' ? 'Study Planner' : active === 'notes' ? 'Notes Summarizer' : 'Concept Explainer'}</div></div>
        <div className="topbar-right"><div className="shortcut"><Command size={13}/> <span>STUDY MODE</span></div><span className="topbar-divider"/><span className="status-indicator"/><span className="status-text">{demo || !(apiKey || import.meta.env.VITE_GEMINI_API_KEY) ? 'DEMO READY' : 'GEMINI CONNECTED'}</span><div className="top-avatar">S</div></div>
      </header>
      <div className="content-wrap">
        <div className="welcome-row"><div><span className="date-line">AI ACADEMIC INTELLIGENCE TOOLKIT <span>✦</span></span><h2>{titles[active][0]} <em>{titles[active][1]}</em></h2></div><div className="today-pill"><span/> LEARNING SESSION</div></div>
        {active === 'concept' ? <ConceptExplainer apiKey={apiKey} demo={demo}/>
          : active === 'notes' ? <NotesSummarizer apiKey={apiKey} demo={demo}/>
          : active === 'questions' ? <QuestionGenerator apiKey={apiKey} demo={demo} onQuizComplete={addQuiz}/>
          : active === 'planner' ? <StudyPlanner apiKey={apiKey} demo={demo}/>
          : <PerformanceAnalyzer history={history} onClearHistory={clearHistory} apiKey={apiKey} demo={demo}/>}
      </div>
      <footer className="footer"><span>STUDYOS <i>·</i> AI ACADEMIC INTELLIGENCE TOOLKIT</span><span>YOUR PROGRESS IS SAVED LOCALLY</span></footer>
    </main>
  </div>;
}
