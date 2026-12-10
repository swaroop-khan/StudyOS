import React, { useRef } from 'react';
import { BrainCircuit, BookOpenCheck, ClipboardList, CalendarDays, ChartNoAxesCombined, Settings2, KeyRound, Sparkles } from 'lucide-react';

const items = [
  ['concept', 'AI Concept Explainer', BrainCircuit, '01'],
  ['notes', 'Notes Summarizer', BookOpenCheck, '02'],
  ['questions', 'Practice Question Generator', ClipboardList, '03'],
  ['planner', 'Personalized Study Planner', CalendarDays, '04'],
  ['performance', 'Quiz Performance Analyzer', ChartNoAxesCombined, '05'],
];

export default function Sidebar({ active, onChange, apiKey, setApiKey }) {
  const file = useRef();
  const hasApiKey = apiKey || import.meta.env.VITE_GEMINI_API_KEY;

  const importKey = async event => {
    const text = await event.target.files?.[0]?.text();
    const key = text?.match(/(?:VITE_GEMINI_API_KEY=)?([^\s#]+)/)?.[1];
    if (key) setApiKey(key);
    event.target.value = '';
  };

  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark"><BrainCircuit size={22}/></div><div><strong>StudyOS</strong><span>AI Academic Intelligence Toolkit</span></div></div>
    <div className="side-caption">YOUR WORKSPACE</div>
    <nav>{items.map(([id, name, Icon, num]) => <button key={id} onClick={() => onChange(id)} className={`nav-item ${active === id ? 'active' : ''}`}><span className="nav-icon"><Icon size={17}/></span><span>{name}</span>{active === id && <span className="nav-num">{num}</span>}</button>)}</nav>
    <div className="sidebar-bottom">
      <div className="side-caption settings-caption"><Settings2 size={13}/> GEMINI SETTINGS</div>
      <label className="key-label"><KeyRound size={14}/> API key</label>
      <div className="key-row"><input type="password" value={apiKey} onChange={event => setApiKey(event.target.value)} placeholder="Paste your API key"/><button title="Import key from .env.local" onClick={() => file.current?.click()}>+</button><input ref={file} className="hidden" type="file" accept=".env,.txt" onChange={importKey}/></div>
      <div className="sidebar-note"><Sparkles size={14}/><span>{hasApiKey ? 'Gemini is ready to generate study content.' : 'Offline examples are available without an API key.'}</span></div>
    </div>
    <div className="user-card"><div className="avatar">S</div><div><b>StudyOS</b><span>AI Learning Workspace</span></div><span className="online"/></div>
  </aside>;
}
