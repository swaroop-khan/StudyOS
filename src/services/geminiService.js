const models = (Type) => ({
  concept: { type: Type.OBJECT, properties: { simple: { type: Type.STRING }, analogy: { type: Type.STRING }, core: { type: Type.STRING }, steps: { type: Type.ARRAY, items: { type: Type.STRING } } }, required: ['simple','analogy','core','steps'] },
  questions: { type: Type.OBJECT, properties: { questions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { question: { type: Type.STRING }, options: { type: Type.ARRAY, items: { type: Type.STRING } }, answer: { type: Type.INTEGER }, explanation: { type: Type.STRING } }, required: ['question','options','answer','explanation'] } } }, required: ['questions'] },
  planner: { type: Type.OBJECT, properties: { schedule: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { day: { type: Type.STRING }, sessions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { time: { type: Type.STRING }, subject: { type: Type.STRING }, goal: { type: Type.STRING }, break: { type: Type.STRING } }, required: ['time','subject','goal','break'] } } }, required: ['day','sessions'] } } }, required: ['schedule'] },
  diagnosis: { type: Type.OBJECT, properties: { summary: { type: Type.STRING }, steps: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, detail: { type: Type.STRING } }, required: ['title','detail'] } } }, required: ['summary','steps'] }
});

export async function askGemini(prompt, schema, apiKey) {
  const key = apiKey || import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) throw new Error('Add a Gemini API key in Settings to generate this response.');
  try {
    const { GoogleGenAI, Type } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: 'application/json', responseSchema: models(Type)[schema] } });
    const parsed = JSON.parse(response.text);
    if (!parsed || typeof parsed !== 'object') throw new Error('The response was empty. Please try again.');
    return parsed;
  } catch (error) {
    if (/429|rate|quota/i.test(error?.message || '')) throw new Error('Gemini is rate-limited right now. Try again shortly.');
    throw new Error(error?.message || 'Gemini could not complete this request. Please try again.');
  }
}

export async function summarizeWithGemini(notes, format, apiKey) {
  const key = apiKey || import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) throw new Error('Add a Gemini API key in Settings to generate this response.');
  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: `Summarize the lecture notes below in the format “${format}”. Preserve key facts and formulas. Be concise and use plain text headings/bullets.\n\nNOTES:\n${notes}` });
    if (!response.text?.trim()) throw new Error('The summary came back empty. Please try again.');
    return response.text.trim();
  } catch (error) {
    if (/429|rate|quota/i.test(error?.message || '')) throw new Error('Gemini is rate-limited right now. Try again shortly.');
    throw new Error(error?.message || 'Gemini could not complete this request. Please try again.');
  }
}

export const demos = {
  concept: (topic) => {
    const t = topic.toLowerCase();
    if (/graph|network theory/.test(t)) return {
      simple: 'Graph theory studies relationships. A graph is made of vertices (also called nodes) connected by edges. Graphs can represent social connections, road maps, computer networks, and dependencies between tasks.',
      analogy: 'Think of a map: each city is a vertex and each road is an edge. A road network can be one-way or two-way, and edges can carry weights such as distance or travel time.',
      core: 'G = (V, E)\nV: set of vertices (nodes)\nE: set of edges (connections)\nDirected / undirected\nWeighted / unweighted\nDegree: number of edges incident to a vertex\nPath: sequence of connected vertices\nCycle: path that returns to its start',
      steps: ['Identify the objects that become vertices', 'Identify which pairs are connected by edges', 'Decide whether edges have direction or weights', 'Choose a representation such as an adjacency list or matrix', 'Apply a graph algorithm such as BFS, DFS, or shortest path to answer the question'],
    };
    if (/tree|travers/.test(t)) return {
      simple: 'Tree traversal means visiting every node in a tree exactly once. The traversal order determines when a node is processed relative to its children.',
      analogy: 'Imagine checking every room in a family home. You can check a room before its children’s rooms, between them, after them, or visit every room on one floor before going upstairs.',
      core: 'Example binary tree: A has children B, C; B has children D, E\nPreorder (Node, Left, Right):   A B D E C\nInorder (Left, Node, Right):    D B E A C\nPostorder (Left, Right, Node):  D E B C A\nLevel order (by depth):         A B C D E',
      steps: ['Start at the root node', 'Choose an order: preorder, inorder, postorder, or level order', 'For depth-first orders, recursively visit each child in the chosen position', 'For level order, use a queue to visit nodes across each level', 'Stop after every node has been visited once']
    };
    if (/dijkstra|shortest path/.test(t)) return {
      simple: "Dijkstra's algorithm finds the shortest path from one start node to every other reachable node in a graph with non-negative edge weights.",
      analogy: 'Like finding the cheapest route from your home: repeatedly confirm the closest unvisited destination, then see whether traveling through it makes another destination cheaper.',
      core: 'dist[start] = 0; all other distances = ∞\nRepeatedly select the unvisited node with the smallest distance.\nFor each edge u → v: dist[v] = min(dist[v], dist[u] + weight(u,v))',
      steps: ['Set the start distance to 0 and all others to infinity', 'Select the unvisited node with the smallest tentative distance', 'Update its neighbors if going through this node is cheaper', 'Mark the selected node visited', 'Repeat until all reachable nodes are visited']
    };
    if (/backprop/.test(t)) return {
      simple: 'Backpropagation trains a neural network by measuring its prediction error, then calculating how much each weight contributed to that error.',
      analogy: 'After a team project gets a score, you trace the result backward through each decision to see which changes would improve the next attempt.',
      core: 'Forward pass → calculate loss → apply chain rule backward\nweight := weight − learning_rate × gradient',
      steps: ['Run inputs forward through the network', 'Compare the prediction with the target using a loss function', 'Propagate the loss gradient backward using the chain rule', 'Update weights with an optimizer', 'Repeat with more training examples']
    };
    if (/acid/.test(t)) return {
      simple: 'ACID describes four guarantees that help database transactions remain reliable: Atomicity, Consistency, Isolation, and Durability.',
      analogy: 'A bank transfer should move the whole amount or none of it, preserve account rules, avoid interfering transfers, and remain recorded after a restart.',
      core: 'Atomicity: all or nothing\nConsistency: rules remain valid\nIsolation: concurrent transactions do not interfere\nDurability: committed changes persist',
      steps: ['Begin a transaction', 'Apply its database changes as one unit', 'Check that constraints remain valid', 'Commit the transaction or roll it back', 'Keep committed changes durable']
    };
    throw new Error(`No offline explanation is available for “${topic}” yet. Add a Gemini API key in Settings to generate a topic-specific explanation.`);
  },
  questions: (topic, count) => ({ questions: Array.from({ length: count }, (_, i) => ({ question: [`What is the primary purpose of ${topic}?`, `Which action best supports correct use of ${topic}?`, `What should you do first when applying ${topic}?`, `Which statement about ${topic} is most accurate?`, `How can you check a result involving ${topic}?`, `Which scenario is the best fit for ${topic}?`, `What is a common advantage of ${topic}?`, `What is the best next step when using ${topic}?`][i], options: [`Apply its core rule to reach a valid result`, 'Skip verification to save time', 'Use the same approach for every problem', 'Ignore the information provided'], answer: 0, explanation: `${topic} works best when you apply its defining rule to the given information, then verify the result.` })) }),
  planner: (subjects) => ({ schedule: Array.from({ length: 5 }, (_, d) => ({ day: ['Monday','Tuesday','Wednesday','Thursday','Friday'][d], sessions: [0,1].map((n) => { const s = subjects[(d + n) % subjects.length]; return { time: n ? '2:00–3:00 PM' : '9:00–10:00 AM', subject: s.name, goal: `${n ? 'Practice problems and self-test' : 'Review core concepts'} · focus on ${s.confidence.toLowerCase()} areas`, break: '10 min reset' }; }) })) }),
  diagnosis: (history) => { const avg = history.length ? Math.round(history.reduce((a,x)=>a+x.score/x.total*100,0)/history.length) : 0; return { summary: `Your overall accuracy is ${avg}%. Focused retrieval practice and spaced review can help turn missed questions into lasting progress.`, steps: [{ title: 'Target the gaps', detail: 'Review your lowest-scoring topic and write down the rule behind each missed answer.' }, { title: 'Practice actively', detail: 'Complete a short, timed set of fresh questions, then explain each answer without looking at notes.' }, { title: 'Revisit and measure', detail: 'Review the same concepts tomorrow and in three days. Compare your next quiz score to today’s result.' }] }; }
};
