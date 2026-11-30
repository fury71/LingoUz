import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i < retries) {
        await new Promise((r) => setTimeout(r, 400 * Math.pow(2, i)));
      }
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiConfigured: Boolean(getGeminiClient()) });
  });

  // 1. Explain my answer
  app.post('/api/ai/explain', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY sozlanmagan. Mahalliy izoh rejimi ishlatilmoqda.",
        code: 'NO_API_KEY',
      });
    }

    const { promptUz, question, userAnswer, correctAnswer, courseName, uiLang = 'uz' } = req.body || {};
    if (!question || !correctAnswer) {
      return res.status(400).json({ error: "Savol va to'g'ri javob kerak." });
    }

    try {
      const langLabel =
        uiLang === 'en' ? 'English' : uiLang === 'ru' ? 'Russian' : uiLang === 'tr' ? 'Turkish' : 'Uzbek (Latin script)';
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Course: ${courseName || 'English for Uzbek speakers'}
Task prompt: ${promptUz || ''}
Question: ${question}
Learner's answer: ${userAnswer || '(empty)'}
Correct answer: ${correctAnswer}

Explain clearly and encouragingly in ${langLabel} (3-4 short sentences max) why "${correctAnswer}" is right, any key grammar/word tip, and how to remember it.`,
          config: {
            systemInstruction:
              'You are Lingoman, a friendly, encouraging language tutor on LingoUz. Keep explanations concise, crystal clear, and free of markdown clutter.',
          },
        })
      );

      res.json({ explanation: (response.text || '').trim() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI xizmatida xatolik';
      res.status(502).json({ error: msg, code: 'UPSTREAM_ERROR' });
    }
  });

  // 2. Roleplay scene chat
  app.post('/api/ai/roleplay', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY sozlanmagan.",
        code: 'NO_API_KEY',
      });
    }

    const {
      sceneTitle,
      characterName,
      targetLanguage,
      history = [],
      userMessage,
      turnCount = 1,
    } = req.body || {};

    if (!userMessage) {
      return res.status(400).json({ error: 'Xabar kiritilmadi.' });
    }

    try {
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Scene: ${sceneTitle || 'Cafe'}
Roleplay character: ${characterName || 'Ayiq'}
Target language learner is practicing: ${targetLanguage || 'English'}
Turn number: ${turnCount}
Conversation history: ${JSON.stringify(history.slice(-8))}
Learner just said: "${userMessage}"

Respond strictly as JSON with:
- reply: character's natural reply in ${targetLanguage || 'English'} (1-2 short sentences)
- replyUz: Uzbek translation of your reply
- correctionUz: brief gentle correction/tip in Uzbek if the learner made a mistake, or praise if correct
- scoreDelta: integer 1..10 reflecting how natural/accurate the learner's message was`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: { type: Type.STRING },
                replyUz: { type: Type.STRING },
                correctionUz: { type: Type.STRING },
                scoreDelta: { type: Type.INTEGER },
              },
              required: ['reply', 'replyUz', 'correctionUz', 'scoreDelta'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Roleplay AI xatosi';
      res.status(502).json({ error: msg, code: 'UPSTREAM_ERROR' });
    }
  });

  // 3. Dynamic language lesson generator (schema-validated JSON)
  app.post('/api/ai/generate-lesson', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY sozlanmagan.",
        code: 'NO_API_KEY',
      });
    }

    const { languageNameUz, languageCode, unitTitleUz, level = 'A1' } = req.body || {};
    if (!languageNameUz || !languageCode) {
      return res.status(400).json({ error: 'Til nomi va kodi kerak.' });
    }

    try {
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Create 6 interactive beginner (${level}) exercises for Uzbek speakers learning ${languageNameUz} (${languageCode}).
Topic: ${unitTitleUz || 'Asosiy iboralar'}.
Every prompt and Uzbek translation must be natural Uzbek (Latin script).
Include:
- 3 multiple_choice items (question in ${languageNameUz}, 4 Uzbek options, correctIndex 0..3)
- 3 word_bank items (sourceUz in Uzbek, targetTokens array of words in ${languageNameUz}, distractors array of 2-3 extra words in ${languageNameUz})`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                multipleChoice: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      questionText: { type: Type.STRING },
                      optionsUz: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctIndex: { type: Type.INTEGER },
                    },
                    required: ['questionText', 'optionsUz', 'correctIndex'],
                  },
                },
                wordBank: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      sourceUz: { type: Type.STRING },
                      targetTokens: { type: Type.ARRAY, items: { type: Type.STRING } },
                      distractors: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['sourceUz', 'targetTokens', 'distractors'],
                  },
                },
              },
              required: ['multipleChoice', 'wordBank'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Dars yaratishda xatolik';
      res.status(502).json({ error: msg, code: 'UPSTREAM_ERROR' });
    }
  });

  // 4. Placement test evaluator
  app.post('/api/ai/placement-test', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY sozlanmagan.",
        code: 'NO_API_KEY',
      });
    }

    const { answers = [], targetLanguage = 'Ingliz tili' } = req.body || {};
    try {
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Evaluate these placement test answers for an Uzbek speaker learning ${targetLanguage}:
${JSON.stringify(answers)}
Return JSON with:
- recommendedSection: integer 1..6 (1 = complete beginner, 6 = intermediate)
- levelLabelUz: short Uzbek label (e.g. "Boshlang'ich (A1)" or "O'rta boshlang'ich (A2)")
- feedbackUz: encouraging 2-sentence assessment in Uzbek`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                recommendedSection: { type: Type.INTEGER },
                levelLabelUz: { type: Type.STRING },
                feedbackUz: { type: Type.STRING },
              },
              required: ['recommendedSection', 'levelLabelUz', 'feedbackUz'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Darajani aniqlashda xatolik';
      res.status(502).json({ error: msg, code: 'UPSTREAM_ERROR' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LingoUz server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
