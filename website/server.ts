import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// List of allowed admin emails (defaults to app owner email)
const ALLOWED_ADMINS = (process.env.ADMIN_EMAILS || 'ausinon@gmail.com')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

// N8N Webhook configuration (stored securely server-side)
const N8N_WEBHOOK_URL =
  process.env.N8N_MARKETING_WEBHOOK_URL ||
  'https://huong11.app.n8n.cloud/webhook/marketing-agent';
const N8N_AUTH_TOKEN = process.env.N8N_WEBHOOK_AUTH_TOKEN || '';

/**
 * Verification route for admin permissions and status check
 */
app.get('/api/marketing/status', (req, res) => {
  const userEmail = (req.headers['x-admin-email'] as string || '').trim().toLowerCase();
  const isAdmin = !!userEmail && ALLOWED_ADMINS.includes(userEmail);

  res.json({
    configured: !!N8N_WEBHOOK_URL,
    requiresAuthHeader: !!N8N_AUTH_TOKEN,
    isAdmin,
    allowedAdminsCount: ALLOWED_ADMINS.length,
  });
});

/**
 * Secure Backend Proxy for n8n AI Marketing Agent
 * Only accessible with admin validation header/token
 */
app.post('/api/marketing/chat', async (req, res) => {
  try {
    const userEmail = (req.headers['x-admin-email'] as string || '').trim().toLowerCase();

    // Verify Admin permission
    if (!userEmail || !ALLOWED_ADMINS.includes(userEmail)) {
      return res.status(403).json({
        error: 'Quyền truy cập bị từ chối. Chỉ tài khoản quản trị viên mới có thể sử dụng AI Marketing Agent.',
      });
    }

    const { message, context } = req.body;
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'Nội dung yêu cầu không được để trống.',
      });
    }

    if (!N8N_WEBHOOK_URL) {
      return res.status(500).json({
        error: 'Chưa cấu hình URL webhook n8n trên máy chủ.',
      });
    }

    // Set up AbortController with 60s timeout for n8n + Gemini agent execution
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'CPAPS-Applet-Backend/1.0',
    };

    if (N8N_AUTH_TOKEN) {
      headers['Authorization'] = `Bearer ${N8N_AUTH_TOKEN}`;
      headers['X-API-KEY'] = N8N_AUTH_TOKEN;
    }

    let n8nResponse: Response;
    try {
      n8nResponse = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: message.trim(),
          context: context || 'CPAPS Pet Rescue & Adoption Vietnam',
          requester: userEmail,
          timestamp: new Date().toISOString(),
        }),
        signal: controller.signal,
      });
    } catch (fetchErr: any) {
      clearTimeout(timeoutId);
      if (fetchErr.name === 'AbortError') {
        return res.status(504).json({
          error: 'Yêu cầu tới AI Marketing Agent bị quá thời gian (timeout sau 60 giây). Vui lòng thử lại với yêu cầu ngắn gọn hơn.',
        });
      }
      return res.status(502).json({
        error: `Không thể kết nối đến webhook n8n: ${fetchErr.message || 'Lỗi mạng'}`,
      });
    }

    clearTimeout(timeoutId);

    if (!n8nResponse.ok) {
      const errText = await n8nResponse.text();
      return res.status(n8nResponse.status).json({
        error: `Máy chủ n8n trả về mã lỗi ${n8nResponse.status}: ${errText.slice(0, 200)}`,
      });
    }

    const data: any = await n8nResponse.json().catch(async () => {
      // If n8n response is plain text, wrap it
      const rawText = await n8nResponse.text();
      return { output: rawText };
    });

    // n8n returns object with "output", or an array of items [{ output: ... }], or { text: ... }
    let outputText = '';
    if (typeof data === 'string') {
      outputText = data;
    } else if (data?.output) {
      outputText = typeof data.output === 'string' ? data.output : JSON.stringify(data.output, null, 2);
    } else if (Array.isArray(data) && data[0]?.output) {
      outputText = typeof data[0].output === 'string' ? data[0].output : JSON.stringify(data[0].output, null, 2);
    } else if (data?.text || data?.message || data?.response) {
      outputText = data.text || data.message || data.response;
    } else {
      outputText = JSON.stringify(data, null, 2);
    }

    return res.json({
      output: outputText,
      success: true,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('API Error in /api/marketing/chat:', error);
    return res.status(500).json({
      error: `Đã xảy ra lỗi máy chủ nội bộ: ${error.message || 'Không xác định'}`,
    });
  }
});

// Vite Middleware for development, or static serving in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
