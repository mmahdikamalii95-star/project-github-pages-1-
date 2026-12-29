import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Shared server-side Gemini client (API key stays strictly on the server)
const geminiKey = process.env.GEMINI_API_KEY;
const ai = geminiKey
  ? new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

interface ChatMessageInput {
  role: 'user' | 'villager';
  text: string;
}

interface VillagerChatBody {
  message?: unknown;
  language?: unknown;
  villagerName?: unknown;
  profession?: unknown;
  health?: unknown;
  maxHealth?: unknown;
  worldContext?: unknown;
  history?: unknown;
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, geminiConfigured: Boolean(ai) });
  });

  app.get('/api/download-source', (_req: Request, res: Response) => {
    const zipPath = path.resolve(__dirname, 'public', 'project-source.zip');
    if (!fs.existsSync(zipPath)) {
      res.status(404).json({ error: 'ZIP_NOT_FOUND' });
      return;
    }
    res.download(zipPath, 'project-source.zip');
  });

  app.post('/api/villager-chat', async (req: Request, res: Response) => {
    try {
      if (!ai) {
        res.status(503).json({
          error: 'MISSING_API_KEY',
          message: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
        return;
      }

      const body = (req.body ?? {}) as VillagerChatBody;
      const message = sanitizeText(body.message, 600);
      if (!message) {
        res.status(400).json({ error: 'EMPTY_MESSAGE', message: 'Message cannot be empty.' });
        return;
      }

      const language = body.language === 'fa' ? 'fa' : 'en';
      const villagerName = sanitizeText(body.villagerName, 60) || (language === 'fa' ? 'آلدر' : 'Alder');
      const profession = sanitizeText(body.profession, 60) || (language === 'fa' ? 'کشاورز' : 'Farmer');
      const maxHealth = Math.max(1, Math.min(20, Number(body.maxHealth) || 8));
      const health = Math.max(0, Math.min(maxHealth, Number(body.health) ?? 8));
      const worldContext = sanitizeText(body.worldContext, 400);

      const rawHistory = Array.isArray(body.history) ? body.history.slice(-8) : [];
      const historyLines = rawHistory
        .map((item) => {
          const entry = item as Partial<ChatMessageInput>;
          const text = sanitizeText(entry.text, 300);
          if (!text) return '';
          return `${entry.role === 'villager' ? villagerName : 'Player'}: ${text}`;
        })
        .filter(Boolean)
        .join('\n');

      const systemInstruction =
        language === 'fa'
          ? `تو یک روستایی واقعی و مهربان در دنیای ماینکرفت هستی به نام «${villagerName}» با شغل «${profession}». سلامتی فعلی تو ${health} از ${maxHealth} است.
قوانین پاسخ:
- فقط به زبان فارسی روان، طبیعی و صمیمی پاسخ بده.
- پاسخ کوتاه، هوشمند و زنده باشد (۱ تا ۳ جمله).
- به محیط روستا، خانه‌ها، گولم آهنی، هواپیما، تکثیرکننده بلوک، تی‌ان‌تی اتمی یا آب و گدازه در صورت ارتباط اشاره کن.
- اگر سلامتیت پایین است (کمتر از ۵)، کمی نگران یا آسیب‌دیده به نظر برس.
- هیچ متن اضافی یا علامت‌های کدنویسی استفاده نکن.`
          : `You are a friendly, intelligent Minecraft villager named "${villagerName}" working as a "${profession}". Your current health is ${health} out of ${maxHealth}.
Rules:
- Reply ONLY in natural, conversational English.
- Keep responses concise and lively (1 to 3 sentences).
- Reference the village houses, Iron Golem, airplane, Block Duplicator, Atomic TNT, water, or lava naturally when relevant.
- If your health is low (below 5), sound a little hurt or cautious.
- Do not include markdown formatting or code fences.`;

      const promptParts = [
        worldContext ? `World context: ${worldContext}` : '',
        historyLines ? `Recent conversation:\n${historyLines}` : '',
        `Player: ${message}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptParts,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'EMPTY_REPLY', message: 'Empty response from AI model.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to reach Villager chat service.';
      console.error('Villager chat error:', msg);
      const status = /RESOURCE_EXHAUSTED|429/.test(msg)
        ? 429
        : /PERMISSION_DENIED|403|API_KEY_INVALID|400/.test(msg)
          ? 400
          : 500;
      res.status(status).json({ error: 'UPSTREAM_ERROR', message: msg });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Block Duplicator server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
