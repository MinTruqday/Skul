// Lớp gọi backend theo docs/api-contract.md.
// Nếu sau này chạy model trong trình duyệt (wllama), chỉ cần thay file này.

const BASE = ''; // cùng origin; Vite proxy /v1 và /health tới backend khi dev.

export async function checkHealth() {
  try {
    const res = await fetch(`${BASE}/health`, { cache: 'no-store' });
    if (!res.ok) return false;
    const data = await res.json().catch(() => ({}));
    return data.status === 'ok';
  } catch {
    return false;
  }
}

/**
 * Gửi hội thoại và nhận câu trả lời theo luồng (SSE kiểu OpenAI).
 * onToken(text) được gọi cho mỗi mẩu chữ. Trả về toàn bộ câu trả lời.
 */
export async function streamChat(messages, { onToken, signal, temperature = 0.7, maxTokens = 512 } = {}) {
  const res = await fetch(`${BASE}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, stream: true, temperature, max_tokens: maxTokens }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(`Backend trả lỗi ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop(); // giữ lại dòng chưa đủ
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === '[DONE]') return full;
      try {
        const token = JSON.parse(payload).choices?.[0]?.delta?.content;
        if (token) {
          full += token;
          onToken?.(token);
        }
      } catch {
        /* bỏ qua dòng không phải JSON */
      }
    }
  }
  return full;
}
