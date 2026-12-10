import React, { useState } from 'react';
import { FileUp, ClipboardCopy, Check, NotebookPen, ArrowDownRight, ScanText } from 'lucide-react';
import { Card, Heading, Button, EmptyState, Spinner, ErrorBanner } from './ui';
import { summarizeWithGemini } from '../services/geminiService';

const samples = [
  `Photosynthesis converts light energy into chemical energy in plant cells. Chlorophyll in chloroplasts absorbs sunlight. During the light-dependent reactions, water molecules are split, releasing oxygen and producing ATP and NADPH. The Calvin cycle uses ATP and NADPH to fix carbon dioxide into sugars. The simplified equation is 6CO2 + 6H2O + light energy → C6H12O6 + 6O2. The rate of photosynthesis is affected by light intensity, carbon dioxide concentration, and temperature. This process forms the base of most food chains by storing solar energy in molecules that organisms can use.`,
  `Newton's three laws describe how forces affect motion. The first law, or law of inertia, says an object stays at rest or continues moving at constant velocity unless a net external force acts on it. The second law relates net force, mass, and acceleration with F = ma: for a fixed mass, greater force creates greater acceleration. The third law says forces occur in equal and opposite pairs, acting on different objects. For example, a swimmer pushes water backward and the water pushes the swimmer forward. These laws are used to analyze motion in everyday situations, machines, and engineering systems.`,
  `An operating system schedules processes so they can share the CPU. In First Come, First Served scheduling, processes run in arrival order; it is simple but can make short jobs wait behind long ones. Shortest Job First selects the process with the smallest expected burst and can reduce average waiting time, though burst length must be estimated. Round Robin gives each ready process a fixed time quantum, then moves unfinished work to the back of the queue. A very large quantum behaves like FCFS, while a very small quantum increases context-switch overhead. Scheduling aims to balance response time, throughput, fairness, and CPU utilization.`,
];

function makeSummary(text, format) {
  const sentences = text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]?/g) || [];
  const cleaned = sentences.map(sentence => sentence.trim()).filter(sentence => sentence.length > 12);
  const selected = (cleaned.length ? cleaned.slice(0, Math.min(cleaned.length, 6)) : [text.trim()]).filter(Boolean);
  if (format === 'Cornell Notes') return `KEY CUES\n${selected.slice(0, 3).map(sentence => `• ${sentence.split(' ').slice(0, 5).join(' ')}`).join('\n')}\n\nNOTES\n${selected.map(sentence => `• ${sentence}`).join('\n')}\n\nRECAP\n${selected.slice(0, 2).join(' ')}`;
  if (format === 'Quick Revision Cheat-Sheet') return `QUICK REVISION\n${selected.map((sentence, index) => `${String(index + 1).padStart(2, '0')}  ${sentence}`).join('\n')}\n\nREMEMBER\nReview the key terms and explain each idea from memory.`;
  return selected.map(sentence => `• ${sentence}`).join('\n');
}

export default function NotesSummarizer({ apiKey, demo }) {
  const [notes, setNotes] = useState('');
  const [sampleIndex, setSampleIndex] = useState(0);
  const [format, setFormat] = useState('Key Bullet Takeaways');
  const [summary, setSummary] = useState('');
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async event => {
    const file = event.target.files?.[0];
    if (file) {
      setNotes(await file.text());
      setDone(false);
      event.target.value = '';
    }
  };

  const loadSample = () => {
    setNotes(samples[sampleIndex]);
    setSampleIndex(index => (index + 1) % samples.length);
    setDone(false);
  };

  const summarize = async () => {
    setBusy(true);
    setError('');
    setDone(false);
    try {
      if (demo || !(apiKey || import.meta.env.VITE_GEMINI_API_KEY)) {
        await new Promise(resolve => setTimeout(resolve, 800));
        setSummary(makeSummary(notes, format));
      } else {
        setSummary(await summarizeWithGemini(notes, format, apiKey));
      }
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard?.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const sourceWords = notes.trim().split(/\s+/).filter(Boolean).length;
  const summaryWords = summary.split(/\s+/).filter(Boolean).length;
  const reduction = sourceWords ? Math.max(1, Math.round((1 - summaryWords / sourceWords) * 100)) : 0;

  return <>
    <Heading eyebrow="FROM NOTES TO KNOWLEDGE" title="Notes Summarizer" description="Turn a page of lecture notes into a clear, study-ready summary." icon={NotebookPen}/>
    <div className="split-layout">
      <Card className="notes-panel">
        <div className="panel-top"><div><span className="eyebrow">01 · YOUR SOURCE</span><h3>Lecture notes</h3></div><span className="word-count">{sourceWords} words</span></div>
        <textarea className="notes-input" value={notes} onChange={event => { setNotes(event.target.value); setDone(false); }} placeholder="Paste your lecture notes here…\n\nAdd as much detail as you like. Key ideas, definitions, and examples all help."/>
        <div className="upload-row"><button className="upload-button" onClick={() => document.getElementById('notes-upload').click()}><FileUp size={15}/> Upload .txt / .md</button><input id="notes-upload" type="file" accept=".txt,.md,text/plain,text/markdown" hidden onChange={handleFile}/><span>Plain text and Markdown</span></div>
        <div className="format-select"><label className="field-label">SUMMARY FORMAT</label><select value={format} onChange={event => setFormat(event.target.value)}><option>Key Bullet Takeaways</option><option>Cornell Notes</option><option>Quick Revision Cheat-Sheet</option></select></div>
        <div className="notes-actions"><button className="text-button" onClick={loadSample}><ScanText size={15}/> Load sample notes</button><Button disabled={!notes.trim() || busy} onClick={summarize}><ArrowDownRight size={15}/> Summarize notes</Button></div>
      </Card>
      <Card className="summary-panel">
        <div className="panel-top"><div><span className="eyebrow">02 · THE ESSENTIALS</span><h3>Your summary</h3></div>{done && <Button variant="secondary" onClick={copy}>{copied ? <Check size={14}/> : <ClipboardCopy size={14}/>} {copied ? 'Copied' : 'Copy'}</Button>}</div>
        {busy ? <Spinner/> : done ? <><div className="reduction"><span className="reduction-icon"><ArrowDownRight size={15}/></span><b>{reduction}%</b><span>less to review</span><i/><span>{summaryWords} words</span></div><div className="summary-text">{summary}</div><div className="summary-foot"><span>BASED ON {sourceWords} SOURCE WORDS</span><span>FORMAT · {format.toUpperCase()}</span></div></> : <EmptyState title="Your summary will appear here" text="Paste your lecture notes, choose a format, and generate a focused study summary."/>}
      </Card>
    </div>
    <ErrorBanner message={error}/>
  </>;
}
