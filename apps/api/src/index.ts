import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Env } from './types';

const app = new Hono<{ Bindings: Env }>();

app.use('*', cors({ origin: '*' }));

// ── Health ───────────────────────────────────────────────────────────────────
app.get('/health', (c) => c.json({ ok: true, env: c.env.ENVIRONMENT }));

// ── AI Chat via OpenRouter ────────────────────────────────────────────────────
app.post('/api/ai/chat', async (c) => {
  const { message } = await c.req.json<{ message: string }>();
  if (!message) return c.json({ error: 'message required' }, 400);

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${c.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      messages: [{ role: 'user', content: message }],
    }),
  });

  if (!res.ok) return c.json({ error: `OpenRouter ${res.status}` }, 502);
  const data = await res.json<{ choices: { message: { content: string } }[] }>();
  return c.json({ reply: data.choices?.[0]?.message?.content ?? '' });
});

// ── File Upload → R2 ─────────────────────────────────────────────────────────
app.post('/api/upload', async (c) => {
  const form = await c.req.formData();
  const file = form.get('file') as File | null;
  if (!file) return c.json({ error: 'no file field' }, 400);

  const folder = (form.get('folder') as string | null) ?? 'uploads';
  const ext = (file.name.split('.').pop() ?? 'bin').toLowerCase();
  const key = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  await c.env.IMAGES.put(key, file.stream(), {
    httpMetadata: { contentType: file.type || 'application/octet-stream' },
  });

  const publicUrl = `https://images.yourdomain.com/${key}`;
  return c.json({ url: publicUrl, key }, 201);
});

// ── D1: Users ────────────────────────────────────────────────────────────────
app.get('/api/users', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM users LIMIT 50').all();
  return c.json(results);
});

app.post('/api/users', async (c) => {
  const { id, email, name } = await c.req.json<{ id: string; email: string; name?: string }>();
  if (!id || !email) return c.json({ error: 'id and email required' }, 400);
  await c.env.DB
    .prepare('INSERT INTO users (id, email, name, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING')
    .bind(id, email, name ?? null, Date.now())
    .run();
  return c.json({ ok: true }, 201);
});

// ── Email via Resend ──────────────────────────────────────────────────────────
app.post('/api/email/send', async (c) => {
  const { to, subject, html } = await c.req.json<{ to: string; subject: string; html: string }>();
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${c.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: 'noreply@yourdomain.com', to, subject, html }),
  });
  if (!res.ok) return c.json({ error: 'Email failed' }, 502);
  return c.json({ ok: true });
});

export default app;
