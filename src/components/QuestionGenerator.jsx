import React, { useState } from 'react';
import { ClipboardList, Sparkles, CheckCircle2, Target, RotateCcw } from 'lucide-react';
import { askGemini, demos } from '../services/geminiService';
import { Card, Heading, Button, Spinner, ErrorBanner, EmptyState } from './ui';

export default function QuestionGenerator({ apiKey, onQuizComplete }) {
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState(null);
  const [answers, setAnswers] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const score = questions ? questions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0) : 0;
  const complete = questions && Object.keys(answers).length === questions.length;

  const generate = async () => {
    if (!topic.trim()) return;
    setBusy(true);
    setError('');
    setQuestions(null);
    setAnswers({});
    setSaved(false);
    try {
      if (!(apiKey || import.meta.env.VITE_GEMINI_API_KEY)) {
        await new Promise(resolve => setTimeout(resolve, 800));
        setQuestions(demos.questions(topic, count).questions);
      } else {
        const result = await askGemini(
          `Create exactly ${count} four-option multiple choice questions about ${topic}. The answer is the zero-based correct option index.`,
          'questions',
          apiKey,
        );
        setQuestions(result.questions.slice(0, count));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const choose = (questionIndex, optionIndex) => {
    if (answers[questionIndex] !== undefined) return;
    const nextAnswers = { ...answers, [questionIndex]: optionIndex };
    setAnswers(nextAnswers);
    if (Object.keys(nextAnswers).length === questions.length) {
      const finalScore = questions.reduce((sum, question, index) => sum + ((nextAnswers[index] ?? answers[index]) === question.answer ? 1 : 0), 0);
      onQuizComplete({
        id: crypto.randomUUID?.() || String(Date.now()),
        topic,
        score: finalScore,
        total: questions.length,
        date: new Date().toISOString(),
        source: 'Practice',
      });
      setSaved(true);
    }
  };

  return <>
    <Heading eyebrow="PRACTICE WITH PURPOSE" title="Question Generator" description="Build confidence by testing what you know, one question at a time." icon={ClipboardList}/>
    <Card className="form-card">
      <label className="field-label">CHOOSE A TOPIC</label>
      <div className="input-action"><input className="text-input" value={topic} onChange={event => setTopic(event.target.value)} placeholder="e.g. Operating system scheduling"/><Button disabled={busy || !topic.trim()} onClick={generate}><Sparkles size={15}/> Generate quiz</Button></div>
      <div className="form-footer"><div><span className="inline-label">QUESTIONS</span>{[3, 5, 8].map(number => <button key={number} onClick={() => setCount(number)} className={`choice ${count === number ? 'selected' : ''}`}>{number}</button>)}</div></div>
    </Card>
    <ErrorBanner message={error}/>
    {busy ? <Card><Spinner/></Card> : questions ? <div className="quiz-area">
      {complete && <Card className="score-card"><span className="score-icon"><Target size={21}/></span><div className="score-main"><span>QUIZ COMPLETE · {topic.toUpperCase()}</span><strong>{score}<i> / {questions.length}</i></strong></div><div className="score-result"><b>{Math.round(score / questions.length * 100)}%</b><span>accuracy</span></div><div className="saved-label"><CheckCircle2 size={15}/> {saved ? 'Saved to performance' : 'Saving result'}</div></Card>}
      <div className="quiz-heading"><h3>Your questions <span>{Object.keys(answers).length} of {questions.length} answered</span></h3><button className="text-button" onClick={generate}><RotateCcw size={14}/> New quiz</button></div>
      {questions.map((question, questionIndex) => <Card className="question-card" key={questionIndex}>
        <div className="question-top"><span className="question-number">Q{questionIndex + 1}</span><span className="question-kind">MULTIPLE CHOICE</span>{answers[questionIndex] !== undefined && <span className="answered">ANSWERED</span>}</div>
        <h3>{question.question}</h3>
        <div className="options">{question.options.slice(0, 4).map((option, optionIndex) => {
          const picked = answers[questionIndex] === optionIndex;
          const answered = answers[questionIndex] !== undefined;
          const correct = optionIndex === question.answer;
          return <button disabled={answered} className={`option ${answered && correct ? 'correct' : ''} ${picked && !correct ? 'wrong' : ''}`} key={optionIndex} onClick={() => choose(questionIndex, optionIndex)}><span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{answered && correct && <CheckCircle2 size={16}/>}</button>;
        })}</div>
        {answers[questionIndex] !== undefined && <div className={`explanation ${answers[questionIndex] === question.answer ? 'good' : 'bad'}`}><b>{answers[questionIndex] === question.answer ? 'That’s right.' : 'A useful correction.'}</b> {question.explanation}</div>}
      </Card>)}
    </div> : <Card className="empty-card"><EmptyState title="A little practice goes a long way" text="Pick a topic and generate a personalized multiple-choice quiz."/></Card>}
  </>;
}
