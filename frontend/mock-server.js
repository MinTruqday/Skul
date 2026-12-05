// Server giả để phát triển frontend khi backend thật chưa xong.
// Chạy: npm run mock  (cổng 8080, giống llama-server mặc định)
import http from 'node:http';

const PORT = process.env.PORT || 8080;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

http
  .createServer(async (req, res) => {
    if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ status: 'ok' }));
    }

    if (req.url === '/v1/chat/completions' && req.method === 'POST') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const { messages = [] } = JSON.parse(body || '{}');
      const last = messages.filter((m) => m.role === 'user').at(-1)?.content ?? '';
      const reply =
        `(Câu trả lời giả để thử giao diện) Bạn vừa hỏi: "${last}". ` +
        'Khi backend thật chạy, câu trả lời sẽ đến từ model đã lượng tử hoá của bạn.';

      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });
      for (const word of reply.split(/(?<= )/)) {
        if (res.destroyed) return;
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: word } }] })}\n\n`);
        await sleep(40);
      }
      res.write('data: [DONE]\n\n');
      return res.end();
    }

    res.writeHead(404);
    res.end();
  })
  .listen(PORT, () => console.log(`Mock backend: http://localhost:${PORT}`));
