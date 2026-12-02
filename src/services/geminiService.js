const models = (Type) => ({
  concept: { type: Type.OBJECT, properties: { simple: { type: Type.STRING }, analogy: { type: Type.STRING }, core: { type: Type.STRING }, steps: { type: Type.ARRAY, items: { type: Type.STRING } } }, required: ['simple','analogy','core','steps'] },
  questions: { type: Type.OBJECT, properties: { questions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { question: { type: Type.STRING }, options: { type: Type.ARRAY, items: { type: Type.STRING } }, answer: { type: Type.INTEGER }, explanation: { type: Type.STRING } }, required: ['question','options','answer','explanation'] } } }, required: ['questions'] },
  planner: { type: Type.OBJECT, properties: { schedule: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { day: { type: Type.STRING }, sessions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { time: { type: Type.STRING }, subject: { type: Type.STRING }, goal: { type: Type.STRING }, break: { type: Type.STRING } }, required: ['time','subject','goal','break'] } } }, required: ['day','sessions'] } } }, required: ['schedule'] },
  diagnosis: { type: Type.OBJECT, properties: { summary: { type: Type.STRING }, steps: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, detail: { type: Type.STRING } }, required: ['title','detail'] } } }, required: ['summary','steps'] }
});

export async function askGemini(prompt, schema, apiKey) {
  const key = apiKey || import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) throw new Error('Add a Gemini API key in Settings, or switch on Demo Mode.');
  try {
    const { GoogleGenAI, Type } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: 'application/json', responseSchema: models(Type)[schema] } });
    const parsed = JSON.parse(response.text);
    if (!parsed || typeof parsed !== 'object') throw new Error('The response was empty. Please try again.');
    return parsed;
  } catch (error) {
    if (/429|rate|quota/i.test(error?.message || '')) throw new Error('Gemini is rate-limited right now. Try again shortly, or switch on Demo Mode in Settings.');
    throw new Error(error?.message || 'Gemini could not complete this request. Please try again or use Demo Mode.');
  }
}

export async function summarizeWithGemini(notes, format, apiKey) {
  const key = apiKey || import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) throw new Error('Add a Gemini API key in Settings, or switch on Demo Mode.');
  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: `Summarize the lecture notes below in the format “${format}”. Preserve key facts and formulas. Be concise and use plain text headings/bullets.\n\nNOTES:\n${notes}` });
    if (!response.text?.trim()) throw new Error('The summary came back empty. Please try again.');
    return response.text.trim();
  } catch (error) {
    if (/429|rate|quota/i.test(error?.message || '')) throw new Error('Gemini is rate-limited right now. Try again shortly, or switch on Demo Mode in Settings.');
    throw new Error(error?.message || 'Gemini could not complete this request. Please try again or use Demo Mode.');
  }
}

export const demos = {
  concept: (topic) => ({ simple: `${topic} is a way to solve a problem by breaking it into clear, repeatable steps and keeping track of what you have learned along the way.`, analogy: `Think of ${topic} like planning a road trip: you compare your options, choose the next sensible step, and keep updating your route as you go.`, core: 'Define the goal → identify the available information → apply the rule → check the result.', steps: ['Start with the problem and its inputs', 'Choose the smallest useful next step', 'Update what you know', 'Repeat until you reach the goal', 'Verify the answer'] }),
  questions: (topic, count) => ({ questions: Array.from({ length: count }, (_, i) => ({ question: [`What is the primary purpose of ${topic}?`, `Which action best supports correct use of ${topic}?`, `What should you do first when applying ${topic}?`, `Which statement about ${topic} is most accurate?`, `How can you check a result involving ${topic}?`, `Which scenario is the best fit for ${topic}?`, `What is a common advantage of ${topic}?`, `What is the best next step when using ${topic}?`][i], options: [`Apply its core rule to reach a valid result`, 'Skip verification to save time', 'Use the same approach for every problem', 'Ignore the information provided'], answer: 0, explanation: `${topic} works best when you apply its defining rule to the given information, then verify the result.` })) }),
  planner: (subjects) => ({ schedule: Array.from({ length: 5 }, (_, d) => ({ day: ['Monday','Tuesday','Wednesday','Thursday','Friday'][d], sessions: [0,1].map((n) => { const s = subjects[(d + n) % subjects.length]; return { time: n ? '2:00–3:00 PM' : '9:00–10:00 AM', subject: s.name, goal: `${n ? 'Practice problems and self-test' : 'Review core concepts'} · focus on ${s.confidence.toLowerCase()} areas`, break: '10 min reset' }; }) })) }),
  diagnosis: (history) => { const avg = history.length ? Math.round(history.reduce((a,x)=>a+x.score/x.total*100,0)/history.length) : 0; return { summary: `Your overall accuracy is ${avg}%. Focused retrieval practice and spaced review can help turn missed questions into lasting progress.`, steps: [{ title: 'Target the gaps', detail: 'Review your lowest-scoring topic and write down the rule behind each missed answer.' }, { title: 'Practice actively', detail: 'Complete a short, timed set of fresh questions, then explain each answer without looking at notes.' }, { title: 'Revisit and measure', detail: 'Review the same concepts tomorrow and in three days. Compare your next quiz score to today’s result.' }] }; }
};
