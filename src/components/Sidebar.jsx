import React from 'react';
import { BrainCircuit, BookOpenCheck, ClipboardList, CalendarDays, ChartNoAxesCombined, Settings2, KeyRound, Sparkles } from 'lucide-react';

const items = [
  ['concept', 'AI Concept Explainer', BrainCircuit, '01'],
  ['notes', 'Notes Summarizer', BookOpenCheck, '02'],
  ['questions', 'Practice Question Generator', ClipboardList, '03'],
  ['planner', 'Personalized Study Planner', CalendarDays, '04'],
  ['performance', 'Quiz Performance Analyzer', ChartNoAxesCombined, '05'],
];

export default function Sidebar({ active, onChange, apiKey, setApiKey }) {
  const hasApiKey = apiKey || import.meta.env.VITE_GEMINI_API_KEY;

  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark"><BrainCircuit size={22}/></div><div><strong>StudyOS</strong><span>AI Academic Intelligence Toolkit</span></div></div>
    <div className="side-caption">YOUR WORKSPACE</div>
    <nav>{items.map(([id, name, Icon, num]) => <button key={id} onClick={() => onChange(id)} className={`nav-item ${active === id ? 'active' : ''}`}><span className="nav-icon"><Icon size={17}/></span><span>{name}</span>{active === id && <span className="nav-num">{num}</span>}</button>)}</nav>
    <div className="sidebar-bottom">
      <div className="side-caption settings-caption"><Settings2 size={13}/> GEMINI SETTINGS</div>
      <label className="key-label"><KeyRound size={14}/> API key</label>
      <div className="key-row"><input type="password" value={apiKey} onChange={event => setApiKey(event.target.value)} placeholder="Paste your Gemini API key" autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label="Gemini API key"/></div>
      <div className="sidebar-note"><Sparkles size={14}/><span>{hasApiKey ? 'Key saved here. Click Explain or Generate to ask Gemini.' : 'Offline examples work without a key.'}</span></div>
    </div>
    <div className="user-card"><div className="avatar">S</div><div><b>StudyOS</b><span>AI Learning Workspace</span></div><span className="online"/></div>
  </aside>;
}
