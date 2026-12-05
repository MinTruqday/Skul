import './styles/main.css';
import { checkHealth, streamChat } from './api/client.js';
import { SUBJECTS, SIMPLER_PROMPT } from './subjects.js';

const $ = (id) => document.getElementById(id);
const messagesEl = $('messages');
const form = $('composer');
const input = $('input');
const sendBtn = $('send');
const stopBtn = $('stop');
const subjectSel = $('subject');
const statusEl = $('status');
const statusText = $('status-text');

// ---- Trạng thái ----
let history = []; // chỉ gồm user/assistant, system prompt gắn khi gửi
let controller = null;
let busy = false;

// ---- Môn học ----
for (const s of SUBJECTS) subjectSel.add(new Option(s.name, s.id));
try {
  const saved = localStorage.getItem('subject');
  if (saved && SUBJECTS.some((s) => s.id === saved)) subjectSel.value = saved;
} catch { /* localStorage có thể bị chặn */ }
subjectSel.addEventListener('change', () => {
  try { localStorage.setItem('subject', subjectSel.value); } catch {}
});
const currentSystemPrompt = () => SUBJECTS.find((s) => s.id === subjectSel.value).prompt;

// ---- Trạng thái model ----
async function refreshStatus() {
  const ok = await checkHealth();
  const offline = !navigator.onLine;
  statusEl.dataset.state = ok ? 'ready' : 'down';
  statusText.textContent = ok
    ? offline ? 'Model sẵn sàng · đang offline' : 'Model sẵn sàng'
    : 'Chưa kết nối model';
}
refreshStatus();
setInterval(refreshStatus, 5000);
addEventListener('online', refreshStatus);
addEventListener('offline', refreshStatus);

// ---- Hiển thị tin nhắn ----
function addMessage(role, text = '') {
  const wrap = document.createElement('div');
  wrap.className = `msg ${role}`;
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text; // textContent: không chèn HTML từ model
  wrap.append(bubble);
  messagesEl.append(wrap);
  scrollDown();
  return { wrap, bubble };
}
function scrollDown() { messagesEl.scrollTop = messagesEl.scrollHeight; }

function showWelcome() {
  const { bubble } = addMessage('assistant',
    'Chào bạn! Chọn môn học ở góc trên rồi đặt câu hỏi nhé. Mọi thứ chạy trên máy của bạn, không cần internet.');
  bubble.parentElement.classList.add('welcome');
}
showWelcome();

function addSimplerButton(wrap) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'chip';
  btn.textContent = 'Giải thích đơn giản hơn';
  btn.addEventListener('click', () => { btn.remove(); send(SIMPLER_PROMPT); });
  wrap.append(btn);
}

// ---- Gửi ----
function setBusy(value) {
  busy = value;
  sendBtn.hidden = value;
  stopBtn.hidden = !value;
  input.disabled = value;
  if (!value) input.focus();
}

async function send(text) {
  if (busy || !text.trim()) return;
  messagesEl.querySelectorAll('.chip').forEach((c) => c.remove());
  addMessage('user', text);
  history.push({ role: 'user', content: text });

  const { wrap, bubble } = addMessage('assistant', '');
  bubble.classList.add('typing');
  controller = new AbortController();
  setBusy(true);

  const messages = [{ role: 'system', content: currentSystemPrompt() }, ...history];
  let answer = '';
  try {
    answer = await streamChat(messages, {
      signal: controller.signal,
      onToken: (t) => {
        bubble.classList.remove('typing');
        answer += t;
        bubble.textContent = answer;
        scrollDown();
      },
    });
  } catch (err) {
    if (err.name !== 'AbortError') {
      bubble.classList.remove('typing');
      bubble.textContent = 'Không kết nối được model. Hãy kiểm tra backend đã chạy chưa.';
      wrap.classList.add('error');
      history.pop(); // bỏ câu hỏi lỗi khỏi lịch sử
      setBusy(false);
      return;
    }
  }
  bubble.classList.remove('typing');
  if (answer) {
    history.push({ role: 'assistant', content: answer });
    addSimplerButton(wrap);
  } else if (!bubble.textContent) {
    bubble.textContent = '(đã dừng)';
  }
  setBusy(false);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value;
  input.value = '';
  autoGrow();
  send(text);
});
stopBtn.addEventListener('click', () => controller?.abort());

// Enter để gửi, Shift+Enter xuống dòng
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    form.requestSubmit();
  }
});
function autoGrow() {
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 160) + 'px';
}
input.addEventListener('input', autoGrow);
