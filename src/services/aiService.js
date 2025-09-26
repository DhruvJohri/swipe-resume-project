import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

async function run(prompt) {
  if (!genAI) return '';
  const modelCandidates = ['gemini-1.5-flash', 'gemini-1.5-flash-001', 'gemini-pro'];
  for (const modelName of modelCandidates) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      if (text) return text;
    } catch (err) {
      // try next model; if none succeed we'll fall back to offline
      continue;
    }
  }
  return '';
}

export const aiService = {
  generateQuestions: async () => {
    const prompt = `Generate exactly 6 interview questions for a full-stack developer role (React/Node.js).
Return ONLY valid minified JSON array (no code fences, no commentary). Each item must be:
{"id":number,"difficulty":"easy|medium|hard","timeLimit":number,"question":string,"category":string}
Constraints: 2 easy (20), 2 medium (60), 2 hard (120).`;

    let response = '';
    try {
      response = await run(prompt);
    } catch (_) {}
    if (!response) {
      // Offline/mock fallback
      return [
        { id: 1, difficulty: 'easy', timeLimit: 20, question: 'Explain the purpose of React hooks.', category: 'React Basics' },
        { id: 2, difficulty: 'easy', timeLimit: 20, question: 'What is npm and how is it used?', category: 'Node.js Fundamentals' },
        { id: 3, difficulty: 'medium', timeLimit: 60, question: 'How does React reconciliation work?', category: 'React' },
        { id: 4, difficulty: 'medium', timeLimit: 60, question: 'Explain event loop in Node.js.', category: 'Node.js' },
        { id: 5, difficulty: 'hard', timeLimit: 120, question: 'Design a scalable file upload service in Node with streaming.', category: 'System Design' },
        { id: 6, difficulty: 'hard', timeLimit: 120, question: 'Optimize React rendering for a large list with dynamic row heights.', category: 'Performance' }
      ]
    }
    const text = response.trim();
    const json = safeParseJSON(text, []);
    const valid = validateQuestions(json);
    if (!valid.ok) {
      // Retry once with stricter prompt
      const retry = await run(prompt + '\nEnsure JSON is valid and meets constraints.');
      const retryJson = safeParseJSON(retry, []);
      const validRetry = validateQuestions(retryJson);
      if (!validRetry.ok) {
        throw new Error('Failed to generate valid questions');
      }
      return validRetry.data;
    }
    return valid.data;
  },

  scoreAnswer: async (question, answer) => {
    const prompt = `Score the following answer to the interview question on a scale of 1-10.
    Question: ${question.question}
    Answer: ${answer}

    Return only the score as a number.
    `;

    let response = '';
    try { response = await run(prompt); } catch (_) {}
    if (!response) {
      // Offline heuristic: keyword coverage + clarity + guardrails
      const questionText = (question?.question || '').toLowerCase();
      const answerText = (answer || '').toLowerCase();

      // Penalize explicit non-answers
      if (/^(i don'?t know|idk|no idea)$/i.test(answer.trim()) || /(lol|n.?a)/i.test(answerText)) {
        return 1;
      }

      const keywords = getKeywordsForQuestion(questionText);
      const uniqueKeywords = Array.from(new Set(keywords));
      const matches = uniqueKeywords.reduce((acc, kw) => acc + (answerText.includes(kw) ? 1 : 0), 0);

      let coverageScore = uniqueKeywords.length ? (matches / uniqueKeywords.length) * 7 : 0; // 0..7
      const lengthWords = answerText.split(/\s+/).filter(Boolean).length;
      const lengthScore = Math.min(2, Math.max(0, (lengthWords - 20) / 15)); // 0..2 bonus from ~20 to ~50 words
      const structureScore = /\b(examples?|because|therefore|in summary|first|second|for example)\b/.test(answerText) ? 1 : 0; // +1 structured

      // Boost for keyword hits
      const ratio = uniqueKeywords.length ? matches / uniqueKeywords.length : 0;
      if (matches >= 1) coverageScore = Math.max(coverageScore, 3);
      if (matches >= 2) coverageScore = Math.max(coverageScore, 5);
      if (ratio >= 0.5) coverageScore = Math.max(coverageScore, 7);

      const total = Math.round(coverageScore + lengthScore + structureScore);
      return Math.max(1, Math.min(10, total));
    }
    const num = parseInt((response || '').toString().match(/\d+/)?.[0] || '0', 10);
    return Math.min(10, Math.max(1, num || 0));
  },

  generateSummary: async (questions, answers) => {
    const prompt = `Generate a summary of the candidate's performance based on the following questions and answers.
    Questions: ${JSON.stringify(questions)}
    Answers: ${JSON.stringify(answers)}

    Return a JSON object with the following properties:
    - overallScore: a number between 0 and 100
    - summary: a string summarizing the candidate's performance
    - strengths: an array of strings
    - improvements: an array of strings
    `;

    let response = '';
    try { response = await run(prompt); } catch (_) {}
    if (!response) {
      // Offline fallback summary using averaged per-question scores
      const scores = (answers || []).map(a => a?.score || 0);
      const avg10 = scores.length ? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length) : 0;
      return {
        overallScore: Math.max(0, Math.min(100, avg10 * 10)),
        summary: 'Offline summary: Calculated from heuristic scores.',
        strengths: ['Consistency', 'Clarity'],
        improvements: ['Depth of explanation']
      }
    }
    const json = safeParseJSON(response, { overallScore: 0, summary: '', strengths: [], improvements: [] });
    // Clamp score
    json.overallScore = Math.max(0, Math.min(100, Number(json.overallScore) || 0));
    return json;
  },
};

function safeParseJSON(text, fallback) {
  try {
    const cleaned = text.trim().replace(/^```[\s\S]*?\n/, '').replace(/```$/,'');
    return JSON.parse(cleaned);
  } catch (e) {
    return fallback;
  }
}

function validateQuestions(arr) {
  if (!Array.isArray(arr) || arr.length !== 6) return { ok: false };
  const counts = { easy: 0, medium: 0, hard: 0 };
  for (const q of arr) {
    if (!q || typeof q !== 'object') return { ok: false };
    if (!q.id || !q.question || !q.difficulty || !q.timeLimit) return { ok: false };
    if (!['easy', 'medium', 'hard'].includes(q.difficulty)) return { ok: false };
    counts[q.difficulty]++;
  }
  const timeOk = arr.every(q => (q.difficulty === 'easy' && q.timeLimit === 20) || (q.difficulty === 'medium' && q.timeLimit === 60) || (q.difficulty === 'hard' && q.timeLimit === 120));
  const mixOk = counts.easy === 2 && counts.medium === 2 && counts.hard === 2;
  return { ok: timeOk && mixOk, data: arr };
}

function getKeywordsForQuestion(q) {
  if (/hook/.test(q)) {
    return ['state', 'side effect', 'usestate', 'useeffect', 'reuse', 'lifecycle', 'custom hook'];
  }
  if (/npm|package/.test(q)) {
    return ['package manager', 'install', 'dependencies', 'version', 'scripts', 'registry', 'semver'];
  }
  if (/reconciliation|virtual dom|diff/.test(q)) {
    return ['virtual dom', 'diff', 'render', 'keys', 'tree', 'update', 'fiber'];
  }
  if (/event loop|node/.test(q)) {
    return ['event loop', 'call stack', 'task queue', 'microtask', 'libuv', 'async', 'non-blocking'];
  }
  if (/upload|stream/.test(q)) {
    return ['stream', 'multipart', 'backpressure', 'chunk', 's3', 'scalable', 'memory'];
  }
  if (/list|virtualiz/.test(q)) {
    return ['virtualization', 'windowing', 'memo', 'usememo', 'usecallback', 're-render', 'performance'];
  }
  return ['performance', 'scalability', 'security', 'testing', 'maintainability'];
}