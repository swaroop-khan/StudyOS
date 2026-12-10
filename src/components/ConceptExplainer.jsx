import React, { useState } from 'react';
import { BookOpenText, Lightbulb, Code2, Sparkles, Clock3 } from 'lucide-react';
import { askGemini, demos } from '../services/geminiService';
import { Card, Heading, Button, Spinner, ErrorBanner, EmptyState, Chip, Arrow } from './ui';

export default function ConceptExplainer({ apiKey }) {
  const [topic, setTopic] = useState('');
  const [depth, setDepth] = useState('Exam Revision');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (requestedTopic = topic) => {
    if (!requestedTopic.trim()) return;
    setTopic(requestedTopic);
    setBusy(true);
    setError('');
    setData(null);
    try {
      if (!(apiKey || import.meta.env.VITE_GEMINI_API_KEY)) {
        await new Promise(resolve => setTimeout(resolve, 500));
        setData(demos.concept(requestedTopic));
      } else {
        setData(await askGemini(
          `Explain ${requestedTopic} at ${depth} level. Give the direct answer first, then an accurate analogy, core rules and 5 useful steps. Avoid generic filler.`,
          'concept',
          apiKey,
        ));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return <>
    <Heading eyebrow="UNDERSTAND ANYTHING" title="AI Concept Explainer" description="Make complex topics click, one clear explanation at a time." icon={BookOpenText}/>
    <Card className="form-card">
      <label className="field-label">WHAT ARE YOU WORKING ON?</label>
      <div className="input-action"><input className="text-input" value={topic} onChange={event => setTopic(event.target.value)} onKeyDown={event => event.key === 'Enter' && run()} placeholder="e.g. How does a binary search tree work?"/><Button onClick={() => run()} disabled={busy || !topic.trim()}><Sparkles size={15}/> Explain this</Button></div>
      <div className="form-footer"><div><span className="inline-label">DEPTH</span>{['ELI5', 'Exam Revision', 'Deep Dive'].map(value => <button className={`choice ${depth === value ? 'selected' : ''}`} onClick={() => setDepth(value)} key={value}>{value}</button>)}</div><div className="examples"><span className="inline-label">TRY</span>{['Graph Theory', 'Tree Traversal', "Dijkstra's Shortest Path", 'Backpropagation', 'ACID Properties'].map(value => <button className="text-chip" onClick={() => run(value)} key={value}>{value}</button>)}</div></div>
    </Card>
    <ErrorBanner message={error}/>
    {busy ? <Card><Spinner/></Card> : data ? <div className="result-stack">
      <div className="result-meta"><span>YOUR LEARNING BRIEF</span><span><Clock3 size={13}/> A moment ago</span></div>
      <div className="result-grid">
        <Card className="result-card"><div className="result-title"><span className="result-icon indigo"><BookOpenText size={17}/></span><span><small>01 · THE BASICS</small><h3>In simple terms</h3></span></div><p>{data.simple}</p></Card>
        <Card className="result-card"><div className="result-title"><span className="result-icon amber"><Lightbulb size={17}/></span><span><small>02 · MAKE IT CLICK</small><h3>Think of it like…</h3></span></div><p>{data.analogy}</p></Card>
        <Card className="result-card"><div className="result-title"><span className="result-icon violet"><Code2 size={17}/></span><span><small>03 · KEEP IN MIND</small><h3>Core rules</h3></span></div><pre className="code-block">{data.core}</pre></Card>
      </div>
      <Card className="flow-card"><div className="section-title"><div><div className="eyebrow">FROM START TO FINISH</div><h3>Follow the flow</h3></div><Chip>STEP BY STEP</Chip></div><div className="flow-steps">{data.steps.map((step, index) => <React.Fragment key={index}><div className="flow-node"><span>{String(index + 1).padStart(2, '0')}</span><p>{step}</p></div>{index < data.steps.length - 1 && <Arrow/>}</React.Fragment>)}</div></Card>
    </div> : <Card className="empty-card"><EmptyState text="Enter any topic to get an explanation. Without an API key, curated offline explanations are available for graph theory, tree traversal, Dijkstra’s shortest path, backpropagation, and ACID properties."/></Card>}
  </>;
}
